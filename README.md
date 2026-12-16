# FitnessTogether

A workout-video finder (https://fitnesstogether.netlify.app/). Pick your age group, how you like
to move and what you want to work on; it ranks free YouTube workouts on your device and says why
each one is there. Only videos that passed the safety gate are shown. Installable on phones (PWA).
The owner also gets an **Agent Console** (`/agents/`) to chat with the 18 project agents and
approve their code changes.

General fitness information, not medical advice.

## Stack
- Static multi-page site built with Vite (`index.html` + page folders), plain JS and CSS.
- Netlify Functions (`netlify/functions/`) for the Agent Console only.
- Supabase Auth (email + password, Continue with Google) with the **publishable key only**.
- Anthropic API through `@anthropic-ai/sdk`; GitHub Git Data API for approved commits.

## Run locally
```bash
npm install
cp .env.example .env        # fill ANTHROPIC_API_KEY and GITHUB_TOKEN if you need the console
npm run dev                 # netlify dev on http://localhost:8888
npm test                    # unit tests (functions, ranker, auth guard, build-agents, SW)
npm run build               # dist/
```

### Run with mocks (QA, no real accounts or API keys)
```bash
node scripts/dev-mock.mjs   # fake Supabase + GitHub + Anthropic on 127.0.0.1:9999; prints the command below
FT_CATALOGUE=tests/fixtures/catalogue.published.json MOCK_SERVICES_URL=http://127.0.0.1:9999 \
VITE_SUPABASE_URL=http://localhost:8888/mock-supabase VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_mock \
SUPABASE_URL=http://127.0.0.1:9999 SUPABASE_PUBLISHABLE_KEY=sb_publishable_mock \
ANTHROPIC_API_KEY=mock ANTHROPIC_BASE_URL=http://127.0.0.1:9999 \
GITHUB_TOKEN=mock GITHUB_REPO=mock/repo GITHUB_BRANCH=main GITHUB_API_URL=http://127.0.0.1:9999 \
npx netlify dev --offline
```
- Sign in at `/login/` as `owner@example.test` (super_admin) or `user@example.test` (normal user),
  password `correct horse battery`.
- In the console, a message with "propose" makes the agent read README.md and propose a change;
  "unsafe" proposes a blocked path; "refuse" and "long" show refusal and cut-off.
  `curl -X POST http://127.0.0.1:9999/__mock/advance` moves the branch so Approve returns 409.
- `FT_CATALOGUE` serves the **QA fixture** (10 videos marked PUBLISHED for testing only, not
  safety-checked). It is refused on Netlify production builds. Without it the real
  `catalogue/catalogue.json` is used.
- If `netlify dev` fails while setting up Edge Functions (offline machines), add
  `--internal-disable-edge-functions` (the site has none).

## Deploy on Netlify
1. Connect the GitHub repo in Netlify. Build settings come from `netlify.toml`
   (`npm run build`, publish `dist`, functions in `netlify/functions`).
2. Set the environment variables below, then redeploy.
3. Follow the setup guide at **`/guide/`** (Supabase URLs and email settings, Google OAuth,
   make yourself `super_admin`, turn off public sign-ups until privacy/terms are final).

| Variable | Used by | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | browser (build) | `https://bvfinlifuwmonxuuombm.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | browser (build) | `sb_publishable_...` (public by design; RLS protects data) |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | functions | same values |
| `ANTHROPIC_API_KEY` | functions | secret |
| `GITHUB_TOKEN` | functions | secret; fine-grained, this repo only, Contents read/write |
| `GITHUB_REPO` | functions | `fndungu2025/FITNESSTOGETHER` |
| `GITHUB_BRANCH` | functions | default `main` |
| `GITHUB_API_URL`, `ANTHROPIC_BASE_URL` | tests only | optional overrides |

Never add the Supabase secret key anywhere (D-008). `.env` is git-ignored.

## Catalogue: marking videos as watched
The finder shows only `PUBLISHED` videos. The safety reviewer's gate: a person watches the
video, clears its `must_confirm_on_viewing` list, and sets `floor_work` / `has_jumps` to yes/no.
1. Add the video to `catalogue/review/05-viewed.json`:
   `{ "videos": { "<id>": { "viewed_by": "...", "viewed_date": "YYYY-MM-DD", "floor_work": "no", "has_jumps": "no", "checklist_passed": true, "drop_flags": [] } } }`
2. Rebuild the catalogue: `node scripts/build-catalogue.mjs`
3. Commit `catalogue/` and push; Netlify redeploys. Until then the finder says
   "Workouts are still being safety-checked. Check back soon."

## Agent Console: how Approve works
1. `/agents/` checks your session, age group and `super_admin` role (cosmetic); every function
   re-checks the token and role on every request (`netlify/functions/_shared/require-role.mjs`).
2. `agent-chat` streams the agent's reply (its instructions + knowledge files from
   `scripts/build-agents.mjs`; never user data). The agent may read repo files and call
   `propose_change`; the function returns a proposal with each file's current and new text and
   the branch head SHA.
3. You read the diff and press **Approve**. `agent-approve` re-checks paths (no `..`, `.git/`,
   `.github/workflows/`, `.env`, size limits) and that the branch head is still the same SHA
   (otherwise 409, "ask again"), then commits through the Git Data API. Netlify redeploys.

## Tests
`npm test` runs `node --test "tests/**/*.test.mjs"` (after building the agent bundle): build-agents,
agent-chat (mock Anthropic SSE), agent-approve (mock GitHub, stale SHA, path rules), agents-list,
require-role, ranker, service-worker cache rules, secret scan, every-function-is-guarded check.

## Layout
`index.html` (finder, results `/?age=&style=&focus=`, video `/?video=`), `how-it-works/` (with
`#install`), `resources/`, `guide/`, `login/`, `reset-password/`, `agents/`, `privacy/`, `terms/`,
`offline.html`; `src/` (pages, shared app code, styles, ranker, auth), `public/` (manifest, icons,
`sw.js`), `netlify/functions/`, `scripts/`, `tests/`, `catalogue/`. Architecture: `docs/architecture.md`.

## TODO (not finished in this build)
- Results: collapsed "Not suggested for your age" section (`notSuggested`), and pass `now` to the ranker.
- Owner MFA (aal2) enrol page, then `requireMfa: true` in the console functions.
- Account settings / Delete account page (privacy text promises it; `deleteMyAccount()` exists in `src/lib/auth.js`).
- GitHub Actions workflow running `npm test`; Playwright + axe/Lighthouse checks.
- Privacy notice and terms: `[FILL]` / `[LAWYER]` items.
- One class-name set for auth pages (tech-lead-05); remove `src/app/auth-compat.css` after.
- Netlify streaming limit (documented 60 s, reports of 30 s): check long agent replies on a deploy preview.
