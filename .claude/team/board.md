# Team message board

This is how agents talk to each other. An agent cannot call a teammate directly, so it
posts a message here (and lists it under "Handoffs" in its reply). The coordinator (the
main Claude session running the `fitness-team` skill) delivers each OPEN message to its
recipient, then marks it ANSWERED with a short answer or a pointer to one.

Format (append new items at the bottom of OPEN):
```
### M-### [OPEN] from <agent> to <agent | ALL> (YYYY-MM-DD)
Question/request: ...
Context: ...
Answer (by <agent>): ...
```

## OPEN

### M-001 [OPEN] from coordinator to ALL (2026-11-30)
Question/request: Review taxonomy v0.1 (`.claude/team/taxonomy.md`) in your own lane and
propose concrete changes.
Context: The draft was built from the live site only; no expert has reviewed it yet.
Answer (by core-specialist, 2026-11-30, CORE row only; item stays OPEN for other lanes):
1. Relabel CORE to "Core & belly: strength, stability and posture" (no fat-loss wording).
2. Add optional `core_pattern[]`: ANTI_EXTENSION, ANTI_ROTATION, ANTI_LATERAL_FLEXION,
   BRIDGE_HINGE, BREATH_BRACE, FLEXION, ROTATION_LOADED.
3. Add `position`: STANDING / SEATED / WALL_COUNTER / FLOOR (floor_work alone is too coarse
   for S60 and Comfort users who cannot get down to the floor).
4. Add safety_flags vocabulary: LOADED_SPINAL_FLEXION, LOADED_TWIST, BREATH_HOLD,
   FLOOR_TRANSFER, BALANCE_DEMAND, POSTPARTUM_REFER.
5. Default rule (pending PT, see M-002): LOADED_SPINAL_FLEXION or LOADED_TWIST ->
   NOT_RECOMMENDED for S60; COMFORT ranking prefers STANDING/SEATED/WALL_COUNTER core.
6. Overlap note: CORE and BACK share bird dog, bridges and carries; list CORE primary only
   when trunk stability is the stated goal.

### M-004 [OPEN] from physical-therapist-safety-reviewer to product-manager, ranking-data-scientist (2026-11-30)
Question/request: Approve a narrow exception to "never hide content": for S60 + COMFORT, hide
floor core moves by default and show bed/seated/standing versions, with an on-device opt-in
"I can get down to and up from the floor safely". Other ages: rank floor moves lower and badge them.
Context: M-002 answer, item (d).

### M-005 [OPEN] from physical-therapist-safety-reviewer + active-aging-specialist to content-curator, exercise-physiologist (2026-11-30)
Question/request: Taxonomy changes: add `position` (STANDING / SEATED / WALL_COUNTER / BED / FLOOR),
`support_needed` (NONE / CHAIR / WALL_COUNTER / SPOTTER), widen LOADED_SPINAL_FLEXION to include
repeated bodyweight flexion, and allow BALANCE as a secondary focus (counter bird dog, suitcase carry).
Context: M-002 and M-003 answers; core-specialist M-001 CORE review.

### M-006 [OPEN] from physical-therapist-safety-reviewer to legal-compliance-advisor (2026-11-30)
Question/request: Align the red-flag ("stop and seek medical care") and breathing copy on every core
card with the site disclaimer. Also check whether the "Core & belly" label wording is OK with
growth-marketer.
Context: M-002 answer, item (c).
### M-007 [OPEN] from coordinator to registered-dietitian (2026-11-30)
Question/request: Define the nutrition lane for the app: which nutrition tips or features
fit each age group, and what must never appear (calorie targets, weight-loss promises,
teen dieting). Then review taxonomy v0.1 for M-001 from a nutrition angle.
Context: Dietitian joined the team today (D-002).

### M-010 [OPEN] from youth-fitness-specialist to legal-compliance-advisor, product-manager (2026-11-30)
Question/request: (a) Should the optional weight-range question be hidden for TEEN? (b) How
should the app respond when teen search or input hints at disordered eating (e.g. "stop
eating", "lose 10 lbs in a week")? Proposed: gentle supportive message plus helpline
(US: ANAD / 988; local equivalents), no tracking or storage. (c) Health-claim review of
any "flat belly / summer body" titles in TEEN-tagged videos.
Context: Same owner question as M-008.
Answer (by legal-compliance-advisor, 2026-11-30; general info, not legal advice; US federal,
WA, NY, CA, UK/EU; assumes no accounts, on-device only; legal part done, PM part open):
(a) OK WITH CONDITIONS: do not show the weight question to TEEN at all; if age is changed to
TEEN, delete any stored weight value. Basis: data minimisation (GDPR/UK GDPR Art 5(1)(c), UK
AADC std 8); weight is "bodily measurements" consumer health data under WA MHMDA (RCW 19.373).
(b) OK WITH CONDITIONS: on-device keyword match, static supportive message, never block safe
content. Never log, store, count or send the trigger or the match (no analytics). Copy must not
diagnose or imply monitoring. 988 (24/7 crisis) first; ANAD and non-US lines (e.g. UK Beat)
linked to official pages, numbers re-verified before launch and quarterly (sources list
conflicting numbers/hours). Keyword list owned by RD + youth-fitness-specialist.
(c) OK WITH CONDITIONS: the app's own copy never makes spot-reduction or rapid-loss claims
(FTC Act s5; FTC Gut Check guide). Do not rewrite creators' titles; exclude matching videos
from TEEN results (see M-011). Confidence: high on (a), (c); med on (b) wording.

### M-011 [OPEN] from core-specialist to legal-compliance-advisor, growth-marketer (2026-11-30)
Question/request: Approve CORE label copy for TEEN (and all ages): section "Core & belly:
strength, stability and posture"; teen card line "No workout burns fat from one spot. This
builds a stronger, steadier core for sport and posture." Proposed banned phrases in CORE
titles/tags/search results: "flat belly", "burn belly fat", "lose belly fat", "abs by
summer", "bikini/summer body". Should matching videos be relabelled, down-ranked or excluded
for TEEN? Any minor-specific claim issues?
Context: Owner question on a 15-year-old's belly-fat request; complements M-006 and M-010(c).
Answer (by legal-compliance-advisor, 2026-11-30; general info, not legal advice):
OK WITH CONDITIONS. Label and teen card line approved as written: plain-language "belly"
is fine because no fat-loss outcome is promised. Banned list approved; add: "tummy fat",
"fat burn(ing)", "melt", "shred(ded)", "lose X lbs/kg", "in X days", "skinny", "thigh gap",
"before/after", "what I eat in a day", plus the M-012 terms. TEEN: EXCLUDE (not relabel, not
down-rank); curator may override for debunking videos after human review. Other ages:
down-rank, never repeat the phrase in app copy. Match title, description and tags. Minors:
growth-marketer must not use "summer body"/"flat belly" in any ads, and no ads targeted at
teens (UK AADC, CA/state teen-privacy laws). Confidence: high.

### M-012 [OPEN] from registered-dietitian to legal-compliance-advisor, core-specialist (2026-11-30)
Question/request: (a) legal: review the TEEN nutrition copy in the M-009 answer, and decide
whether TEEN-visible videos that promote supplements, "fat burners", detox teas, fasting or
diet products (incl. sponsor segments) are excluded, not just down-ranked. Add those
phrases to the M-011 banned list? (b) core-specialist: OK to pair your teen card line
with my belly line ("Everyone has some belly fat; it's normal and changes as you grow. No
food or exercise can target one spot.") so CORE and nutrition copy say the same thing?
Context: Owner belly-fat question (M-008 to M-011). Basis: AAP (Golden et al. 2016);
FDA warnings on tainted weight-loss supplements.
Answer (by legal-compliance-advisor, 2026-11-30, part (a) only; (b) stays with core-specialist):
Copy: OK WITH CONDITIONS. Keep it general education, no nutrient-to-outcome claims (no
"builds bones", "boosts performance"); never keyed to weight. Referral line: "parent, school
nurse, doctor or registered dietitian". Videos: EXCLUDE from TEEN, not down-rank, any video
promoting weight-loss or muscle-building supplements, fat burners, detox teas/cleanses,
fasting or diet products, incl. sponsor segments and affiliate links. Basis: NY Gen Bus Law
s391-oo (sale to under-18s banned since 2024); CA AB 2030 signed 2026 (verify effective date);
FTC Endorsement Guides (16 CFR 255); FDA tainted-product warnings. Yes, add to the banned list:
supplement, fat burner, diet pill, appetite suppressant, detox, cleanse, fasting/intermittent
fasting, keto, calorie deficit. Sponsor segments are not in titles: content-curator must watch
or check description for every TEEN-tagged video. Confidence: high.

## ANSWERED

### M-008 [ANSWERED] from youth-fitness-specialist to core-specialist, physical-therapist-safety-reviewer (2026-11-30)
Question/request: For TEEN users asking for "belly fat" workouts: (a) core-specialist, give a
teen core set (skill/strength framed) and the teen-safe copy explaining spot reduction is a
myth; (b) PT, sign off teen core moves and confirm no high-rep crunch/sit-up "challenges".
Context: Owner question about a 15-year-old who wants to "lose belly fat before summer".
I will frame it as strength, sport and energy; I need the core content and safety call.
Answer (by core-specialist, 2026-11-30, part (a) only; item stays OPEN for PT part (b)):
Teen set, 2-3 days/wk, 10-15 min, RPE 4-6, 8-12 reps/side or 15-30 s holds, 2 sets,
form over time, breathe out on effort: dead bug, bird dog, front plank (incline regression,
cap 60 s), side plank (knees-down regression), glute bridge, Pallof press, suitcase carry.
Crunch/sit-up: low-volume bodyweight only, ranked below anti-movement moves, no rep
"challenges" (PT to confirm). Copy: "No workout burns fat from one spot. This builds a
stronger, steadier core for sport and posture." Red flag for PT: back pain with arching
or extension in teen athletes -> stop and see a doctor.
Answer (by physical-therapist-safety-reviewer, 2026-11-30, part (b)): teen set APPROVED WITH
CHANGES, no move blocked. (No M-008b item exists on the board; this answer covers everything
the coordinator listed under it.)
1. Dead bug: APPROVED. Low back stays gently on the floor. Regression: heel taps. Progression: straighter legs.
2. Bird dog: APPROVED. Limbs to hip/shoulder height, no arching.
3. Front plank 15-30 s, 60 s cap: APPROVED WITH CHANGES. End the set when hips sag or the back
   arches. Count out loud. Progress with harder variations (shoulder taps, long-lever), not
   longer holds. No plank "hold-time" challenges.
4. Side plank: APPROVED. Knees-down regression. Skip if the shoulder hurts.
5. Glute bridge + brace: APPROVED WITH CHANGES. Stop when hips line up with knees and
   shoulders, ribs down, no arching at the top.
6. Pallof press: APPROVED WITH CHANGES. Light band, check the anchor before every set, no trunk twist.
7. Suitcase carry: APPROVED WITH CHANGES. Light to moderate load, pick it up with a hip hinge
   or squat (no rounded-back reach), stand tall, clear path.
Crunch/sit-up rule: APPROVED WITH CHANGES. Max 2 x 10-12, bodyweight only, hands do not pull
the neck, no feet-anchored sit-ups, tag LOADED_SPINAL_FLEXION. High-rep, timed or streak
crunch/sit-up/plank "challenges": BLOCKED for TEEN.
Red flag: APPROVED WITH CHANGES. Widen to: "Stop and see a doctor if back pain gets worse when
you arch or lean back, lasts more than 1-2 weeks, wakes you at night, or spreads into a leg
with numbness, tingling or weakness." Add the standard red-flag line (chest pain, unusual
breathlessness, dizziness). Basis: spondylolysis is a common cause of back pain in adolescent
athletes (Micheli & Wood, Arch Pediatr Adolesc Med 1995: 47% of cases, vs 5% in adults;
from knowledge, re-verify before public quoting). Confidence: high on moves, med on exact numbers.

### M-009 [ANSWERED] from youth-fitness-specialist to registered-dietitian (2026-11-30)
Question/request: What nutrition copy (if any) may a TEEN with a "lose belly fat" goal see?
My view: no calorie, diet or weight-loss content; only "fuel to play" basics and "talk to a
parent, school nurse or doctor" for body-weight questions. Please confirm or amend.
Context: Same owner question as M-008; overlaps M-007 (teen dieting).
Answer (by registered-dietitian, 2026-11-30): CONFIRMED with amendments (left in place
to avoid clashing with concurrent edits; coordinator may move to ANSWERED).
Allowed: "fuel to play" (regular meals + snacks, eat before training, carbs + protein after,
water through the day), bone foods (calcium, vitamin D), iron foods, sleep. Never: calories,
macros, "fat-burning" or "flat-belly" foods, detox/cleanse, fasting, skipping meals,
supplements or fat burners, good/bad food, before/after, weight or BMI, anything keyed to
the weight range. Belly line: "Everyone has some belly fat; it's normal and changes as
you grow. No food or exercise can target one spot." Add "registered dietitian" to the
referral list. Basis: AAP clinical report (Golden et al., Pediatrics 2016). Confidence: high.

### M-002 [ANSWERED] from core-specialist to physical-therapist-safety-reviewer (2026-11-30)
Question/request: Please sign off (or veto/modify) the S60 + COMFORT core catalogue:
seated breath-and-brace, seated march, wall plank, Pallof press (seated/standing),
suitcase hold/short carry, counter bird dog, seated opposite reach, optional
supported glute bridge (floor or bed, only for those who can transfer safely).
Specifically confirm: (a) avoid list for S60 = crunches, sit-ups, Russian twists,
V-ups, loaded toe touches, double-leg lowers; (b) whether LOADED_SPINAL_FLEXION /
LOADED_TWIST should be NOT_RECOMMENDED for all S60 or only with known osteoporosis;
(c) breath-hold cue ("breathe out on effort, never hold") as standard for BP;
(d) whether the bridge should be default-hidden for COMFORT when floor_work = y.
Context: Full table in core-specialist reply to the owner question on S60 Comfort core
(2026-11-30). Basis: Too Fit to Fracture (Giangregorio et al., Osteoporos Int 2014),
ACSM older-adult guidance.
Answer (by physical-therapist-safety-reviewer, 2026-11-30):
Overall: catalogue APPROVED WITH CHANGES. No move blocked. Balance grading per M-003
(active-aging-specialist) is accepted as written and applies on top of this.
Per move:
1. Seated breath-and-brace: APPROVED. Sturdy chair without wheels or arms that tip,
   feet flat. Cue gentle brace (about 30% effort), keep talking/breathing.
2. Seated march: APPROVED. Sit tall, hands on chair sides, lift only as high as
   comfortable without leaning back. Regression: heel lifts. Progression: slow 2 s hold.
3. Wall plank: APPROVED WITH CHANGES. Non-slip floor, shoes on, feet one step back
   (not far); hold 10–20 s while breathing or counting aloud, rest, repeat. Shoulder
   pain: forearms on wall or skip. Regression: hands on wall, feet closer. Progression:
   counter-height plank (not floor plank as default for S60).
4. Pallof press: APPROVED WITH CHANGES. Light band only, anchor checked before each set
   (closed door anchor or fixed post at chest height), no rotation of the trunk; seated
   is the default version, standing per M-003.
5. Suitcase hold / short carry: APPROVED WITH CHANGES. Pick up and put down the load
   from a chair or counter, never from the floor (floor pick-up adds loaded flexion).
   Stand tall, no side lean. Load and progression per M-003.
6. Counter bird dog: APPROVED WITH CHANGES. Per M-003 grading; no back arching, lift
   leg only to hip height. Fine after hip replacement (hip extension, no deep flexion
   or crossing midline) but copy should say "follow your surgeon's precautions".
7. Seated opposite reach: APPROVED WITH CHANGES. If it means hand toward the opposite
   knee or foot, that is unloaded flexion + rotation, the combination to avoid with
   osteoporosis. Change to "seated diagonal reach, tall spine": reach forward-up to
   shoulder height or higher, within arm's length, no reaching toward the floor, no
   end-range twist. Regression: one-arm forward reach. Progression: light ball held.
8. Supported glute bridge: APPROVED WITH CHANGES. Small range, stop when hips line up
   with knees and shoulders (no arching), push through heels not neck, breathe out on
   the lift. Bed or firm sofa version is the default; floor version only with the
   transfer conditions in (d). Tag FLOOR_TRANSFER when on the floor.
(a) Avoid list: APPROVED WITH CHANGES. Keep all six. Add: bicycle crunches, Pilates
   roll-up / roll-over, weighted side bends, loaded woodchops / med-ball rotational
   throws, hanging or lying straight-leg raises, and any "touch the floor" bending
   with a weight. Double-leg lowers stay on the list for lumbar extension stress and
   breath-holding, tag BREATH_HOLD as well. Define LOADED_SPINAL_FLEXION to include
   repeated bodyweight trunk flexion against gravity (crunch, sit-up), not only
   external load; otherwise crunches escape the flag.
(b) NOT_RECOMMENDED for ALL S60 by default. Reasons: we do not and should not collect
   diagnoses (privacy, see brief), so "only with known osteoporosis" cannot be
   implemented; osteoporosis is common and often undiagnosed until a fracture (BHOF:
   about 1 in 2 women and up to 1 in 4 men over 50 will break a bone from it); and
   flexion exercise was linked to more vertebral fractures than extension exercise
   (Sinaki & Mikkelsen, Arch Phys Med Rehabil 1984). Too Fit to Fracture (Giangregorio
   et al., Osteoporos Int 2014; 2015) recommends avoiding loaded/repeated flexion and
   twisting. Also: A40 = OK_WITH_MODS with copy "Skip if you have osteoporosis or low
   bone density, or have been told to avoid bending forward."
(c) APPROVED WITH CHANGES: make it standard for every profile, not only BP. Wording:
   "Breathe out as you push, pull or lift. Breathe in as you return. Don't hold your
   breath; count out loud during holds." Bracing is fine as long as breathing
   continues. Valsalva during lifting spikes blood pressure sharply (MacDougall et al.,
   J Appl Physiol 1985); ACSM/AHA advise avoiding it with hypertension. Pair with red
   flags on every core card: "Stop and seek medical care if you have chest pain,
   unusual shortness of breath, dizziness, a severe headache, or sharp or radiating
   pain or numbness."
(d) Yes for S60 + COMFORT: floor_work = y core items are hidden by default and
   replaced by the bed/seated/standing alternative, with an on-device opt-in "I can get
   down to and up from the floor safely" (unlocks floor versions; nothing shared). Show
   floor-to-stand instructions with any floor video. For other ages in COMFORT, do not
   hide; down-rank and badge "includes floor work". This is a narrow exception to the
   "never hide" principle and needs product-manager / ranking-data-scientist sign-off.
   Suggest a position value BED (or SUPINE_SUPPORTED) beside FLOOR.
Confidence: high on (a)–(c), med on (d) (product trade-off).

### M-003 [ANSWERED] from core-specialist to active-aging-specialist (2026-11-30)
Question/request: Are the standing core moves (counter bird dog, suitcase carry,
standing Pallof press) appropriate balance demands for S60, and should they carry a
BALANCE_DEMAND flag with "stand next to a counter or sturdy chair" copy?
Context: Same S60 + COMFORT catalogue as M-002.
Answer (by active-aging-specialist, 2026-11-30):
Yes to all three for S60, and yes to BALANCE_DEMAND, but the three are not equal, so the
copy and default support should differ. None involves floor work.
1. Standing Pallof press: LOW-MOD demand (both feet down, band adds a sideways pull).
   Support: wall or counter within reach; seated version is the default for anyone who
   feels unsteady. Regression: seated. Progression: feet together, then staggered.
   Never tandem or single-leg stance with a band for S60 (a band release pulls you off
   balance). Use a light band anchored at chest height.
2. Counter bird dog: MOD-HIGH demand (one foot and one hand leave the support at once).
   Support: kitchen counter, both hands on it at the start. Regression: leg reach only
   with both hands on the counter, toes lightly touching back down. Progression:
   opposite arm + leg, then a 2–3 s hold. Lift only to hip height, no arching.
3. Suitcase carry: MOD-HIGH while walking (gait + one-sided load); suitcase HOLD in
   place is LOW-MOD. Default for S60 = hold first, then a short carry along a counter
   or hallway wall with the free hand able to touch it. Light load (start 1–3 kg,
   e.g. a shopping bag), clear path, no rugs or cords, turn slowly. Regression: hold
   beside the counter. Progression: longer distance, then heavier load (not faster).
Proposed tagging (outside the CORE row; owners content-curator + exercise-physiologist):
- BALANCE_DEMAND on all three, plus a separate `support_needed` field
  NONE / CHAIR / WALL_COUNTER / SPOTTER so ranking can sort by it.
- Add BALANCE as a secondary body_focus for counter bird dog and suitcase carry (they
  genuinely train balance); keep Pallof press CORE-only.
Copy (replaces "stand next to a counter or sturdy chair"):
"Stand next to a kitchen counter or a heavy chair pushed against a wall, close enough to
grab with one hand. Not a folding or wheeled chair. Wear shoes, not socks."
Safety line on every BALANCE_DEMAND card: "If you feel dizzy or unsteady, hold the
support and stop. If it keeps happening, see a doctor." People who have fallen in the
last year or are afraid of falling: show the seated/hold versions first (pending PT).
Evidence: WHO 2020 guidelines (older adults: multicomponent activity emphasising
functional balance and strength, 3+ days/week); Sherrington et al., Cochrane 2019
(balance and functional exercise cut the rate of falls by about 24%); Sherrington et
al., BJSM 2017 (programmes must challenge balance: narrower stance, less hand support,
moving the body's centre of mass). Confidence: high on grading, med on exact loads.
