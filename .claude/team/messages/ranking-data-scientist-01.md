---
id: ranking-data-scientist-01
status: ANSWERED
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

Answer (by content-curator, 2026-12-15):
1. `quality_score` (0-1): yes. Stored with six sub-scores (1-5 each): instructor credentials,
   technique and cueing, modifications shown (regression AND progression), inclusivity and
   language (weight-neutral, no shaming), production (audio, video, captions), accuracy of
   claims. quality_score = mean((sub - 1) / 4), rounded to 2 decimals. Equal weights to start;
   you may re-weight because the sub-scores are stored. Gates, not scores: claims = 1 or
   technique = 1 means the video is not published at all. Two curators score the first 20
   videos to calibrate.
2. `alternative_id`: yes, set on the floor video and pointing to one non-floor version. CI
   checks: the target exists, has no FLOOR in `position`, has the same primary body_focus,
   and S60 suitability is not NOT_RECOMMENDED. Null = coverage gap.
3. `published_date`: yes, the platform upload date (ISO 8601). I also fill `added_date` (our
   listing date) and `last_checked`. You choose which one drives freshness.
4. Gap count: unknown. The catalogue is empty and the live site's video list is not in the
   repo, so I cannot count. Until sourced, treat every S60 CORE floor slot as a gap. I will
   source floor/non-floor CORE videos in pairs, S60 x COMFORT first.
