---
id: product-manager-03
status: OPEN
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
