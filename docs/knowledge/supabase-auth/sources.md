# Sources: Supabase Auth knowledge (checked 2026-12-15)

Located through the Supabase docs search (official supabase.com/docs). Pages were not fetched
in full from this environment (supabase.com is not on the network allowlist), so wording below
is our summary; re-read the page before relying on a detail. `[V]` = behaviour verified locally
by a test in `examples/`.

| Topic | Official page |
|---|---|
| Email + password sign up / sign in | https://supabase.com/docs/guides/auth/passwords |
| `signUp` | https://supabase.com/docs/reference/javascript/auth-signup |
| `signInWithPassword` | https://supabase.com/docs/reference/javascript/auth-signinwithpassword |
| `signOut` | https://supabase.com/docs/reference/javascript/auth-signout |
| `resetPasswordForEmail` | https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail |
| `updateUser` | https://supabase.com/docs/reference/javascript/auth-updateuser |
| `onAuthStateChange` (PASSWORD_RECOVERY) | https://supabase.com/docs/reference/javascript/auth-onauthstatechange |
| Sign in with Google | https://supabase.com/docs/guides/auth/social-sign-in/auth-google |
| `signInWithOAuth` | https://supabase.com/docs/reference/javascript/auth-signinwithoauth |
| Redirect URLs allow list | https://supabase.com/docs/guides/auth/redirect-urls |
| Row level security | https://supabase.com/docs/guides/database/postgres/row-level-security |
| User management (profiles + trigger) | https://supabase.com/docs/guides/auth/managing-user-data |
| API keys (publishable vs secret) | https://supabase.com/docs/guides/getting-started/api-keys |
| JWT signing keys | https://supabase.com/docs/guides/auth/signing-keys |
| `getUser` / `getClaims` | https://supabase.com/docs/reference/javascript/auth-getuser , https://supabase.com/docs/reference/javascript/auth-getclaims |
| MFA (aal2) | https://supabase.com/docs/guides/auth/auth-mfa |
| Google: create OAuth client | https://developers.google.com/identity/protocols/oauth2/web-server |
| Postgres column privileges (GRANT UPDATE (col)) | https://www.postgresql.org/docs/16/sql-grant.html |
| Auth error codes (`invalid_credentials`, `weak_password`, rate limits) | https://supabase.com/docs/guides/auth/debugging/error-codes (not fetched; codes checked in auth-js 2.120.1 `error-codes.d.ts`) |
| PKCE flow | https://supabase.com/docs/guides/auth/sessions/pkce-flow (not fetched; behaviour read in auth-js 2.120.1 source) |
