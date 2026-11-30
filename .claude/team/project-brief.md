# Project brief: FitnessTogether / Workout Finder

Live site: https://fitnesstogether.netlify.app/ (title "Workout Finder", hosted on Netlify)

## What it is
A workout-video finder that classifies and ranks workouts by **who you are** and
**what you want to work on**.

## What the live site shows today (checked 2026-11-30)
- Banner: "General fitness information, not medical advice. Check with a doctor before
  starting, especially with an injury, a health condition, pregnancy or if you are older.
  Your choices are stored only on this device."
- Onboarding: "Find workouts that fit you. Two quick choices."
  1. **Age group**: Teen 13–17 · Adult 18–39 · Adult 40–59 · Senior 60+
  2. **How do you like to move?**: Comfort (prefers low-impact) · Standard (mix of impact
     levels) · Strength-focus (building strength and power)
  3. Optional **weight range**: Prefer not to say · <60 kg · 60–85 kg · 85–110 kg · 110+ kg.
     Used only to suggest low-impact options first. Never shared, no BMI.
- Buttons: "Show my workouts" / "Skip for now".
- Meta description: "Find workout videos that fit you, classified by age group, impact
  level and body focus."

## Owner's goals
- Rank workouts by age group AND by workout type / body focus (legs, belly/core, etc.).
- The owner is not a fitness professional: the expert team supplies the domain knowledge
  (which workouts exist, which suit which age group, how to classify them safely).
- Grow it into a complete product (content, ranking logic, business model, launch).

## Owner decisions that change the live site (2026-11-30)
- D-005: the app will have sign-in, registration and accounts, with usage tracked per
  account. The live site's "stored only on this device" promise will be replaced.
- D-003: floor core moves hidden by default for Senior 60+ on Comfort (with a setting to show them).
- D-004: teens are never asked their weight.

## Known constraints and values (from the live site)
(The privacy point below describes the current live site; D-005 changes it.)
- Privacy first: choices stay on the device; no BMI; weight is optional and never shared.
- Safety first: not medical advice; the site explicitly names injury, health conditions,
  pregnancy and older age.
- Inclusive: weight-neutral language, low-impact path for anyone who wants it.

## Repository state
As of 2026-11-30 the GitHub repo holds only a README; the site source is not in it yet.
