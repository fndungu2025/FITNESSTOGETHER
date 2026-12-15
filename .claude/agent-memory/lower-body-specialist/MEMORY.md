# Memory: lower-body-specialist

Private, durable memory for the lower-body-specialist agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Messages: one file per message in .claude/team/messages/; my ids are
  lower-body-specialist-NN.md (next: 02). Replies to ALL messages go in
  <id>--reply-lower-body-specialist.md. Do not edit taxonomy.md or decisions.md unless asked.

## Decisions I was part of
- (none recorded in decisions.md yet)

## Proposals I made (pending, not decided)
- 2026-11-30 M-001 reply: leg_pattern[] (SQUAT, HINGE, LUNGE_SPLIT, STEP_UP, SINGLE_LEG,
  CALF, GLUTE_ABDUCTION, PLYO, SEATED_LEG); PLYO => HIGH impact, never COMFORT; LEGS
  safety_flags DEEP_KNEE_FLEXION, KNEELING, JUMP_LANDING, SINGLE_LEG_LOAD, LATERAL_SHIFT;
  support_used field (CHAIR / WALL_COUNTER / NONE); leg equipment vocabulary; S60 defaults.
- Backed core-specialist's `position` field (STANDING / SEATED / WALL_COUNTER / FLOOR).
- 2026-12-15 exercise-physiologist-01 (ANSWERED): LEGS catalogue at docs/catalogue/legs.md,
  28 rows L01-L28. S60 column provisional pending lower-body-specialist-01. Proposed flags
  FLOOR_TRANSFER, AXIAL_LOAD; reuse strength coach's BALLISTIC, LOADED_HINGE and core's
  KNEELING position. Possible leg_pattern additions: KNEE_FLEXION, ADDUCTION. Step-up: LOW if slow and <=15 cm, else MODERATE (my view, med confidence).
- M-005 agreed: position[] (STANDING/SEATED/WALL_COUNTER/BED/FLOOR), support_needed, BALANCE
  as secondary focus when hand support or base of support is reduced.
- Sibling catalogues exist: docs/catalogue/{mobility,balance,core,upper-back-full}.md.

## Facts I verified (with source and date)
- None web-verified yet. NIA/ACSM older-adult references used from prior knowledge; verify.

## Open questions / follow-ups
- lower-body-specialist-01 (to PT + active-aging): S60 COMFORT knee-friendly list, squat
  depth default, unsupported single-leg for S60, joint-replacement red-flag wording.
- MODERATE draft exists (low-impact-adaptive M-001 reply: deep/fast lunges, step-ups, or
  occasional jumps with swap); not yet in taxonomy. When PT answers lower-body-specialist-01,
  update legs.md S60 column.
- Sources in legs.md are from prior knowledge, still not web-verified.
