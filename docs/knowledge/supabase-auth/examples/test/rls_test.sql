\set ON_ERROR_STOP on
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

do $$ begin assert (select count(*) from public.profiles where role = 'user') = 2, 'T1 trigger makes user profiles'; end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
do $$ begin assert (select count(*) from public.profiles) = 1, 'T2 reads only own row'; end $$;
do $$ begin
  update public.profiles set role = 'super_admin';
  raise exception 'T3 FAILED: role update allowed';
exception when insufficient_privilege then null; end $$;
update public.profiles set display_name = 'Alex';
do $$ begin assert (select display_name from public.profiles) = 'Alex', 'T4 can edit own name'; end $$;
do $$ declare n int; begin
  update public.profiles set display_name = 'x' where id = '00000000-0000-0000-0000-00000000000b';
  get diagnostics n = row_count; assert n = 0, 'T5 cannot edit other row';
end $$;
do $$ begin assert not public.is_super_admin(), 'T6 user is not super_admin'; end $$;
do $$ begin
  insert into public.profiles (id) values (gen_random_uuid());
  raise exception 'T7 FAILED: insert allowed';
exception when insufficient_privilege then null; end $$;
reset role;

-- Even with a widened grant, the trigger blocks API role changes.
grant update (role) on public.profiles to authenticated;
set role authenticated;
do $$ begin
  update public.profiles set role = 'super_admin';
  raise exception 'T8 FAILED: trigger did not block';
exception when insufficient_privilege then null; end $$;
reset role;
revoke update (role) on public.profiles from authenticated;

update public.profiles set role = 'super_admin' where id = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
do $$ begin assert public.is_super_admin(), 'T9 promoted owner is super_admin'; end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin assert not public.is_super_admin(), 'T10 B still user'; end $$;
do $$ begin assert (select count(*) from public.profiles) = 1, 'T11 B cannot see owner row'; end $$;
select public.delete_my_account();
reset role;
do $$ begin assert not exists (select 1 from auth.users where email = 'b@example.test')
  and not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000b'),
  'T12 delete_my_account removes user and profile'; end $$;

set role anon;
do $$ begin
  perform 1 from public.profiles;
  raise exception 'T13 FAILED: anon can read';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.is_super_admin();
  raise exception 'T14 FAILED: anon can call is_super_admin';
exception when insufficient_privilege then null; end $$;
reset role;
select 'ALL 14 RLS TESTS PASSED' as result;
