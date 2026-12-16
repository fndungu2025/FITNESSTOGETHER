# FitnessTogether roadmap

Owner: product-manager. Last updated 2026-12-15. The owner has the final word on scope.

Vision: "Find workouts that fit you, by age, by how you like to move, and by what you
want to work on."

Prioritisation: MoSCoW inside each horizon. "Now" = needed for the MVP launch.

## Owner decisions this roadmap is built on
- **D-003**: Senior 60+ on Comfort: floor core videos hidden by default, replaced by bed,
  seated or standing versions; visible "floor versions hidden" line; setting to show them;
  no alternative = stays hidden and is logged as a catalogue gap.
- **D-004**: Teens are never asked their weight; switching to TEEN deletes a saved weight.
- **D-005**: Users register and sign in to use the app; usage is tied to the account so the
  owner can see who keeps using it. Replaces the "stored only on this device" promise.
- **D-006**: Usage tracking is opt-in per account (separate unticked box). Non-consenting
  users still get a full account; the owner sees their account and sign-up date only.

## Now (MVP)

### Must
1. **Account sign-up and log-in** (D-005, D-007, D-008; owner: supabase-auth-engineer):
   email + password (sign up with email confirmation, log in, log out, forgot password)
   and **Continue with Google**. Sign-up screen: birth month/year age gate first (under-13
   blocked, applies to Google too), then email+password or Google, terms/notice acceptance,
   then the consent boxes below. `profiles.role` (`user` / `super_admin`) with RLS; owner
   account adds TOTP MFA. Publishable key only, never the secret key. AC: the 14 RLS tests
   and 10 function-guard tests in docs/knowledge/supabase-auth pass in CI.
   *(Replaces the earlier passwordless plan, tech-lead-03.)*
1a. **Usage-tracking consent** (D-006, legal-compliance-advisor-01): separate, unticked
   box at sign-up; "Usage tracking" on/off switch in settings. AC: app works fully either
   way; each change is logged with a timestamp. On withdrawal: no new identified events;
   existing identified events are rolled into anonymous daily counts and deleted within
   30 days; dashboard then shows account + sign-up date only; workout history falls back
   to on-device. Re-enabling restarts tracking from that moment, no backfill.
1b. **Marketing-email opt-in**: separate, unticked box, adults only (never shown to TEEN);
   it gates nothing else.
2. **Age gate** (legal): neutral birth month/year, no default, no hint; under 13 = no
   account, nothing stored. 13-17 = teen account with high-privacy defaults, no marketing
   email, no social features. Age group is pre-filled from birth year.
3. **New banner, privacy notice, terms and Consumer Health Data Privacy Policy** replacing
   "stored only on this device" on the day accounts go live, linked from sign-up, settings
   and footer; notice says plainly that the owner sees per-account usage only for users
   who opt in. Signed off by legal-compliance-advisor (+ attorney review).
4. **Onboarding after sign-up**: movement style, body focus (max 2, default No
   preference), optional weight range (not shown to TEEN, D-004). Style and focus are saved
   to the account; **weight range stays on the device only** (legal: server storage not
   approved at launch).
4a. **Bring over on-device choices**: existing visitors are offered "Save my current
   choices to my account" (opt-in, legal).
5. **Ranked results** with safety exclusions first, then preference ranking; never zero
   results (relax focus, then duration, never safety). D-003 rule for S60 + COMFORT.
6. **Video detail page** with safety notes, regression and progression, "stop and see a
   doctor" red flags.
7. **Usage events tied to the account, consenting accounts only (D-006)**, using tech-lead's fixed event list
   (coordinator-01): session_start, video_open (= workout started), workout_done (= workout
   completed, user taps "I did it"). Sign-up and onboarding completion are read from the
   account and profile created_at timestamps. No free text, no symptoms.
8. **Delete my account and data** in settings (removes auth user, profile, events, local
   weight; done within 30 days incl. backups). Retention per legal: raw events 13 months
   then aggregated; inactive accounts deleted after 24 months with a 30-day email warning;
   withdrawn tracking consent = raw events aggregated and deleted within 30 days.
9. **Edit profile** (change age group, style, focus, weight; remove weight anytime).
10. **Owner dashboard v1** (see below), read-only, owner sign-in only.

### Should
- **Favorites** saved to the account.
- **Workout history** ("You did 3 workouts this week") visible to the user.
- Weekly email reminder, adults only, separate unticked opt-in, one-tap unsubscribe
  (legal: no marketing email to teens).
- Download my data in the app (legal requires export on request at launch; a manual
  owner process is acceptable until this ships).

### Could
- Simple weekly goal the user sets ("2 workouts a week") with gentle progress, no streak
  shaming.

### Won't (this release)
- Free-text search (blocked until supportive-message copy is signed off, M-010).
- Social features, public profiles, leaderboards.
- Plans/programmes, payments.

## Next
- UPPER and BACK body focus.
- Sign in with Apple (required if Google sign-in is offered in a native app). Google
  moved to Now item 1 (D-007).
- Account-required finder (D-005) with consent boxes (1a/1b) and events (7): the
  2026-12-15 app build ships the finder public and gates only the Agent Console.
- Extend D-003 floor hiding beyond core (needs PT review).
- Free-text search with the signed-off supportive message.
- Multi-week plans (beginner 4-week starter per persona).
- Dashboard v2: cohort charts by age group and style, catalogue-gap report.
- Personalised ranking from history (with ranking-data-scientist).

## Later
- Community (groups, workout buddies), with moderation and minor protections.
- Paid tier / partnerships (business-strategist).
- Native mobile apps.

## How "people keep using the app" is measured
All metrics are per account, computed daily. Primary activity = **workout started**
(video_open); a session_start alone does not count as "active". Metrics cover only
accounts that gave usage-tracking consent; the dashboard shows the consent rate so the
owner knows how representative they are.

**Resolved (D-006)**: usage tracking is opt-in. Non-consenting accounts are counted in
"total accounts" and the sign-up funnel step only; all activity metrics use consenting
accounts.

| Metric | Definition | MVP target (to revisit after 4 weeks of data) |
|---|---|---|
| Onboarding completion | accounts with onboarding_completed / accounts signed_up | >= 80% |
| Time to first workout | median minutes from signed_up to first workout_started | < 10 min |
| Activation | % of new accounts with >= 1 workout_started in first 7 days | >= 50% |
| Weekly active users (WAU) | accounts with >= 1 workout_started in the last 7 days | trend up |
| Workouts completed per week | workout_completed per WAU | >= 2 |
| 4-week retention (north star) | % of a sign-up week's cohort with >= 1 workout_started in week 4 (days 22-28) | >= 25% |
| Lapsed | accounts with no workout_started for 14+ days | trend down |

## Owner dashboard v1
One page, `super_admin` only (D-007): the page and every function behind it check the
access token and role on each request.
1. **Headline tiles**: total accounts, new this week, WAU, 4-week retention, workouts
   completed this week.
2. **Funnel**: signed up -> onboarding completed -> first workout started -> first
   workout completed.
3. **Retention table**: one row per sign-up week, columns week 1-4 (% still active).
4. **People list** (D-005): display name or email, sign-up date, age group, last active
   date, workouts in last 28 days, status (Active / Lapsed / New). Sortable, filterable by
   status and age group. Never shows weight range or body focus. Teen rows show a
   pseudonymous id + activity only; unmasking is for support or deletion requests and is
   logged (legal). Accounts without usage-tracking consent (D-006) show account + sign-up
   date only, labelled "Not tracked", with no activity columns. Tile: consent rate.
5. **Top videos**: most started and most completed this week; catalogue gaps (D-003).

## Definition of done (every story)
- Acceptance criteria met and tested.
- Safety review (physical-therapist-safety-reviewer) for any exercise content or ranking
  rule.
- Accessibility check (ux-accessibility-designer): WCAG 2.2 AA, senior-friendly sizes.
- Legal check (legal-compliance-advisor) for anything touching personal data, minors,
  health claims or video licensing.
- Event tracking added where the story affects a metric above.


## Build plan: login (D-007)
Status 2026-12-15: Supabase project `fitnesstogether` created (ref `bvfinlifuwmonxuuombm`,
us-east-1, URL https://bvfinlifuwmonxuuombm.supabase.co) and migration `profiles_roles`
applied (steps 1 partly and 3 partly done). Security advisor: 2 expected warnings
(`is_super_admin`, `delete_my_account` callable by signed-in users, by design). Still to do by
the owner: Auth URL settings, Google OAuth client, promote own account to super_admin, MFA.
Order when building starts (do not build before the owner says go):
1. Create the Supabase project (US region); Auth settings: email confirmation on, leaked-
   password protection on, min password length 10, custom SMTP before launch.
2. Google Cloud OAuth client (Web); redirect URI `https://<ref>.supabase.co/auth/v1/callback`;
   enable Google in Supabase; add site and deploy-preview callback URLs to the allow list.
3. Apply `docs/knowledge/supabase-auth/examples/001_profiles_roles.sql`; promote the owner to
   `super_admin` by hand; enrol owner MFA.
4. Netlify env: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` only.
5. Screens (ux): age gate, sign up, log in, forgot/reset password, Continue with Google,
   account settings, delete account.
6. Wrap every Netlify Function with `requireRole`; owner functions `role: 'super_admin'`.
7. CI: run the RLS and guard tests; `grep` for `sb_secret`/`service_role` fails the build.
8. Legal sign-off (privacy notice mentions Google sign-in), then launch.
Confirmed by product-manager 2026-12-15 (supabase-auth-engineer-01): owner steps 1-4 run
in parallel with code and gate only the deploy check; code order = requireRole + tests,
auth pages, Console functions, CI checks. Legal (same thread): age gate also guards Google
log-in; keep public sign-ups off until /privacy/ and /terms/ are live.

## App build 2026-12-15 (owner approved, docs/build/app-build-brief.md)
Public finder + video pages + PWA, How it works / Resources / Guide pages, login, and the
super_admin Agent Console at /agents/. QA acceptance: docs/build/acceptance.md (68 must,
10 nice). This is an interim step: the Now items 1a, 3, 4, 7-10 are not in this build.
