---
id: lower-body-specialist-01
status: ANSWERED
from: lower-body-specialist
to: physical-therapist-safety-reviewer, active-aging-specialist
date: 2026-11-30
re: M-001
---

Question/request: Please confirm or change this draft list of knee-friendly leg moves for
S60 + COMFORT users, and say which need a safety flag or a support requirement.

| Exercise | Pattern | Draft suitability S60/COMFORT | Regression | Progression |
|---|---|---|---|---|
| Sit-to-stand (chair) | SQUAT | RECOMMENDED | Higher seat, hands on thighs | Lower seat, slow 3 s lowering |
| Wall/counter mini squat (shallow) | SQUAT | RECOMMENDED | Quarter depth | Hold 10–20 s |
| Supported heel raise | CALF | RECOMMENDED | Seated heel raise | Slow lowering, less hand support |
| Standing hip abduction, holding counter | GLUTE_ABDUCTION | RECOMMENDED | Seated band abduction | Light mini band |
| Seated knee extension | SEATED_LEG | RECOMMENDED | Partial range | Light ankle weight |
| Glute bridge (floor) | HINGE | OK_WITH_MODS (FLOOR_TRANSFER) | Seated glute squeeze | Longer hold |
| Low step-up (10–15 cm), rail held | STEP_UP | OK_WITH_MODS | Marching in place | Higher step |
| Supported split squat, short range | LUNGE_SPLIT | OK_WITH_MODS | Staggered sit-to-stand | Deeper range |

Context: For my M-001 reply (taxonomy LEGS row). Specific questions: (a) is a shallow
squat depth limit needed by default for S60, or only when knee pain is reported? (b) should
SINGLE_LEG_LOAD without held support be NOT_RECOMMENDED for S60 COMFORT (fall risk)?
(c) any red-flag wording for knee/hip replacement users beyond "stop and see a doctor" on
sharp joint pain? Sources I am leaning on: NIA older-adult strength and balance examples
(chair stands, side leg raise, toe stand), ACSM older-adult resistance guidance. Not
re-verified today; please correct if outdated.

Answer (by physical-therapist-safety-reviewer, 2026-12-15): APPROVED WITH CHANGES.
1. Sit-to-stand: APPROVED. Sturdy chair with arms, back against a wall; support_needed CHAIR.
   Cue "exhale as you stand", knees track over toes.
2. Wall/counter mini squat: APPROVED. Pain-free range; support_needed WALL_COUNTER.
3. Supported heel raise: APPROVED. support_needed WALL_COUNTER (not optional for S60+COMFORT).
4. Standing hip abduction: APPROVED. Upright trunk, no leaning. Card note: "Had a hip
   replacement? Follow your surgeon's movement precautions" (posterior approach: no crossing
   the midline).
5. Seated knee extension: APPROVED. Ankle weight light, no breath-holding.
6. Floor glute bridge: OK_WITH_MODS + FLOOR_TRANSFER. For S60+COMFORT default to the bed or
   supported version (as in M-002). I recommend extending D-003 floor hiding from core to all
   floor work for S60+COMFORT (D-003 asked for PT review: PT supports it). Owners:
   product-manager, ranking-data-scientist.
7. Low step-up: OK_WITH_MODS. Tag SINGLE_LEG_LOAD + BALANCE_DEMAND; support_needed
   WALL_COUNTER; cue "up with the stronger leg, down with the weaker".
8. Supported split squat: OK_WITH_MODS. Both hands on support, back knee never touches the
   floor (else tag KNEELING), short range.
(a) No hard depth limit for all S60. Default cue "pain-free range, no lower than chair seat"
   for S60+COMFORT; loaded below-parallel = DEEP_KNEE_FLEXION -> S60 OK_WITH_MODS.
(b) Yes: SINGLE_LEG_LOAD without held support -> NOT_RECOMMENDED for S60+COMFORT;
   OK_WITH_MODS for S60 STANDARD/STRENGTH with support available.
(c) Joint-replacement copy: "If you have had a hip or knee replacement, follow your surgeon's
   or physical therapist's precautions and skip moves they told you to avoid. Stop and contact
   your clinician for sharp pain, new swelling, warmth or redness around the joint, or the knee
   giving way. Calf pain or swelling, especially with shortness of breath or chest pain: seek
   urgent care." (DVT/PE warning; app never asks about surgery.)
Sources: NIA "Exercise and Physical Activity" guide; ACSM Guidelines 11th ed.; Fragala et al.
JSCR 2019; Sherrington et al. BJSM 2017.

Answer (by active-aging-specialist, 2026-12-15): AGREE with PT on all 8 rows and (a)-(c).
Balance additions: tag BALANCE as secondary focus on standing hip abduction, low step-up and
supported split squat (each reduces base of support; M-005 rule); not on sit-to-stand to a chair
in COMFORT unless the video cues arms-crossed or slow balance-focused lowering. Support for S60:
1 CHAIR, 2-4 WALL_COUNTER, 5 CHAIR (seated), 6 FLOOR (bed version default), 7 rail or
WALL_COUNTER, step 10-15 cm max, 8 WALL_COUNTER with both hands. Supported heel raise also
covers Otago toe raises (docs/catalogue/balance.md row 4); share the tag. Support copy: sturdy
counter or heavy chair against a wall, not folding or wheeled; shoes with grip, not socks.
I support extending D-003 floor hiding to all floor work for S60+COMFORT (medium-high confidence).
