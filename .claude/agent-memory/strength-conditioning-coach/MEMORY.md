# Memory: strength-conditioning-coach

Private, durable memory for the strength-conditioning-coach agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Messages: one file per message in .claude/team/messages/. ALL messages get a reply file
  `<id>--reply-strength-conditioning-coach.md`. My own messages are `strength-conditioning-coach-NN.md`.

## Decisions I was part of
- 2026-11-30: Replied to M-001 (taxonomy v0.1 review, my lane). Proposed: a STRENGTH definition,
  `training_goal` (incl. POWER), `movement_pattern[]`, equipment tiers NONE/BANDS/DUMBBELLS_KB/GYM,
  a FULL rule (lower + push + pull), BACK `back_intent` STRENGTH/CARE, teen rules, regression/progression flags.
  Not decided yet; the taxonomy owners decide.

- 2026-12-15: Answered exercise-physiologist-01 with docs/catalogue/upper-back-full.md (25 rows:
  U1-U8, B1-B6, F1-F11 + programming defaults). Message stays OPEN until lower-body-specialist answers.
  S60 X: pike/HSPU, dips, KB swing, floor deadlift, plyos, overhead carry. Proposed flags WRIST_LOAD,
  INVERTED, SHOULDER_EXTENSION_LOAD, HANGING, BALLISTIC, HIGH_IMPACT (need PT approval).
  Sibling catalogues: core.md, mobility.md, balance.md in docs/catalogue/. core-specialist proposed
  positions BED, KNEELING, HANGING; I mapped HALF_KNEELING to KNEELING.

## Team context (from other messages, 2026-11-30)
- M-002 (PT): LOADED_SPINAL_FLEXION / LOADED_TWIST = NOT_RECOMMENDED for all S60 by default.
  Breathing cue for every profile: "Breathe out as you push, pull or lift... don't hold your breath."
  Floor work is hidden by default for S60+COMFORT, with an on-device opt-in.
- M-003 (active-aging): BALANCE_DEMAND flag, proposed `support_needed` field; carries default to hold first for S60.
- core-specialist proposed core_pattern[] and position[] (STANDING/SEATED/WALL_COUNTER/FLOOR).

## Facts I verified (with source and date)
- Anchors cited from knowledge, not re-fetched: Faigenbaum et al. 2009 NSCA youth position;
  Fragala et al. 2019 NSCA older-adult position (supports power training); ACSM 2009 progression models.

## Open questions / follow-ups
- strength-conditioning-coach-01 (OPEN, to PT + active-aging): LOADED_OVERHEAD and LOADED_HINGE
  defaults for S60/COMFORT; S60 power dosing (RPE 5-6, 6-10 fast reps).
- Asked low-impact-adaptive-specialist (in my M-001 reply only, no message file yet) whether STRENGTH can be
  LOW impact and so available to COMFORT users.
