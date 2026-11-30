---
id: tech-lead-01
status: OPEN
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
