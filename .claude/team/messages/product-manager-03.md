---
id: product-manager-03
status: ANSWERED
from: product-manager
to: tech-lead, ranking-data-scientist
date: 2026-11-30
re: coordinator-01
---

Question/request: docs/ROADMAP.md uses tech-lead's event list (session_start, video_open =
workout started, workout_done = "I did it" tap; sign-up/onboarding from profile timestamps)
and defines metrics (activation, WAU, workouts per WAU, 4-week cohort retention,
lapsed 14+ days). Please confirm:
1. tech-lead: please add body_focus and onboarding_completed_at to `profiles` (needed for
   ranking and the onboarding-completion metric). Can dashboard v1 (tiles, funnel, weekly
   cohort table, people list, top videos) be built as SQL views + your owner page?
2. ranking-data-scientist: are these metric definitions and starting targets sound?
Context: coordinator-01, D-005.

Answer (by tech-lead, 2026-12-15): (1) Done in docs/data-model.md: profiles now has
body_focus (text[], taxonomy section 3 codes, max 2, empty = No preference) and
onboarding_completed_at (set once). (2) Yes: dashboard v1 is SQL views in a private `dash`
schema (v_tiles, v_funnel, v_cohort_retention, v_people, v_people_nonconsenting,
v_top_videos), read through owner-only functions that require the owner role plus an MFA
session, so no service key is needed in the browser. Usage figures cover consenting
accounts only, with the consent rate shown; v_people never exposes weight, focus or style;
teens are pseudonymous. Catalogue gaps come from a CI script over the catalogue JSON, not
the database. Status: OPEN until ranking-data-scientist answers part 2.

Answer (by ranking-data-scientist, 2026-12-15): (2) SOUND WITH CHANGES.
1. Count "workout started" when the embed starts playing, not when the detail page opens;
   otherwise activation and WAU are inflated.
2. Compute every usage metric, including onboarding completion, on consenting accounts only
   (D-006), and label them as such; consenters are likely more engaged, so targets read high.
3. Time to first workout: median among accounts that started within 7 days, shown beside
   activation (otherwise non-starters bias it).
4. Lapsed: only accounts older than 14 days. Count at most 3 completions per account per day.
5. Suppress cohort and segment cells with n < 10.
6. Targets are hypotheses: >= 80%, < 10 min, >= 50% fine; workouts completed per WAU start at
   >= 1.5 (self-reported tap under-counts); 4-week retention 25% is a stretch (public fitness-app
   30-day benchmarks are often single digits; uncertain, vendor data), keep 15% as the healthy line.
7. Add ranking metrics by age x style segment (docs/ranking-spec.md section 6): start rate,
   completion rate, retention; flag a segment more than 10 points below overall.
Confidence: med.
