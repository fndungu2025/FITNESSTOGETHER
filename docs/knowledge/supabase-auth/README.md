# Knowledge: Supabase Auth for FitnessTogether

Owner: `supabase-auth-engineer`. Notes with sources (`sources.md`) and tested examples
(`examples/`). Decisions: D-007 (login methods and roles), D-008 (no secret key).

## Notes
1. **Keys.** Browser and Netlify Functions use only `SUPABASE_URL` + the **publishable** key
   (`sb_publishable_...`). It is safe to expose *because* every table has RLS. The **secret**
   key (`sb_secret_...`, old name service_role) bypasses RLS and is never used (D-008).
2. **Email + password.** `signUp` (email confirmation on), `signInWithPassword`, `signOut`.
   Turn on leaked-password protection and a minimum length of 10 in Auth settings.
3. **Forgot password.** `resetPasswordForEmail(email, { redirectTo })` → user opens link →
   `PASSWORD_RECOVERY` event → `updateUser({ password })`. Always show "If an account exists,
   we sent an email" (no account enumeration).
4. **Google.** `signInWithOAuth({ provider: 'google', options: { redirectTo } })`. Setup:
   Google Cloud → OAuth client (Web) → authorized redirect URI
   `https://<ref>.supabase.co/auth/v1/callback`; paste client id + secret into Supabase →
   Auth → Providers → Google (that Google secret lives in Supabase, never in our code).
   Add `https://fitnesstogether.netlify.app/auth/callback` (and deploy-preview pattern) to the
   Supabase redirect allow list. Same email via password and Google links to one user when
   the email is verified.
5. **Age gate first.** Birth month/year is asked before either button works; under-13 cannot
   continue (legal, COPPA). This applies to Google too.
6. **Profiles + roles.** `public.profiles(id → auth.users, role default 'user')`, created by a
   trigger. RLS: read and update own row only; column grant allows `display_name` only; a
   trigger blocks any role change from API roles. `super_admin` is set by hand in the SQL
   editor. [V] 14 tests: `examples/test/run.sh`.
7. **Server check on every request.** Each Netlify Function calls `requireRole()`:
   token → `GET /auth/v1/user` (Auth server verifies it) → `profiles.role` read with the
   caller's own token → 401/403/ok. Hiding a button in the page is never the protection.
   [V] 10 tests: `node --test examples/netlify/require-role.test.mjs`.
8. **Account deletion without secret key.** `rpc('delete_my_account')`, a security-definer
   function limited to `auth.uid()`; cascades to profiles. [V] test T12.
9. **Owner MFA.** Enrol TOTP for the owner, then switch `requireMfa: true` (checks `aal2`).
10. **Not verified here:** exact dashboard menu names, Google consent-screen review time,
    rate limits, and the default email sender limits (use custom SMTP before launch).
