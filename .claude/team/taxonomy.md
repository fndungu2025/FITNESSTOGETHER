# Shared taxonomy (single source of truth)

Status: **DRAFT v0.1**. Owners are listed per section. Change a section only through a
decision recorded in `decisions.md`, and bump the version here.

## 1. Age groups (owner: exercise-physiologist; reviewers: youth-fitness-specialist, active-aging-specialist)
| Code | Label | Notes |
|---|---|---|
| TEEN | Teen 13–17 | Growth plates, technique first, no max-effort lifting, body-image care |
| A18 | Adult 18–39 | Widest range of options |
| A40 | Adult 40–59 | Joint care, recovery, bone density, menopause/andropause awareness |
| S60 | Senior 60+ | Balance and fall prevention, functional strength, chair options |

## 2. Movement style / impact (owner: low-impact-adaptive-specialist)
| Code | Label | Definition (draft) |
|---|---|---|
| COMFORT | Comfort | Low impact: at least one foot on the floor, no jumping; seated or standing variations |
| STANDARD | Standard | Mix of low and moderate impact, optional jumps with low-impact swaps |
| STRENGTH | Strength-focus | Resistance training for strength and power; loads and progressions |

Impact level per video: LOW / MODERATE / HIGH.

## 3. Body focus (owner: exercise-physiologist; specialists per row)
| Code | Label | Specialist |
|---|---|---|
| LEGS | Legs & glutes | lower-body-specialist |
| CORE | Core & belly | core-specialist |
| UPPER | Arms, chest & shoulders | strength-conditioning-coach |
| BACK | Back & posture | strength-conditioning-coach + physical-therapist |
| FULL | Full body | strength-conditioning-coach |
| CARDIO | Cardio & conditioning | exercise-physiologist |
| MOBILITY | Mobility & flexibility | low-impact-adaptive-specialist |
| BALANCE | Balance & stability | active-aging-specialist |

Note for copy: no workout "burns belly fat" on its own (spot reduction is a myth). Core
content is about strength, stability and posture. See core-specialist.

## 4. Per-video metadata (owner: content-curator)
id, title, url, creator, license/permission, duration_min, age_groups[], suitability per
age group (RECOMMENDED / OK_WITH_MODS / NOT_RECOMMENDED), movement_style, impact_level,
body_focus[] (primary first), equipment[], intensity (RPE 1–10), floor_work (y/n),
chair_option (y/n), safety_flags[], reviewed_by, review_date.

## 5. Ranking inputs (owner: ranking-data-scientist)
Age suitability > safety flags vs. profile > impact match with movement style > body-focus
match > quality score > freshness. Weight range only pushes LOW impact up; it never hides
or excludes content.
