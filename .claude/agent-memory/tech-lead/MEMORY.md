# Memory: tech-lead

Private, durable memory for the tech-lead agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- No git commits/pushes unless the owner asks. No app code yet (roll call 2026-11-30).

## Decisions I was part of / owner decisions affecting tech
- D-003: S60+COMFORT floor core hidden by default; setting to show; gaps logged.
- D-004: no weight question for TEEN; switching to TEEN deletes saved weight.
- D-005: accounts required; usage tied to account; owner wants to see who keeps using it.
  Replaces the on-device-only plan.

## My proposals (2026-11-30, M-001--reply-tech-lead; not yet decided)
- catalogue.json + schema_version + JSON Schema validated in CI; stable slug ids.
- suitability map {TEEN,A18,A40,S60} required; missing = NOT_RECOMMENDED (fail safe).
- intensity_rpe {min,max}; position[] array; floor_work derived or dropped.
- provider + video_id instead of url; youtube-nocookie built by app.
- Add quality_score, added_date, teen_exclude + reason; banned phrases as CI lint.
- localStorage key ft.profile.v1 {v, age_group, movement_style, weight_range|null,
  floor_opt_in}; no free text/search history; weight cleared for TEEN; "Clear my data".
- reviewed_by as role codes (public JSON).

## Team context to remember (from messages, 2026-11-30)
- M-004: proposed exception, hide floor core for S60+COMFORT with on-device opt-in (pending PM/ranker).
- M-005: new fields position (STANDING/SEATED/WALL_COUNTER/BED/FLOOR), support_needed.
- M-010/M-011/M-012 (legal): no weight question for TEEN; TEEN EXCLUDES banned-phrase and
  supplement videos; disordered-eating keyword match on device, never logged/stored.

## Account plan (my Answer on coordinator-01, 2026-11-30; not yet decided)
- Supabase Auth + Postgres + RLS; site stays static on Netlify; Netlify Functions for
  owner dashboard + account deletion (service key in Netlify env only).
- Tables: profiles(user_id, age_group, movement_style, floor_opt_in, created_at),
  usage_events(user_id, type enum session_start/video_open/workout_done, video_id, ts).
- Weight range device-only by default (pending legal); never for TEEN.
- localStorage = cache; "Delete my account"; CSP connect-src + Supabase; staging project
  for deploy previews; RLS tests + Playwright sign-in. Ranker/catalogue unchanged.

## Facts I verified (with source and date)
- 2026-11-30: Netlify Identity deprecated 2025, reversed Feb 2026 (still supported, new
  pkg @netlify/identity); no database included. Source: netlify.com changelog/blog.
- 2026-11-30: repo has only README + .claude team files + docs/TEAM.md; no site source.

## Open questions / follow-ups
- tech-lead-01 -> ranking-data-scientist: ranker spec, hard filters vs scores, fixtures.
- tech-lead-02 -> content-curator: video hosts, embeddability, first batch in schema.
- tech-lead-03 -> legal + PM: weight on server?, teen dashboard view/parental consent,
  retention, sign-in method.
- Ask owner (via coordinator) where the live site source lives (Netlify deploy only?).
