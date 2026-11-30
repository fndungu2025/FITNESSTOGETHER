---
id: tech-lead-02
status: OPEN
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
