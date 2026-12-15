-- FitnessTogether: profiles table + roles + row level security.
-- Run in the Supabase SQL editor (or as a migration). Uses only auth.uid(); needs no secret key.
-- Sources: see ../sources.md (user-management, RLS, column privileges, auth triggers).

create type public.app_role as enum ('user', 'super_admin');

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  role         public.app_role not null default 'user',
  display_name text check (char_length(display_name) <= 60),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Table privileges: API roles may read, and may update display_name only. No insert, no delete,
-- and no update of role: the column grant alone makes "update role" fail with permission denied.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "profiles: read own row" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "profiles: update own row" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Second lock: even if someone later widens the column grant, a role change made through
-- the API (anon/authenticated) is rejected. Promotion is done only in the SQL editor.
create function public.protect_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role and current_user in ('anon', 'authenticated') then
    raise exception 'role cannot be changed' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_role();

-- Every new auth user (email+password or Google) gets a profile with role 'user'.
-- Nothing from raw_user_meta_data is trusted for the role.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role check usable in other policies and by Netlify Functions (rpc is_super_admin).
create function public.is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'super_admin'
  );
$$;

-- Self-service account deletion without the secret key (D-008).
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = (select auth.uid());
end $$;

revoke execute on function public.is_super_admin(), public.delete_my_account(),
  public.handle_new_user(), public.protect_role() from public, anon, authenticated;
grant execute on function public.is_super_admin(), public.delete_my_account() to authenticated;

-- Promote the owner (run once, by hand, in the SQL editor; never from the app):
--   update public.profiles set role = 'super_admin' where id = '<owner auth.users id>';
