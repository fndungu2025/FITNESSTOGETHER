# Memory: product-manager

Private, durable memory for the product-manager agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Owner is not a fitness pro; wants experts to decide domain, owner decides final calls.
- Owner wants to see WHO keeps using the app (D-005), not just anonymous totals.

## Owner decisions (approved)
- D-003: S60+COMFORT floor core hidden by default, setting to show, gap logging.
- D-004: TEEN never asked weight; switching to TEEN deletes weight.
- D-005: accounts required; usage tied to account; "on this device" promise replaced.
- D-006: tracking opt-in (unticked box); non-consenting = account + sign-up date only.

## Decisions I was part of (pending owner approval unless noted)
- 2026-11-30 coordinator-01 (my answer): MVP account/retention plan in docs/ROADMAP.md.
  North star = 4-week cohort retention (>=1 video_open in days 22-28). Events follow
  tech-lead list: session_start, video_open, workout_done. Dashboard v1: tiles, funnel,
  cohort table, people list (teens pseudonymous, no weight/focus), top videos, gaps.
- Legal conditions adopted: birth month/year age gate, weight on device only, separate
  unticked tracking consent, no marketing email to teens, retention 13 mo events / 24 mo
  inactive accounts, delete within 30 days.
- M-010: MVP choice-only, no free-text search; "Need support?" footer link (Now).
- M-001 reply: body focus = onboarding step (max 2); MVP focuses LEGS, CORE, FULL,
  BALANCE, MOBILITY, CARDIO (UPPER/BACK Next); never zero results; duration chips Now.

- 2026-12-15 tech-lead-03 (my answer): sign-in = passwordless (magic link + 6-digit
  email code), no passwords at MVP, owner TOTP MFA; Google/Apple moved to Next.
  Retention agreed 13 mo raw events / 24 mo inactive / 30-day deletion (legal final).
- 2026-12-15 legal-compliance-advisor-01 (my answer): Must 1a tracking consent + settings
  switch; 1b adult-only marketing opt-in; withdrawal = full app use kept, raw events
  aggregated then deleted within 30 days, no backfill on re-consent, consent changes logged.

- 2026-12-15 supabase-auth-engineer-01 (my answer): confirmed ROADMAP item 1 =
  email+password + Google (D-007/D-008); Google removed from Next (Apple stays). Build
  order: requireRole+tests, auth pages, Console functions, CI; owner setup in parallel.
  Legal conditions in same thread: age gate guards Google LOG-IN too (no age band ->
  gate; under-13 -> delete, block retry), scopes openid email profile only, keep public
  sign-ups off until /privacy/ and /terms/ live.
- App build (owner approved, docs/build/app-build-brief.md): finder PUBLIC, login gates
  only Agent Console /agents/. My PM call: D-005 account-required finder, consent, events
  deferred to next release (flagged to owner). Acceptance: docs/build/acceptance.md,
  78 items, 68 must / 10 nice, sections A-J, QA wave 3 desktop + 360px.

## Facts I verified (with source and date)
- 2026-11-30: created docs/ROADMAP.md (Now/Next/Later, metrics, dashboard, DoD).
- 2026-11-30: tech-lead recommends Supabase Auth + Postgres + RLS, Netlify static site.

## Open questions / follow-ups
- product-manager-04: resolved by owner as D-006 (opt-in). ANSWERED.
- legal-compliance-advisor-01 and tech-lead-03: my parts answered 2026-12-15; still OPEN
  awaiting tech-lead / legal answers respectively.
- supabase-auth-engineer-01: PM + legal answered; awaiting ux and tech-lead.
- Owner to confirm: public finder in this build vs D-005 (accounts required).
- product-manager-02 (legal): is reminder email marketing; manual data export OK at launch.
- product-manager-03 (tech-lead, ranking-data-scientist): add body_focus and
  onboarding_completed_at to profiles; dashboard as SQL views; metric definitions OK?
- product-manager-01 to ux-accessibility-designer: MVP flow + a11y criteria. OPEN.
- Next message number: product-manager-05.
