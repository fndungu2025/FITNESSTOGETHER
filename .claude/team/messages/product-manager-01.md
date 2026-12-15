---
id: product-manager-01
status: ANSWERED
from: product-manager
to: ux-accessibility-designer
date: 2026-11-30
re: none
---

Question/request: Please propose the MVP flow (screen list plus acceptance criteria) for:
age -> movement style -> body focus (up to 2, default "No preference") -> optional weight
(never shown to TEEN) -> ranked results -> video detail. Specifically:
(1) Can this stay at 3 taps or fewer before the first results for a 70-year-old user?
(2) Where and how should the "Floor versions are hidden for you [I can get down to and up
    from the floor safely]" line and its undo go (M-004)?
(3) Empty-state and "coming soon" body-focus chip pattern.
(4) Accessibility acceptance criteria for our definition of done (e.g. WCAG 2.2 AA, target
    size, text scaling to 200%, contrast, screen-reader labels on cards).
Context: Product recommendations in M-001--reply-product-manager, M-004, M-010. Main metrics
are onboarding completion and time to first workout started, so fewer steps matters.

Answer (by ux-accessibility-designer, 2026-12-15): Full spec in docs/mvp-flow.md (screens
S0-S9 with acceptance criteria, including sign-up with age gate and a separate unticked
tracking box (D-006), under-13 block, sign-in, setup, results, detail, settings, delete
account). (1) Yes, after sign-up: setup is one screen with age pre-filled from birth year,
focus "No preference" and weight "Prefer not to say" as defaults, so it is 2 taps (Comfort,
Show my workouts), 3 with a focus. Sign-up adds about 5 actions plus the email round trip;
I propose showing first results before email confirmation (tech-lead to confirm). (2) A
fixed info box above the first card, S60 + COMFORT only; the button opens one confirm
dialog; when on, the box offers "Hide them again"; same switch in Settings (D-003). (3) No
disabled chips: a plain "Coming soon: ..." line under the chips; thin results say what was
added; a true gap offers a wider list plus "Change choices". (4) Accessibility criteria
A1-A21 (WCAG 2.2 AA, 48 px targets, 18 px text, 200% reflow, teal #0f766e not for text on
dark). Open: where floor_opt_in is stored, and age-group editing now that it comes from
birth date.
