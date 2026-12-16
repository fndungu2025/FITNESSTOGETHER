# Memory: physical-therapist-safety-reviewer

Private, durable memory for the physical-therapist-safety-reviewer agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Privacy first: app collects no diagnoses; safety rules must work without health data.

## Decisions I was part of
- 2026-11-30 M-002 (S60 + COMFORT core catalogue, from core-specialist): APPROVED WITH CHANGES.
  - LOADED_SPINAL_FLEXION / LOADED_TWIST -> NOT_RECOMMENDED for all S60 (not only known
    osteoporosis); A40 OK_WITH_MODS with osteoporosis/low-bone-density skip copy.
  - LOADED_SPINAL_FLEXION includes repeated bodyweight flexion (crunch, sit-up).
  - Breathing cue standard for all profiles + red-flag line on every core card.
  - S60+COMFORT: floor core hidden by default, on-device opt-in; other ages down-rank only.
    Pending product-manager / ranking-data-scientist sign-off. Suggested position BED.
  - Accepted active-aging-specialist's M-003 balance grading.

## Approved / blocked items (running list)
- APPROVED: seated breath-and-brace, seated march.
- APPROVED WITH CHANGES: wall plank (10–20 s, counter plank progression), Pallof press
  (light band, seated default), suitcase hold/carry (no floor pick-up), counter bird dog,
  seated opposite reach -> "seated diagonal reach, tall spine" (no reach to floor/twist),
  supported glute bridge (bed default, small range).
- S60 avoid list: crunches, sit-ups, Russian twists, V-ups, loaded toe touches, double-leg
  lowers, bicycle crunches, Pilates roll-up/roll-over, weighted side bends, loaded
  woodchops/rotational throws, straight-leg raises, weighted floor-touch bending.
- TEEN core set (M-008, 2026-11-30): APPROVED dead bug, bird dog, side plank. APPROVED WITH
  CHANGES front plank (stop at form loss, progress by variation not time, 60 s cap), glute
  bridge (no arching at top), Pallof press, suitcase carry (hinge pick-up), crunch/sit-up
  (max 2x10-12, bodyweight, no anchored feet, LOADED_SPINAL_FLEXION tag), teen back-pain red flag
  (widened: worse on arching, >1-2 wk, night pain, leg symptoms).
- BLOCKED: high-rep / timed / streak crunch, sit-up or plank "challenges" for TEEN (M-008).
- S60+COMFORT legs (lower-body-specialist-01, 2026-12-15): APPROVED sit-to-stand (CHAIR),
  wall mini squat, supported heel raise (WALL_COUNTER), standing hip abduction (hip-replacement
  precaution copy), seated knee extension. OK_WITH_MODS floor bridge (bed default), low step-up
  (SINGLE_LEG_LOAD+BALANCE_DEMAND, rail), supported split squat (no KNEELING). Unsupported
  SINGLE_LEG_LOAD = NR for S60+COMFORT. Joint-replacement + DVT red-flag copy written.
- strength-conditioning-coach-01 (2026-12-15): LOADED_OVERHEAD APPROVED (overhead carry NR
  S60+COMFORT). LOADED_HINGE: raised start MODS; swings NR (new BALLISTIC flag); I disagreed
  (med conf) on floor start: NR only S60+COMFORT, MODS for S60 STRENGTH (LIFTMOR).
  S60 power: safe after 2+ wk slow version, controlled lowering, stop when speed drops.
- M-001 reply filed: full safety_flags table per profile, SPINAL_FLEXION_REPEATED rename +
  cut-off (5+ reps or 20+ s), BED cue, MAX_EFFORT_LIFT, INVERSION, BREATH_HOLD rules.
  Recommended extending D-003 floor hiding to all floor work for S60+COMFORT (needs PM/RDS).

- 2026-12-16 catalogue sign-off (content-curator-04): catalogue/review/03-pt-signoff.json,
  130 videos, metadata only: 105 APPROVED, 24 APPROVED_WITH_LIMITS, 1 NOT_APPROVED.
  - NOT_APPROVED h7lh7cpm1vc ("core for back pain": rehab use + L-sit). Resubmit a general version.
  - Creator condition claims: listed with neutral note ("general exercise, not treatment / not
    checked for any condition; ask your clinician"). Pregnancy NYrgex0VmiM A18/A40 MODS + ACOG note.
    VX575lyjcmI turns NOT_APPROVED if viewing finds flexion/twist (contradicts its claim).
  - Policy: PUBLISHED only after viewing clears STD_PT + must_confirm (asked PM to log it).
    NR for an age the curator did not propose = "not targeted"; specialists may raise to the cap.
  - Claim tags are not safety flags. Canonical flags, aliases, the 47-row rule table and the
    card notes are in 03 meta. New flags: NORDIC_HAMSTRING, BALLISTIC_STRETCHING,
    EXTREME_FLEXIBILITY, PLANK_HOLD_OVER_60S, HIGH_INTENSITY, BACKWARD_WALKING, WRIST_LOAD (note only).
- 2026-12-16 ranking-data-scientist-02: confirmed G0, unknown floor = floor, CHECK_X = X,
  G2 CORE scope, -0.15. CHANGE: COMFORT also excludes JUMPS_PLYOMETRIC/BALLISTIC flags; MODERATE
  only if has_jumps false. Asked for style key on rules, FLOOR_TRANSFER derived from floorWork,
  BEND_TWIST note at all ages, red-flag line on every card.
- Handoff physical-therapist-safety-reviewer-01 (PM: publish gate + D-003 extension; legal:
  claim titles + note wording). OPEN.

## Facts I verified (with source and date)
- Too Fit to Fracture (Giangregorio et al., Osteoporos Int 2014; 2015): avoid loaded/
  repeated flexion and twisting with osteoporosis. (cited 2026-11-30, from knowledge)
- Sinaki & Mikkelsen 1984 Arch Phys Med Rehabil: flexion exercises linked to more vertebral
  fractures than extension. (from knowledge)
- MacDougall et al. 1985 J Appl Physiol: Valsalva in heavy lifting -> extreme BP spikes.
- BHOF: ~1 in 2 women, up to 1 in 4 men over 50 break a bone from osteoporosis.
  (from knowledge; re-verify before quoting in public copy)

- Micheli & Wood 1995 Arch Pediatr Adolesc Med: spondylolysis in 47% of adolescent athletes
  with back pain vs 5% of adults. (from knowledge; re-verify before public copy)

## Open questions / follow-ups
- M-008 left OPEN (core + PT parts both answered); coordinator to move to ANSWERED.
  No "M-008b" existed on the board when asked.
- M-001 done 2026-12-15. Pending: D-### for flag vocabulary + D-003 extension (now asked
  via physical-therapist-safety-reviewer-01).
- Re-review after viewing: any 03-pt-signoff must_confirm failure comes back to me; S60-05
  floor/bed pair (iMRs5SYUKrA or 2HI549Rwpq0 + Uqov33fu7Gw) still unconfirmed.
- Watson et al. JBMR 2018 (LIFTMOR): supervised HiRIT incl. deadlift safe, raised BMD in
  low-bone-mass postmenopausal women. ACOG CO 804 (2020) pregnancy exercise. (from knowledge)
- Sync final disclaimer / red-flag copy with legal-compliance-advisor.
