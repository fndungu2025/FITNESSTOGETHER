# Decision log

Write down every team decision so all agents share it. Newest at the top.

Format:
```
## D-### YYYY-MM-DD: <title>
- Decided by: <agents involved> (+ owner approval yes/no)
- Decision: ...
- Why: ...
- Affects: taxonomy section / feature / doc
```

## D-008 2026-12-15: Publishable key only; the secret key is never used
- Decided by: owner (request), supabase-auth-engineer, tech-lead
- Decision: The browser and every Netlify Function use only the Supabase project URL and the
  publishable key. The secret (service_role) key is never stored in Netlify, the repo or
  anywhere else. Work that needed it is done instead with the caller's own token plus RLS
  or security-definer functions: account deletion = `rpc('delete_my_account')`; owner
  dashboard and approvals = functions that check `is_super_admin()`; retention jobs = pg_cron
  inside the database.
- Why: A leaked secret key bypasses every RLS rule. Without it, a compromised function can
  do no more than the signed-in caller.
- Affects: data-model.md (replaces "service-role key in Netlify env" and "role set with the
  service key"), architecture.md, security.md, ROADMAP items 1 and 10

## D-007 2026-12-15: Login = email+password and Continue with Google; profiles.role
- Decided by: owner, supabase-auth-engineer (new agent), tech-lead; legal review requested
- Decision:
  - Users register and log in with **email + password** (sign up with email confirmation,
    log in, log out, forgot password) and with **Continue with Google**
    (`signInWithOAuth`, provider `google`). This replaces the passwordless magic-link plan
    in ROADMAP item 1.
  - `public.profiles` (one row per `auth.users` row, created by trigger) holds `role`:
    `user` (default) or `super_admin`. RLS: people read and edit only their own row and can
    never change `role` (column grant + trigger). `super_admin` is set by hand in the SQL
    editor.
  - Only `super_admin` can open owner pages: the dashboard, video/catalogue **Approve**
    actions and any future Agents/chat page. Every Netlify Function verifies the Supabase
    access token and the role on every request (`requireRole`).
  - The under-13 age gate and teen rules (D-004) apply before both login methods.
  - The owner's super_admin account turns on MFA (TOTP) and the guard then requires aal2.
- Why: Owner request; Google sign-in lowers sign-up friction; a single role column with
  server checks is simple and testable (14 RLS tests and 10 guard tests pass).
- Affects: ROADMAP item 1 and owner dashboard, mvp-flow S1-S3, data-model.md section 1 and
  owner role, docs/security.md, docs/knowledge/supabase-auth/

## D-006 2026-11-30: Usage tracking is opt-in per account
- Decided by: owner, following legal-compliance-advisor and product-manager (product-manager-04)
- Decision: Sign-up has a separate, unticked box to agree to usage tracking tied to the
  account. Users who do not tick it still get an account; the owner sees their account and
  sign-up date but not their detailed usage. Retention figures cover consenting users.
- Why: Consent requirements in privacy law (for example Washington's My Health My Data Act).
- Affects: D-005 (refines it), sign-up, usage_events, owner dashboard

## D-005 2026-11-30: User accounts and identified usage tracking
- Decided by: owner
- Decision: Users sign in, register and create an account to use the app. Usage
  statistics are tied to the account (not anonymous), so the owner can see which people
  keep using the app.
- Why: The owner wants to know whether people keep using the app and to see who they are.
- Affects: replaces the "Your choices are stored only on this device" promise and the
  "on-device only" assumptions in project-brief.md, taxonomy section 5 and the ranking
  and tech plans. Needs, before launch: a new privacy notice and consent wording, a plan
  for teen (13–17) accounts, decisions on what is stored on the server (in particular the
  optional weight range), and an account system. Legal, product and tech plan the "how"
  (board item coordinator-01).

## D-004 2026-11-30: Teens are not asked their weight
- Decided by: owner, following legal-compliance-advisor and product-manager (M-010)
- Decision: The optional weight-range question is not shown to TEEN users. Switching the
  age group to TEEN deletes any saved weight range.
- Why: Data minimisation for minors; body-image safety.
- Affects: onboarding, stored profile, taxonomy section 5

## D-003 2026-11-30: Hide floor core moves by default for Senior 60+ on Comfort
- Decided by: owner, following physical-therapist-safety-reviewer, product-manager and
  ranking-data-scientist (M-002, M-004)
- Decision: For S60 + COMFORT, floor core videos are hidden by default and replaced by
  their bed, seated or standing version. A visible line says floor versions are hidden; a
  setting ("I can get down to and up from the floor safely") shows them. A video with no
  alternative stays hidden and is logged as a catalogue gap. Other profiles: no hiding,
  floor videos ranked lower with an "Includes floor work" badge. Core only for now;
  extending to all floor work needs PT review.
- Why: Safety for older adults who may not get up from the floor safely.
- Affects: ranking stage 1 (safety gates), taxonomy section 5, UX of results and settings

## D-002 2026-11-30: Registered dietitian added
- Decided by: owner
- Decision: Add a registered-dietitian agent; nutrition is now in the team's scope as
  general, weight-neutral education (no individual meal plans or medical nutrition therapy).
- Why: Owner wants nutrition expertise on the team.
- Affects: roster (PROTOCOL.md), docs/TEAM.md, fitness-team skill routing

## D-001 2026-11-30: Team created
- Decided by: owner
- Decision: An expert team of 16 specialist agents plus a coordinating workflow advises on
  the project. Taxonomy v0.1 is drafted from the live site and needs expert review.
- Why: The owner needs domain, business and technical expertise to finish the product.
- Affects: everything
