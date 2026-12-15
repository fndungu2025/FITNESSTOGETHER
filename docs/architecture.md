# FitnessTogether architecture

> **Update 2026-12-15 (D-007, D-008):** login is now email+password plus Continue with Google, owner pages are `super_admin` only, and the Supabase secret/service key is never used. Where this file says magic link, service key or "owner role", follow docs/security.md and docs/knowledge/supabase-auth/ instead. Full rewrite pending (supabase-auth-engineer-01).

Owner: tech-lead. Status: **DRAFT v0.1, 2026-12-15**. Nothing here is built yet; no
Supabase project exists. Built on D-003 to D-006, `docs/ROADMAP.md`,
`docs/data-model.md`, `docs/ranking-spec.md`, `docs/mvp-flow.md`, `docs/pwa-install.md` and `docs/catalogue/`.

## 1. System diagram

```
                         +-------------------- GitHub ---------------------+
                         | repo (site, catalogue JSON, SQL migrations)     |
                         | CI: JSON Schema + banned-phrase lint, ranker    |
                         | tests (E1-E9), RLS/pgTAP, axe + Lighthouse,     |
                         | Playwright smoke                                |
                         +---------------------+---------------------------+
                                               | build + deploy (no user data)
                                               v
+----------------------- BROWSER --------------------+    +------- NETLIFY -----------+
| Static site (HTML/CSS/JS)                          |<---| CDN: HTML, JS, CSS,       |
| catalogue.json (cached)                            |    |   catalogue.json          |
| Ranker rank(profile, catalogue, now), pure, local  |    | Deploy previews -> STAGING|
| localStorage: ft.profile.v1 cache                  |    |   Supabase (fake data)    |
|   weight_range  [DEVICE ONLY, never sent;          |    | Functions (service key in |
|                  never for TEEN]                   |    |   env vars only):         |
|   joint_friendly bool (derived, never sent)        |    |  - delete-my-account      |
| sessionStorage: under-13 flag [DEVICE ONLY]        |    |  - owner-dashboard proxy* |
+--+----------------+-----------------+--------------+    |  - inactive-accounts      |
   |                |                 |                   |    (scheduled, daily)     |
   | (A) JWT        | (B) user token  | (C) on click only +-----+-------------+-------+
   v                v                 v                         | (D) service  | (E)
+--------------- SUPABASE (US, Pro) ----------+   +---------+   |   role       | warning
| Auth: magic link + 6-digit code; owner TOTP |   | YouTube |   v              v email
| Postgres + RLS                              |<--+ nocookie|  (to Supabase)  +--------+
|  public.profiles, usage_events (consent     |   | embed   |                 | Email  |
|   only), consent_log                        |   +---------+                 | sender |
|  private.* aggregates, audit, deletion_log  |------ (F) auth emails ------->| (SMTP, |
|  dash.get_*() owner-only (role + aal2)      |                               |  DPA)  |
| pg_cron: 13-mo aggregate+purge, teen 18th   |                               +---+----+
+---------------------+-----------------------+                                   |
                      ^ (G) owner JWT, aal2                                       v
              +-------+--------+                                           user inbox
              | Owner dashboard|  (static page, same site, owner sign-in)
              +----------------+
```

What crosses each boundary:
- **(A) Browser -> Supabase**: email (sign-in), age_group, teen_until, style, body_focus,
  floor_opt_in, consents; usage events `session_start / video_open / workout_done` +
  video_id, only when tracking_consent is true (RLS enforces). Never: weight, birth
  month/year, joint_friendly, free text, symptoms.
- **(B) Browser -> Netlify Function**: user's access token only (delete account).
- **(C) Browser -> YouTube**: video_id + viewer IP/cookies set by YouTube, only after the
  user taps play. Nothing from the profile.
- **(D) Function -> Supabase**: service-role calls (Auth admin delete, inactive list).
- **(E)/(F) -> Email sender**: email address + link/code or warning text. No profile data.
- **(G) Owner -> Supabase**: `dash.get_*()` with owner's own MFA session. Teen rows are
  pseudonymous; unmask logged.
- **GitHub -> Netlify**: code and catalogue only; no user data ever in the repo or CI.

\* The dashboard reads `dash.get_*()` directly with the owner session (data-model.md 6).
A Netlify function is added only for actions needing the service key (export, delete user).

## 2. Folder and file tree

```
/
  netlify.toml                 build, headers (CSP, HSTS, Referrer-Policy), scheduled fn
  package.json                 scripts: lint, test, build, e2e; pinned deps
  .nvmrc                       Node version for local + Netlify + CI
  .env.example                 names of env vars only, no values
  src/
    index.html                 S0 welcome, app shell; manifest + apple-touch-icon links
    manifest.webmanifest       name, short_name, id, start_url, scope, display, icons
    sw.js                      service worker: app shell + catalogue only (pwa-install.md)
    icons/                     icon-192.png, icon-512.png, icon-maskable-512.png,
                               apple-touch-icon.png (180, opaque)
    install-help.html          iOS "Add to Home Screen" steps
    app.js                     router, screen wiring
    styles.css                 senior-friendly tokens, focus styles
    screens/                   one module per screen S1-S9 (mvp-flow.md)
    lib/ranker.js              rank() per ranking-spec.md, pure, no I/O
    lib/safety-rules.js        PT rule table as data (owned by PT)
    lib/storage.js             ft.profile.v1 localStorage, weight device-only, TEEN wipe
    lib/supabase.js            client with publishable key; auth, profile, events
    lib/events.js              3 fixed event types; no-op without consent
    lib/embed.js               youtube-nocookie iframe on click, lazy; offline message
    lib/install.js             beforeinstallprompt (Android), iOS help, standalone detect
    owner/index.html           owner dashboard v1 (noindex)
    owner/dashboard.js         calls dash.get_*(); renders tiles, funnel, people
  catalogue/
    catalogue.json             versioned catalogue (schema_version), stable slug ids
    catalogue.schema.json      JSON Schema from taxonomy.md section 5
    banned-phrases.json        M-011/M-012 list for the lint
  netlify/functions/
    delete-my-account.js       verify token, Auth admin delete, deletion_log
    inactive-accounts.js       scheduled: 23-mo warning, 24-mo delete
  supabase/
    migrations/0001_init.sql   tables, enums, RLS, grants, triggers, dash functions
    migrations/0002_cron.sql   pg_cron aggregate+purge, teen_birthday
    tests/rls.test.sql         pgTAP: cross-user, consent, teen, owner checks
  scripts/
    validate-catalogue.mjs     schema + banned phrases + alternative_id integrity
    catalogue-gaps.mjs         D-003 gaps and coverage per segment
  tests/
    ranker.test.js             fixtures E1-E9 + joint_friendly property test
    storage.test.js            weight never serialized to network payloads, TEEN wipe
    e2e/smoke.spec.ts          Playwright: sign-up (staging), setup, results, delete
    e2e/a11y.spec.ts           axe on every screen
    e2e/pwa.spec.ts            manifest valid, SW caches no Supabase or /owner/ entries
    sw.test.js                 cache allow-list unit test
  lighthouserc.json            Lighthouse CI budgets (a11y >= 95, perf)
  .github/workflows/ci.yml     lint, unit, catalogue, pgTAP, e2e on deploy preview
  .github/dependabot.yml       weekly dependency updates
```

## 3. Three biggest risks

1. **Personal data leaks or crosses a boundary it should not** (RLS mistake, weight
   synced, service key exposed, teen data visible). Reduce: RLS on every public table with
   pgTAP tests in CI that fail the build; weight lives only in `lib/storage.js` with a test
   that no network payload contains it; service key only in Netlify env, never in `src/`;
   strict CSP `connect-src` limited to Supabase; secret scanning on the repo; staging
   project with fake data for previews; owner dashboard needs role + MFA.
2. **Sign-up friction loses users, especially 60+** (email round trip, magic link opened
   on another device). Reduce: link plus 6-digit code; let setup and first results run
   while email confirmation is pending if Supabase settings allow (to verify); reliable
   SMTP with SPF/DKIM; Playwright test of the full flow; track the funnel. Note: mvp-flow
   S3 and data-model.md still mention passwords; the roadmap says passwordless, so those
   need aligning.
3. **Unsafe or wrong results reach a user** (catalogue tag errors, ranker bug, a teen
   seeing an excluded video). Reduce: fail-safe defaults in the schema (missing =
   NOT_RECOMMENDED / not PASS); CI blocks a catalogue without valid schema, PT review
   field and banned-phrase lint; E1-E9 fixtures and the property test gate every merge;
   catalogue changes go through deploy previews reviewed by the PT before merge.

Not top 3 but tracked: no site source in the repo yet (ask owner); YouTube video removal
(weekly embed-availability check); vendor lock-in (plain SQL migrations keep it portable).
