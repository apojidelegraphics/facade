-- Facade click counts, friends and guestbooks, v1.11. Run after facade-v1.7.sql.
-- Adds only: four tables and five functions. Changes no existing table, function, bucket or policy. Safe to run twice.
begin;

create table if not exists public.facade_clicks (
  page text not null references public.facade_pages(name) on delete cascade,
  link text not null check (link ~ '^\w{1,30}$'),
  n bigint not null default 0,
  primary key (page, link)
);
create table if not exists public.facade_notes (
  id bigint generated always as identity primary key,
  page text not null references public.facade_pages(name) on delete cascade,
  who text not null check (char_length(who) between 1 and 30),
  words text not null check (char_length(words) between 1 and 200),
  mark text not null default '' check (char_length(mark) <= 16),
  ok boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists facade_notes_page on public.facade_notes(page, ok, id desc);
-- Only for the spam limit: a scrambled network address, kept for one day at most
create table if not exists public.facade_signs (who text not null, page text not null, at timestamptz not null default now());
create index if not exists facade_signs_who on public.facade_signs(who, at);
create index if not exists facade_signs_at on public.facade_signs(at);
create table if not exists public.facade_salt (one boolean primary key default true check (one), salt text not null default gen_random_uuid()::text || gen_random_uuid()::text);
insert into public.facade_salt default values on conflict do nothing;
comment on table public.facade_notes is 'Facade: guestbook notes. ok = false means the page owner hasn''t approved it, so nobody else sees it.';

alter table public.facade_clicks enable row level security;
alter table public.facade_notes enable row level security;
alter table public.facade_signs enable row level security;
alter table public.facade_salt enable row level security;
revoke all on public.facade_clicks, public.facade_notes, public.facade_signs, public.facade_salt from public, anon, authenticated;

-- One more tap on a link. Only links that are really on that page count.
create or replace function public.facade_page_hit(p_name text, p_link text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_link is null or p_link !~ '^\w{1,30}$' then return; end if;
  insert into public.facade_clicks as c (page, link, n)
    select p.name, p_link, 1 from public.facade_pages p where p.name = lower(p_name) and not p.hidden and jsonb_typeof(p.data -> 'list') = 'array'
      and exists (select 1 from jsonb_array_elements(p.data -> 'list') e where e ->> 'k' = p_link)
    on conflict (page, link) do update set n = c.n + 1;
end $$;

-- Sign a guestbook. Anyone can, and it waits for the owner.
create or replace function public.facade_page_sign(p_name text, p_who text, p_words text, p_mark text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n text := lower(trim(coalesce(p_name, ''))); w text; t text; m text; h jsonb; ip text; me text; bad text := '[\u0001-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]+';
begin
  if not exists (select 1 from public.facade_pages where name = n and not hidden and data ->> 'gb' = 'true') then return jsonb_build_object('ok', false, 'error', 'closed'); end if;
  w := left(trim(regexp_replace(coalesce(p_who, ''), bad, ' ', 'g')), 30); t := trim(regexp_replace(coalesce(p_words, ''), bad, ' ', 'g')); m := left(trim(regexp_replace(coalesce(p_mark, ''), bad, '', 'g')), 16);
  if w = '' or t = '' then return jsonb_build_object('ok', false, 'error', 'empty'); end if;
  if char_length(t) > 200 then return jsonb_build_object('ok', false, 'error', 'long'); end if;
  if (w || ' ' || t || ' ' || m) ~* '(://|www\.|[a-z0-9-]\.(com|net|org|io|gg|co|me|xyz|link|ru|tv|app|dev|info|shop|site|online|club|top|ly|cc|biz)(/|\M))' then return jsonb_build_object('ok', false, 'error', 'no_links'); end if;
  h := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  ip := coalesce(h ->> 'cf-connecting-ip', trim(split_part(h ->> 'x-forwarded-for', ',', 1)), '');
  select encode(sha256(convert_to(ip || salt, 'UTF8')), 'hex') into me from public.facade_salt;
  perform pg_advisory_xact_lock(hashtext('facade_notes'), hashtext(n));
  delete from public.facade_signs where at < now() - interval '1 day';
  if (select count(*) from public.facade_signs where who = me and page = n and at > now() - interval '1 hour') >= 3 or (select count(*) from public.facade_signs where who = me) >= 15 then return jsonb_build_object('ok', false, 'error', 'slow'); end if;
  if (select count(*) from public.facade_notes where page = n and not ok) >= 60 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  if (select count(*) from public.facade_notes where page = n) >= 400 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  insert into public.facade_signs (who, page) values (me, n);
  insert into public.facade_notes (page, who, words, mark) values (n, w, t, m);
  return jsonb_build_object('ok', true);
end $$;

-- What a visitor sees besides the page: approved notes, and the friends it lists.
create or replace function public.facade_page_more(p_name text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'notes', case when p.data ->> 'gb' = 'true' then coalesce((select jsonb_agg(jsonb_build_object('who', q.who, 'words', q.words, 'mark', q.mark, 'at', q.created_at) order by q.id desc) from (select * from public.facade_notes where page = p.name and ok order by id desc limit 60) q), '[]'::jsonb) else '[]'::jsonb end,
    'friends', coalesce((select jsonb_agg(jsonb_build_object('name', f.name, 'title', left(coalesce(nullif(f.data ->> 'title', ''), f.name), 60), 'pic', coalesce(f.data -> 'im' ->> 'mini', f.data -> 'im' ->> 'pic', '')) order by x.i)
      from (select lower(v) as v, min(i) as i from jsonb_array_elements_text(case when jsonb_typeof(p.data -> 'fr') = 'array' then p.data -> 'fr' else '[]'::jsonb end) with ordinality as e(v, i) where i <= 12 group by lower(v)) x
      join public.facade_pages f on f.name = x.v and not f.hidden), '[]'::jsonb))
  from public.facade_pages p where p.name = lower(p_name) and not p.hidden $$;

-- For the owner: taps and every note, on their own pages only.
create or replace function public.facade_page_desk() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(p.name, jsonb_build_object(
    'clicks', coalesce((select jsonb_object_agg(c.link, c.n) from public.facade_clicks c where c.page = p.name), '{}'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'who', n.who, 'words', n.words, 'mark', n.mark, 'ok', n.ok, 'at', n.created_at) order by n.ok, n.id desc) from public.facade_notes n where n.page = p.name), '[]'::jsonb))), '{}'::jsonb)
  from public.facade_pages p where p.user_id = auth.uid() $$;

-- Approve a note, take it back off, or delete it. Only on your own pages.
create or replace function public.facade_page_note(p_id bigint, p_do text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare mine boolean := exists (select 1 from public.facade_notes n join public.facade_pages p on p.name = n.page where n.id = p_id and p.user_id = auth.uid());
begin
  if not mine then return false; end if;
  if p_do = 'drop' then delete from public.facade_notes where id = p_id; elsif p_do in ('show', 'hide') then update public.facade_notes set ok = (p_do = 'show') where id = p_id; else return false; end if;
  return true;
end $$;

revoke execute on function public.facade_page_hit(text, text), public.facade_page_sign(text, text, text, text), public.facade_page_more(text) from public;
revoke execute on function public.facade_page_desk(), public.facade_page_note(bigint, text) from public, anon;
grant execute on function public.facade_page_hit(text, text), public.facade_page_sign(text, text, text, text), public.facade_page_more(text) to anon, authenticated;
grant execute on function public.facade_page_desk(), public.facade_page_note(bigint, text) to authenticated;
commit;
