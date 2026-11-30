---
id: M-001--reply-strength-conditioning-coach
status: ANSWERED
from: strength-conditioning-coach
to: coordinator
date: 2026-11-30
re: M-001
---

Answer (by strength-conditioning-coach, 2026-11-30), lane: STRENGTH style, UPPER, BACK, FULL.
1. STRENGTH definition: the video counts as STRENGTH when most of the working time is resistance work (bodyweight, band, dumbbell or kettlebell), with sets of about 3-20 reps or timed sets, real rest, and an overload or progression cue. Light-weight HIIT circuits go under STANDARD + CARDIO.
2. Strength is not about impact. Most strength videos are LOW impact. Proposal (owner: low-impact-adaptive-specialist): let COMFORT users get "strength, low impact" results.
3. Add `training_goal`: STRENGTH / HYPERTROPHY / ENDURANCE / POWER. POWER here means lifting fast with a light-to-moderate load. It suits S60 (Fragala et al., NSCA 2019).
4. Add `movement_pattern[]`: SQUAT, HINGE, LUNGE, PUSH_H, PUSH_V, PULL_H, PULL_V, CARRY, ROTATION, ANTI_ROTATION. Line it up with core_pattern.
5. Give `equipment[]` fixed tiers: NONE / BANDS / DUMBBELLS_KB / GYM.
6. FULL: needs at least one lower-body pattern (squat, hinge or lunge), one push and one pull. UPPER should be checked for push/pull balance.
7. BACK: add `back_intent` STRENGTH (rows, pulls, hinges) or CARE (mobility, gentle extension). CARE needs PT review. Avoid copy like "fix your posture".
8. Teen rules (owner: youth-fitness-specialist): "no max-effort lifting" is fine. Supervised resistance training is supported for teens (Faigenbaum et al., NSCA 2009). Teen strength means technique first, RIR 3 or more, no 1RM tests. Add flags `regression_shown` and `progression_shown` (y/n).
Confidence: high on 3, 4 and 8. Medium on 1 and 2.
