# Catalogue sourcing plan: first 50 YouTube videos

Owner: content-curator. Status: **DRAFT v0.1, 2026-12-15**. Nothing has been searched yet.
This plan contains **no video ids, URLs or titles**. Every video enters the catalogue only
after it has been found through the YouTube Data API v3, checked against section 2 and
reviewed through section 4.

Built on: taxonomy v0.1 + M-005 additions, D-003, D-004, `docs/ROADMAP.md` (MVP = 6 live
focuses: LEGS, CORE, FULL, CARDIO, MOBILITY, BALANCE; UPPER and BACK are "Next"),
`docs/ranking-spec.md`, `docs/architecture.md`, `docs/catalogue/*.md`, messages M-010,
M-011, M-012, content-curator-01, ranking-data-scientist-01, tech-lead-02, growth-marketer-01.

General fitness information, not medical advice.

---

## 1. Coverage plan (50 slots)

### 1.1 How the 50 slots are split

| Priority | Segment group | Slots | Why first |
|---|---|---|---|
| P1 | S60 x COMFORT (all 6 MVP focuses) | 14 | Highest safety need; D-003 needs non-floor CORE versions; my earlier gap estimate (memory) |
| P1 | TEEN (STANDARD / STRENGTH, one COMFORT) | 8 | Strictest filters (M-011/M-012), hardest to fill; G1 removes unscreened videos |
| P2 | A40 (COMFORT / STANDARD / STRENGTH) | 10 | Joint-friendly options, strength + balance pairing |
| P2 | A18 (all styles) | 12 | Widest supply, fills remaining MVP cells |
| P3 | UPPER and BACK (roadmap "Next") | 6 | Seed only, so the Next release does not start empty |

MVP focus totals: CORE 10, FULL 8, LEGS 7, MOBILITY 7, CARDIO 6, BALANCE 6 (= 44) + UPPER 3,
BACK 3 (= 6).

**Honest limit:** ranking-spec section 6 targets >= 5 items (>= 3 RECOMMENDED) for each of
4 ages x 3 styles x 9 focus choices. 50 videos cannot meet that everywhere. Many videos
will be suitable for more than one age group, so real coverage will be higher than the
"target segment" column suggests. After tagging, `scripts/catalogue-gaps.mjs` reports the
real gaps and the next batch is aimed at them.

**Slot rules**
- "Segment" is the profile the slot is sourced for (age x style x primary focus). The
  specialists set the full suitability map for all four ages afterwards.
- Workout type codes point at the catalogue files: `core.md` rows (C#), `legs.md` (L##),
  `balance.md` rows (B#), `mobility.md` rows (M#), `upper-back-full.md` (U#, B#k for BACK, F#).
  CARDIO has **no catalogue file yet** (exercise-physiologist); CARDIO types below are
  provisional (handoff content-curator-02).
- Queries are run exactly as written. They avoid every banned phrase (section 2.4), so the
  query itself never asks for fat-loss content.
- Length = the acceptable `duration_min` range for that slot.
- Each slot keeps 1 chosen video + 1 backup from the shortlist (the backup is not published).

### 1.2 P1: Senior 60+ x COMFORT (14 slots)

D-003: S60 + COMFORT floor CORE is hidden by default, so CORE slots here are bed, seated or
standing. Slot S60-05 is the one floor CORE video, sourced as a pair with S60-03 so
`alternative_id` and the "Floor versions are hidden" line can be tested with real data.

| id | Segment | Workout type | Length (min) | Search queries |
|---|---|---|---|---|
| S60-01 | S60 COMFORT CORE | C2 seated core (seated march, reach, Pallof) | 8-15 | `seated core exercises for seniors chair` / `chair core workout older adults 10 minutes` |
| S60-02 | S60 COMFORT CORE | C3 standing core (marches with brace, side reaches) | 8-15 | `standing core exercises for seniors` / `standing core workout no floor older adults` |
| S60-03 | S60 COMFORT CORE | C21 bed-based core (heel slides, bridge, breathing on bed) | 8-15 | `core exercises in bed for seniors` / `bed exercises older adults gentle core` |
| S60-04 | S60 COMFORT CORE | C6 wall/counter plank + C1 breath and brace | 5-12 | `wall plank exercises for seniors` / `kitchen counter core exercises seniors` |
| S60-05 | S60 COMFORT CORE (floor, opt-in only) | C4 dead bug / C10 glute bridge on mat; `alternative_id` -> S60-03 | 8-15 | `beginner dead bug and glute bridge for seniors` / `gentle floor core exercises older adults` |
| S60-06 | S60 COMFORT BALANCE | B1 static stance progression + B4 Otago heel/toe raises | 8-20 | `otago exercise programme balance exercises` / `balance exercises for seniors holding a chair` |
| S60-07 | S60 COMFORT BALANCE | B9 tai chi (Tai Ji Quan style) | 15-30 | `tai chi for seniors beginners` / `tai ji quan moving for better balance` |
| S60-08 | S60 COMFORT BALANCE | B6 dynamic walking drills / B8 step training (rail or counter) | 5-15 | `walking balance exercises for seniors heel to toe` / `step training balance exercises older adults` |
| S60-09 | S60 COMFORT LEGS | L01 sit-to-stand / box squat | 8-20 | `sit to stand exercise for seniors leg strength` / `chair squat workout for seniors` |
| S60-10 | S60 COMFORT LEGS | L25 seated leg routine (+ L20 calf raises) | 10-20 | `seated leg exercises for seniors` / `chair leg strengthening workout older adults` |
| S60-11 | S60 COMFORT MOBILITY | M8 chair yoga | 15-30 | `chair yoga for seniors` / `gentle chair yoga for beginners` |
| S60-12 | S60 COMFORT MOBILITY | M1 joint mobility circuit (seated or standing-supported) | 5-15 | `seated joint mobility routine seniors` / `gentle morning mobility routine older adults` |
| S60-13 | S60 COMFORT FULL | F11 seated full-body strength (or F6 everyday function) | 15-30 | `seated full body strength workout for seniors` / `chair exercises full body resistance band older adults` |
| S60-14 | S60 COMFORT CARDIO | (provisional) low-impact walking / seated cardio | 10-25 | `low impact indoor walking workout for seniors` / `seated cardio workout for seniors` |

### 1.3 P1: TEEN (8 slots)

Rules from youth-fitness-specialist (growth-marketer-01, M-008): technique first, no 1RM or
max tests, RPE-based, no weight or diet talk, sport and skill framing. Queries use
"athlete"/"beginner" wording because "teen workout" searches return much fat-loss content.
Every TEEN slot needs the full teen screen (section 4, step 4).

| id | Segment | Workout type | Length (min) | Search queries |
|---|---|---|---|---|
| TEEN-01 | TEEN STANDARD CORE | C4 dead bug, C5 bird dog, C7 plank, C8 side plank (anti-movement first) | 10-15 | `core stability workout for athletes dead bug bird dog plank` / `beginner core stability routine for young athletes` |
| TEEN-02 | TEEN STRENGTH LEGS | L02 bodyweight squat, L07 reverse lunge, L27 landing skills | 10-20 | `bodyweight leg strength workout for young athletes` / `landing mechanics drills youth athletes` |
| TEEN-03 | TEEN STRENGTH FULL | F1 bodyweight full-body strength, technique-led | 20-30 | `youth strength training bodyweight technique full body` / `beginner bodyweight strength workout for teen athletes` |
| TEEN-04 | TEEN STANDARD CARDIO | (provisional) neuromuscular warm-up (FIFA 11+ style), low jump volume with swaps | 10-20 | `FIFA 11+ warm up full programme` / `dynamic warm up for youth athletes` |
| TEEN-05 | TEEN STANDARD MOBILITY | M2 dynamic warm-up mobility / M16 recovery cool-down | 8-15 | `mobility routine for young athletes` / `post practice stretching routine athletes` |
| TEEN-06 | TEEN STANDARD BALANCE | B15 agility and landing / B12 single-leg stability | 10-20 | `balance and agility drills for youth athletes` / `single leg balance exercises for athletes ankle stability` |
| TEEN-07 | TEEN COMFORT FULL | L24 / F10 low-impact no-jump circuit | 15-25 | `low impact full body workout no jumping beginner` |
| TEEN-08 | TEEN COMFORT MOBILITY | M7 gentle / beginner yoga (no extreme flexibility) | 15-25 | `beginner yoga for teens` / `yoga for athletes beginners flexibility` |

### 1.4 P2: Adult 40-59 (10 slots)

| id | Segment | Workout type | Length (min) | Search queries |
|---|---|---|---|---|
| A40-01 | A40 COMFORT LEGS | L24 low-impact standing leg circuit | 15-30 | `low impact leg workout no jumping standing` |
| A40-02 | A40 COMFORT CORE | C3 standing core / C9 Pallof | 10-15 | `standing core workout no floor low impact` / `standing core exercises with resistance band` |
| A40-03 | A40 COMFORT CARDIO | (provisional) low-impact walking cardio | 15-30 | `low impact walking workout 20 minutes no jumping` |
| A40-04 | A40 COMFORT MOBILITY | M7 gentle hatha yoga (low floor transitions) | 20-30 | `gentle yoga for beginners stiff body` / `gentle hatha yoga 20 minutes beginners` |
| A40-05 | A40 COMFORT BALANCE | B11 yoga balance poses / B1 stance progression with wall | 10-20 | `balance exercises for adults over 40` / `standing balance workout with wall support` |
| A40-06 | A40 STANDARD FULL | F10 strength-endurance circuit, low impact | 20-35 | `low impact full body dumbbell workout 30 minutes` |
| A40-07 | A40 STRENGTH LEGS | L04 goblet squat + L14 Romanian deadlift | 20-40 | `dumbbell leg workout goblet squat romanian deadlift` |
| A40-08 | A40 STRENGTH FULL | F2 dumbbell full-body strength | 30-45 | `dumbbell full body strength workout beginners` / `strength training over 40 dumbbells full body` |
| A40-09 | A40 STANDARD CORE | C13 beginner Pilates-style mat work (neutral spine) | 10-30 | `beginner pilates core workout neutral spine` |
| A40-10 | A40 STANDARD CARDIO | (provisional) low-impact dance cardio with options | 15-30 | `low impact cardio dance workout beginner` |

### 1.5 P2: Adult 18-39 (12 slots)

| id | Segment | Workout type | Length (min) | Search queries |
|---|---|---|---|---|
| A18-01 | A18 STANDARD CARDIO | (provisional) HIIT with low-impact swaps shown | 15-25 | `HIIT workout with low impact modifications` |
| A18-02 | A18 COMFORT CARDIO | (provisional) no-jump cardio, larger-body-friendly cueing (M20 cues) | 15-30 | `low impact cardio workout no jumping beginner` / `beginner friendly low impact cardio all bodies` |
| A18-03 | A18 STANDARD CORE | C22 mixed core session (anti-movement led) | 10-20 | `core workout plank dead bug side plank` |
| A18-04 | A18 STRENGTH CORE | C9 Pallof press, C11/C12 carries, C17 ball rollout | 10-20 | `core strength workout pallof press carries` |
| A18-05 | A18 STRENGTH LEGS | L06 split squat, L07 reverse lunge, L09 Bulgarian split squat | 20-40 | `dumbbell leg workout lunges split squats` |
| A18-06 | A18 STANDARD LEGS | L28 plyometric legs with low-impact swaps shown | 15-25 | `lower body plyometric workout with low impact options` |
| A18-07 | A18 STRENGTH FULL | F2 dumbbell full-body strength | 30-45 | `full body dumbbell strength workout 40 minutes` |
| A18-08 | A18 STANDARD FULL | F1 bodyweight full body (includes a pull) | 20-30 | `bodyweight full body workout no equipment beginner` |
| A18-09 | A18 COMFORT FULL | F3 band full-body strength | 20-30 | `resistance band full body workout` |
| A18-10 | A18 STANDARD MOBILITY | M9 vinyasa / flow yoga | 20-40 | `vinyasa flow yoga 30 minutes all levels` |
| A18-11 | A18-S60 COMFORT MOBILITY | M5 wheelchair mobility and stretch (adaptive, all ages) | 10-20 | `wheelchair mobility exercises upper body stretch` / `seated stretching routine wheelchair users` |
| A18-12 | A18 STANDARD BALANCE | B12 single-leg strength and stability | 15-25 | `single leg strength and balance workout` |

### 1.6 P3: UPPER and BACK seed (6 slots, roadmap "Next")

| id | Segment | Workout type | Length (min) | Search queries |
|---|---|---|---|---|
| UP-01 | S60 COMFORT UPPER | U6 arm isolation / U2 chest press, seated | 10-20 | `seated arm exercises for seniors with dumbbells` |
| UP-02 | A18 STRENGTH UPPER | U1 push-up ladder (wall -> incline -> knee -> full) | 10-20 | `push up progression workout wall incline knee` |
| UP-03 | A40 STRENGTH UPPER | U2 / U3 / U7 dumbbell upper body | 20-30 | `dumbbell upper body workout beginners` |
| BK-01 | S60 COMFORT BACK | B6k upper-back and posture care (CARE, PT review) | 10-15 | `seated posture exercises for seniors upper back` |
| BK-02 | A40 STRENGTH BACK | B1k rows (band, supported dumbbell) | 15-25 | `resistance band back workout rows` |
| BK-03 | TEEN STRENGTH BACK | B1k rows + B3k hip-hinge technique (dowel drills, RIR 3+) | 15-25 | `hip hinge technique dowel drill beginners` / `beginner back strength workout rows technique` |

---

## 2. Acceptance rules (a video must pass all of them)

### 2.1 Automatic checks (from the API response; fail = rejected, not shortlisted)

| # | Rule | API field | Source |
|---|---|---|---|
| A1 | Embeddable | `status.embeddable == true` (search filter `videoEmbeddable=true` is not enough; re-check) | content-curator-01, tech-lead-02 |
| A2 | Not made for kids (any audience) | `status.madeForKids == false` | content-curator-01 (legal) |
| A3 | Public | `status.privacyStatus == "public"`, `status.uploadStatus == "processed"` | content-curator-01 |
| A4 | Not age-restricted | `contentDetails.contentRating.ytRating` absent (not `ytAgeRestricted`) | curator rule |
| A5 | Playable in the US | `contentDetails.regionRestriction` does not block US | content-curator-01 (hide if region-blocked) |
| A6 | Not live or upcoming | `snippet.liveBroadcastContent == "none"` | curator rule |
| A7 | English | `snippet.defaultAudioLanguage` or `defaultLanguage` starts with `en`; if both missing, the curator confirms by watching | owner brief |
| A8 | Reasonable length | ISO 8601 `contentDetails.duration` within the slot range; overall 3-60 min (no Shorts, no 2-hour streams) | slot table |
| A9 | No banned phrase | case-insensitive match on `snippet.title`, `snippet.description`, `snippet.tags[]` (list 2.4) | M-011, M-012, growth-marketer (M-011) |

**A9 intake policy (stricter than the ranking rule, my call):** the ranking rule is
EXCLUDE for TEEN and down-rank for adults (M-011). For this first batch I reject every hit at
intake so all 50 can serve every age group. Exception: a debunking video, only after human
review and legal (M-011). A likely false positive (for example "melt" in "melt away stress")
goes to human review instead of automatic rejection, and the decision is logged.

### 2.2 Manual checks by the curator (watch the whole video)

| # | Rule | Source |
|---|---|---|
| M1 | Instructor shows modifications: at least one regression AND one progression (`regression_shown`, `progression_shown`); STANDARD videos with jumps show the low-impact swap | upper-back-full.md legend, legs.md (PLYO swaps), taxonomy section 2 |
| M2 | Quality rubric: six sub-scores 1-5 (credentials, technique and cueing, modifications, inclusivity and language, production incl. captions, accuracy of claims). **Gate:** claims = 1 or technique = 1 -> rejected. **Proposed minimum:** every sub-score >= 2 and `quality_score` >= 0.50 (= mean((sub-1)/4)); P1 slots aim for >= 0.65 | ranking-data-scientist-01 (gates, formula); minimum = my proposal, content-curator-03 |
| M3 | Weight-neutral, no body shaming, no before/after images, no spot-reduction promises spoken in the video | CLAUDE.md, M-011 |
| M4 | No contents from the exclusion lists: ballistic stretching, extreme flexibility/splits, hot yoga, breath-hold or hyperventilation training (mobility.md); perturbation/partner-push drills (balance.md B17); S60 avoid list moves in S60-target slots (M-002: sit-ups, crunches, Russian twists, roll-ups, loaded twists, hanging straight-leg raises) | catalogue files |
| M5 | No sponsor segment, affiliate link or product pitch for supplements, fat burners, detox/cleanse, fasting, keto or diet products. Required for any TEEN-suitable video; for adult videos the curator records it and specialists decide | M-012 |
| M6 | Safety cues present: breathing cue (no breath holding), "stop if" cue or support within reach for BALANCE_DEMAND; S60 BALANCE uses chair or counter | core.md copy, balance.md |
| M7 | Creator's own title, channel name and channel link stored as served; we never rewrite them | content-curator-01 (a), M-010 (c) |

### 2.3 TEEN-specific rules (G1 in the ranking spec)
- Any video that could be TEEN-suitable is watched in full, and its description and every
  link are checked (M-012). `teen_screen` = PASS / EXCLUDED, with `teen_screen_by` and
  `teen_screen_date`. Missing = not PASS = never shown to teens.
- EXCLUDE (not down-rank): banned phrases, fat-loss or diet framing, supplements, fat
  burners, detox, cleanses, fasting, keto, diet products, sponsor segments or affiliate
  links for any of these (M-010, M-011, M-012).
- No 1RM or max tests, no hold-time challenges (plank cap 60 s, M-008), no feet-anchored
  sit-ups, no weighted twists (core.md).
- Teacher pack (growth-marketer-01): only TEEN = RECOMMENDED videos.

### 2.4 Banned-phrase list for the A9 lint (`catalogue/banned-phrases.json`)
- M-011 (core-specialist): flat belly; burn belly fat; lose belly fat; abs by summer;
  bikini body; summer body.
- M-011 (legal additions): tummy fat; fat burn / fat burning; melt; shred / shredded;
  lose N lbs / lose N kg (regex); in N days (regex); skinny; thigh gap; before/after,
  before and after; what I eat in a day.
- M-012 (legal): supplement; fat burner; diet pill; appetite suppressant; detox; cleanse;
  fasting / intermittent fasting; keto; calorie deficit.
- M-011 (growth-marketer additions): tone / toned; trim; slim down; get rid of; problem
  areas; muffin top; love handles; beach body; six-pack in N (regex); earn your food;
  cheat meal; guilt; no excuses.
- "abs" and "tummy" on their own are allowed (growth-marketer, M-011).

---

## 3. API calls

The API key is read from an environment variable (for example `YOUTUBE_API_KEY`), never
committed, never in `src/` or the catalogue. Raw API responses stay outside the repo; only
the fields in section 4.3 are stored, and they are refreshed at least every 30 days
(content-curator-01 (c)).

**Step 1: search.list, one call per query**
```
GET https://www.googleapis.com/youtube/v3/search
  part=snippet
  q=<query from the slot table, exactly>
  type=video                 (required for videoEmbeddable)
  videoEmbeddable=true
  safeSearch=strict
  relevanceLanguage=en
  regionCode=US
  videoDuration=medium|long  (medium = 4-20 min, long = > 20 min; pick by slot length)
  maxResults=25
  key=$YOUTUBE_API_KEY
```
Keep `id.videoId` of the results. search.list does not return duration, tags,
embeddable or madeForKids, so step 2 is mandatory.

**Step 2: videos.list, batched (up to 50 ids per call)**
```
GET https://www.googleapis.com/youtube/v3/videos
  part=snippet,contentDetails,status
  id=<comma-separated ids from step 1>
  key=$YOUTUBE_API_KEY
```
Read: `snippet.title, channelTitle, channelId, description, tags[], publishedAt,
defaultAudioLanguage, defaultLanguage, liveBroadcastContent`; `contentDetails.duration,
caption, regionRestriction, contentRating`; `status.embeddable, madeForKids,
privacyStatus, uploadStatus`. Apply rules A1-A9, then shortlist the top 3 per slot for
manual review.

**Quota** (from my knowledge of the API docs; I could not open the quota page from this
session, so check it in the Google Cloud console before running):
- search.list = 100 units per call; videos.list = 1 unit per call; default project quota
  = 10,000 units per day.
- First pass: first query for all 50 slots = 50 x 100 = 5,000 units + videos.list for about
  1,250 ids in 50-id batches = about 25-50 units. Total about 5,050.
- Then: second query only for slots with fewer than 3 passing candidates (28 slots have a
  second query) = up to 2,800 units. Worst case for the whole batch is about 7,900 units,
  which fits in one day's default quota; spread it over two days if other API work shares
  the project.
- Re-checks (every 30 days and on user reports) use videos.list only: 1 unit per 50 videos.
- Do not page through results (`pageToken`); each page costs another 100 units.

---

## 4. Review pipeline after sourcing

Status moves DRAFT -> IN_REVIEW -> PUBLISHED (or REJECTED / RETIRED). Only PUBLISHED videos
go into the build.

### Step 1: intake and tagging (content-curator)
Run section 3; apply A1-A9; watch the shortlist; check M1-M7; score the rubric; tag section 4
fields; pick 1 video + 1 backup per slot. Two curators score the first 20 videos for
calibration (ranking-data-scientist-01). Floor CORE videos get `alternative_id` (S60-05 ->
S60-03).

### Step 2: specialist suitability labels (map for TEEN / A18 / A40 / S60)
| Reviewer | Slots |
|---|---|
| core-specialist | S60-01..05, TEEN-01, A40-02, A40-09, A18-03, A18-04 |
| lower-body-specialist | S60-09, S60-10, TEEN-02, A40-01, A40-07, A18-05, A18-06 |
| strength-conditioning-coach | S60-13, TEEN-03, TEEN-07, A40-06, A40-08, A18-07..09, UP-01..03, BK-01..03 |
| exercise-physiologist | S60-14, TEEN-04, A40-03, A40-10, A18-01, A18-02 (CARDIO) |
| low-impact-adaptive-specialist | S60-11, S60-12, TEEN-05, TEEN-08, A40-04, A18-10, A18-11 (MOBILITY), plus a style/impact check on every COMFORT slot |
| active-aging-specialist | S60-06..08, A40-05, TEEN-06, A18-12 (BALANCE), plus an age check on every S60 and A40 slot |
| youth-fitness-specialist | age check on every TEEN-target slot (TEEN-01..08, BK-03) |

Each records `suitability_by` and `suitability_date`.

### Step 3: safety sign-off (physical-therapist-safety-reviewer, can veto)
All 50 videos. Confirms `safety_flags[]` (applies the PT rule table: SPINAL_FLEXION_REPEATED,
LOADED_TWIST caps), `position[]`, floor work, S60 avoid list, and BACK "CARE" videos.
Records `reviewed_by` and `review_date`. No sign-off = not published.

### Step 4: teen screen (content-curator + youth-fitness-specialist)
Every video whose TEEN suitability is not NOT_RECOMMENDED: the curator re-checks the
description and links and the whole video (section 2.3); youth-fitness-specialist confirms
tone and suitability. Sets `teen_screen` PASS / EXCLUDED + reason, `teen_screen_by`,
`teen_screen_date`.

### Step 5: legal spot check (legal-compliance-advisor, can veto)
All TEEN-PASS videos, all videos with any sponsor, affiliate or health-claim note, any A9
human-review override, plus a random 20% of the rest (sample size is my proposal).
Confirms `permission_basis = PLATFORM_EMBED`, `made_for_kids = N`, creator title and
channel shown unmodified, no partner or featured badge.

### Step 6: load and CI (tech-lead; ranking-data-scientist)
tech-lead loads the rows into `catalogue/catalogue.json`. CI runs `validate-catalogue.mjs`
(JSON Schema, banned-phrase lint, `alternative_id` integrity, all sign-off fields present)
and the E1-E9 ranker tests. ranking-data-scientist runs `catalogue-gaps.mjs` (coverage per
segment and D-003 gaps). PT reviews the deploy preview before merge (architecture.md risk 3).

### 4.3 Output: `catalogue/catalogue.json`
Field names follow tech-lead-02 and ranking-spec section 0. `catalogue.schema.json` is
tech-lead's; this shows the shape only. Values in angle brackets are placeholders, not data.
```json
{
  "schema_version": "0.1",
  "generated_at": "<ISO date>",
  "videos": [
    {
      "id": "<stable slug, e.g. s60-seated-core-<channel-slug>>",
      "slot": "S60-01",
      "provider": "YOUTUBE",
      "video_id": "<from videos.list>",
      "title": "<snippet.title as served>",
      "creator": "<snippet.channelTitle>",
      "channel_id": "<snippet.channelId>",
      "duration_min": 0,
      "language": "en",
      "captions": "NONE|AUTO|HUMAN",
      "suitability": { "TEEN": "", "A18": "", "A40": "", "S60": "" },
      "movement_style": "COMFORT|STANDARD|STRENGTH",
      "impact_level": "LOW|MODERATE|HIGH",
      "has_jumps": false,
      "body_focus": ["<primary>", "<secondary>"],
      "position": ["<main first>"],
      "support_needed": "NONE|CHAIR|WALL_COUNTER|SPOTTER",
      "support_optional": false,
      "equipment": [],
      "intensity_rpe": { "min": 0, "max": 0 },
      "safety_flags": [],
      "regression_shown": true,
      "progression_shown": true,
      "quality_subscores": { "credentials": 0, "technique": 0, "modifications": 0,
                             "inclusivity": 0, "production": 0, "claims": 0 },
      "quality_score": 0.0,
      "alternative_id": null,
      "published_date": "<snippet.publishedAt, date>",
      "added_date": "<ISO date>",
      "last_checked": "<ISO date>",
      "embed_allowed": "YES",
      "made_for_kids": "N",
      "privacy_status": "public",
      "permission_basis": "PLATFORM_EMBED",
      "permission_ref": null,
      "banned_phrase": false,
      "teen_screen": "PASS|EXCLUDED",
      "teen_exclude_reason": null,
      "teen_screen_by": "", "teen_screen_date": "",
      "suitability_by": [], "suitability_date": "",
      "reviewed_by": "physical-therapist-safety-reviewer", "review_date": "",
      "legal_check": "PASS|NOT_SAMPLED",
      "status": "DRAFT|IN_REVIEW|PUBLISHED|REJECTED|RETIRED"
    }
  ]
}
```
Also delivered as CSV with the same columns (tech-lead-02 (c)). `slot`, `channel_id`,
`made_for_kids`, `privacy_status`, `legal_check`, `regression_shown` /
`progression_shown` and `quality_subscores` are additions tech-lead must add to the schema.
