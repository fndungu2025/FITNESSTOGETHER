# Catalogue: UPPER, BACK and FULL workout types

Owner: strength-conditioning-coach. Answers exercise-physiologist-01 (2026-11-30). Draft
for merging into the team catalogue. Not safety-approved: physical-therapist-safety-reviewer
signs off before any content ships.

Status of flags: LOADED_OVERHEAD and LOADED_HINGE defaults are under review by the PT and
active-aging-specialist (strength-conditioning-coach-01). Flags marked * are new proposals
from this file. LOADED_TWIST, LOADED_SPINAL_FLEXION (M-002), BALANCE_DEMAND (M-003) and
FLOOR_WORK (D-003) already exist.

## Legend
- Suitability: **R** = RECOMMENDED, **M** = OK_WITH_MODS, **X** = NOT_RECOMMENDED.
- Style: COMFORT / STANDARD / STRENGTH (taxonomy section 2). Impact: LOW / MODERATE / HIGH.
- Position: STANDING / SEATED / WALL_COUNTER / FLOOR (core-specialist's proposal).
- Equipment tiers: NONE / BANDS / DUMBBELLS_KB / GYM.
- Focus: primary first, then up to 2 secondary (exercise-physiologist's inclusion rule:
  primary = most of the working time).
- Load is given as RIR (reps in reserve) or RPE, never as a fixed weight.
- Every video must show one regression and one progression (`regression_shown`,
  `progression_shown`).

## UPPER (arms, chest, shoulders)

| # | Workout type | Focus | Goal | TEEN | A18 | A40 | S60 | Style | Impact | Position | Equipment | Duration | Regression → Progression | Safety flags / mods |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| U1 | Push-up ladder (horizontal push, bodyweight) | UPPER; CORE | Strength, endurance (chest, triceps, front shoulder) | R | R | R | M | STRENGTH, STANDARD | LOW | WALL_COUNTER, FLOOR | NONE | 10–20 min | Wall push-up → incline → knee → full → decline | FLOOR_WORK for knee/full versions; S60 default to wall or counter version; WRIST_LOAD* (fists or handles as a mod) |
| U2 | Chest press (band standing, dumbbell floor or bench press) | UPPER | Strength, hypertrophy | R | R | R | R (standing band or seated) | STRENGTH | LOW | STANDING, SEATED, FLOOR | BANDS, DUMBBELLS_KB, GYM | 15–30 min | Light band press standing → single-arm dumbbell bench press | FLOOR_WORK for floor press; S60 standing/seated band version |
| U3 | Overhead press (vertical push, dumbbell or band) | UPPER; CORE | Strength, shoulder function | M (light, technique first, RIR 3+) | R | R | M | STRENGTH | LOW | SEATED, STANDING | BANDS, DUMBBELLS_KB, GYM | 15–25 min | Seated landmine or incline press, pain-free range → standing single-arm press | LOADED_OVERHEAD (pending PT): S60 seated, light, pain-free range, swap to incline/landmine if the shoulder hurts |
| U4 | Pike push-up / handstand push-up progression | UPPER | Strength, skill | M | R | M | X | STRENGTH | LOW | FLOOR | NONE | 10–20 min | Hands-on-bench pike push-up → feet-elevated pike → wall handstand push-up | INVERTED*(head below heart; blood-pressure and dizziness risk), WRIST_LOAD*, LOADED_OVERHEAD |
| U5 | Dips (bench/chair dips, bar dips) | UPPER | Strength (triceps, chest) | M | M | M | X | STRENGTH | LOW | SEATED (chair edge), GYM bars | NONE, GYM | 5–15 min (usually a block) | Seated armrest press (push up from chair arms) → bar dips | SHOULDER_EXTENSION_LOAD* (front-shoulder stress at the bottom); for S60 use the armrest press, which also trains getting out of a chair |
| U6 | Arm isolation (biceps curls, triceps kickbacks/pushdowns, overhead triceps extension) | UPPER | Hypertrophy, endurance | R | R | R | R | STRENGTH, STANDARD | LOW | STANDING, SEATED | BANDS, DUMBBELLS_KB, GYM | 10–20 min | Seated light band curl → slower tempo (3 s lowering) or heavier load at the same RIR | Overhead triceps extension = LOADED_OVERHEAD for S60; prefer kickbacks or band pushdowns |
| U7 | Shoulder raises (lateral, front, rear-delt) | UPPER; BACK | Hypertrophy, endurance | R | R | R | R | STRENGTH, STANDARD | LOW | STANDING, SEATED | BANDS, DUMBBELLS_KB | 10–15 min | No-load raises, partial range → heavier or longer holds | Keep below shoulder height if painful; no swinging |
| U8 | Rotator cuff and scapular work (band external rotation, Y-T-W, wall slides) | UPPER; BACK | Shoulder health, endurance | R | R | R | R | COMFORT, STANDARD | LOW | STANDING, SEATED, WALL_COUNTER | NONE, BANDS | 5–15 min | No-load range → heavier band or prone Y-T-W | Prone Y-T-W = FLOOR_WORK; offer standing band version. Not rehab: no "fixes your shoulder" copy |

## BACK (back & posture)

`back_intent` proposal: STRENGTH (rows, pulls, hinges) or CARE (mobility, gentle extension,
posture habits). CARE videos need PT review. No "fix your posture" or "cure back pain" copy.

| # | Workout type | Focus | Goal | TEEN | A18 | A40 | S60 | Style | Impact | Position | Equipment | Duration | Regression → Progression | Safety flags / mods |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 | Horizontal pull / rows (band row, dumbbell row, chest-supported row, inverted row) | BACK; UPPER | Strength, hypertrophy, posture muscles | R | R | R | R (seated band or supported row) | STRENGTH | LOW | SEATED, STANDING, FLOOR (inverted row) | BANDS, DUMBBELLS_KB, GYM | 15–25 min | Seated band row → single-arm dumbbell row (bench-supported) → inverted row | Unsupported bent-over row holds a hinge: M for S60, use hand on bench or chest support |
| B2 | Vertical pull (band pulldown, assisted/negative pull-ups, pull-ups) | BACK; UPPER | Strength | R (assisted) | R | R | M | STRENGTH | LOW | SEATED, STANDING, HANGING | BANDS, GYM (bar) | 15–25 min | Seated band pulldown → band-assisted pull-up → full pull-up | HANGING* (grip and shoulder load): S60 seated band pulldown is R, hanging is X by default |
| B3 | Hinge strength (Romanian deadlift, deadlift, good morning, hip hinge drills) | BACK; LEGS | Strength (back of the body), lifting mechanics | M (dowel drills first, coached, RIR 3+, no 1RM) | R | M | M (from box/chair height) / X (from floor) | STRENGTH | LOW | STANDING | NONE, BANDS, DUMBBELLS_KB, GYM | 20–30 min | Hip hinge with dowel or band pull-through → single-leg RDL or trap-bar deadlift | LOADED_HINGE (pending PT). Glute-dominant hinge videos (primary LEGS) go to lower-body-specialist |
| B4 | Kettlebell swing (ballistic hinge) | FULL; BACK | Power, conditioning | M (technique coached, light) | R | M | X | STRENGTH | LOW (feet stay down, but ballistic) | STANDING | DUMBBELLS_KB | 10–20 min | Band pull-through or hinge drill → single-arm swing | LOADED_HINGE + BALLISTIC*; X for S60 per strength-conditioning-coach-01 proposal |
| B5 | Back extensor strength (prone back extension, "superman", standing wall extension, back-extension bench) | BACK | Extensor endurance, posture | R | R | R | M | STRENGTH, STANDARD | LOW | FLOOR, STANDING, WALL_COUNTER | NONE, GYM | 5–15 min | Standing wall back extension → prone extension with longer holds or bench back extension | FLOOR_WORK; S60 standing version by default. Gentle extension fits bone-health guidance (Too Fit to Fracture). Bird dog is CORE (core-specialist) |
| B6 | Upper-back and posture care (band pull-aparts, scapular squeezes, thoracic mobility, chin tucks) | BACK; MOBILITY | Upper-back endurance, mobility | R | R | R | R | COMFORT | LOW | SEATED, STANDING, WALL_COUNTER | NONE, BANDS | 5–15 min | Scapular squeezes with no band → heavier band pull-apart or face pull | back_intent CARE: PT review. Thoracic rotation: no loaded twist (LOADED_TWIST X for S60). Mobility overlap → low-impact-adaptive-specialist |

## FULL (full body)

FULL rule (my M-001 proposal): at least one lower-body pattern (squat, hinge or lunge), one
push and one pull. Videos missing a pull are tagged by their real primary focus.

| # | Workout type | Focus | Goal | TEEN | A18 | A40 | S60 | Style | Impact | Position | Equipment | Duration | Regression → Progression | Safety flags / mods |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F1 | Bodyweight full-body strength (squat, push-up, row or band pull) | FULL | Strength, endurance | R | R | R | M (chair/wall versions R) | STRENGTH, STANDARD | LOW | STANDING, WALL_COUNTER, FLOOR | NONE (+ BANDS for the pull) | 20–30 min | Chair squat + wall push-up + band row → split squat + full push-up + inverted row | FLOOR_WORK if floor push-ups; bodyweight pulls need a band or table |
| F2 | Dumbbell / kettlebell full-body strength (goblet squat, row, press, RDL in sets) | FULL | Strength, hypertrophy | M (technique first, RIR 3+) | R | R | M | STRENGTH | LOW | STANDING, SEATED | DUMBBELLS_KB | 30–45 min | Bodyweight or band version → heavier load or unilateral moves at the same RIR | LOADED_HINGE and LOADED_OVERHEAD apply if included |
| F3 | Band full-body strength | FULL | Strength, endurance | R | R | R | R | STRENGTH, COMFORT | LOW | STANDING, SEATED | BANDS | 20–30 min | Lighter band, seated → heavier band, standing, slower tempo | Check band anchor safety (door anchor shown on screen) |
| F4 | Machine / gym full-body | FULL | Strength, hypertrophy | M (supervised) | R | R | R | STRENGTH | LOW | SEATED, STANDING | GYM | 30–45 min | Lighter machine settings, fewer sets → free weights | Machines are stable and suit S60 well; teens need supervision (NSCA youth position) |
| F5 | Loaded carries (farmer's, suitcase, front-rack, overhead carry) | FULL; CORE | Grip, trunk stability, daily-life strength | R | R | R | M | STRENGTH | LOW | STANDING | DUMBBELLS_KB (or shopping bags) | 5–15 min (usually a block) | Standing hold (no walking) → suitcase carry, longer distance | BALANCE_DEMAND; S60 holds first, then short walks with support nearby (M-003). Overhead carry = LOADED_OVERHEAD, X for S60 by default |
| F6 | Everyday-function strength (sit-to-stand, step-up, wall push-up, lift-and-carry, reach) | FULL; BALANCE | Function, independence | R | R | R | R | COMFORT, STRENGTH | LOW | SEATED, STANDING, WALL_COUNTER | NONE, DUMBBELLS_KB | 15–30 min | Sit-to-stand using hands, higher chair → slower lowering or holding a weight | Floor-transfer practice = FLOOR_WORK, needs PT review for S60. Balance overlap → active-aging-specialist |
| F7 | Power training, low impact (fast sit-to-stand, fast band row/press, medicine-ball chest pass) | FULL | Power, function | M (med-ball throws R) | R | R | M | STRENGTH | LOW | SEATED, STANDING | NONE, BANDS, DUMBBELLS_KB | 15–25 min | Normal-speed reps → fast lifting phase (controlled lowering) | S60: RPE 5–6, 6–10 fast reps, no jumping (pending active-aging-specialist, strength-conditioning-coach-01). Fragala et al. 2019 |
| F8 | Plyometric / jumping power (jump squats, burpees, med-ball slams, box jumps) | FULL; LEGS | Power, athleticism | M (low volume, landing skill first) | R | M | X | STRENGTH, STANDARD | HIGH | STANDING, FLOOR (burpee) | NONE, DUMBBELLS_KB | 10–20 min | Squat-to-calf-raise or step-back burpee → jump squat → box jump | HIGH_IMPACT*; never in COMFORT. Conditioning-focused jump circuits go to CARDIO (exercise-physiologist); leg plyos to lower-body-specialist |
| F9 | Rotation / anti-rotation full-body (band woodchop, Pallof press, landmine rotation) | FULL; CORE | Trunk control, rotational strength | R | R | R | M (Pallof R) | STRENGTH, STANDARD | LOW | STANDING, SEATED, HALF_KNEELING | BANDS, DUMBBELLS_KB, GYM | 10–20 min | Pallof hold → band woodchop → landmine rotation | LOADED_TWIST X for S60 (M-002); core-only videos → core-specialist |
| F10 | Strength-endurance circuit (light load, 15+ reps or timed sets, short rest) | FULL | Muscular endurance | R | R | R | M (longer rest, chair options) | STANDARD | LOW–MODERATE | STANDING, SEATED | NONE, BANDS, DUMBBELLS_KB | 20–40 min | Longer rest, fewer rounds → shorter rest, more rounds | If mostly heart-rate work (HIIT), tag CARDIO primary, not STRENGTH |
| F11 | Seated / chair full-body strength | FULL | Strength, function | R | R | R | R | COMFORT, STRENGTH | LOW | SEATED | NONE, BANDS, DUMBBELLS_KB | 15–30 min | No load, small range → band or dumbbells, slower tempo | chair_option = y; chair must be stable and without wheels |

## Programming defaults (by goal)

| Goal | Sets x reps | Effort | Rest | Tempo | Age notes |
|---|---|---|---|---|---|
| Strength | 2–4 x 4–8 | RIR 2–3 | 2–3 min | Controlled | TEEN: 6+ reps, RIR 3+, no 1RM tests. S60: 8–12 reps, RIR 2–4 to start |
| Hypertrophy | 2–4 x 8–15 | RIR 1–3 | 60–90 s | 2–3 s lowering | All groups |
| Endurance | 1–3 x 15–25 or 30–45 s | RIR 2–4 | 30–60 s | Steady | All groups |
| Power | 2–4 x 3–6 (S60 6–10) | RPE 5–6, stop when speed drops | 1–2 min | Fast up, controlled down | No jumping for S60 |

Beginners of any age: 1–2 sets, 2–3 times a week, all major patterns (ACSM 2009; WHO 2020
muscle-strengthening on 2+ days a week).

## Sources
- Faigenbaum et al., Youth resistance training: updated position statement (NSCA), J Strength Cond Res 2009.
- Fragala et al., Resistance training for older adults: NSCA position statement, J Strength Cond Res 2019.
- ACSM position stand, Progression models in resistance training for healthy adults, Med Sci Sports Exerc 2009.
- Giangregorio et al., Too Fit to Fracture recommendations, Osteoporos Int 2014.
- WHO Guidelines on physical activity and sedentary behaviour, 2020.
(Cited from knowledge, not re-fetched on 2026-12-15.)

## Open items
- New flags marked * (WRIST_LOAD, INVERTED, SHOULDER_EXTENSION_LOAD, HANGING, BALLISTIC,
  HIGH_IMPACT) need PT approval; exercise-physiologist sends the merged catalogue to the PT.
- HALF_KNEELING (F9) maps to core-specialist's proposed KNEELING position; HANGING (B2)
  matches their proposed HANGING position. Content-curator decides the final list.
- Rows marked "pending PT" change if strength-conditioning-coach-01 is answered differently.
