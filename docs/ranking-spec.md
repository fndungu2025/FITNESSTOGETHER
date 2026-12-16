# Ranking spec v0.3 (DRAFT; implemented in src/lib/rank.js)

Owner: ranking-data-scientist (taxonomy section 5). Implementer: tech-lead.
Date: 2026-12-15. Status: draft for tech-lead, PT and PM review; constants are starting
values to tune on expert-labelled sets. Answers tech-lead-01 and
low-impact-adaptive-specialist-01. Built on D-003, D-004, D-005, D-006.

## 0. Contract

```
rank(profile, catalogue, now) -> {
  results:      [{ id, score, badges[], why }],   // main list, final order
  notSuggested: [{ id, score, badges[], why }],   // collapsed "Not suggested for your age"
  hiddenFloorCount: int,                          // D-003 line "Floor versions are hidden..."
  gaps: [id]                                      // hidden with no usable alternative (catalogue gap)
}
```
- Pure function, runs in the browser. No network, no randomness, no clock: `now` (ISO date)
  is passed in so tests are deterministic.
- `profile` = `{ age_group, movement_style, body_focus[] (0-2 codes, [] = no preference),
  floor_opt_in (bool), joint_friendly (bool) }`.
- **The ranker never receives the weight range.** The device computes
  `joint_friendly = weight_range set AND weight_range != PREFER_NOT_TO_SAY AND age_group != TEEN`
  and passes only that boolean. The ranker also forces it to false for TEEN (defence in depth,
  D-004). The weight range stays in localStorage only (data-model.md); `joint_friendly` is
  never synced or logged.
- Catalogue fields used: `id, creator, suitability{TEEN,A18,A40,S60}, movement_style,
  impact_level, body_focus[] (primary first), position[] (main first), support_needed,
  support_optional, safety_flags[], teen_screen, banned_phrase (bool, set by the CI lint of
  the M-011/M-012 list), alternative_id, quality_score (0-1), added_date`.
- Fail-safe defaults: missing or unknown suitability = NOT_RECOMMENDED; missing
  `teen_screen` = not PASS; missing `quality_score` = 0.5; missing `added_date` = freshness 0;
  missing `position` = [] (not floor).

## 1. Stage 1: safety gates (hard rules, applied in this order)

| # | Rule | Effect |
|---|---|---|
| G1 | TEEN and (`teen_screen` != PASS or `banned_phrase`) (M-011, M-012) | Removed everywhere, including notSuggested |
| G2 | D-003: S60 + COMFORT + `floor_opt_in` false + FLOOR in `position` + CORE anywhere in `body_focus` | Removed; `hiddenFloorCount`++. Its `alternative_id` gets badge ALTERNATIVE_VERSION if the alternative exists and passes G1-G3; otherwise the hidden id goes to `gaps` |
| G3 | Effective suitability = curator suitability, lowered by the PT rule table below (stricter value wins) | NOT_RECOMMENDED -> `notSuggested` (never the main list) |
| G4 | COMFORT profile + (HIGH or unknown impact, `has_jumps` true, flag JUMPS_PLYOMETRIC or BALLISTIC incl. CHECK_, or MODERATE without `has_jumps` = no) | Excluded (`excluded.impact`); see sections 8 and 9 |

G2 runs before G3 so a floor crunch is not shown to S60 + COMFORT through the
notSuggested section. The alternative is scored on its own metadata (no inherited score).

PT safety rule table (data, owned by physical-therapist-safety-reviewer). Since v0.3 the code
copies all 47 rows of `catalogue/review/03-pt-signoff.json` `meta.rule_table`
(`DEFAULT_SAFETY_RULES`; a test checks they match). A row has `flag`, `cap` and an `age`,
a `style` or both; a row with only `style` (the COMFORT rows) applies at every age. Examples:

| safety_flag | age | style | cap |
|---|---|---|---|
| SPINAL_FLEXION_REPEATED / LOADED_TWIST | S60 | | NOT_RECOMMENDED |
| SPINAL_FLEXION_REPEATED / LOADED_TWIST | TEEN, A40 | | OK_WITH_MODS |
| SPINAL_FLEXION_REPEATED / LOADED_TWIST | | COMFORT | OK_WITH_MODS |
| JUMPS_PLYOMETRIC | S60 / A40 | | NOT_RECOMMENDED / OK_WITH_MODS |
| INVERSION | S60, A40 | | OK_WITH_MODS |
| FLOOR_TRANSFER (added by the ranker when floor work is yes) | S60 | | OK_WITH_MODS |
| BREATH_HOLD, MAX_EFFORT_LIFT | | COMFORT | NOT_RECOMMENDED |

Never zero results: focus and style are scores, so the main list is empty only when
every item is gated. Then show the notSuggested section and a "change your choices" prompt;
safety gates are never relaxed. Any duration filter is applied and relaxed by the UI
before calling `rank`.

## 2. Stage 2: score (preference ranking)

```
score = 0.30*age + 0.25*style + 0.25*focus + 0.15*quality + 0.05*fresh + adjustments
```
- age: RECOMMENDED 1, OK_WITH_MODS 0.5 (NOT_RECOMMENDED 0, used only to order notSuggested).
- style = 0.5*impact_fit + 0.5*(video.movement_style == profile.movement_style ? 1 : 0.5)

  | impact_fit | LOW | MODERATE | HIGH |
  |---|---|---|---|
  | COMFORT | 1 | 0.25 | 0 |
  | STANDARD | 0.8 | 1 | 0.6 |
  | STRENGTH | 1 | 1 | 0.5 |
- focus: 1 if `body_focus[0]` is one of the user's foci; 0.5 if a secondary is; 0 otherwise;
  0.5 for everyone when the user has no preference.
- quality = `quality_score`; fresh = 0.5^(days since `added_date` / 180), floored at 0 days.
- Variety has weight 0 in the MVP (no history yet); it is handled in stage 3.

Adjustments (added after the weighted sum):

| Adjustment | When | Value |
|---|---|---|
| Joint-friendly boost | `joint_friendly` and impact LOW and FLOOR not in position | +0.03 |
| Supported balance (M-005) | S60 + COMFORT, BALANCE in body_focus, support_needed CHAIR or WALL_COUNTER, or support_optional | +0.05 |
| Floor core (D-003, other profiles, and S60 + COMFORT after opt-in) | FLOOR in position and CORE in body_focus | -0.15 |
| Claim language (M-011, adults) | `banned_phrase` (TEEN never gets here, G1) | -0.10 |

Round to 6 decimals. **Order** = tier asc, score desc, `id` asc (string compare).

Weight-range boost (answer to low-impact-adaptive-specialist-01): +0.03 is under a quarter
of the smallest age step (0.15) and focus step (0.125), and cannot cross the COMFORT tier,
so it never overrides age suitability, body focus or the chosen style. It can put a LOW
video above an otherwise equal MODERATE one for STANDARD users (gap 0.025, fixture E5): that
is the intended "push LOW up". It never filters, never appears on a card, and never names
weight. The "How results are ordered" explainer may say "Joint-friendly picks first".
Property test: for any catalogue, turning `joint_friendly` on only swaps pairs whose
scores without it differ by less than 0.03.

## 3. Stage 3: diversity re-rank

Walk the sorted main list. At each slot take the highest remaining item, unless it would make
**3 in a row** with the same `creator`, or 3 in a row with the same signature
(`body_focus[0]`, `position[0]`, `impact_level`). Then take the next item in the same tier
whose score is within 0.10 of that top item and breaks the run. If none, take the top item
(relevance beats variety). 0.10 < 0.15, so diversity never lifts an OK_WITH_MODS item over an
otherwise equal RECOMMENDED one.

## 4. Badges and "Why this?"

Badges (codes; copy by ux-accessibility-designer): FLOOR_WORK (FLOOR in position),
OPTIONS_SHOWN (effective OK_WITH_MODS), ALTERNATIVE_VERSION (replaces a hidden floor video).

`why` = at most 3 parts joined by " · ", built only from catalogue metadata:
1. Impact: "Low impact" / "Moderate impact" / "High impact". For ALTERNATIVE_VERSION use
   "Seated version" / "Bed version" / "Standing version" from `position[0]` instead.
2. Age: RECOMMENDED "Good for teens / 18-39 / 40-59 / 60+"; OK_WITH_MODS "Options for ...".
3. Focus: the matched focus label (else the primary focus label).
Never mentions weight, size, the boost, or fat loss. Example: "Low impact · Good for 60+ · Legs".

## 5. Worked examples (test fixtures)

Defaults for every video unless stated: suitability RECOMMENDED for all ages,
movement_style STANDARD, impact LOW, position [STANDING], quality 0.8, added_date = now =
2026-12-01, teen_screen PASS, distinct creator, no flags. Profile defaults: no focus,
`joint_friendly` false, `floor_opt_in` false.

**E1. A40, STANDARD, focus LEGS** (score components)
- e1-a LEGS, MODERATE: 0.970 · e1-b [FULL, LEGS], MODERATE: 0.845 · e1-c LEGS, MODERATE,
  A40 OK_WITH_MODS: 0.820 (OPTIONS_SHOWN) · e1-d UPPER, MODERATE, quality 1.0: 0.750
- Expected: e1-a, e1-b, e1-c, e1-d.

**E2. S60, COMFORT, focus CORE** (D-003 hide; all videos COMFORT)
- e2-bridge-floor [CORE, LEGS], FLOOR, alternative_id e2-bridge-bed -> hidden
- e2-bridge-bed [CORE, LEGS], BED: 0.970 (ALTERNATIVE_VERSION)
- e2-deadbug-floor CORE, FLOOR, no alternative -> hidden, gap
- e2-seated-brace CORE, SEATED, quality 0.7: 0.955
- e2-twist CORE, SEATED, flag LOADED_TWIST -> NOT_RECOMMENDED: 0.670
- Expected: results [e2-bridge-bed, e2-seated-brace]; notSuggested [e2-twist];
  hiddenFloorCount 2; gaps [e2-deadbug-floor].

**E3. Same as E2 with floor_opt_in true**
- Expected: results [e2-bridge-bed 0.970, e2-seated-brace 0.955, e2-bridge-floor 0.820
  (FLOOR_WORK), e2-deadbug-floor 0.820 (FLOOR_WORK)]; notSuggested [e2-twist];
  hiddenFloorCount 0; gaps []. No ALTERNATIVE_VERSION badge.

**E4. TEEN, STANDARD, focus CORE, joint_friendly true** (D-004, M-011, M-012)
- e4-core-standing CORE, MODERATE: 0.970 · e4-core-low CORE, LOW: 0.945 (would be 0.975
  with the boost; TEEN ignores it) · e4-flat-belly banned_phrase -> removed ·
  e4-sponsor teen_screen EXCLUDED -> removed · e4-unscreened no teen_screen -> removed
- Expected: [e4-core-standing, e4-core-low]; notSuggested [].

**E5. A40, STANDARD, focus LEGS, boost off vs on**
- e5-legs-mod LEGS, MODERATE · e5-legs-low LEGS, LOW · e5-full-low [FULL, LEGS], LOW ·
  e5-legs-low-floor LEGS, LOW, FLOOR
- Off: e5-legs-mod 0.970, e5-legs-low 0.945, e5-legs-low-floor 0.945 (id tie-break), e5-full-low 0.820
- On: e5-legs-low 0.975, e5-legs-mod 0.970, e5-legs-low-floor 0.945 (no boost: floor), e5-full-low 0.850
  (boost does not beat the focus step).

**E6. A40, COMFORT, focus CORE** (tier, A40 cap, claim penalty)
- e6-standing-core COMFORT, CORE: 0.970 · e6-belly-melt COMFORT, CORE, banned_phrase:
  0.870 · e6-mobility COMFORT, MOBILITY, quality 0.5: 0.675 · e6-crunch COMFORT, CORE,
  FLOOR, SPINAL_FLEXION_REPEATED -> OK_WITH_MODS, -0.15: 0.670 (FLOOR_WORK, OPTIONS_SHOWN) ·
  e6-hiit-core STANDARD, CORE, HIGH, quality 1.0: 0.8125, tier 1
- Expected: e6-standing-core, e6-belly-melt, e6-mobility, e6-crunch, e6-hiit-core.

**E7. A18, STRENGTH, focus UPPER** (diversity; all STRENGTH, UPPER)
- e7-a, e7-b, e7-c creator kim, STANDING, quality 0.9: 0.985 each · e7-d creator lee,
  SEATED, quality 0.7: 0.955 · e7-e creator max, [FULL, UPPER]: 0.845
- Expected: e7-a, e7-b, e7-d, e7-c, e7-e.

**E8. S60, COMFORT, no focus** (tie-break, freshness, fail-safe; all COMFORT)
- e8-b and e8-a identical: 0.845 · e8-old added 2026-06-04 (180 days): 0.820 ·
  e8-nosuit suitability only {A18: RECOMMENDED} -> S60 NOT_RECOMMENDED: 0.545
- Expected: results [e8-a, e8-b, e8-old]; notSuggested [e8-nosuit].

**E9. S60, COMFORT, focus BALANCE** (supported balance; all COMFORT, BALANCE)
- e9-free support NONE, quality 0.9: 0.985 · e9-counter WALL_COUNTER: 1.020 ·
  e9-chair-opt NONE + support_optional, quality 0.6: 0.990
- Expected: e9-counter, e9-chair-opt, e9-free.

A scratch reference implementation that reproduces every number above exists; tech-lead
builds the production version and turns E1-E9 into unit tests, plus the boost property test.

## 6. Metrics

Offline (before launch and on every catalogue change; no user data):
- Coverage per segment (4 ages x 3 styles x 9 focus choices incl. none): main-list items
  with age RECOMMENDED or OK_WITH_MODS and focus match. Target >= 5 per segment, >= 3 of them
  RECOMMENDED. Gaps and D-003 `gaps` go to content-curator.
- nDCG@10 against expert-labelled sets (0-3 relevance, 2 raters per segment, PT on S60 and
  TEEN). Target mean >= 0.85, no segment < 0.75 (fairness floor). Safety-violation count
  in the top 10 (NOT_RECOMMENDED, D-003 floor core, TEEN exclusions) must be 0.

Online (consenting accounts only, D-006; aggregated, cells with n < 10 suppressed):
- Start rate = sessions with >= 1 workout_started / sessions that showed results.
- Completion rate = workout_done / workout_started, per video and per segment.
- Return = 4-week retention per age x style segment (fairness check: flag any segment
  more than 10 points below the overall rate).

## 7. Open questions
- PT: confirm G2 scope "CORE anywhere in body_focus" (conservative reading of D-003) and
  the -0.15 floor-core penalty; own the safety rule table.
- content-curator (ranking-data-scientist-01): `quality_score` rubric, `alternative_id`,
  `added_date`; count of D-003 gaps.
- Constants are untuned until expert-labelled sets exist.

## 8. v0.2 changes (2026-12-16, reference implementation `src/lib/rank.js`)
- API: `rankVideos(catalogue, profile, options) -> [{ video, score, reasons[], safetyNotes[],
  badges[], suitability }]` (main list) and `rankCatalogue(...)` -> `{ results, notSuggested,
  hiddenFloorCount, gaps, excluded, warnings }`. `normalizeCatalogue(json)` accepts
  catalogue.json, a video array or the curator review file (mapping table in its JSDoc).
  Profile is camelCase: `{ ageGroup, movementStyle, bodyFocus, floorOk?, equipment?[],
  maxMinutes?, jointFriendly? }` (snake_case aliases accepted). `why` is now the `reasons`
  array (join with " · " in the UI). Focus label CORE = "Core strength".
- G0 (new): only `status PUBLISHED` + `reviewed_by` PT + non-empty `review_date` are ranked.
- G4 changed: COMFORT + (HIGH impact, unknown impact or `has_jumps`) is **excluded**, not tier 1
  (taxonomy: Comfort = no jumping). Tiers are gone. Fixture E6 drops e6-hiit-core.
- G1 adds a title check against the banned-phrase patterns (curator lint gaps: "belly fat",
  "burn fat", "lose fat", afterburn); a match sets `banned_phrase`.
- G2: unknown `floor_work` counts as floor (fail-safe). `gaps` lists only hidden videos that
  would otherwise be suggested for the age (not NOT_RECOMMENDED).
- Curator `CHECK_X` flags count as X for the PT rule table until PT resolves them.
- User filters (not safety): `equipment` (CHAIR, BED, COUNTER, WALL, MAT always assumed;
  `*_optional` never filters) and `maxMinutes`; counts returned in `excluded` so the UI can
  offer to relax them. Safety gates are never relaxed.
- `safetyNotes`: floor work, follow easier options (OK_WITH_MODS), keep a chair or counter
  within reach (support or BALANCE_DEMAND), jumps (march instead), A40 bend/twist slow.

## 9. v0.3 changes (2026-12-16, PT answer in ranking-data-scientist-02)
- G4 COMFORT gate (PT, high confidence): also excluded when `safetyFlags` (CHECK_ included)
  contain JUMPS_PLYOMETRIC or BALLISTIC; MODERATE passes only when `has_jumps` is `no`
  (unknown = excluded). LOW with unknown jumps still passes unless a jump flag is present.
  On today's catalogue every `has_jumps` is unknown, so COMFORT sees no MODERATE videos until
  viewing confirms them.
- Rule table: all 47 PT rows; optional `style` key (`ruleMatches`: age and style must match
  when given; a row with neither never matches). `effectiveSuitability` now takes the style.
- `FLOOR_TRANSFER` is added to `safetyFlags` when `floorWork === true` (not when unknown;
  unknown floor is already hidden by G2 and never PUBLISHED). Effect: S60 floor videos are
  OK_WITH_MODS, which replaces any extra floor penalty outside core. Fixture E3 floor scores
  change 0.82 -> 0.67.
- Flag aliases (`FLAG_ALIASES`): JUMP_LANDING, JUMPS_OPTIONAL -> JUMPS_PLYOMETRIC;
  LOADED_HINGE -> LOADED_HIP_HINGE; LOADED_OVERHEAD -> OVERHEAD_LOAD; STEP_UP_HEIGHT ->
  SINGLE_LEG_LOAD; LOADED_SPINAL_FLEXION -> SPINAL_FLEXION_REPEATED.
- Equipment aliases: bench_or_chair / chair_or_bench -> CHAIR (household, never filters);
  dumbbell_light -> DUMBBELLS; dumbbell(s)_or_kettlebell -> DUMBBELLS (no either-or in the
  model yet; a kettlebell-only user loses that video). catalogue.json now normalises with no
  warnings.
- `safetyNotes` order: the video's own PT `safety_note` first (it carries condition-claim
  wording and the card shows note [0]); then floor work, easier options, support, jumps;
  bend/twist (PT wording) at every age where the video is not NOT_RECOMMENDED, with the
  SPINAL_FLEXION_TEEN wording for TEEN (TEEN with only LOADED_TWIST: "keep them slow");
  BED position; then flag notes HIGH_INTENSITY, INVERSION, NORDIC_HAMSTRING, LOADED_HIP_HINGE,
  OVERHEAD_LOAD, SINGLE_LEG_LOAD, BACKWARD_WALKING, EXTREME_FLEXIBILITY, WRIST_LOAD. Exact
  duplicates are dropped, and a flag note is dropped when the video's own note already
  contains its first clause. Wording is the PT's (`SAFETY_NOTE`, tested equal to
  `meta.flag_notes_for_cards`); legal check pending (physical-therapist-safety-reviewer-01 b).
- Every result has `redFlagNote` (SAFETY_NOTE.RED_FLAG): show it on every card or always
  visible on the player page.
- Tests: 31 (`node --test tests/rank.test.mjs`), including a lint test that no note constant,
  PT card note or video `safety_note` matches the banned-phrase patterns.
- Dry run on catalogue.json as if all 129 non-rejected videos were PUBLISHED: S60+COMFORT
  42 main, 61 not suggested, 17 floor-core hidden; TEEN+COMFORT 27 main.
