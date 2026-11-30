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
