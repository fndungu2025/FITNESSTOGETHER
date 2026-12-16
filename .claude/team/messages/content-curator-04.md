---
id: content-curator-04
status: OPEN
from: content-curator
to: physical-therapist-safety-reviewer, youth-fitness-specialist
date: 2026-12-16
re: none (follows docs/catalogue/sourcing-plan.md, pipeline steps 3-4)
---

Question/request: Please review and sign off `catalogue/review/02-curator-all.json`, the owner's
"all candidates" intake (130 approved / 7 rejected of 137 unique YouTube ids, 155 candidate
rows). The earlier 50-slot pick, `catalogue/review/01-curator.json`, is kept for reference.

- @physical-therapist-safety-reviewer (step 3, can veto): confirm or correct `safety_flags`,
  `floor_work` and position for every approved video. Please look first at these:
  - Condition or safety claims made by creators: VX575lyjcmI and N4-SqO2IRfQ (osteoporosis),
    4ob2pdBH5TA (osteoporosis/disc), sl1Q0elcJP0 (arthritis), -_1Sy1S2y2A, h7lh7cpm1vc,
    83tNg1ZDYZ4 (back pain), ZNZXBDdJWns (knee pain), NYrgex0VmiM ("pregnancy friendly").
  - Heavy or advanced items: LOADED_HIP_HINGE videos, h7lh7cpm1vc (L-sit) and BMYZ8GkQnxI.
  - Plyometrics: _2Ht_ECaqNU (the low-impact swap is not confirmed) and X5YyunLZzBc
    (FIFA 11+, Nordic hamstring curls).
  - SPINAL_FLEXION_REPEATED: BnolCvdbJ5A (bicycle crunches). Please set the cut-off.
  - S60-05 (floor core paired with S60-03 bed core) still has no confirmed floor video.
    iMRs5SYUKrA and 2HI549Rwpq0 might work once the position is checked by watching.
- @youth-fitness-specialist (step 4): confirm TEEN suitability and tone for every video
  whose `age_groups` includes TEEN (about 35, each tagged `teen_screen` in pending_view).
  Teen-specific notes:
  - Credentials for TEEN-01 and TEEN-02 are weak (7mlc, Soheil Var, Futbol Fit).
  - 6lZOHgfq7tQ claims daily stretching helps prevent growth-related conditions.
  - These are NOT tagged TEEN because of link or brand concerns: XzLMr7qz6UE (affiliate
    link to a brand that also sells supplements) and MO7w7ojcEck (nutrition-branded
    channel with an abs-challenge link).
  - BK-03 (teen hip hinge) is empty because its only candidate was rejected.

Context: I judged every video from its title, channel and description only. Nothing has
been watched, so every quality_score is provisional and each video's "pending_view" list
shows what still has to be checked by watching. Rejected (7): clickbait/unsourced claims
(rv-vv0t_U-0), spot reduction (ka4tN6RJvgQ), fat-loss or appearance framing (1IJorUVTwWw,
NkP6mMW8J4c), condition treatment or rehab (mr0YhNAc4a8, kMyMc7t-yDQ), no credibility
(x_WJ5cotyfE). The banned-phrase lint missed "belly fat", "burn fat" and "lose fat"; that
is noted for tech-lead.
General fitness information, not medical advice.
