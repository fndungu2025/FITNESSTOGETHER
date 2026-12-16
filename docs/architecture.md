# FitnessTogether architecture

Owner: tech-lead. Version 0.2, 2026-12-16 (rewritten for D-007 and D-008, as built in the app
build waves 1-2). Previous v0.1 (magic links, service key, owner dashboard) is superseded.

## 1. System diagram

```
+---------------------------- BROWSER ------------------------------+
| Static pages (Vite build): finder (/), how-it-works, resources,    |
|   guide, login, reset-password, agents, privacy, terms, offline    |
| /catalogue.json (PUBLISHED videos only are ranked)                 |
| rank.js runs on the device; ft.profile.v1 in localStorage          |
|   weight range: DEVICE ONLY, never sent, never for TEEN (D-004)    |
| Service worker: shell + catalogue only                             |
+----+-------------------+-------------------+----------------------+
     | (A) auth only     | (B) bearer token  | (C) on Play only
     v                   v                   v
+----------+   +-------------------------+  +-------------------+
| Supabase |   | Netlify Functions       |  | youtube-nocookie  |
| Auth +   |<--| agents-list, agent-chat,|  | embed             |
| profiles |(D)| agent-approve           |  +-------------------+
| (RLS)    |   | requireRole super_admin |
+----------+   +-----+------------+------+
                     | (E)        | (F)
                     v            v
              Anthropic API   GitHub Git Data API -> Netlify redeploy
```

What crosses each boundary:
- **(A) Browser -> Supabase** (publishable key only): email, password or Google OAuth, age group
  (rpc `set_my_age_group`). Only on /login/, /reset-password/, /agents/ and for returning signed-in
  users. Never: weight, birth date, finder choices.
- **(B) Browser -> Functions**: the user's access token + chat messages typed by the owner, or a
  proposal to approve.
- **(C) Browser -> YouTube**: video id + what YouTube collects, only after the user presses Play.
- **(D) Functions -> Supabase**: `GET /auth/v1/user` and `profiles.role` with the caller's own
  token (`require-role.mjs`). No secret key exists anywhere (D-008).
- **(E) Functions -> Anthropic**: agent instructions + knowledge files (built from the repo by
  `scripts/build-agents.mjs`), the owner's messages, repo files the agent reads. Never user data.
- **(F) Functions -> GitHub**: file reads at a commit; on Approve, a commit on `GITHUB_BRANCH`
  (fast-forward only, 409 if the branch moved).

## 2. Files
- Pages: `index.html` and page folders; shared header/footer from `src/partials/` (Vite plugin in
  `vite.config.js`). Page code in `src/pages/`, shared code in `src/app/`, ranker
  `src/lib/rank.js`, auth `src/lib/auth.js`, styles `src/styles/`.
- PWA: `public/manifest.webmanifest`, `public/icons/` (`scripts/make-icons.mjs`), `public/sw.js`.
- Functions: `netlify/functions/*.mjs`, shared `_shared/` (require-role, http, github, proposal,
  generated agents-data.json).
- Catalogue: `catalogue/catalogue.json` from `scripts/build-catalogue.mjs` (publish gate in the
  PT sign-off). QA fixture `tests/fixtures/catalogue.published.json` via `FT_CATALOGUE` (refused
  in production builds).
- Security headers and CSP: `netlify.toml` (scripts/styles self only, connect Supabase,
  frames youtube-nocookie only).

## 3. Three biggest risks
1. **Owner tool misuse or takeover** (console commits code). Reduce: server role check on every
   request, path rules + size limits + stale-SHA check on Approve, review every diff, owner MFA
   (TODO), fine-grained GitHub token scoped to this repo.
2. **Unsafe results reach a user.** Reduce: only PUBLISHED videos (watched + PT checklist),
   fail-safe defaults in the ranker, teen screen, D-003 floor gate, red-flag line on every
   results list and player page.
3. **Personal data leaks.** Reduce: no secret key, RLS, weight device-only, no trackers, service
   worker never caches functions/account pages, CI secret scan and guarded-functions test.

Open: Netlify streaming time limit for long agent turns; MFA; account deletion page; CI workflow.
