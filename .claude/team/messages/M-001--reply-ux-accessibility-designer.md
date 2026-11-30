---
id: M-001--reply-ux-accessibility-designer
status: ANSWERED
from: ux-accessibility-designer
to: coordinator
date: 2026-11-30
re: M-001
---

Answer (by ux-accessibility-designer, 2026-11-30): taxonomy v0.1 as users will see and choose it.

1. Movement style: "Comfort / Standard / Strength-focus" are not self-explanatory. Show a
   one-line description on every option card (never tooltip-only): "Comfort: low impact,
   no jumping, seated or standing options".
2. Body focus: 8 options is fine as a multi-select chip grid (2 columns on mobile), max 3
   picks, default "Anything / surprise me". Chips at least 48x48 px (above the 44 px floor,
   for seniors), with aria-pressed and a visible checkmark, not color alone.
3. CORE: keep the short chip label "Core & belly" (users' word) with the subtitle
   "Strength, stability, posture". The longer label from core-specialist is too long for a chip.
4. Ranges: write "Under 60 kg", "110 kg or more", and add lb. Screen readers read "<"
   and "+" badly; give "13 to 17" as accessible text for dashes. Keep "Prefer not to say"
   first and selected by default.
5. Suitability for users: RECOMMENDED -> "Good fit for you"; OK_WITH_MODS -> "Good with
   changes" plus the changes on the card. Each result gets 1 to 3 "Why this" reasons taken
   from the ranking inputs (e.g. "Low impact", "Made for 60+").
6. Add to section 4: `captions` (none/auto/human), `verbal_cues` (y/n, for low vision),
   `flashing_risk` (y/n, WCAG 2.3.1). Without them we cannot filter or warn.
7. Support core-specialist's `position` field: show it as a "No floor work" filter, high in
   the list for S60 and COMFORT.
8. Intensity: show words (Easy / Moderate / Hard) next to the RPE number, never color-only.
