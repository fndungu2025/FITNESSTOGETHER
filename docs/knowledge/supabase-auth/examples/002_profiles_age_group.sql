-- FitnessTogether: age group on profiles (legal-compliance-advisor answer in
-- supabase-auth-engineer-01; D-004, D-007). Owner: supabase-auth-engineer.
-- Stores ONLY the age group (TEEN / A18 / A40 / S60). The birth month/year never leaves the
-- device. Run after 001 profiles_roles. Tests: docs/knowledge/supabase-auth/examples/test/run.sh
-- Sources: docs/knowledge/supabase-auth/sources.md (managing-user-data, RLS, column privileges).

alter table public.profiles
  add column age_group text check (age_group in ('TEEN', 'A18', 'A40', 'S60'));

comment on column public.profiles.age_group is
  'Age band from the on-device age gate. Set once via set_my_age_group() or from sign-up '
  'metadata; never the birth date. Changes after that are done by hand in the SQL editor.';

-- No column grant: API roles still may update display_name only (see 001).

-- New users: copy age_group from email sign-up metadata when it is a valid value. Google
-- sign-ups arrive without it (null) and are sent to the age gate by the app. Nothing else from
-- raw_user_meta_data is copied: no Google name or picture into display_name, never the role.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  g text := new.raw_user_meta_data ->> 'age_group';
begin
  insert into public.profiles (id, age_group)
  values (new.id, case when g in ('TEEN', 'A18', 'A40', 'S60') then g end);
  return new;
end $$;

-- Second lock on role AND age_group: API roles can never change them directly, even if a
-- later grant is widened by mistake.
create or replace function public.protect_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.role is distinct from old.role then
      raise exception 'role cannot be changed' using errcode = '42501';
    end if;
    if new.age_group is distinct from old.age_group then
      raise exception 'age group cannot be changed here' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

-- The signed-in user sets their own age group once (after Continue with Google, or for an
-- account that has none). Same value again = ok; a different value = refused.
create function public.set_my_age_group(p_age_group text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  cur text;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if p_age_group is null or p_age_group not in ('TEEN', 'A18', 'A40', 'S60') then
    raise exception 'invalid age group' using errcode = '22023';
  end if;
  select age_group into cur from public.profiles where id = uid for update;
  if not found then
    raise exception 'no profile' using errcode = '42501';
  end if;
  if cur is null then
    update public.profiles set age_group = p_age_group where id = uid;
  elsif cur <> p_age_group then
    raise exception 'age group already set' using errcode = '42501';
  end if;
end $$;

revoke execute on function public.set_my_age_group(text), public.handle_new_user(),
  public.protect_role() from public, anon, authenticated;
grant execute on function public.set_my_age_group(text) to authenticated;
