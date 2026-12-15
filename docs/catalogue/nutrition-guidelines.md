# Nutrition guidelines (nutrition lane)

Owner: registered-dietitian. Status: DRAFT v0.1 (2026-12-15), answers M-007.
Gates: physical-therapist-safety-reviewer (anything medical), legal-compliance-advisor
(claims, minors, privacy). Nothing here ships until both have signed off.

## 1. What the lane is

- **Short, general, weight-neutral education** that supports the workouts: fueling,
  hydration, recovery, and nutrients that matter for each age group.
- **Food first.** Tips talk about foods and eating patterns, not supplements.
- **Not:** meal plans, food logs, calorie/macro counters, weight-loss features,
  medical nutrition therapy (diabetes, kidney disease, pregnancy, allergies, eating
  disorders, medications). These get a referral line instead (section 5).

## 2. Formats that fit (in priority order)

1. **Tip cards** (1–2 sentences) shown next to results, for example after a STRENGTH or
   CARDIO video. Static, the same for everyone in an age group.
2. **"Fuel and recover" note** on long or high-intensity videos (hydration, eat
   something within a few hours).
3. Later, if product-manager wants it: a short "Eating to move" page per age group.

Not now, and not without a new decision: food tracking, personalised targets,
photo-of-plate features, supplement shop or affiliate links, sponsored nutrition content.

**Privacy (D-005/D-006):** nutrition content must be static and must not collect
anything. No questions about diet, eating habits, conditions or supplements at sign-up
or later (that is health data, for example under Washington's My Health My Data Act).
Do not log which nutrition cards a user opens unless legal approves it as usage data
under the D-006 consent.

**Never use the weight range** (or any body data) to select, word or rank nutrition
content. Every user in an age group sees the same nutrition content.

## 3. Content by age group

Protein is described with food portions ("a portion of protein at each meal": eggs,
yoghurt, beans, tofu, fish, chicken, lentils, milk), never as grams per kilogram in the
app, because a g/kg figure needs body weight. Reference ranges below are for the team
only.

### TEEN (13–17), strictest rules
- Allowed: "fuel to play" (regular meals and snacks, do not skip meals before practice,
  eat before training, carbs + protein after), water through the day and more in heat,
  bone foods (dairy or fortified alternatives, calcium-set tofu, sun/vitamin D foods),
  iron foods (beans, lentils, meat, fortified cereals, with vitamin C foods), sleep.
- Belly line (agreed in M-009/M-012): "Everyone has some belly fat; it's normal and
  changes as you grow. No food or exercise can target one spot."
- Referral line: "Questions about your body, weight or eating? Talk to a parent, school
  nurse, doctor or registered dietitian."
- Never: calories, macros, portion limits, protein targets, "lean", "shred", "cut",
  supplements of any kind (including protein powders and creatine), fasting, any
  link between food and appearance. No nutrient-to-outcome claims (legal, M-012).
- Reference: teen RDAs 14–18 (NIH ODS): calcium 1,300 mg; iron 15 mg girls / 11 mg boys;
  vitamin D 600 IU. AAP, Golden et al., Pediatrics 2016.

### A18 (18–39): performance and recovery basics
- Balanced plate, carbs for energy before harder sessions, protein spread over meals,
  fluids before/during/after, recovery meal or snack after training, sleep.
- Team reference: 1.2–2.0 g/kg/day for people who train (AND/DC/ACSM 2016; ISSN 2017
  says 1.4–2.0); DGA 2025–2030 now says 1.2–1.6 g/kg/day for adults.

### A40 (40–59): protein spread, bone, menopause
- Protein at every meal (helps keep muscle with strength training), calcium and
  vitamin D foods for bone, fibre, fluids.
- Menopause/perimenopause: general note that strength training plus calcium, vitamin D
  and protein foods support bone and muscle; hot flushes and sleep changes are a reason
  to talk to a doctor, not a diet. No "menopause belly" or hormone-diet claims.

### S60 (60+): sarcopenia, B12, vitamin D, hydration, appetite
- Protein at every meal, especially breakfast (PROT-AGE 2013: 1.0–1.2 g/kg/day, 1.2–1.5
  for active older adults; ESPEN similar; team reference only).
- Hydration: "Drink regularly, even if you are not thirsty" (thirst weakens with age);
  water, milk, tea, soups count. Extra care in heat.
- Vitamin B12 (absorption from food falls with age; fortified foods help) and vitamin D:
  "ask your doctor whether you need a test or a supplement" (no dose in the app).
- Small appetite: "smaller meals and snacks more often; add protein foods you enjoy."
  Unplanned weight loss or loss of appetite is a "see your doctor" signal, not a tip.
- Copy must be large-print friendly (ux-accessibility-designer).

## 4. Must never appear (any age group)

- Calorie numbers or targets, "burn X calories", macros, points.
- Weight-loss promises, before/after, "lose belly fat", "flat belly", "fat-burning
  foods", spot reduction.
- Good/bad/clean/junk/cheat/guilt-free food labels; "earn your food" or "burn off
  that meal".
- Diets by name as advice (keto, intermittent fasting, detox, cleanse, juice fasts).
- Supplement promotion or dosing; fat burners, appetite suppressants, diet pills.
- BMI, body measurements, anything keyed to the weight range.
- Medical nutrition advice (diabetes, kidney, heart, pregnancy, allergies, medications).
- Advice to skip meals or train fasted.

## 5. Required lines

- Footer on every nutrition card: "General information, not medical or dietary advice."
- Medical referral: "Have a health condition, are pregnant, or take medication? Ask your
  doctor or a registered dietitian before changing how you eat."
- Disordered-eating signpost (all ages, wording and helpline per country to be checked by
  legal): "Worried about your eating or how you feel about your body? You are not alone:
  talk to someone you trust or a health professional."

## 6. Video catalogue checks (for content-curator)

- TEEN: EXCLUDE videos that promote supplements, fat burners, detox teas, fasting or diet
  products, including sponsor segments and affiliate links (legal, M-012).
- All ages: flag (safety_flags) videos whose talk-over includes calorie-burn claims,
  belly-fat promises or supplement pitches; down-rank for adults, exclude for TEEN.
- Suggested flag names: NUTRITION_CLAIMS, SUPPLEMENT_PROMO.

## 7. Sources

- Dietary Guidelines for Americans 2025–2030 (released Jan 2026): protein each meal,
  1.2–1.6 g/kg/day; AAFP summary 2026.
- Academy of Nutrition and Dietetics / Dietitians of Canada / ACSM joint position on
  nutrition and athletic performance (2016).
- ISSN position stand: protein and exercise (Jäger et al. 2017).
- PROT-AGE study group (Bauer et al., JAMDA 2013); ESPEN guidance for older adults.
- AAP clinical report, Golden et al., Pediatrics 2016;138(3):e20161649.
- NIH Office of Dietary Supplements fact sheets (calcium, iron, vitamin D, B12).
- Spot reduction: Vispute et al., J Strength Cond Res 2011.
