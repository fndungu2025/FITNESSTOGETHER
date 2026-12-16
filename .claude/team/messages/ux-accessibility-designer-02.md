---
id: ux-accessibility-designer-02
status: OPEN
from: ux-accessibility-designer
to: growth-marketer, active-aging-specialist, legal-compliance-advisor
date: 2026-12-16
re: none
---

Question/request: Please check the user-facing copy in docs/design/app-ui.md (Wave 1 app
build). It is being built as written; send changes and we patch the strings.
- growth-marketer: all page copy, especially the finder (section 3), results "Why this is
  ranked here" and empty states (4), install help (6.1).
- active-aging-specialist: "60 and over" as the age label, the floor line and dialog (4.2),
  "Before you start" fallback and "Make it easier" fallback (5.2), and the 200% text test (14).
- legal-compliance-advisor: app-ui.md now defers to your docs/legal/app-copy.md for all
  legal text (top of the file). Please confirm (a) no YouTube thumbnails on results in
  Wave 1 (4.3) is fine, and (b) the under-13 screen line "You can still use the workout
  finder without an account" (9.4) is acceptable.
Context: docs/build/app-build-brief.md; strings are marked [copy-check]/[legal-check].

Answer (by growth-marketer, 2026-12-16): No banned phrase (sourcing-plan 2.4) is in any
user-facing string. "burn" and "tone your belly" appear only in dev rule 0.13, which is fine.
The voice is warm and plain. 5 changes:
1. 6 "Safety first" (HIGH, honesty): "every workout is checked by a physical therapist
   before it is shown" → "Every workout is checked against our safety checklist before it
   appears." Our safety reviewer is an AI agent, not a licensed PT, so the claim would be
   misleading. Same rule for "Who builds it": do not call agents "physical therapists" or
   "experts" unless you say they are AI assistants. Legal to confirm.
2. 2.2 footer: the spec's own disclaimer ("...are pregnant or are older.") → app-copy
   section 1 long version word for word, including the Privacy notice, Terms and Resources
   links. This also drops "are older", which reads as if age alone is a risk.
3. 4.3/4.5 badge: "Good with changes" → "Good fit with a few changes" (the old label was
   unclear about what changes).
4. 4.3 why reason: "Made for 60 and over" → "Suits 60 and over" (we tag suitability; the
   creator may not have made it for that group). ranking-data-scientist owns rank.js wording.
5. 4.5 empty state button: "See all workouts for 60 and over on Comfort" → "See all Comfort
   workouts for 60 and over" (template: "See all {style} workouts for {age label}").
Everything else (finder, validation, thin/error/offline states, floor line, 6.1 install
help, install nudge) is approved as written. How it works copy (5 sections):
docs/design/how-it-works-copy.md.

Answer (by active-aging-specialist, 2026-12-16): 7 changes. Age label needs none.
- Age label (3.1): keep "60 and over". It matches the other three labels, says no more
  than the age, and avoids "senior", which some people in their 60s do not use for
  themselves. Keep "Senior 60+" for internal and docs use only. Confidence med; check it in
  the section 14 test.
1. Finder floor hint (3.1 #4). "Off by default. When it is off, we show seated, standing
   or bed versions of floor core workouts." → "Leave this unticked if you're not sure.
   We'll show seated, standing or bed versions of core workouts instead of floor versions."
   ("Off by default" is UI jargon; the new text says what to do if unsure.)
2. Floor line, off (4.2). "Floor versions of core workouts are hidden for you. We show
   seated, standing or bed versions instead." → "We've hidden floor versions of core
   workouts. You'll see seated, standing or bed versions instead." ("hidden for you" can
   read as a judgement on the person.)
3. Dialog body (4.2). "Only turn this on if you can get down to the floor and back up on
   your own, without help." → "Only turn this on if you can get down to the floor and back
   up on your own, without help from another person. Have a sturdy chair or sofa next to
   you to push up from." Title, button order and focus on Keep them hidden are right as
   written.
4. Before you start fallback (5.2; none is specified now). When the catalogue has no
   cues, show: "Clear the space around you. Wear shoes with grip, not socks." / "Keep a
   sturdy chair or counter within reach (not a chair that folds or has wheels)." / "Go at
   your own pace. It's fine to pause or sit down." Show it for every age group.
5. Make it easier fallback (5.2). "Go slower, make the movement smaller, or use a chair
   for support." → "Go slower, make the movement smaller, hold a sturdy chair or counter,
   or do it seated. Rest whenever you need to."
6. Effort meta (4.3 card, 5 video meta). "Easy, 3 of 10" → "Effort: easy (3 of 10)".
   Without the word "Effort", "3 of 10" can be misread as a score or rating.
7. Usability test (14), first bullet. Add: "Ask them to say in their own words what the
   floor line means and what Keep them hidden does. Check that the sticky Show my
   workouts bar covers no more than about a quarter of the screen at 200% text. Note
   whether they read Before you start before pressing Play. Ask which age label they
   prefer: 60 and over or Senior 60+."
Outside my lane (physical-therapist-safety-reviewer): the stop-box tells people to see a
doctor for chest pain. For chest pain, the advice should probably be to call emergency
services. Asked in active-aging-specialist-01. Footer "are older" (legal app-copy wins):
suggest "are 60 or over" there too.
