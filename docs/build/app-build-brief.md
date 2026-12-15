# App build brief (coordinator, 2026-12-15)

Owner approved: build the full FitnessTogether app, deploy-ready for Netlify (FitnessTogether
version of the owner's "Beach Day" orchestrator prompt). The live site's source is not in the
repo, so this is a new build at the **repo root**. Read CLAUDE.md, .claude/team/PROTOCOL.md,
.claude/team/decisions.md (D-001..D-008), .claude/team/taxonomy.md first.

## What the app needs
1. **Workout finder** (public): pick age group, movement style (impact) and body focus (and
   optional settings per D-003/D-004), see ranked workout videos with the *reasons* for each
   rank, video page with privacy-enhanced embed (youtube-nocookie, load on click), "next
   picks". Installable PWA (manifest, icons, service worker) with an offline fallback page.
   Only videos that passed the physical therapist's sign-off are shown (`catalogue/catalogue.json`).
2. **Agent Console** at `/agents/` (super_admin only): lists every agent from `.claude/agents`
   with name, model, personality, knowledge; chat with any agent (each answers with its own
   instructions, knowledge files and model, through a Netlify Function using ANTHROPIC_API_KEY);
   an agent can propose code changes, shown as a diff; committed to GitHub only when the owner
   clicks **Approve** (Netlify then redeploys). Login: Supabase email+password and Continue
   with Google; only `super_admin` (profiles.role) can use the console; every Netlify Function
   checks the token and role on every request (D-007, D-008).
3. **How it works** page and **Resources** page (every link the project relies on: official
   Supabase/Netlify/Anthropic/YouTube/Google docs, the GitHub repo
   https://github.com/fndungu2025/FITNESSTOGETHER, https://mcp-api.netlify.app/ and the
   step-by-step guide at `/guide/`), linked from header or footer. Add a `/guide/` page with
   the owner's setup steps (Supabase, Google, Netlify env vars, promote super_admin).

## Fixed technical choices (do not change without the coordinator)
- Layout at repo root: `index.html` + page folders (`how-it-works/`, `resources/`, `guide/`,
  `login/`, `reset-password/`, `agents/`, `offline.html`), `src/` (JS/CSS modules),
  `public/` (manifest, icons, sw.js), `netlify/functions/` (functions, shared code in
  `netlify/functions/_shared/`), `scripts/` (build helpers), `tests/`.
- Build: Vite multi-page (`vite build` → `dist/`). Deps: `vite`, `@supabase/supabase-js`,
  `@anthropic-ai/sdk`, `diff` (browser diff view). Dev: `netlify-cli` (`netlify dev`, port 8888).
  Only the tech-lead edits `package.json` and `netlify.toml`; others list deps they need.
- Env vars: browser `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`; functions
  `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`,
  `GITHUB_REPO` (owner/name), `GITHUB_BRANCH` (default main), optional `GITHUB_API_URL`
  (default https://api.github.com, overridable for tests), `ANTHROPIC_BASE_URL` (SDK, tests).
  Never the Supabase secret key. Never commit any secret; `.env` is git-ignored.
- Supabase project: URL https://bvfinlifuwmonxuuombm.supabase.co, publishable key
  `sb_publishable_T2MZbkfS3Tm0TgA5toijGw_bfa4S1Dv` (public by design; RLS protects data).
- Claude API (from the claude-api skill): use the official `@anthropic-ai/sdk`, never raw
  fetch. Model for `model: inherit` agents = `claude-opus-5-5`. Set
  `output_config: { effort: "medium" }` explicitly. Use `client.beta.messages` with
  `betas: ["server-side-fallback-2026-07-01"]` and `fallbacks: "default"`; always check
  `stop_reason` (`refusal`, `max_tokens`) before reading content; read text blocks by
  `block.type === "text"`. Do not send `temperature`/`top_p`/`thinking: disabled`/
  `budget_tokens`/prefill/forced `tool_choice`. Errors: typed classes (Anthropic.RateLimitError,
  AuthenticationError, APIError) most specific first. Netlify sync functions time out, so stream
  the reply to the browser (`client.beta.messages.stream`, return a streamed Response).
  Code proposals: a client tool `propose_change` with `strict: true` (files: path + full new
  content + summary), `tool_choice: auto`, the system prompt tells the agent to use it.
- GitHub Approve: function re-checks super_admin, validates paths (no `..`, no `.git/`, no
  `.github/workflows/`, no `.env`, size limit), checks the base commit SHA is still the branch
  head (stale proposal → 409), commits through the Git Data API with GITHUB_TOKEN.
- Fitness rules: weight-neutral language, no spot-reduction claims, "general fitness
  information, not medical advice" disclaimer, teens never asked weight (D-004), floor moves
  hidden by default for Senior 60+ on Comfort (D-003).

## Who owns what (avoid editing others' files; post a message instead)
- ux-accessibility-designer ("look and flow"): `docs/design/app-ui.md`, `src/styles/`.
- ranking-data-scientist: `src/lib/rank.js`, `tests/rank.test.mjs`.
- supabase-auth-engineer: `src/lib/auth.js`, `src/pages/login.js`, `src/pages/reset.js`,
  `netlify/functions/_shared/require-role.mjs`, `tests/require-role.test.mjs`.
- tech-lead: everything else in the app (scaffold, pages, functions, PWA, README, netlify.toml).
- content-curator + physical-therapist-safety-reviewer: `catalogue/`.
