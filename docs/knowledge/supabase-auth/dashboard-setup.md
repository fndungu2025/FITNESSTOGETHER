# Supabase + Google setup for FitnessTogether (owner steps)

Owner: supabase-auth-engineer, 2026-12-16. The tech-lead turns this into the `/guide/` page.
Project: `fitnesstogether`, ref `bvfinlifuwmonxuuombm`, URL `https://bvfinlifuwmonxuuombm.supabase.co`.
Never paste a secret key, Google client secret or password into the repo, a chat or a message
file. Menu names are from the Supabase docs as summarised in `sources.md`; supabase.com could
not be opened from the build session, so **[unverified]** marks names to check on screen.

## 1. Database (done by the coordinator)
1. `001 profiles_roles` is applied.
2. Apply `supabase/migrations/20261216000000_profiles_age_group.sql` (adds `profiles.age_group`,
   `set_my_age_group()`, updated `handle_new_user` and `protect_role`). Tested: 14 + 12 cases
   with `bash docs/knowledge/supabase-auth/examples/test/run.sh`.

## 2. URL configuration
Dashboard → Authentication → URL Configuration **[unverified name]**
- **Site URL:** `https://fitnesstogether.netlify.app`
- **Redirect URLs** (add each):
  - `https://fitnesstogether.netlify.app/**`
  - `http://localhost:8888/**` (local `netlify dev`)
  - optional, for Netlify deploy previews: `https://deploy-preview-*--fitnesstogether.netlify.app/**`
The app sends people back to `/login/?confirmed=1` (email confirmation), `/login/?next=...`
(Google) and `/reset-password/` (password reset). Source: redirect-urls page.

## 3. Email + password
Dashboard → Authentication → Sign In / Providers → Email **[unverified name]**
1. Email provider: on. **Confirm email: on.**
2. Minimum password length: **10**. Turn on **leaked password protection** if your plan has it
   **[unverified: may need a paid plan]**.
3. Emails (Authentication → Emails / Templates): keep the confirm-signup and reset-password
   templates plain (legal: no promotional text, links or images; no age or workout data).
   Before public launch: custom SMTP with a data processing agreement (the built-in sender is
   for testing and has low limits).

## 4. Google sign-in
**Google Cloud Console** (https://console.cloud.google.com):
1. Create or pick a project → APIs & Services → **OAuth consent screen** (Google Auth
   Platform → Branding): app name FitnessTogether, support email, app home page
   `https://fitnesstogether.netlify.app`, privacy policy `https://fitnesstogether.netlify.app/privacy/`,
   terms `https://fitnesstogether.netlify.app/terms/`, authorized domain `fitnesstogether.netlify.app`
   **[unverified: netlify.app subdomains may need domain verification; a custom domain avoids this]**.
2. Data access / scopes: only `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
   Never birthday, contacts, calendar or Drive (legal).
3. Credentials → Create credentials → **OAuth client ID** → type **Web application**.
   - Authorized JavaScript origins: `https://fitnesstogether.netlify.app`, `http://localhost:8888`
   - Authorized redirect URI: **`https://bvfinlifuwmonxuuombm.supabase.co/auth/v1/callback`**
4. Copy the client ID and client secret (keep the secret out of everything except step 5).
5. Publish the consent screen (Testing mode only lets listed test users in).

**Supabase:** Dashboard → Authentication → Sign In / Providers → **Google**: enable, paste the
client ID and client secret, save. The Google secret lives only in Supabase.
Source: auth-google and Google oauth2/web-server pages.

## 5. Netlify environment variables
Site settings → Environment variables (values from Supabase → Project Settings → API Keys):
- `VITE_SUPABASE_URL` and `SUPABASE_URL` = `https://bvfinlifuwmonxuuombm.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_PUBLISHABLE_KEY` = the `sb_publishable_...` key
- **Never** add the secret key (`sb_secret_...` / service_role) anywhere (D-008).

## 6. Make yourself super_admin
1. Open the site → Log in → create your account (email+password or Google) and finish the
   age question.
2. Supabase → SQL Editor, run (put your own email in place of the placeholder):
   ```sql
   update public.profiles set role = 'super_admin'
   where id = (select id from auth.users where email = 'YOUR-EMAIL-HERE');
   select p.role, p.age_group from public.profiles p
   join auth.users u on u.id = p.id where u.email = 'YOUR-EMAIL-HERE';
   ```
   The second query must show `super_admin`. The app can never do this itself.
3. Log out and in again; `/agents/` now opens.

## 7. Turn off public sign-ups for now (legal recommendation)
After step 6, until `/privacy/` and `/terms/` are live (ROADMAP 1a): Authentication → Sign In /
Providers → turn off **Allow new users to sign up** **[unverified name]**. Existing accounts
(yours) still log in, including with Google.

## 8. MFA for the owner (next step)
1. Authentication → Multi-Factor: TOTP on (on by default **[unverified]**).
2. Enrol an authenticator app for the owner account (needs a small enrol page using
   `supabase.auth.mfa.enroll/challenge/verify`; not built yet, handed to tech-lead).
3. Then switch owner functions to `requireRole(request, { role: 'super_admin', requireMfa: true })`.
Source: auth-mfa page.

## 9. Check it works
- Sign up with a test email → confirmation email → link opens `/login/?confirmed=1` → log in.
- Forgot password → email → `/reset-password/` → new password works.
- Continue with Google is greyed out until the birth month/year question is answered.
- A normal account gets 403 from every `/.netlify/functions/*` owner function; yours gets 200.
