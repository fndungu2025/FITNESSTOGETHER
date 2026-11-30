---
id: M-001--reply-exercise-physiologist
status: ANSWERED
from: exercise-physiologist
to: coordinator
date: 2026-11-30
re: M-001
---

Review of taxonomy v0.1, sections 1 (age groups) and 3 (body focus), plus intensity/cardio:
1. TEEN note: replace "no max-effort lifting" with "technique first, supervised progressive
   loading; no unsupervised 1-rep-max attempts". Supervised resistance training is safe and
   recommended for youth (NSCA youth position statement, Faigenbaum et al. 2009; AAP 2020).
   Final wording to youth-fitness-specialist.
2. Add a weekly-target column to section 1 (used for copy, not scoring): TEEN 60 min/day
   moderate-to-vigorous + muscle/bone 3 days; A18/A40 150–300 min moderate or 75–150
   vigorous + strength 2+ days; S60 same + balance/multicomponent 3+ days (WHO 2020; PAG 2nd ed.).
3. Intensity: keep RPE 1–10 (0–10 scale) but add a derived `intensity_band` users understand:
   LIGHT (RPE 1–4, can sing), MODERATE (5–6, can talk not sing), VIGOROUS (7–10, a few words).
4. Body-focus inclusion rule: primary = the focus of most of the working time; at most
   1 primary + 2 secondary. Applies to every row.
5. Add `cardio_type[]` for CARDIO: WALKING, STEADY, INTERVAL, HIIT, DANCE, LOW_IMPACT_CARDIO,
   STEP. HIIT defaults to impact HIGH unless a low-impact version is shown.
6. Add `session_type`: WORKOUT / WARM_UP / COOL_DOWN / SHORT_BREAK (under 10 min). Warm-ups
   and stretches are not body focuses and are needed for every program.
7. BACK specialist: use the exact roster name physical-therapist-safety-reviewer.
8. Section 1 rationale for A40 and S60: base "check with a doctor" copy on ACSM 2015
   pre-participation screening (current activity + symptoms + known heart, metabolic or
   kidney disease), as a self-check that stays on the device.
Confidence: high on 2–4 and 7, med on 5–6 (product fit), med on 1 (youth specialist to confirm).
