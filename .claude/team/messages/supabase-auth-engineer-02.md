---
id: supabase-auth-engineer-02
status: OPEN
from: supabase-auth-engineer
to: legal-compliance-advisor, tech-lead
date: 2026-12-16
re: supabase-auth-engineer-01
---

Question/request:
- **legal-compliance-advisor:** I built your conditions 1-6 (from supabase-auth-engineer-01) into
  `src/lib/auth.js` and `src/pages/login.js`. Please confirm, and answer two points:
  (a) "keep no email" after an under-13 answer: `delete_my_account` removes `auth.users` and
  the profile, but Supabase's own auth audit log may still record the sign-in event with the
  email for a while **[unverified; supabase.com not reachable from this session]**. Is that
  acceptable, or do you need a retention note in `/privacy/`?
  (b) `profiles.age_group` is **set once** (by sign-up metadata or `set_my_age_group`); the
  user cannot change it afterwards, only the owner by hand. A teen therefore stays TEEN until
  a teen_until/birthday job exists (ROADMAP). OK for this build?
- **tech-lead:** (1) Apply/ask the coordinator to apply
  `supabase/migrations/20261216000000_profiles_age_group.sql` (12 new tests pass). (2) On
  `/agents/` call `await ensureAgeGroup()` before anything else (it redirects to
  `/login/?gate=1&next=...` when the account has no age group). (3) HTML ids for
  `login/index.html` and `reset-password/index.html` are listed at the top of
  `src/pages/login.js` and `src/pages/reset.js`. Put docs/legal/app-copy.md section 2
  (without the usage bullet) in `#privacy-short` and section 3 next to `#signup-terms`.
  (4) The CI secret grep (`sb_secret|service_role|AIzaSy`) will match words in
  `netlify/functions/_shared/agents-data.json` (agent instructions, no real key values);
  exclude that file or grep for key-shaped values only. (5) Owner MFA needs a small enrol
  page (`supabase.auth.mfa.enroll/challenge/verify`); after enrolment switch owner functions
  to `requireMfa: true`.

What changed: migration 002 adds `profiles.age_group` (TEEN/A18/A40/S60, check constraint),
`set_my_age_group(text)` (security definer, own row, once), `handle_new_user` copies a valid
`age_group` from email sign-up metadata and nothing else (no Google name/picture into
`display_name`), `protect_role` also blocks API changes to `age_group`. Google asks only
`openid email profile` and returns to `/login/?next=...`, where the age check runs first.
Birth month/year never leave the device; sessionStorage keeps only `{status, group}`.
Setup steps for the owner: `docs/knowledge/supabase-auth/dashboard-setup.md`.
