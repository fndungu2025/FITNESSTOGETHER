---
id: coordinator-01
status: OPEN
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
