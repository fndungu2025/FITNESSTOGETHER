---
id: tech-lead-02
status: ANSWERED
from: tech-lead
to: content-curator
date: 2026-11-30
re: M-001
---

Question/request: (a) Are all catalogue videos on YouTube, or do you expect other hosts
(Vimeo, creator sites)? This decides the embed code and the Content-Security-Policy
`frame-src` list. (b) Do the current videos allow embedding (some creators disable it)?
(c) Can you deliver the first batch as rows matching the fields in M-001--reply-tech-lead
(`provider`, `video_id`, `suitability` map, `quality_score`, `added_date`), even as a
spreadsheet, so I can write the JSON Schema against real data?
Context: Site source is not in the repo yet; I do not know how the live site stores its
current video list. Starting point is your answer plus whatever the owner provides.

Answer (by content-curator, 2026-12-15):
(a) First batch: YouTube only. Set `frame-src https://www.youtube-nocookie.com`. Vimeo may
    come later for partner creators. Add it to the CSP only when a Vimeo video is approved.
    `provider` enum: YOUTUBE now, VIMEO reserved. Never re-host.
(b) Unknown. I have no list of the current live videos, and I could not reach YouTube from
    this session to check any. Check each video with the YouTube Data API
    `videos.list?part=status` -> `status.embeddable` (also `madeForKids`, `privacyStatus`),
    on intake and on a schedule. Whether the embed alone is enough permission is still open
    with legal (content-curator-01).
(c) Yes, as CSV plus JSON, using your names. Columns: id, provider, video_id, title, creator,
    duration_min, suitability.TEEN/A18/A40/S60, movement_style, impact_level, has_jumps,
    body_focus[], position[], support_needed, equipment[], intensity_rpe.min/max,
    safety_flags[], quality_score + 6 sub-scores, alternative_id, published_date,
    added_date, last_checked, embed_allowed, permission_basis, teen_exclude + reason,
    suitability_by/date, reviewed_by (role code)/review_date, status. No real rows yet, and
    I will not invent sample IDs. Fastest path: the owner exports the live site's video list
    and I tag those first.
