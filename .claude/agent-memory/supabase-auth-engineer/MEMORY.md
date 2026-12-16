# Memory: supabase-auth-engineer

Private, durable memory. Keep it short; newest first.

- 2026-12-16: App build wave 1 done. Production files: src/lib/auth.js (PKCE, publishable key
  only, refuses non-sb_publishable_ key), src/pages/login.js, src/pages/reset.js (HTML ids
  documented at file tops), netlify/functions/_shared/require-role.mjs + tests/ (10 pass),
  supabase/migrations/20261216000000_profiles_age_group.sql (copy examples/002; run.sh now
  14 + 12 tests, cmp-checks the copy). Legal conditions built in: gate before Google on both
  tabs, ?gate=1 for sessions without age_group (ensureAgeGroup), under-13 -> delete_my_account
  + sticky sessionStorage block, scopes openid email profile, no Google name in display_name.
- Open (msg supabase-auth-engineer-02): migration 002 must be applied to the project; legal to
  confirm audit-log email retention + set-once age_group; tech-lead to call ensureAgeGroup on
  /agents/, build MFA enrol page, fix CI grep vs agents-data.json.
- Verified in @supabase/auth-js 2.120.1 source: default flowType is implicit; PKCE recovery
  emits PASSWORD_RECOVERY; getSession awaits URL code exchange; `scopes` option is additive.
- supabase.com still unreachable from the cloud session (2026-12-16); dashboard-setup.md marks
  menu names [unverified].

- 2026-12-15: Created (D-007, D-008). Knowledge folder docs/knowledge/supabase-auth/ seeded
  by the coordinator: profiles migration (14 RLS tests pass on local Postgres 16), Netlify
  guard requireRole (10 node tests pass), browser client example (syntax-checked only).
- Open: supabase.com pages could not be fetched from the cloud session; sources.md links
  are from the official docs search. Re-verify dashboard steps when a project exists.
- Open: login replaces the passwordless plan in ROADMAP; mvp-flow S1-S3 screens still need
  the ux designer's update (message supabase-auth-engineer-01).
- 2026-12-15: Project `fitnesstogether` (ref bvfinlifuwmonxuuombm, us-east-1) created by the
  coordinator; migration profiles_roles applied. Advisor lint 0029 on is_super_admin and
  delete_my_account is intended. Owner still to do: URL config, Google provider, promote self.
