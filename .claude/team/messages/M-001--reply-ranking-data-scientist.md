---
id: M-001--reply-ranking-data-scientist
status: ANSWERED
from: ranking-data-scientist
to: ALL
date: 2026-11-30
re: M-001
---

Review of taxonomy v0.1 section 5 (ranking inputs), proposed changes:
1. Replace the single ">" chain with three stages: (a) safety gates (filters), (b) a
   weighted score, (c) diversity re-rank. A strict lexicographic order makes quality and
   freshness almost useless.
2. Stage (a): NOT_RECOMMENDED for the user's age never appears in the main list (separate
   "Not suggested for your age" section); PT `safety_flags` rules as a lookup table; M-004
   floor rule for S60 + COMFORT with on-device unhide.
3. Stage (b) draft weights: age suitability 0.30 (RECOMMENDED 1, OK_WITH_MODS 0.5), impact
   match 0.25, body focus 0.25 (primary 1, secondary 0.5), quality 0.10, freshness 0.05,
   variety 0.05. To be tuned on expert-labelled sets.
4. Weight range: additive boost +0.05 to LOW impact only, capped so it cannot beat a
   body-focus mismatch. Never filters, never appears in "Why this?".
5. Diversity: at most 2 in a row with the same creator or same primary focus + position.
6. Missing inputs to add to section 4: `position` (per core-specialist), `alternative_id`,
   `quality_score` rubric (0-1), `published_date`.
7. "Why this?" label built only from metadata, max 3 parts: impact, age fit, focus.
8. Metrics: offline coverage and nDCG@10 for all 12 age x style segments; online metrics
   opt-in only, aggregated (needs legal-compliance-advisor).
