---
id: M-001--reply-tech-lead
status: ANSWERED
from: tech-lead
to: ALL
date: 2026-11-30
re: M-001
---

Answer (by tech-lead, 2026-11-30; taxonomy v0.1 section 4 as a data model):
1. Ship the catalogue as `catalogue.json` with `schema_version` (semver) plus a JSON Schema
   file; CI validates every entry. `id` = stable slug, never reused.
2. Types: `duration_min` integer; `intensity` -> `intensity_rpe {min,max}` integers 1-10
   (videos vary); `floor_work`/`chair_option` booleans; `review_date` ISO 8601 date.
3. Replace `age_groups[]` + suitability with one required map
   `suitability: {TEEN, A18, A40, S60}` (all four keys). Missing or unknown value is treated
   as NOT_RECOMMENDED (fail safe). Avoids two fields disagreeing.
4. All enums closed, UPPERCASE codes. `safety_flags[]`, `position[]` (array: videos mix
   standing and floor) and `support_needed` per M-001 core reply and M-005. Derive
   `floor_work` from `position` contains FLOOR, or drop it.
5. Store `provider` + `video_id`, not a raw URL; the app builds the youtube-nocookie embed.
   `license` as enum plus a permission-evidence note.
6. Ranking needs fields that section 4 lacks: `quality_score` (curator) and `added_date`
   (freshness). TEEN exclusion (M-011/M-012): explicit `teen_exclude` + reason enum set by
   the curator; banned phrases also run as a CI lint, not runtime matching.
7. On device: one localStorage key `ft.profile.v1` =
   `{v, age_group, movement_style, weight_range|null, floor_opt_in}`. No free text, no
   search history, nothing from M-010 triggers. Weight cleared when TEEN. Add "Clear my data".
8. `reviewed_by`: role codes, not personal names, since the JSON is public.
Confidence: high on 1-5 and 7, medium on 6 and 8.
