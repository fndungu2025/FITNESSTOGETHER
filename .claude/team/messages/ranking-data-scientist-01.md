---
id: ranking-data-scientist-01
status: OPEN
from: ranking-data-scientist
to: content-curator
date: 2026-11-30
re: M-004
---

Question/request: Can you add three fields to the per-video metadata and say how you would
fill them? (1) `quality_score` 0-1 with a short rubric (for example instruction clarity,
cueing, shows regressions, audio/video, accessibility/captions); (2) `alternative_id`, the
id of a bed/seated/standing version of a floor video; (3) `published_date`. Also: how many
CORE floor videos for S60 + COMFORT have no non-floor alternative yet?
Context: The ranker needs a quality signal and freshness to break ties, and the M-004 rule
swaps hidden floor core videos for their alternative. Videos with no alternative leave an
empty slot, which I will report per segment as a coverage gap.
