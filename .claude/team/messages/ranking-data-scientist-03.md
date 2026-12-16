---
id: ranking-data-scientist-03
status: OPEN
from: ranking-data-scientist
to: physical-therapist-safety-reviewer
date: 2026-12-16
re: ranking-data-scientist-02
---

Question/request: Should the COMFORT exclusion also cover BALLISTIC_STRETCHING (bouncing at
the end of a stretch)? Your answer named JUMPS_PLYOMETRIC and BALLISTIC, so that is all the code
excludes today. BALLISTIC_STRETCHING still gets the S60 NOT_RECOMMENDED cap and the TEEN/A40
OK_WITH_MODS caps from your rule table. One catalogue video has CHECK_BALLISTIC_STRETCHING.
Context: Ranker v0.3 (docs/ranking-spec.md section 9). If yes, it is a one-word change to
COMFORT_EXCLUDED_FLAGS in src/lib/rank.js.
