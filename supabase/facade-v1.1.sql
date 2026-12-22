-- Facade sync, v1.1. Runs on the Nexus backend. Adds only: touches no existing Nexus table.
-- One row per saved Facade profile. Only its owner can read or change it.
create table if not exists public.facade_profiles (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  profile_id text not null check (profile_id ~ '^[a-z0-9]{6,40}$'),
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) < 600000),
  rev bigint not null default 1,
  deleted boolean not null default false,
  device text not null default '' check (length(device) <= 60),
  updated_at timestamptz not null default now(),
  primary key (user_id, profile_id)
);
comment on table public.facade_profiles is 'Facade: synced profiles, one row each. Owner-only via RLS. Photos are not in here.';
alter table public.facade_profiles enable row level security;
drop policy if exists facade_profiles_own_select on public.facade_profiles;
drop policy if exists facade_profiles_own_insert on public.facade_profiles;
drop policy if exists facade_profiles_own_update on public.facade_profiles;
drop policy if exists facade_profiles_own_delete on public.facade_profiles;
create policy facade_profiles_own_select on public.facade_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy facade_profiles_own_insert on public.facade_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy facade_profiles_own_update on public.facade_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy facade_profiles_own_delete on public.facade_profiles for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.facade_profiles from anon;
grant select, insert, update, delete on public.facade_profiles to authenticated;

-- Save one profile. p_base is the version this device last saw. If the saved version has moved on,
-- nothing is written and the newer row comes back so the app can keep both.
create or replace function public.facade_push(p_id text, p_data jsonb, p_base bigint, p_deleted boolean default false, p_device text default '')
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare r public.facade_profiles; me uuid := auth.uid();
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    return jsonb_build_object('ok', false, 'error', 'sign_in'); end if;
  select * into r from public.facade_profiles where user_id = me and profile_id = p_id for update;
  if found then
    if r.rev <> coalesce(p_base, 0) then return jsonb_build_object('ok', false, 'error', 'conflict', 'row', to_jsonb(r) - 'user_id'); end if;
    update public.facade_profiles set data = case when p_deleted then '{}'::jsonb else p_data end, deleted = p_deleted,
      rev = r.rev + 1, device = left(coalesce(p_device, ''), 60), updated_at = now()
      where user_id = me and profile_id = p_id returning * into r;
  else
    if (select count(*) from public.facade_profiles where user_id = me and not deleted) >= 60 then
      return jsonb_build_object('ok', false, 'error', 'too_many'); end if;
    insert into public.facade_profiles (user_id, profile_id, data, deleted, device)
      values (me, p_id, case when p_deleted then '{}'::jsonb else p_data end, p_deleted, left(coalesce(p_device, ''), 60))
      on conflict (user_id, profile_id) do nothing returning * into r;
    if r.profile_id is null then return jsonb_build_object('ok', false, 'error', 'retry'); end if;
  end if;
  return jsonb_build_object('ok', true, 'rev', r.rev, 'updated_at', r.updated_at);
end $$;
revoke execute on function public.facade_push(text, jsonb, bigint, boolean, text) from public, anon;
grant execute on function public.facade_push(text, jsonb, bigint, boolean, text) to authenticated;

-- Photos: private, only used when someone turns off "Keep photos on this device".
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('facade-photos', 'facade-photos', false, 1048576, array['image/jpeg']) on conflict (id) do nothing;
create or replace function public.facade_photo_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
    and (select count(*) from storage.objects where bucket_id = 'facade-photos' and name like auth.uid()::text || '/%') < 200 $$;
revoke execute on function public.facade_photo_room() from public, anon;
grant execute on function public.facade_photo_room() to authenticated;
drop policy if exists facade_photos_select on storage.objects;
drop policy if exists facade_photos_insert on storage.objects;
drop policy if exists facade_photos_delete on storage.objects;
create policy facade_photos_select on storage.objects for select to authenticated using (bucket_id = 'facade-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy facade_photos_insert on storage.objects for insert to authenticated with check (bucket_id = 'facade-photos' and (storage.foldername(name))[1] = (select auth.uid())::text and public.facade_photo_room());
create policy facade_photos_delete on storage.objects for delete to authenticated using (bucket_id = 'facade-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
