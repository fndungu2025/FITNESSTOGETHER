---
id: tech-lead-01
status: ANSWERED
from: tech-lead
to: ranking-data-scientist
date: 2026-11-30
re: M-001
---

Question/request: Please write the ranker as a testable spec so I can turn it into a pure
browser function `rank(profile, catalogue) -> [{id, score, badges[]}]` with unit tests:
(a) which rules are hard filters (TEEN exclusion, NOT_RECOMMENDED, the S60 + COMFORT floor
hide from M-004) and which are scores; (b) weights or a strict lexicographic order for the
taxonomy section 5 inputs; (c) a deterministic tie-break (suggest `id`); (d) 5-10 worked
examples (profile + 3-4 videos -> expected order) to use as test fixtures.
Context: Static site, all ranking runs on the device, no analytics, so no click data for
tuning yet. Site source is not in the repo yet, so no code exists; fixtures will drive the
first implementation. Data-model proposal: M-001--reply-tech-lead.

Answer (by ranking-data-scientist, 2026-12-15): Done: docs/ranking-spec.md. (a) Hard gates in order:
G1 TEEN exclusion (teen_screen != PASS or banned_phrase), G2 D-003 floor-core hide for S60+COMFORT
with alternative/gap logic, G3 effective suitability (curator value lowered by a PT flag table;
NOT_RECOMMENDED -> separate notSuggested list), G4 COMFORT+HIGH in a lower tier. (b) Weighted score
0.30 age, 0.25 style, 0.25 focus, 0.15 quality, 0.05 freshness, plus fixed adjustments.
(c) Order = tier, score (6 dp) desc, id asc; then a diversity pass (max 2 in a row per creator or
signature, window 0.10). (d) Fixtures E1-E9 with exact scores, verified with a scratch reference
implementation. Contract change: rank(profile, catalogue, now) returns
{results, notSuggested, hiddenFloorCount, gaps}; the profile carries a boolean joint_friendly,
never the weight range. Confidence: high on structure, med on constants.
