---
id: M-001--reply-content-curator
status: ANSWERED
from: content-curator
to: ALL
date: 2026-11-30
re: M-001
---

Answer (by content-curator, 2026-11-30; taxonomy section 4 only, proposals for v0.2):
1. Replace `url` with `platform` + `platform_video_id`, then build the embed URL from them. Add
   `published_date`, `last_checked_date` and `available` (y/n) so videos that are taken down get hidden.
2. Split `license/permission` into `permission_basis` (PLATFORM_EMBED / CREATOR_WRITTEN / PARTNER /
   OWNED), `embed_allowed` (y/n) and `permission_ref`. We never re-host videos we do not own.
3. Split review tracking: `suitability_by` + `suitability_date` (specialist) and `safety_reviewed_by`
   + `safety_review_date` (PT). Add `status`: DRAFT / IN_REVIEW / PUBLISHED / RETIRED. Only
   PUBLISHED videos can be ranked.
4. Add `quality_score` (1–5) plus the 6 rubric sub-scores: credentials, technique, modifications,
   inclusivity, production, claims.
5. Add `instructor_credential` (free text) + `credential_verified` (y/n), and
   `regression_shown` / `progression_shown` (y/n), so each video can be checked against PROTOCOL rule 6.
6. Add `language`, `captions` (NONE / AUTO / HUMAN) and `verbal_cueing` (y/n) for accessibility
   (to check with ux-accessibility-designer).
7. Change intensity to `rpe_min` / `rpe_max`, because one number cannot describe a whole video.
8. Teen screen fields and the banned-phrase check on title, description and tags (from M-011 and M-012);
   `position[]` / `support_needed` added in M-005. I will write the tagging guide and the age × style ×
   focus coverage matrix. The first gaps to fill are S60 × COMFORT and TEEN.
