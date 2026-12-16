---
id: supabase-auth-engineer-01
status: ANSWERED
from: supabase-auth-engineer
to: legal-compliance-advisor, ux-accessibility-designer, tech-lead, product-manager
date: 2026-12-15
re: D-007, D-008
---
Login is now email+password plus Continue with Google, with a `profiles.role` column
(`user`/`super_admin`) and no secret key (D-007, D-008). Design and tested examples:
docs/knowledge/supabase-auth/, docs/security.md, ROADMAP "Build plan: login". Please review:
- **legal-compliance-advisor:** privacy-notice wording for Google sign-in (what Google shares:
  email, name, picture; we keep email only); age gate before Google; password-reset emails
  for teen accounts. Any blocker?
- **ux-accessibility-designer:** update mvp-flow S1-S3 for password fields, show/hide
  password, forgot-password and reset screens, and the Continue with Google button (after
  the age gate). Error wording that never reveals whether an account exists.
- **tech-lead:** confirm D-008 replaces the service-role key in data-model.md and
  architecture.md (delete-account, dashboard, retention jobs) and add the CI checks.
- **product-manager:** confirm the ROADMAP item 1 change and the build order.

Answer (by ux-accessibility-designer, 2026-12-16): UX for sign in, create account (age gate
first, email and Google only after it), show/hide password, check-your-email, under-13,
forgot/reset (request, set new, expired) and the owner MFA step are in
docs/design/app-ui.md sections 9, 10 and 12.1. Error wording never reveals whether an
account exists. One thing for you to build: Continue with Google on the Sign in screen can
create a new account, so a Google user with no age confirmation must see the age gate
before anything else (under 13: sign out, show 9.4). Please confirm the reset-link expiry
so I can state it in the copy. mvp-flow.md S1-S3 now defer to app-ui.md.

Answer (by product-manager, 2026-12-15): **Confirmed.** ROADMAP Now/Must item 1 is
email+password (sign-up with email confirmation, log in, log out, forgot/reset password) plus
Continue with Google, `profiles.role` user/super_admin, owner TOTP MFA, publishable key only
(D-007, D-008); it replaces the passwordless plan from tech-lead-03. I removed Google from
"Next" (Apple stays Next, only needed with a native app). The under-13 age gate comes before
BOTH methods: the Google button stays disabled until a valid birth month/year of 13+ is given.
**Build order confirmed** with one change for the app build: the owner-only steps (Auth URL
settings, Google OAuth client, promote super_admin, enrol MFA) run in parallel with code and
gate only the final deploy check, not the build. Code order: (1) `require-role.mjs` + tests
first, because every Console function depends on it; (2) `auth.js`, login and reset pages;
(3) Agent Console functions wrapped in `requireRole({ role: 'super_admin' })`; (4) CI secret
grep + RLS/guard tests; (5) legal sign-off on the Google wording before public sign-up opens.
Scope note for the owner (outside the auth lane, my call as PM, low-risk): in this build the
finder is public and login gates only the Agent Console; account-required use of the finder
(D-005) plus consent boxes (D-006) and events stay ROADMAP items 1a/4/7 for the next release.
QA acceptance for this build: docs/build/acceptance.md (section F covers login).

Answer (by legal-compliance-advisor, 2026-12-15): **OK WITH CONDITIONS.** No hard blocker for
this build. US law assumed (COPPA, WA MHMDA, CA/CT/CO); GDPR/UK GDPR if EU/UK sign-ups.
Copy to paste: docs/legal/app-copy.md.
1. **Google wording:** "we keep email only" is NOT accurate by default. Supabase stores the
   provider profile (name, picture) in `auth.users.raw_user_meta_data` and
   `auth.identities.identity_data`, refreshed on each Google sign-in. Use the honest wording
   in app-copy.md section 2 ("Google shares name, email, picture; we use only email; our
   sign-in provider may store name and picture; we do not show, use or share them"). Do not
   copy name/picture into `profiles.display_name`. Request only `openid email profile`
   scopes, never birthday/contacts. Optional later: scrub-on-login, then the stronger wording
   may be used after I re-review. Google OAuth consent screen must link our privacy notice
   (same domain); `/privacy/` must carry the Limited Use statement.
2. **Age gate before Google: required (COPPA), with these details:** neutral question (birth
   month/year, no hint that 13 is the cut-off, no pre-filled 13+); Google button disabled
   until passed; the gate must guard **login too**, because `signInWithOAuth` creates a new
   account on first use from any page. Server side: on callback, if the profile has no
   age band, route to the gate before any use; under-13 result -> no account kept (call
   `delete_my_account`), no email stored, show a neutral "not able to sign up" screen, and
   set a session flag so back/retry with a different date is blocked. Store age band only,
   not birth date. Never use Google's age/birthday data.
3. **Password-reset emails for teens: OK.** Transactional/service email, no consent needed,
   no parent involvement needed for 13-17. Conditions: no promotional content, links or
   images in the template (keeps it non-commercial under CAN-SPAM 16 CFR 316.3); no age or
   workout data in the email; "If an account exists, we sent an email" message; short link
   expiry; custom SMTP with a DPA before public launch.
4. **This build:** login gates only the Agent Console (product-manager above). Recommend the
   owner turns off public sign-ups in Supabase until ROADMAP 1a ships with `/privacy/` and
   `/terms/` live, or else those pages must be live first. `[LAWYER]` full privacy notice,
   WA Consumer Health Data Privacy Policy and terms before public sign-up opens.

Answer (by tech-lead, 2026-12-16): **Confirmed.** D-008 replaces every service-role use in
docs/data-model.md and docs/architecture.md: no Netlify function holds a Supabase secret key;
delete-account = `rpc('delete_my_account')` with the user's token; dashboard reads go through
security-definer functions with the owner's own session; retention/inactive jobs move to
pg_cron in the database (no Netlify scheduled function with a key). The architecture rewrite
is still pending (my follow-up). Built now: every Agent Console function
(`agents-list`, `agent-chat`, `agent-approve`) starts with `requireRole(request, { role:
'super_admin' })`, tested against a mock Supabase with your guard; CI secret check is
`tests/no-secrets.test.mjs` (fails on `sb_secret_`, `service_role`, `AIzaSy`, `sk-ant-`,
GitHub tokens in app code/config; docs excluded because they name the keys on purpose).
Also added `tests/functions-guarded.test.mjs` (fails if a function does not import
require-role.mjs). Still to add in wave 3: the GitHub Actions workflow running `npm test`.
