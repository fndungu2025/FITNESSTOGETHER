\set ON_ERROR_STOP on
-- Tests for 002_profiles_age_group.sql (run after rls_test.sql). 12 cases.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000c1', 'c1@example.test', '{"age_group":"A18"}'),
  ('00000000-0000-0000-0000-0000000000c2', 'c2@example.test', '{"age_group":"X"}'),
  ('00000000-0000-0000-0000-0000000000c3', 'c3@example.test',
   '{"name":"Google Name","full_name":"Google Name","picture":"https://x/p.png","email":"c3@example.test"}'),
  ('00000000-0000-0000-0000-0000000000c4', 'c4@example.test', '{"role":"super_admin","age_group":"TEEN"}');

do $$ begin assert (select age_group from public.profiles where id = '00000000-0000-0000-0000-0000000000c1') = 'A18',
  'A1 sign-up metadata sets a valid age group'; end $$;
do $$ begin assert (select age_group from public.profiles where id = '00000000-0000-0000-0000-0000000000c2') is null,
  'A2 invalid metadata value is ignored'; end $$;
do $$ begin assert (select age_group is null and display_name is null from public.profiles
  where id = '00000000-0000-0000-0000-0000000000c3'),
  'A3 Google sign-up: no age group, Google name not copied to display_name'; end $$;
do $$ begin assert (select role = 'user' and age_group = 'TEEN' from public.profiles
  where id = '00000000-0000-0000-0000-0000000000c4'), 'A4 metadata can never set role'; end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c3';
do $$ begin
  update public.profiles set age_group = 'A18';
  raise exception 'A5 FAILED: direct age_group update allowed';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.set_my_age_group('ZZ');
  raise exception 'A6 FAILED: invalid value accepted';
exception when invalid_parameter_value then null; end $$;
select public.set_my_age_group('TEEN');
do $$ begin assert (select age_group from public.profiles) = 'TEEN', 'A7 set own age group once'; end $$;
select public.set_my_age_group('TEEN');  -- A8 same value again is fine
do $$ begin
  perform public.set_my_age_group('A18');
  raise exception 'A9 FAILED: age group changed after it was set';
exception when insufficient_privilege then null; end $$;
reset role;
do $$ begin assert (select age_group from public.profiles where id = '00000000-0000-0000-0000-0000000000c2') is null,
  'A10 set_my_age_group touched only the caller row'; end $$;

grant update (age_group) on public.profiles to authenticated;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c2';
do $$ begin
  update public.profiles set age_group = 'A40';
  raise exception 'A11 FAILED: trigger did not block';
exception when insufficient_privilege then null; end $$;
reset role;
revoke update (age_group) on public.profiles from authenticated;

set role anon;
do $$ begin
  perform public.set_my_age_group('A18');
  raise exception 'A12 FAILED: anon can call set_my_age_group';
exception when insufficient_privilege then null; end $$;
reset role;
do $$ begin assert not exists (select 1 from information_schema.columns where table_schema = 'public'
  and table_name = 'profiles' and column_name ~ 'birth'), 'A12b no birth date column'; end $$;
select 'ALL 12 AGE-GROUP TESTS PASSED' as result;
