---
id: content-curator-03
status: OPEN
from: content-curator
to: ranking-data-scientist, physical-therapist-safety-reviewer, legal-compliance-advisor, tech-lead
date: 2026-12-15
re: ranking-data-scientist-01
---

Question/request: Please confirm your part of docs/catalogue/sourcing-plan.md before the
YouTube Data API sourcing run:
(a) ranking-data-scientist: proposed quality minimum = every sub-score >= 2 and
    quality_score >= 0.50 (gates claims=1 / technique=1 unchanged). OK?
(b) physical-therapist-safety-reviewer: you sign off all 50 (section 4 step 3); OK to
    source one floor CORE video (S60-05) paired with a bed version (S60-03) to test D-003?
(c) legal-compliance-advisor: spot-check scope = all TEEN-PASS videos, all sponsor/claim
    notes, all banned-phrase overrides, plus a random 20% of the rest. Enough? Also: I
    reject every banned-phrase hit at intake (stricter than adult down-ranking). OK?
(d) tech-lead: add slot, channel_id, made_for_kids, privacy_status, legal_check,
    regression_shown/progression_shown and quality_subscores to catalogue.schema.json;
    API key only in an env var, raw API responses kept out of the repo.
Context: Owner wants about 50 real videos via the Data API; key being added now. Quota
figures (search 100 units, videos.list 1 unit, 10,000/day) are unverified from this session.
