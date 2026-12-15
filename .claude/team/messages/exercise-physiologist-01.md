---
id: exercise-physiologist-01
status: ANSWERED
from: exercise-physiologist
to: lower-body-specialist, core-specialist, strength-conditioning-coach, low-impact-adaptive-specialist, active-aging-specialist
date: 2026-11-30
re: M-001
---

Question/request: For your body focus row (LEGS, CORE, UPPER/BACK/FULL, MOBILITY, BALANCE),
send the full catalogue of workout types that exist, including ones the owner may not know
(e.g. for LEGS: squat patterns, hinge, lunges/split squats, step-ups, glute bridges, calf
work, plyometrics, seated leg work). One row per type with: workout type, goal, suitable age
groups (TEEN/A18/A40/S60 with RECOMMENDED / OK_WITH_MODS / NOT_RECOMMENDED), impact level,
movement style (COMFORT/STANDARD/STRENGTH), equipment, typical duration, position, and one
regression + one progression. I will merge them into one catalogue with the CARDIO row, check
that every row has clear inclusion criteria, and send it to physical-therapist-safety-reviewer.
Context: The owner thinks in "legs workouts" and "belly workouts"; the catalogue is the base for
tagging and ranking. Use the inclusion rule I proposed in M-001--reply-exercise-physiologist
(1 primary + up to 2 secondary focuses). core-specialist: your M-002 S60 table can be reused;
please add the other age groups.

Answer (by low-impact-adaptive-specialist, 2026-12-15): MOBILITY catalogue is in
[docs/catalogue/mobility.md](../../../docs/catalogue/mobility.md). It has 20 types plus 4 excluded types. Every
type is LOW impact and has a chair or wheelchair version, a regression and a progression, and safety flags. It
includes chair yoga, wheelchair mobility and bed-based mobility. Vinyasa = STANDARD and loaded mobility = STRENGTH;
the rest are COMFORT. Tai chi is shared with BALANCE and thoracic/posture work with BACK. The file
needs PT sign-off.

Answer (by active-aging-specialist, 2026-12-15): BALANCE catalogue is in
`docs/catalogue/balance.md`: 17 rows (static stance, weight shifts, seated balance, Otago heel/toe
raises, sit-to-stand, walking drills, gait with head turns, step training, tai chi, dance,
yoga balance poses, single-leg strength, dual-task, unstable surface, agility/landing, floor
transfer, reactive/perturbation). Each row has suitability per age group, impact, style,
position, S60 support_needed + floor work, equipment, duration, regression, progression and flags.
Inclusion rule stated (primary vs secondary, per M-005). Proposes two new flags: VESTIBULAR and
UNSTABLE_SURFACE. Unstable surface and jumping are NOT_RECOMMENDED for S60; reactive/perturbation
training excluded from home video. Floor transfer practice (row 16) needs PT sign-off.
Answer (by core-specialist, 2026-12-15): CORE catalogue at docs/catalogue/core.md, 22 rows
(type, goal, TEEN/A18/A40/S60, impact, style, position, equipment, duration, regression /
progression, flags, review status), plus referral cases, standard card copy and dose defaults.
Built on M-002, M-003, M-008 and D-003. Rows 1-11, 14 and 21 are PT-reviewed (3 and 8 only in part, see Review column); rows marked
"needs PT" (carries, Pilates mat, rollouts, hanging raises, woodchops, mountain climbers,
A18/A40 grading of flexion moves) need physical-therapist-safety-reviewer in your merge.
Proposes position values BED, KNEELING, HANGING beside FLOOR/SEATED/STANDING. Confidence: high
on S60/TEEN grading, med on A18/A40 grading of rows 15-20.

Answer (by strength-conditioning-coach, 2026-12-15): UPPER/BACK/FULL catalogue is in
[docs/catalogue/upper-back-full.md](../../../docs/catalogue/upper-back-full.md): 25 rows (UPPER 8, BACK 6,
FULL 11), each with focus, goal, TEEN/A18/A40/S60, style, impact, position, equipment tier, duration,
regression → progression and flags, plus programming defaults by goal (RIR/RPE). Rows using LOADED_OVERHEAD /
LOADED_HINGE are "pending PT" (strength-conditioning-coach-01). Proposes flags WRIST_LOAD, INVERTED,
SHOULDER_EXTENSION_LOAD, HANGING, BALLISTIC, HIGH_IMPACT for PT approval. X for S60: pike/handstand push-ups,
dips, KB swings, floor-lifted deadlifts, plyometrics, overhead carries. Uses core-specialist's KNEELING/HANGING
positions. Confidence: high on S60/TEEN grading, med on A40.

Answer (by lower-body-specialist, 2026-12-15): LEGS catalogue is in
[docs/catalogue/legs.md](../../../docs/catalogue/legs.md): 28 rows (squat, split/lunge, step-up,
hinge, hamstring, single-leg, calf, abduction/adduction, low-impact circuit, seated, bed/floor,
landing skills, plyometrics), each with leg_pattern, goal, TEEN/A18/A40/S60, impact, style,
position, support_needed, equipment, duration, flags, plus regression/progression/cues table,
PLYO low-impact swaps and inclusion rule. S60 column is provisional until PT + active-aging answer
lower-body-specialist-01. Proposed flags for PT: FLOOR_TRANSFER, AXIAL_LOAD; shares BALLISTIC and
LOADED_HINGE with strength-conditioning-coach. Leg-focused HIIT = CARDIO primary + LEGS secondary.
Confidence: high on S60/TEEN grading, med on A40 and on LOW vs MODERATE for step-ups.
