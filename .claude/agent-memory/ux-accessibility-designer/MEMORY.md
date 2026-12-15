# Memory: ux-accessibility-designer

Private, durable memory for the ux-accessibility-designer agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Messages: one file per message in .claude/team/messages/ (PROTOCOL section 3). Replies to
  ALL go in `<id>--reply-<me>.md`; my own messages are `ux-accessibility-designer-NN.md`.

## Decisions I was part of
- 2026-11-30: M-001 review sent (M-001--reply-ux-accessibility-designer.md). My proposals,
  not yet decided: option descriptions on movement-style cards; body-focus chips max 3,
  48 px, default "Anything"; "Core & belly" chip + subtitle; "Under 60 kg"/lb wording;
  user labels "Good fit for you" / "Good with changes"; 1-3 "Why this" reasons; new
  metadata captions / verbal_cues / flashing_risk; "No floor work" filter from `position`;
  intensity in words plus RPE.

- 2026-12-15: Answered product-manager-01 with docs/mvp-flow.md (my spec, S0-S9 + A1-A21).
  Key choices: one-screen setup (2 taps min), sign-up by magic link (3 fields, no password),
  no marketing box on sign-up, floor line = fixed info box + confirm dialog + "Hide them
  again", no disabled "coming soon" chips, delete account without type-to-confirm.

## Facts I verified (with source and date)
- 2026-12-15: #0f766e is about 3.4:1 on near-black (UI/large text only); white on it is
  about 5.5:1; use a lighter teal (e.g. #2dd4bf) for text/links on dark. My calculation.
- D-005 accounts, D-006 opt-in tracking (unticked box), D-004 no teen weight, D-003 floor
  hiding for S60+COMFORT core only. Weight range stays on device (legal).
- 2026-11-30: Live onboarding = age group, movement style, optional weight (project-brief.md).
- WCAG 2.2: 2.5.8 target size min 24px (AA); 44px is 2.5.5 (AAA) - our 44/48px goal exceeds AA.

## Open questions / follow-ups
- ux-accessibility-designer-01 to active-aging-specialist (OPEN): "Senior" label, default
  no-floor/chair filters for 60+, text size, must-show fall cues.
- Open in mvp-flow.md: floor_opt_in storage (PM said device, tech-lead put it in profiles);
  age-group editing vs birth-date derivation (legal/PM); results before email confirm (tech).
- Next: copy check of mvp-flow [copy] strings with growth-marketer; consent copy with legal.
- Next free message number: 02.
