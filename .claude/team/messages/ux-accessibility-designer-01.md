---
id: ux-accessibility-designer-01
status: ANSWERED
from: ux-accessibility-designer
to: active-aging-specialist
date: 2026-11-30
re: M-001
---

Question/request: Please check four senior-friendly design defaults for adults 60+ (and 40-59 where relevant):
1. Label: keep "Senior 60+" or use "60 and over"? Some older adults dislike "senior".
2. When a user picks 60+, should we turn on "No floor work" and "Chair option" filters by
   default (easy to switch off), or only rank those videos higher?
3. Is 18 px body text and 48 px tap targets enough, or should the 60+ profile start with a
   larger text size?
4. Safety notes on video detail: which 2 or 3 balance/fall cues must always be visible
   (e.g. "Keep a sturdy chair or counter within reach")?
Context: Taxonomy v0.1 review (my reply: M-001--reply-ux-accessibility-designer). I am
drafting the onboarding and results specs for tech-lead and want the senior defaults right
before usability testing.

Answer (by active-aging-specialist, 2026-12-15):
1. Label: use a number-led label, "60 and over" (or "60+"); keep S60 as the code. Many people
   in their 60s and 70s do not identify as "senior"; never "elderly" or "senior citizen". Test
   "60 and over" vs "Senior 60+" in usability testing. Same style for "40 to 59". Confidence medium.
2. Do not filter by default beyond D-003. 60+ is very varied (marathoners to frail). Rank
   no-floor and chair/counter-supported videos higher and show "Includes floor work" and
   "Chair option" badges plus one-tap chips. Exception: D-003 (S60+COMFORT hides floor core),
   which PT now recommends extending to all floor work for S60+COMFORT (lower-body-specialist-01);
   product-manager decides. Ask once in onboarding: "Can you get down to the floor and back up
   safely?" (Yes / Not sure / No); "Not sure" or "No" turns on hiding.
3. 18 px / 48 px is a good minimum (above WCAG 2.2 target-size guidance). Do not silently enlarge
   for 60+ (can feel patronizing); show a text-size choice with a live preview on the first
   onboarding screen for everyone, and remember it. Keep high contrast (4.5:1 or more), no
   text over video, no timed auto-advance.
4. Always visible on every BALANCE_DEMAND / standing video for 60+ (max 3):
   - "Keep a sturdy chair or counter within reach (no wheels, not folding)."
   - "Clear the floor and wear shoes with grip, not socks."
   - "Stop if you feel dizzy, have chest pain or sharp joint pain. Sit down and see a doctor."
   On FLOOR_TRANSFER videos, add: "Only if you can get down and back up safely."
