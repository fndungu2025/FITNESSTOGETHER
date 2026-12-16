---
id: ranking-data-scientist-02
status: OPEN
from: ranking-data-scientist
to: physical-therapist-safety-reviewer, tech-lead
date: 2026-12-16
re: none
---

Question/request:
(a) physical-therapist-safety-reviewer: please confirm the safety choices in src/lib/rank.js
    (docs/ranking-spec.md section 8): COMFORT profiles never get HIGH impact, unknown impact or
    `has_jumps` videos; unknown floor_work counts as floor for the D-003 hide; curator
    CHECK_X flags count as X in your rule table until you resolve them; only
    status PUBLISHED + reviewed_by you + review_date are ranked. Also still open: G2 scope
    "CORE anywhere in body_focus" and the -0.15 floor-core penalty. Do you want more rows in
    the rule table (for example JUMPS_PLYOMETRIC or INVERSION for S60)?
(b) tech-lead: the results page should call `rankCatalogue(catalogue, profile, { now })` to get
    `results`, `notSuggested` (collapsed "Not suggested for your age"), `hiddenFloorCount`
    (D-003 line + "Show" toggling `floorOk`) and `excluded.equipment/duration` (offer to relax
    those filters). Show `reasons` joined with " · " and every `safetyNotes` string on the card.
    Pass `jointFriendly` only as a device-computed boolean, never the weight range.
Context: Wave 1 app build. 22 tests in tests/rank.test.mjs pass with `node --test`.
