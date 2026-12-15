# FitnessTogether security (accounts and roles)

Owners: supabase-auth-engineer (auth, RLS), tech-lead (app), legal-compliance-advisor (veto on
privacy). Status: design, 2026-12-15. Not built. Decisions: D-004, D-005, D-006, D-007, D-008.

## Keys and secrets
| Item | Where it lives | In the browser? |
|---|---|---|
| Supabase project URL | Netlify env `SUPABASE_URL` / build env | yes |
| Supabase **publishable** key (`sb_publishable_...`) | Netlify env `SUPABASE_PUBLISHABLE_KEY` | yes (safe because of RLS) |
| Supabase **secret** key | **nowhere** (D-008) | never |
| Google OAuth client secret | Supabase Auth → Providers → Google only | never |
| SMTP credentials | Supabase Auth settings only | never |
| YouTube Data API key | Owner's own environment / cloud network secret; never in the repo | never |
CI fails if `sb_secret`, `service_role` or `AIzaSy` appears in the repo.

## Login (D-007)
- Email + password with email confirmation, leaked-password protection, min length 10.
- Forgot password: emailed link → `PASSWORD_RECOVERY` → set new password. The message never
  says whether an account exists.
- Continue with Google via Supabase OAuth; redirect URLs on the allow list only.
- Age gate before both methods; under-13 cannot create an account.
- Owner (`super_admin`) uses TOTP MFA; owner functions require `aal2`.

## Roles and RLS
- `public.profiles.role`: `user` (default, set by trigger) or `super_admin` (set by hand in
  the SQL editor). No API path can change it: column-level grant + `protect_role` trigger.
- Every table: RLS on, `revoke all from anon, authenticated`, narrowest grants, policies on
  `(select auth.uid())`. Owner-wide reads go through security-definer functions that check
  `is_super_admin()`.
- Tests: `docs/knowledge/supabase-auth/examples/test/run.sh` (14 cases, passing).

## Netlify Functions
- Every function starts with `requireRole(request, { role })`: bearer token → Supabase Auth
  `/auth/v1/user` → role from `profiles` using the caller's token → 401 / 403 / continue.
- Owner-only (`super_admin`): dashboard data, video and catalogue **Approve**, any future
  Agents/chat page. The page hides owner links for others, but the server check is the
  protection.
- Responses carry `cache-control: no-store`; errors never echo tokens.
- Tests: `node --test docs/knowledge/supabase-auth/examples/netlify/require-role.test.mjs` (10, passing).

## Top risks
1. **Role escalation** → column grant + trigger + tests T3/T8; promotion only by hand.
2. **A function forgets the check** → shared `requireRole` wrapper; CI lists functions not
   importing it.
3. **Account takeover of the owner** → MFA (aal2) on owner functions, leaked-password check,
   Google account protections.
