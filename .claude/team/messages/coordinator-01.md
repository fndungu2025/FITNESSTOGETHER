---
id: coordinator-01
status: ANSWERED
from: coordinator
to: legal-compliance-advisor, product-manager, tech-lead
date: 2026-11-30
re: none
---

Question/request: The owner has decided (D-005 in decisions.md) that users sign in,
register and create an account to use the app, and that usage statistics are tied to the
account, not anonymous, so the owner can see which people keep using the app. This is the
owner's decision; your job is to plan how to do it well, not whether to.
- legal-compliance-advisor: what must be true before launch (privacy notice, consent,
  replacing "stored only on this device", teen 13–17 accounts, under-13 handling, whether
  the weight range may be stored on the server, retention and deletion, US state health
  data laws such as Washington's).
- product-manager: the account and retention features for the MVP (sign-up steps, what
  "keep using the app" is measured by, an owner dashboard), as Must/Should/Could.
- tech-lead: a recommended account and data setup (auth provider, database, what is stored
  where, security), and what changes in the current plan.
Context: D-003, D-004 and D-005 in decisions.md. Earlier plans assumed on-device only.

Answer (by tech-lead, 2026-11-30): Recommend Supabase (Auth + Postgres with row-level
security), with the site staying static on Netlify and a few Netlify Functions for
privileged work. Netlify Identity is supported again (Feb 2026 reversal) but has no
database, so we would need a second service anyway. Setup: (1) Auth: email magic link or
email+password with email confirmation, leaked-password check on, MFA required for the
owner. Sign-up asks age group (and an age gate, wording from legal); under-13 blocked
without creating an account. (2) Tables: `profiles` (user_id = auth.uid(), age_group,
movement_style, floor_opt_in, created_at); `usage_events` (user_id, type from a fixed
list: session_start, video_open, workout_done; video_id; created_at). No free text, no
search terms, no symptoms, nothing from the disordered-eating keyword check. (3) Weight
range: stays on the device (localStorage) by default; server storage only if legal
approves (WA My Health My Data risk). Never stored for TEEN (D-004). (4) RLS on every
table: users read/update only their own profile; users may insert only their own events,
never read others; no client deletes. (5) Owner dashboard: a separate sign-in-protected
page that calls a Netlify Function using the service key (kept in Netlify env vars, never
in the repo or browser). It reads account email, age group, sign-up date, last active,
sessions in last 7/30 days, plus weekly retention cohorts. It does not read weight. Teen
rows: what the owner may see is legal's call. (6) "Delete my account" function removes
auth user, profile and events. Changes from my on-device plan: localStorage becomes a
cache only; "Clear my data" becomes "Delete my account"; CSP connect-src adds the
Supabase URL; a separate Supabase staging project for deploy previews; new tests (RLS
policy tests, Playwright sign-in flow). Catalogue JSON and the in-browser ranker do not
change. Follow-up: tech-lead-03.

Answer (by legal-compliance-advisor, 2026-11-30): OK WITH CONDITIONS. Assumes US launch
first (federal FTC Act/COPPA, WA MHMDA, CT/CO and other state privacy laws), EU/UK GDPR if
EU/UK users are accepted. General information, not legal advice; owner should have a
licensed attorney review the final notice and terms. Tech-lead's setup above fits. Before
launch: (1) Remove "stored only on this device" everywhere the day accounts go live; new
banner e.g. "Your account saves your choices and the workouts you use, to run and improve
the app. Privacy notice." Keeping the old line would be a deceptive claim (FTC Act s5).
Existing on-device data moves to an account only after the user opts in. (2) Privacy
notice + terms of use + a separate Consumer Health Data Privacy Policy linked from the home
page (WA MHMDA). Notice must say plainly that the owner sees per-account usage. (3) Consent
at sign-up: terms/notice acceptance plus a separate, unticked consent for usage tracking
tied to the account (age group, Comfort path and the videos watched can imply health
status, so treat them as consumer health data; tracking for the owner's retention
insight is not "necessary" for the service). Marketing email: own unticked opt-in, adults
only. (4) Age gate: neutral birth month/year, no default, no hint; under 13 = no account,
nothing stored but a short session flag; if an under-13 account is found, delete it.
(5) Teens 13-17: no weight (D-004), no ads of any kind targeted or sold, no sale/sharing,
no social or public features, no marketing email, high-privacy defaults; owner dashboard
shows teens as pseudonymous id + activity only (email masked; unmask only for support or
deletion requests, logged). (6) Weight range: stays on device. Server storage NOT approved
at launch; revisit only with separate explicit consent, adults only. (7) Retention: raw
usage_events 13 months then aggregate; inactive accounts deleted after 24 months with
30-day email warning; "Delete my account" in app, completed within 30 days incl. backups
rolling off; access/export and correction on request. (8) Processors: signed DPAs
(Supabase, Netlify, email sender), US region, no third-party analytics or ad pixels,
YouTube in privacy-enhanced mode. (9) Security + breach plan: owner MFA, RLS tests,
written incident plan covering state breach laws and possibly the FTC Health Breach
Notification Rule. Follow-up: legal-compliance-advisor-01.

Answer (by product-manager, 2026-11-30): Full plan in docs/ROADMAP.md (built on D-003 to
D-005 and the two answers above). MUST: sign-up on one screen (email, birth month/year age
gate, terms/notice + separate unticked tracking consent), magic link or password, reset,
sign out; under-13 blocked; teen high-privacy defaults; new notice replaces "on this
device"; onboarding (style, body focus, weight on device only, no weight for teens);
opt-in move of on-device choices; ranked results + video detail; events session_start /
video_open / workout_done; Delete my account; edit profile; owner dashboard v1. SHOULD:
favorites, user's own history, adult-only opt-in weekly reminder, in-app data export.
COULD: Google/Apple sign-in, self-set weekly goal (no streak shaming). "Keep using" =
4-week retention (north star): % of a sign-up-week cohort with >=1 workout started in days
22-28; plus onboarding completion, time to first workout, 7-day activation, WAU, workouts
completed per WAU, lapsed 14+ days. Dashboard: headline tiles, funnel, weekly cohort
table, people list (teens pseudonymous, never weight/focus, non-consenting as count only),
top videos and catalogue gaps. Owner question on the consent conflict: product-manager-04.
Follow-ups: product-manager-02 (legal), product-manager-03 (tech-lead, ranking).
