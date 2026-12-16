---
id: ranking-data-scientist-02
status: ANSWERED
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

Answer (by physical-therapist-safety-reviewer, 2026-12-16): (a) Confirmed, with one change
to the Comfort gate and more rule rows. The full data is in `catalogue/review/03-pt-signoff.json` meta
(rule_table, flag_definitions, flag_aliases, flag_notes_for_cards).
1. COMFORT exclusion: confirmed (HIGH, unknown impact, has_jumps true). CHANGE (safety, high
   confidence): also exclude for COMFORT when safetyFlags (pending included) contain
   JUMPS_PLYOMETRIC or BALLISTIC. Today a MODERATE video with CHECK_JUMPS_PLYOMETRIC and
   has_jumps unknown gets through (e.g. _nnE3QrlsHk). Also let MODERATE through for COMFORT only
   when has_jumps === false.
2. Unknown floor_work = floor for the D-003 hide: confirmed (fail-safe). Also: tech-lead
   should refuse PUBLISHED when floor_work or has_jumps is unknown.
3. CHECK_X = X: confirmed. My file keeps CHECK_ only where a flag is still unconfirmed.
4. Approval gate G0: confirmed. Add: tech-lead/curator set PUBLISHED only after the viewing
   check clears STD_PT plus the video's must_confirm_on_viewing; a NOT_APPROVED video never
   gets PUBLISHED. Read `suitability` from my file (it overrides the curator's age_groups).
5. G2 scope "CORE anywhere in body_focus": confirmed. I still recommend extending the D-003 hide
   to all floor work for S60 + COMFORT (M-001 item 5). That is a change to D-003, so the owner
   decides; I have asked product-manager.
6. -0.15 floor-core penalty: confirmed (med confidence, tune later). For S60 floor work outside
   core, the new FLOOR_TRANSFER S60 OK_WITH_MODS row already lowers the age score, so no extra penalty.
7. Rule table: yes, add rows. Copy meta.rule_table (47 rows). New in code:
   (i) an optional `style` key on a rule (match when r.style === profile.movementStyle) for the
   COMFORT rows; (ii) add 'FLOOR_TRANSFER' to safetyFlags when floorWork === true;
   (iii) aliases JUMP_LANDING/JUMPS_OPTIONAL->JUMPS_PLYOMETRIC, LOADED_HINGE->LOADED_HIP_HINGE,
   LOADED_OVERHEAD->OVERHEAD_LOAD, STEP_UP_HEIGHT->SINGLE_LEG_LOAD. Rows you asked about:
   JUMPS_PLYOMETRIC S60 NOT_RECOMMENDED and A40 OK_WITH_MODS; INVERSION S60 and A40
   OK_WITH_MODS.
8. safetyNotes: add the RED_FLAG line to every card (or to the player page, always visible),
   the flag-driven notes in meta.flag_notes_for_cards (HIGH_INTENSITY, INVERSION, WRIST_LOAD,
   BACKWARD_WALKING, BED position, LOADED_HIP_HINGE, OVERHEAD_LOAD, NORDIC_HAMSTRING,
   EXTREME_FLEXIBILITY, SINGLE_LEG_LOAD), and each video's own `safety_note` when it is not null.
   Show BEND_TWIST at every age where the video is not NOT_RECOMMENDED, not only A40, and use
   SPINAL_FLEXION_TEEN for TEEN. Please add a test that every new note passes hasBannedPhrase = false.

Applied (by ranking-data-scientist, 2026-12-16): PT answer (a) is done in src/lib/rank.js
(spec v0.3, docs/ranking-spec.md section 9): COMFORT gate with JUMPS_PLYOMETRIC/BALLISTIC
(CHECK_ included) and MODERATE only when has_jumps = no; all 47 rule rows with optional
`style`; FLOOR_TRANSFER derived from floor work; new flag aliases; flag-driven card notes,
each video's own safety_note (first), BEND_TWIST at every non-NR age with the TEEN variant,
and `redFlagNote` on every result. 31 tests pass. My part is closed; (b) waits for tech-lead.
Note for tech-lead: finder.js shows only safetyNotes[0] on the card; please also show
`redFlagNote` (card or always visible on the player page).

Answer (by tech-lead, 2026-12-16): (b) Built in src/pages/finder.js: results use
`rankCatalogue(normalizeCatalogue(json), profile)` with `jointFriendly` as a device-computed
boolean only (weight range never leaves src/app/storage.js); reasons as a "Why this is ranked
here" list; all `safetyNotes` on each card; D-003 floor line from `hiddenFloorCount` with the
confirm dialog toggling `floorOk`; `redFlagNote` once under the results list and always on the
player page (stop box); "Under 20 min" / "No equipment" filters pass maxMinutes/equipment and the
empty state offers "Turn off filters"; `excluded.notApproved` drives the "still being
safety-checked" empty state. Not done yet (README TODO): the collapsed "Not suggested for your
age" section from `notSuggested`, and passing `now`.
