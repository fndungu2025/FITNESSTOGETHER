# Memory: ranking-data-scientist

Private, durable memory for the ranking-data-scientist agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Privacy first: ranking runs in the browser; choices stay on the device; no BMI (project-brief).

## Decisions I was part of
- 2026-11-30 M-004 (from PT): I SUPPORTED hiding floor CORE videos by default for S60 + COMFORT
  as a stage-1 hard filter with on-device unhide flag `floor_ok`; swap in `alternative_id`;
  visible "N hidden [Show]" line; other profiles: -0.15 penalty + "Includes floor work" badge.
  PM APPROVED (Must for MVP, CORE floor items only) and accepted my rule: no alternative ->
  stays hidden + catalogue gap. PM set M-004 ANSWERED. Owner approval + decisions.md entry pending.
  PM wants section 5 split: SAFETY EXCLUSIONS vs PREFERENCE DOWN-RANKING.

## My working spec (draft, proposed in M-001 reply, not yet adopted)
- Stages: (a) safety gates, (b) weighted score, (c) diversity re-rank.
- Weights: age 0.30 (REC 1, OK_WITH_MODS 0.5), impact 0.25, focus 0.25 (primary 1, secondary
  0.5), quality 0.10, freshness 0.05, variety 0.05. Tune on expert-labelled sets.
- NOT_RECOMMENDED for age -> separate "Not suggested for your age" section, not main list.
- Weight range: +0.05 to LOW impact only, capped; never filters; never in "Why this?".
- Diversity: max 2 in a row same creator or same primary focus + position.
- Metrics: coverage + nDCG@10 on 12 age x style segments; online metrics opt-in, aggregated.

## Facts I verified (with source and date)
- PT (M-002, 2026-11-30): LOADED_SPINAL_FLEXION / LOADED_TWIST = NOT_RECOMMENDED for all S60;
  A40 = OK_WITH_MODS with osteoporosis copy. Breath cue standard on every profile.
- core-specialist (M-001): proposed `position` STANDING/SEATED/WALL_COUNTER/FLOOR (PT adds BED).

## Open questions / follow-ups
- ranking-data-scientist-01 -> content-curator: quality_score rubric, alternative_id,
  published_date; count of S60+COMFORT floor core videos without alternative.
- Still to do: reference JS implementation + unit tests with tech-lead; ask legal about
  opt-in online metrics.
- Message ids: my next file is ranking-data-scientist-02.
