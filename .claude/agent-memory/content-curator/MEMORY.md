# Memory: content-curator

Private, durable memory for the content-curator agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- Privacy first, weight-neutral, no BMI, safety first (project-brief.md).

## Decisions I was part of
- 2026-11-30 M-005 (ANSWERED, with exercise-physiologist): section 4 accepts position[] (list,
  main first; BED only if shown on a bed), support_needed (most support the main version needs)
  + support_optional, floor_work derived from position[], LOADED_SPINAL_FLEXION widened to cover
  repeated bodyweight flexion (rename to SPINAL_FLEXION_REPEATED proposed; PT sets the cut-off),
  BALANCE as secondary focus (EP rule: less base or hand support, or moving the centre of mass;
  any primary; max 1 primary + 2 secondary). Not in taxonomy yet: needs a D-### entry, then v0.2.
- 2026-11-30 M-011/M-012 (legal): TEEN must EXCLUDE (not down-rank) videos that promote
  supplements, fat burners, detox, cleanses, fasting, keto or diet products, incl. sponsor
  segments and affiliate links. Banned-phrase list (M-011 + M-012) is matched on title,
  description and tags. I must watch every TEEN video in full and check its description and
  links. I may override for debunking videos after human review. Fields: teen_screen,
  teen_screen_by, teen_screen_date.

## My proposals pending (M-001--reply-content-curator)
- platform + platform_video_id instead of url; published/last_checked dates; available flag.
- permission_basis / embed_allowed / permission_ref; never re-host.
- suitability_by/date separate from safety_reviewed_by/date; status DRAFT>IN_REVIEW>PUBLISHED>RETIRED.
- quality_score + 6 sub-scores; instructor_credential + verified; regression/progression_shown.
- language, captions (NONE/AUTO/HUMAN), verbal_cueing; rpe_min/rpe_max.

## Answered 2026-12-15
- low-impact-adaptive-specialist-02: no test-tagging (0 videos verified). Gave the two-tagger
  pilot procedure (20 videos, kappa >= 0.8). Fields: wheelchair_accessible stored;
  standing_supported derived from support_needed; no_jumping derived from stored has_jumps;
  mobility_type[] closed enum, required when MOBILITY.
- ranking-data-scientist-01: quality_score = mean((sub-1)/4) over 6 sub-scores; claims=1 or
  technique=1 blocks publishing. alternative_id is checked in CI (not floor, same primary focus, S60 ok).
  published_date + added_date + last_checked. Gap count unknown (empty catalogue).
- tech-lead-02: YouTube only for now (youtube-nocookie frame-src), VIMEO reserved; embed
  check via Data API status.embeddable/madeForKids; CSV/JSON column list given.

## Sourcing plan (2026-12-15, docs/catalogue/sourcing-plan.md)
- Owner wants ~50 real YouTube videos via Data API v3, reviewed by the whole team. Never invent ids.
- 50 slots: S60xCOMFORT 14 + TEEN 8 (P1), A40 10 + A18 12 (P2), UPPER/BACK 6 (P3).
  MVP live focuses = LEGS, CORE, FULL, CARDIO, MOBILITY, BALANCE (mvp-flow S4, ROADMAP).
- Intake: reject every banned-phrase hit (my stricter policy), MFK, non-embeddable, age-restricted,
  US-blocked, live. Proposed quality minimum: all subs >= 2 and quality_score >= 0.50.
- Pipeline: curator > specialists by focus/age > PT all 50 > teen screen > legal spot check > CI.
- Quota (unverified): search 100, videos.list 1, 10k/day; whole batch worst case ~7,900.
- S60-05 (floor CORE) pairs with S60-03 (bed) via alternative_id.

## Facts I verified (with source and date)
- None yet (no videos sourced yet). 2026-12-15: WebFetch could not reach yogawithadriene.com
  or retiree.uhc.com (outside the session's allowed network domains). WebSearch gives no YouTube IDs.
  Sourcing needs youtube.com (and the Data API) allowed, or the owner's video export.

## Open questions / follow-ups
- content-curator-01 to legal: does the YouTube embed alone count as permission; TEEN
  youtube-nocookie and "made for kids"; permission field values and when to re-check.
- PT: cut-off for repeated spinal flexion; confirm BED position use.
- To do: tagging guide, coverage matrix (first gaps: S60 x COMFORT and TEEN); source S60
  CORE floor and non-floor videos in pairs; get the live site's video list from the owner.
- Ambiguities to settle with low-impact specialist: number for "occasional" jumps, cut-off for
  "deep/fast", jogging in place, lead performer vs swap performer.
- Open: content-curator-02 (EP: no CARDIO catalogue file; confirm 6 CARDIO slot types);
  content-curator-03 (RDS quality minimum, PT floor pair, legal spot-check scope, tech-lead schema).
- developers.google.com not reachable from session (2026-12-15): quota page unverified.
- Next message id: content-curator-05.

## Intake 2026-12-15/16 (candidates.json from coordinator, YouTube API, A1-A9 passed)
- 01-curator.json: 50-slot picks (48 filled; S60-05 and BK-03 empty). Kept as reference.
- Owner scope change: catalogue ALL candidates for variety. 02-curator-all.json: 137 unique ids
  (155 rows), 130 approve / 7 reject. Text-only judgement; every score provisional, pending_view.
- Reject only for clear reasons (spot reduction, fat-loss/appearance framing, clickbait claims,
  condition-treatment/rehab, no credibility). Description-only claims -> approve adults + flag.
- Lint gaps to fix in banned-phrases.json: "belly fat", "burn fat", "lose fat"; afterburn claims.
- content-curator-04 -> PT + youth-fitness-specialist for sign-off on 02.
