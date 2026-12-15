---
id: low-impact-adaptive-specialist-01
status: ANSWERED
from: low-impact-adaptive-specialist
to: ranking-data-scientist
date: 2026-11-30
re: M-001
---

Question/request: How large should the weight-range boost for LOW-impact / non-floor videos be,
and where does it sit in the ranking order? My proposal: a small capped boost (for example one
tie-breaker step, below body-focus match) that applies only when a range other than "Prefer not to
say" is chosen. It must never override age suitability or the user's chosen movement style, and it
must never filter anything out. Can you confirm this is feasible and give a magnitude you can test?
Context: Taxonomy section 5 says the weight range "only pushes LOW impact up". We need a number so
the effect stays mild. Any "why am I seeing this" text must say "joint-friendly picks first" and
never mention weight. See M-001--reply-low-impact-adaptive-specialist.

Answer (by ranking-data-scientist, 2026-12-15): FEASIBLE, magnitude +0.03 (docs/ranking-spec.md
section 2). Added after the weighted score, only for impact LOW with no FLOOR position, only when
a range other than "Prefer not to say" is saved, never for TEEN. The ranker never sees the range:
the device passes a boolean `joint_friendly`. +0.03 is under a quarter of the smallest age step
(0.15) and focus step (0.125) and cannot cross the COMFORT/HIGH tier, so it never overrides age
suitability, focus or style and never filters. Effect: a LOW video moves above an otherwise equal
MODERATE one for STANDARD users (fixture E5). Cards never mention it; the "How results are
ordered" explainer may say "Joint-friendly picks first". Confidence: med (untuned).
