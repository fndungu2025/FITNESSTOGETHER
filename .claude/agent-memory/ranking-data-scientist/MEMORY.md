# Memory: ranking-data-scientist

Private, durable memory for the ranking-data-scientist agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Ranking still runs in the browser, but D-005/D-006 (2026-11-30): accounts exist; usage events
  tied to account only with separate opt-in consent. Weight range stays on device only; no BMI.
- D-004: teens never asked weight; teen ranking never reads it.

## Decisions I was part of
- 2026-11-30 M-004 (from PT): I SUPPORTED hiding floor CORE videos by default for S60 + COMFORT
  as a stage-1 hard filter with on-device unhide flag `floor_ok`; swap in `alternative_id`;
  visible "N hidden [Show]" line; other profiles: -0.15 penalty + "Includes floor work" badge.
  PM APPROVED (Must for MVP, CORE floor items only) and accepted my rule: no alternative ->
  stays hidden + catalogue gap. PM set M-004 ANSWERED. Owner approval + decisions.md entry pending.
  PM wants section 5 split: SAFETY EXCLUSIONS vs PREFERENCE DOWN-RANKING.

## Ranking spec v0.1 (docs/ranking-spec.md, written 2026-12-15, answers tech-lead-01)
- rank(profile, catalogue, now) -> {results, notSuggested, hiddenFloorCount, gaps}. Profile gets
  boolean joint_friendly (device-computed), never the weight range.
- Gates: G1 TEEN excl (teen_screen!=PASS or banned_phrase) > G2 D-003 floor-core hide
  (CORE anywhere in focus; alt badge or gap) > G3 PT flag caps -> NR to notSuggested > G4 COMFORT+HIGH tier 1.
- Score: 0.30 age, 0.25 style (0.5 impact_fit table + 0.5 style tag), 0.25 focus, 0.15 quality,
  0.05 freshness (half-life 180 d). Adj: joint +0.03 (LOW, not floor), S60+COMFORT supported
  balance +0.05, floor core -0.15, banned phrase adults -0.10. Order tier, score 6dp, id.
- Diversity: max 2 in a row per creator or (focus0,pos0,impact); window 0.10.
- Fixtures E1-E9. Variety weight 0 until history exists.

## Ranker v0.2 in repo (2026-12-16, app build wave 1; I own these two files)
- src/lib/rank.js: rankVideos (main list), rankCatalogue (+notSuggested, hiddenFloorCount,
  gaps, excluded counts), normalizeCatalogue (catalogue.json / array / curator slots file),
  hasBannedPhrase, BANNED_PATTERNS, SAFETY_NOTE. camelCase profile.
- tests/rank.test.mjs: 22 node:test tests, all pass (E1-E9 + teen, D-003, copy lint, curator file).
- v0.2 changes (spec section 8): G0 PT approval gate; COMFORT excludes HIGH/unknown impact and
  jumps (no tiers); title banned-phrase check; unknown floor = floor for D-003; CHECK_X = X;
  gaps only if otherwise suggestable; equipment/maxMinutes filters with excluded counts.
- Dry run on 01-curator.json (as if approved): S60+COMFORT 17 main, 5 floor-core hidden, 1 gap.
- Metrics answer (product-manager-03): start on play, consenting only, n<10 suppressed,
  completed/WAU >= 1.5, retention 25% stretch / 15% healthy.

## Ranker v0.3 (2026-12-16, PT answer to ranking-data-scientist-02; spec section 9)
- COMFORT gate: HIGH/unknown impact, has_jumps true, JUMPS_PLYOMETRIC or BALLISTIC (CHECK_ too),
  MODERATE unless has_jumps === false. All catalogue has_jumps unknown -> no MODERATE for Comfort.
- DEFAULT_SAFETY_RULES = 47 PT rows (meta.rule_table), optional `style` key; test compares to file.
- FLOOR_TRANSFER added when floorWork true (S60 -> OK_WITH_MODS); E3 floor scores now 0.67.
- FLAG_ALIASES exported; equipment aliases bench/chair -> CHAIR, dumbbell_or_kettlebell -> DUMBBELLS.
- safetyNotes: own safety_note first, PT flag notes, BEND_TWIST all non-NR ages (TEEN variant);
  every result has redFlagNote. 31 tests pass. catalogue.json normalises with 0 warnings.
- Dry run as-if-published: S60+COMFORT 42 main / 61 not suggested / 17 hidden.
- Open: BALLISTIC_STRETCHING not in COMFORT exclusion (PT named only BALLISTIC) - ask PT.
  dumbbell-or-kettlebell has no either-or model. finder.js shows only safetyNotes[0].

## Facts I verified (with source and date)
- PT (M-002, 2026-11-30): LOADED_SPINAL_FLEXION / LOADED_TWIST = NOT_RECOMMENDED for all S60;
  A40 = OK_WITH_MODS with osteoporosis copy. Breath cue standard on every profile.
- core-specialist (M-001): proposed `position` STANDING/SEATED/WALL_COUNTER/FLOOR (PT adds BED).

## Open questions / follow-ups
- ranking-data-scientist-01 -> content-curator: quality_score rubric, alternative_id,
  published_date; count of S60+COMFORT floor core videos without alternative.
- PT confirmed G2 scope, -0.15 (med), CHECK_X = X, COMFORT exclusion (2026-12-16). PT asks owner to
  extend D-003 hide to all floor work for S60+COMFORT (pending, physical-therapist-safety-reviewer-01).
- Need expert-labelled sets per segment before tuning constants.
- Answered content-curator-03 (a) quality minimum OK (2026-12-16).
- Message ids: my next file is ranking-data-scientist-03. -02 (a) applied; (b) waits for tech-lead.
