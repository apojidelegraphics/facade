-- Facade public link pages, v1.7. Adds only: one table and four functions. Touches no existing table, bucket or policy.
create table if not exists public.facade_pages (
  name text primary key check (name ~ '^[a-z0-9][a-z0-9_-]{1,23}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 700000),
  views bigint not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.facade_pages is 'Facade: public link pages. No direct access; only the facade_page_* functions. Set hidden = true to take a page down.';
create index if not exists facade_pages_user on public.facade_pages(user_id);
alter table public.facade_pages enable row level security;
revoke all on public.facade_pages from public, anon, authenticated;

-- Publish a page, or update your own. Up to 3 names per account.
create or replace function public.facade_page_save(p_name text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n text := lower(trim(coalesce(p_name, ''))); o uuid;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return jsonb_build_object('ok', false, 'error', 'sign_in'); end if;
  if n !~ '^[a-z0-9][a-z0-9_-]{1,23}$' then return jsonb_build_object('ok', false, 'error', 'bad_name'); end if;
  if n = any (array['admin','administrator','facade','nexus','apoji','apojidelegraphics','support','help','mod','moderator','staff','official','security','login','signin','account','api','www','root','system','discord','instagram','tiktok','youtube','snapchat','facebook','spotify','github']) then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) >= 700000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  perform pg_advisory_xact_lock(hashtext('facade_pages'), hashtext(me::text));
  select user_id into o from public.facade_pages where name = n;
  if o is not null and o <> me then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  if o is null and (select count(*) from public.facade_pages where user_id = me) >= 3 then return jsonb_build_object('ok', false, 'error', 'too_many'); end if;
  insert into public.facade_pages as t (name, user_id, data) values (n, me, p_data)
    on conflict (name) do update set data = excluded.data, updated_at = now() where t.user_id = me;
  if not found then return jsonb_build_object('ok', false, 'error', 'taken'); end if;
  return jsonb_build_object('ok', true, 'name', n);
end $$;

-- Open one page by its exact name. Never says who made it.
create or replace function public.facade_page_get(p_name text, p_count boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if p_count then update public.facade_pages set views = views + 1 where name = lower(p_name) and not hidden; end if;
  select data, views into r from public.facade_pages where name = lower(p_name) and not hidden;
  if not found then return null; end if;
  return jsonb_build_object('data', r.data, 'views', r.views);
end $$;

create or replace function public.facade_page_mine() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', name, 'views', views, 'hidden', hidden, 'updated_at', updated_at) order by created_at), '[]'::jsonb) from public.facade_pages where user_id = auth.uid() $$;

create or replace function public.facade_page_drop(p_name text) returns boolean
language sql security definer set search_path = '' as $$
  with d as (delete from public.facade_pages where name = lower(p_name) and user_id = auth.uid() and not hidden returning 1) select exists (select 1 from d) $$;

revoke execute on function public.facade_page_save(text, jsonb) from public, anon;
revoke execute on function public.facade_page_mine() from public, anon;
revoke execute on function public.facade_page_drop(text) from public, anon;
revoke execute on function public.facade_page_get(text, boolean) from public;
grant execute on function public.facade_page_save(text, jsonb), public.facade_page_mine(), public.facade_page_drop(text) to authenticated;
grant execute on function public.facade_page_get(text, boolean) to anon, authenticated;
