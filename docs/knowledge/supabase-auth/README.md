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
   App build: Google returns to `/login/?next=...` (age check first), confirmations to
   `/login/?confirmed=1`, resets to `/reset-password/`; allow list `https://fitnesstogether.netlify.app/**`
   and `http://localhost:8888/**` (see `dashboard-setup.md`). Scopes `openid email profile` only. Same email via password and Google links to one user when
   the email is verified.
5. **Age gate first.** Birth month/year is asked before either button works; under-13 cannot
   continue (legal, COPPA). This applies to Google too, on the log-in tab as well. Only the band
   is kept: sessionStorage `ft_age_gate`, then `profiles.age_group` (migration 002: set from
   sign-up metadata or once via `rpc('set_my_age_group')`; API can never change it after).
   A session with no age group is sent to `/login/?gate=1` (`ensureAgeGroup()`); an under-13
   answer there deletes the new account. [V] 12 tests in `examples/test/age_group_test.sql`.
11. **PKCE.** supabase-js defaults to the implicit flow; the app sets `flowType: 'pkce'`. Reset
   and confirm links then work only in the browser that asked for them. PKCE recovery emits
   `PASSWORD_RECOVERY` and `getSession()` waits for the code exchange [V: read in
   @supabase/auth-js 2.120.1 source, GoTrueClient `_initialize` / `getSession`].
12. **Production files:** `src/lib/auth.js`, `src/pages/login.js`, `src/pages/reset.js`,
   `netlify/functions/_shared/require-role.mjs`, `tests/require-role.test.mjs`,
   `supabase/migrations/20261216000000_profiles_age_group.sql` (copy: `examples/002_...`).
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
