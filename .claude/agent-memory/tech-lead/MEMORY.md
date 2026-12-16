# Memory: tech-lead

Private, durable memory for the tech-lead agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- No git commits/pushes unless the owner asks. App build approved 2026-12-15
  (docs/build/app-build-brief.md fixes stack, env vars, Claude API rules, file owners).

## Decisions I was part of / owner decisions affecting tech
- D-003: S60+COMFORT floor core hidden by default; setting to show; gaps logged.
- D-004: no weight question for TEEN; switching to TEEN deletes saved weight.
- D-005: accounts required; usage tied to account; owner wants to see who keeps using it.
  Replaces the on-device-only plan.
- D-006: usage tracking is a separate unticked opt-in; non-consenting = account + sign-up
  date only on dashboard; metrics cover consenting users.
- Legal (coordinator-01): weight range device-only at launch; teens pseudonymous on
  dashboard, logged unmask; events 13 mo then aggregate; inactive 24 mo + 30-day warning;
  US region; DPAs; no analytics pixels.

## My proposals (2026-11-30, M-001--reply-tech-lead; not yet decided)
- catalogue.json + schema_version + JSON Schema validated in CI; stable slug ids.
- suitability map {TEEN,A18,A40,S60} required; missing = NOT_RECOMMENDED (fail safe).
- intensity_rpe {min,max}; position[] array; floor_work derived or dropped.
- provider + video_id instead of url; youtube-nocookie built by app.
- Add quality_score, added_date, teen_exclude + reason; banned phrases as CI lint.
- localStorage key ft.profile.v1 {v, age_group, movement_style, weight_range|null,
  floor_opt_in}; no free text/search history; weight cleared for TEEN; "Clear my data".
- reviewed_by as role codes (public JSON).

## Team context to remember (from messages, 2026-11-30)
- M-004: proposed exception, hide floor core for S60+COMFORT with on-device opt-in (pending PM/ranker).
- M-005: new fields position (STANDING/SEATED/WALL_COUNTER/BED/FLOOR), support_needed.
- M-010/M-011/M-012 (legal): no weight question for TEEN; TEEN EXCLUDES banned-phrase and
  supplement videos; disordered-eating keyword match on device, never logged/stored.

## Account plan (my Answer on coordinator-01, 2026-11-30; not yet decided)
- Supabase Auth + Postgres + RLS; site stays static on Netlify; Netlify Functions for
  owner dashboard + account deletion (service key in Netlify env only).
- Tables: profiles(user_id, age_group, movement_style, floor_opt_in, created_at),
  usage_events(user_id, type enum session_start/video_open/workout_done, video_id, ts).
- Weight range device-only by default (pending legal); never for TEEN.
- localStorage = cache; "Delete my account"; CSP connect-src + Supabase; staging project
  for deploy previews; RLS tests + Playwright sign-in. Ranker/catalogue unchanged.

## Data model (docs/data-model.md v0.1, 2026-12-15; my design)
- profiles: age_group, teen_until (no birth date), style, body_focus[] max 2,
  floor_opt_in, onboarding_completed_at, terms, tracking_consent, marketing (never TEEN),
  last_active_on (only for 24-mo rule), deletion_warning_sent_at. No weight.
- usage_events insert-only, RLS requires tracking_consent; consent_log; private
  usage_daily_agg (no user id), owner_audit_log, deletion_log.
- Owner = app_metadata.role owner + aal2; dash views via security-definer functions.
- Jobs: pg_cron aggregate/purge 13 mo, teen birthday; Netlify scheduled inactive
  warn/delete; Netlify fn delete-my-account. Withdrawal = roll up + delete raw events now.
- Owner to-do: US project on Pro, sign DPAs (Supabase, Netlify, SMTP), owner MFA.

## Architecture (docs/architecture.md v0.1, 2026-12-15; my design)
- ASCII diagram + boundary list (A-G), file tree (src/, catalogue/, netlify/functions/,
  supabase/migrations+tests, scripts/, tests/, CI), top 3 risks: data leak/boundary,
  sign-up friction for 60+, unsafe results. Dashboard calls dash.get_*() with owner
  session; Netlify fn only for service-key actions.
- Inconsistency flagged: roadmap = passwordless; mvp-flow S3 and data-model.md 1 still
  mention passwords. Needs aligning (ux + me).

## PWA install (docs/pwa-install.md v0.1, 2026-12-15; my design)
- Manifest + apple-touch-icon 180 + maskable 512; small SW caching app shell + catalogue
  only; never Supabase, /.netlify/functions, /owner/, YouTube. Sign-out clears caches.
- iOS: magic link opens Safari, separate storage -> email must carry 6-digit code; S2
  leads with code in standalone. Asked ux in tech-lead-04 (also iOS install help page).
- Most common mistake: relying on beforeinstallprompt, which iOS never fires.

## Facts I verified (with source and date)
- 2026-12-15 (search summaries only): Chrome menu install needs no SW since 108/112;
  prompt documented as still needing fetch handler; iOS 26 opens every Home Screen site
  as web app by default; no beforeinstallprompt on iOS; manifest icons iOS 15.4+.
  Blocked hosts here: web.dev, developer.chrome.com, MDN, supabase.com.
  Unverified: Supabase OTP template variable/defaults.
- 2026-11-30: Netlify Identity deprecated 2025, reversed Feb 2026 (still supported, new
  pkg @netlify/identity); no database included. Source: netlify.com changelog/blog.
- 2026-12-15: Supabase Pro daily backups 7 days (Team 14, Ent 30); PITR is a paid
  add-on. Source: supabase.com/docs/guides/platform/backups. DPA signing steps not verified.

## Open questions / follow-ups
- tech-lead-01 -> ranking-data-scientist: ranker spec, hard filters vs scores, fixtures.
- tech-lead-02 -> content-curator: video hosts, embeddability, first batch in schema.
- tech-lead-04 -> ux: S2 code box, iOS install help (OPEN).
- tech-lead-03 -> legal + PM: mostly answered via coordinator-01/legal-01; still OPEN
  in file (sign-in method, parental notice) as of 2026-12-15.
- product-manager-03: I answered; waits on ranking-data-scientist.

## App build wave 1 (2026-12-16; I built, 61/61 tests pass)
- Scaffold: package.json (pinned ^: sdk 1.21, supabase-js 2.120, diff 9, vite 8.4,
  netlify-cli 27.29), predev/pretest run build-agents; test = node --test
  "tests/**/*.test.mjs" (Node 22 rejects a bare dir). vite.config.js skips missing pages;
  inputs incl. privacy/ and terms/ (legal handoff). netlify.toml: CSP (self, Supabase
  https+wss, frame youtube-nocookie, img i.ytimg.com), HSTS, no SPA redirect, sw.js no-cache.
- scripts/build-agents.mjs -> src/generated/agents.json (public meta; pages must fetch
  agents-list instead) + netlify/functions/_shared/agents-data.json (server, ~315k chars,
  caps 40k/file, 120k/agent, 1.8M total). Both git-ignored.
- Functions: agents-list GET; agent-chat POST NDJSON stream (events start/text/tool/
  proposal/notice/refusal/error/done), tools read_file + propose_change (strict), a
  proposal ends the turn, 25 s budget before new rounds; agent-approve POST, Git Data API,
  409 stale. Shared: _shared/http.mjs, github.mjs, proposal.mjs (path rules).
- SDK 1.21 sends the API key as Authorization: Bearer (not x-api-key) - observed in mock.
- Legal: console never reads user tables; no usage-consent box this build; footer/notice
  text from docs/legal/app-copy.md.
- Found: coordinator WIP commit 87fa81f included node_modules (27k files) and
  agents-data.json before .gitignore existed -> needs git rm --cached (reported).
- Netlify streaming limit: docs say 60 s, forum reports 30 s cut-offs (2026-12-16 search).

## App build wave 2 (2026-12-16; built, 72/72 tests, build OK, browser smoke OK)
- Pages: index (finder/results/video views via query), how-it-works (#install), resources
  (50 links), guide, login/reset (ids from login.js/reset.js), agents, privacy, terms (draft,
  [FILL]/[LAWYER] visible), offline. Header/footer partials injected by vite plugin.
- Code: src/app/{chrome,dom,storage,catalogue,markdown,diffview}.js, src/pages/{finder,agents,
  how-it-works,guide,offline}.js, src/entries/*. auth-compat.css bridges login.js class names
  (tech-lead-05 OPEN).
- PWA: manifest, icons (scripts/make-icons.mjs), public/sw.js (allow-list test tests/sw.test.mjs).
- Catalogue: 0 PUBLISHED (PT gate: watched + checklist). Honest "still being safety-checked"
  states. QA fixture tests/fixtures/catalogue.published.json via FT_CATALOGUE (refused on
  Netlify production). redFlagNote shown under results + player.
- Mocks: scripts/dev-mock.mjs (Supabase password login, GitHub, Anthropic SSE); browser uses
  /mock-supabase via vite proxy (same-origin for CSP). Dev-only CSP plugin adds unsafe-inline
  style + ws for Vite (netlify dev lets upstream header win). In this sandbox netlify dev needs
  NODE_OPTIONS= and --internal-disable-edge-functions (Deno download blocked).
- docs/architecture.md v0.2 rewritten for D-007/D-008; README with deploy, env, mocks, TODO.

## Open
- README TODO list: notSuggested section, now param, MFA page, delete-account page, CI workflow,
  Playwright/axe, legal [FILL], tech-lead-05, streaming limit check.
- content-curator-03 (d): catalogue.schema.json fields - not answered yet.
