-- Facade view-only links, v1.3. Adds only: touches no existing table, bucket or policy.
create table if not exists public.facade_links (
  id text primary key check (id ~ '^[a-f0-9]{32}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_id text not null check (profile_id ~ '^[a-z0-9]{6,40}$'),
  title text not null default '' check (length(title) <= 80),
  apps text[] not null check (cardinality(apps) between 1 and 5 and apps <@ array['ig','tt','sc','dc','x']),
  data jsonb not null check (octet_length(data::text) < 300000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null
);
comment on table public.facade_links is 'Facade: view-only links. Owners list and delete their own; anyone with the full id can read one through facade_link_get.';
create index if not exists facade_links_user on public.facade_links(user_id);
alter table public.facade_links enable row level security;
revoke all on public.facade_links from public, anon, authenticated;
grant select, delete on public.facade_links to authenticated;
drop policy if exists facade_links_own_select on public.facade_links;
drop policy if exists facade_links_own_delete on public.facade_links;
create policy facade_links_own_select on public.facade_links for select to authenticated using ((select auth.uid()) = user_id);
create policy facade_links_own_delete on public.facade_links for delete to authenticated using ((select auth.uid()) = user_id);

-- Make a link, or update one you own when p_id is given. At most 10 per account, at most 30 days.
create or replace function public.facade_link_save(p_id text, p_profile text, p_title text, p_apps text[], p_data jsonb, p_days int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text := p_id; d int := least(greatest(coalesce(p_days, 7), 1), 30); e timestamptz;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return jsonb_build_object('ok', false, 'error', 'sign_in'); end if;
  perform pg_advisory_xact_lock(hashtext('facade_links'), hashtext(me::text));
  if k is not null then
    update public.facade_links set title = left(coalesce(p_title, ''), 80), apps = p_apps, data = p_data, updated_at = now(), expires_at = now() + make_interval(days => d)
      where id = k and user_id = me returning expires_at into e;
    if e is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  else
    if (select count(*) from public.facade_links where user_id = me) >= 10 then return jsonb_build_object('ok', false, 'error', 'too_many'); end if;
    k := replace(gen_random_uuid()::text, '-', '');
    insert into public.facade_links (id, user_id, profile_id, title, apps, data, expires_at)
      values (k, me, p_profile, left(coalesce(p_title, ''), 80), p_apps, p_data, now() + make_interval(days => d)) returning expires_at into e;
  end if;
  return jsonb_build_object('ok', true, 'id', k, 'expires_at', e);
end $$;
revoke execute on function public.facade_link_save(text, text, text, text[], jsonb, int) from public, anon;
grant execute on function public.facade_link_save(text, text, text, text[], jsonb, int) to authenticated;

-- Open a link. Needs the whole id, never says who made it, and stops at the expiry.
create or replace function public.facade_link_get(p_id text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('apps', apps, 'data', data, 'expires_at', expires_at) from public.facade_links where id = p_id and expires_at > now() $$;
revoke execute on function public.facade_link_get(text) from public;
grant execute on function public.facade_link_get(text) to anon, authenticated;

-- Pictures for links. Readable by exact address only: there is no policy that lets a visitor list them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('facade-shared', 'facade-shared', true, 786432, array['image/jpeg']) on conflict (id) do nothing;
create or replace function public.facade_link_mine(p_name text, p_add boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.facade_links where id = split_part(p_name, '/', 1) and user_id = auth.uid())
    and (not p_add or (p_name ~ '^[a-f0-9]{32}/u[a-z0-9]{4,40}\.jpg$'
      and (select count(*) from storage.objects where bucket_id = 'facade-shared' and name like split_part(p_name, '/', 1) || '/%') < 80)) $$;
revoke execute on function public.facade_link_mine(text, boolean) from public, anon;
grant execute on function public.facade_link_mine(text, boolean) to authenticated;
drop policy if exists facade_shared_select on storage.objects;
drop policy if exists facade_shared_insert on storage.objects;
drop policy if exists facade_shared_delete on storage.objects;
create policy facade_shared_select on storage.objects for select to authenticated using (bucket_id = 'facade-shared' and public.facade_link_mine(name, false));
create policy facade_shared_insert on storage.objects for insert to authenticated with check (bucket_id = 'facade-shared' and public.facade_link_mine(name, true));
create policy facade_shared_delete on storage.objects for delete to authenticated using (bucket_id = 'facade-shared' and public.facade_link_mine(name, false));
