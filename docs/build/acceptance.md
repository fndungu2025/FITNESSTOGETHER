# Acceptance checklist: FitnessTogether app build (2026-12-15)

Owner: product-manager. Executed by QA in wave 3, in a real browser, on **desktop (1280px)**
and a **360px-wide phone viewport**, against `netlify dev` (port 8888) and a deploy preview.
Every UI item must pass at both widths unless it says otherwise.

- **[M] = must-have**: the build does not ship if it fails.
- **[N] = nice-to-have**: log it as a follow-up; it does not block.

Test fixtures QA needs: one `user` account, one `super_admin` account (both email-confirmed),
a mock GitHub API (`GITHUB_API_URL`) that logs requests and can move the branch head, and a
mock Anthropic API (`ANTHROPIC_BASE_URL`) that logs requests and can return a `propose_change`
tool call. Source of rules: D-003..D-008, docs/build/app-build-brief.md, taxonomy.md.

## A. Workout finder and ranking reasons
1. [M] Open `/` with no account: the finder loads without login. Expected: age group, movement style, body focus pickers visible; no console errors.
2. [M] Age group options are exactly Teen 13-17, Adult 18-39, Adult 40-59, Senior 60+. Expected: labels match taxonomy section 1.
3. [M] Movement style options are Comfort, Standard, Strength-focus. Expected: labels match taxonomy section 2.
4. [M] Body focus allows at most 2 choices plus "No preference" (default). Expected: a 3rd pick is blocked or replaces one, with a visible message.
5. [M] Submit A18 + STANDARD + LEGS. Expected: a ranked list of workout cards appears in order (1, 2, 3...).
6. [M] Every result card shows at least one plain-language reason for its rank. Expected: e.g. "Recommended for Adult 18-39", "Matches Legs & glutes", "Impact fits Standard".
7. [M] Change body focus from LEGS to BALANCE and resubmit. Expected: order and reason texts change to reflect BALANCE.
8. [M] No result is NOT_RECOMMENDED for the chosen age group (check 3 profiles: TEEN, A40, S60). Expected: every shown video id has RECOMMENDED or OK_WITH_MODS for that group in `catalogue/catalogue.json`.
9. [M] Every shown video exists in `catalogue/catalogue.json` with physical-therapist sign-off. Expected: no unsigned or unknown video ids in the DOM.
10. [M] Try every age x style combo with each single focus. Expected: never zero results; if focus/duration was relaxed, a visible line says so.
11. [M] Disclaimer "general fitness information, not medical advice" is visible on the finder. Expected: present at both widths.
12. [M] At 360px the finder and results have no horizontal scroll and tap targets are at least 44x44px. Expected: no clipped text or buttons.
13. [N] Selected choices survive a page reload. Expected: same picks and same result order after reload.
14. [N] Adding a weight range never reduces the number of results (it only lifts LOW impact). Expected: result count equal with and without weight.

## B. D-003 and D-004 behaviours
15. [M] D-003: S60 + COMFORT + CORE. Expected: no video with `floor_work: y` is shown; a visible line says floor versions are hidden.
16. [M] D-003: turn on "I can get down to and up from the floor safely". Expected: floor core videos now appear; turning it off hides them again.
17. [M] D-003: any other profile (e.g. A40 + COMFORT + CORE). Expected: floor videos are shown, ranked lower, with an "Includes floor work" badge.
18. [M] D-004: choose TEEN. Expected: the weight question is not shown anywhere in the flow or settings.
19. [M] D-004: as A18 save a weight range, then switch to TEEN. Expected: the weight value is gone from the UI and from localStorage/IndexedDB (check DevTools).
20. [M] No BMI, no "burn belly fat" or other spot-reduction wording anywhere. Expected: `grep -riE "bmi|burn (belly|stomach) fat" dist/` returns nothing in user-facing copy.

## C. Video page and click-to-load
21. [M] Open a result. Expected: video page shows title, creator, duration, safety notes, an easier and a harder option, and "stop and see a doctor" red flags.
22. [M] Before clicking play, no YouTube iframe exists and no request goes to youtube.com, youtube-nocookie.com, ytimg.com or googlevideo.com. Expected: DevTools Network shows none.
23. [M] Click the play placeholder (mouse and keyboard Enter/Space). Expected: an iframe loads with `src` starting `https://www.youtube-nocookie.com/embed/`, and the video plays.
24. [M] The video page shows "next picks" from the same profile. Expected: at least one other ranked video, each with a reason.
25. [N] Disclaimer is repeated on the video page. Expected: same wording as item 11.

## D. PWA and offline
26. [M] `manifest.webmanifest` is linked and valid: name, short_name, start_url, display standalone, theme colour, icons 192px and 512px (one maskable). Expected: DevTools Application > Manifest shows no errors.
27. [M] Service worker registers and activates on first load. Expected: DevTools Application > Service workers shows it as activated.
28. [M] Chrome desktop shows the install option, and Android Chrome (or emulation) offers "Install app". Expected: installed app opens standalone at `/`.
29. [M] Go offline (DevTools Network: Offline) and open a page never visited. Expected: `offline.html` is shown with a friendly message and a link home.
30. [M] Offline, reload `/` after a previous online visit. Expected: the finder shell loads from cache.
31. [N] Lighthouse PWA/installability and Best Practices checks show no failures. Expected: report attached to QA notes.

## E. Header, footer and content pages
32. [M] Header or footer on every page links to How it works, Resources and Guide, and to Log in. Expected: each link opens `/how-it-works/`, `/resources/`, `/guide/`, `/login/` with HTTP 200.
33. [M] At 360px the navigation is reachable (visible links or a labelled menu button). Expected: all links operable by tap and keyboard.
34. [M] Resources page links: Supabase, Netlify, Anthropic, YouTube and Google official docs, https://github.com/fndungu2025/FITNESSTOGETHER, https://mcp-api.netlify.app/ and `/guide/`. Expected: all present; no link returns 404.
35. [M] Guide page has the owner setup steps: Supabase Auth settings, Google OAuth client, Netlify env vars (exact names from the brief), promote own account to super_admin. Expected: steps are numbered and match README.
36. [N] How it works explains ranking order and the reasons shown on cards in plain language. Expected: reading level about grade 8.

## F. Login (email+password, Google, age gate)
37. [M] `/login/` has email and password fields with a show/hide password toggle, Log in, Sign up and "Forgot password?". Expected: all present, labelled, keyboard operable.
38. [M] Sign up asks birth month/year first (no default value). Expected: under 13 blocks sign-up with a neutral message and nothing is stored (no account, no localStorage entry).
39. [M] Google button is present but disabled (or hidden) until a valid 13+ birth month/year is entered. Expected: after a valid age it becomes enabled.
40. [M] Click Continue with Google with a valid age. Expected: browser goes to the Supabase authorize URL with `provider=google` (then accounts.google.com when the owner has configured Google).
41. [M] Sign up with email+password (password under 10 characters). Expected: rejected with a clear rule message.
42. [M] Sign up with a valid new email+password. Expected: "check your email to confirm" message; log in before confirming is refused.
43. [M] Log in with a confirmed account. Expected: signed-in state shown in header; Log out returns to signed-out state and clears the session.
44. [M] Wrong password and unknown email give the same generic error. Expected: wording never reveals whether the account exists.
45. [M] Forgot password with a known and an unknown email. Expected: identical "if an account exists, we sent a link" message for both.
46. [M] Open the reset link. Expected: `/reset-password/` lets the user set a new password (10+ chars); the new password then logs in, the old one does not.
47. [N] If sign-up shows consent boxes (D-006 tracking, marketing), they are unticked by default and marketing is not shown to under-18s. Expected: as stated.

## G. Agent Console access control (UI and API)
48. [M] Signed out, open `/agents/`. Expected: no agent data shown; redirect or prompt to log in.
49. [M] Signed in as `user`, open `/agents/`. Expected: "not allowed" message, no agent list, no chat box.
50. [M] Every console function (list agents, chat, propose, approve, reject) called with no `Authorization` header. Expected: HTTP 401, no data in the body.
51. [M] Same functions with an invalid or expired token. Expected: HTTP 401.
52. [M] Same functions with a valid `user` token. Expected: HTTP 403, and no call reaches the mock Anthropic or mock GitHub.
53. [M] Same functions with a valid `super_admin` token. Expected: HTTP 200 (or streamed 200 for chat).
54. [M] A `user` cannot make themselves super_admin by updating `profiles.role` from the browser (supabase-js update). Expected: update refused; role unchanged.
55. [N] With owner MFA enrolled, a super_admin aal1 token is refused and an aal2 token works. Expected: 403 then 200.

## H. Agent Console as super_admin
56. [M] `/agents/` lists every agent in `.claude/agents/`. Expected: count equals the number of agent files; each shows name, model, personality and knowledge.
57. [M] Agents with `model: inherit` show and use `claude-opus-5-5`. Expected: mock Anthropic log shows that model.
58. [M] Chat with two different agents. Expected: mock log shows each request's system prompt contains that agent's own instructions and knowledge files.
59. [M] Chat request shape. Expected: mock log shows `output_config.effort = "medium"` and no `temperature`, `top_p` or `budget_tokens`.
60. [M] The chat reply streams into the page (text appears progressively) and a long reply does not time out. Expected: complete reply shown.
61. [M] Mock returns `stop_reason: refusal` or `max_tokens`. Expected: a clear message in the UI, no crash.
62. [M] Mock returns a `propose_change` tool call. Expected: a diff view shows added/removed lines per file with the summary, plus Approve and Reject buttons.
63. [M] Click Approve. Expected: mock GitHub receives blob/tree/commit/update-ref calls on `GITHUB_BRANCH`; UI shows the new commit SHA.
64. [M] Click Reject on another proposal. Expected: proposal disappears; mock GitHub receives no calls.
65. [M] Move the mock branch head after the proposal was made, then Approve. Expected: HTTP 409; UI says the proposal is out of date; no commit created.
66. [M] Proposals touching `../x`, `.git/config`, `.github/workflows/x.yml`, `.env` or over the size limit. Expected: Approve returns 4xx with a reason; no commit created.
67. [N] Rate-limit or auth error from the mock Anthropic. Expected: a specific friendly message per error type.

## I. Secrets
68. [M] `git grep -nE "sb_secret_|sk-ant-|ghp_|github_pat_"` on the repo. Expected: no matches.
69. [M] `.env` is listed in `.gitignore` and `git ls-files | grep -E "(^|/)\.env"` returns only `.env.example` (if any) with empty values.
70. [M] After `npm run build`, `grep -rE "sb_secret_|service_role|sk-ant-|ghp_|github_pat_|ANTHROPIC_API_KEY|GITHUB_TOKEN" dist/`. Expected: no matches; only the Supabase URL and publishable key appear.
71. [M] Browser DevTools: no request from the browser goes to api.anthropic.com or api.github.com. Expected: only Netlify Functions talk to them.

## J. Build, tests and README
72. [M] Fresh clone: `npm ci && npm run build && npm test`. Expected: all pass, `dist/` created, rank and require-role tests pass.
73. [M] README has deploy steps: Netlify build command, publish dir `dist`, functions dir, every env var name from the brief (and that the Supabase secret key is never used), Supabase Auth URLs, Google OAuth, promote super_admin SQL, `netlify dev`. Expected: QA can deploy a preview by following only the README.
74. [M] Deploy preview loads `/`, `/agents/`, `/login/`, `/guide/` with HTTP 200 and the console functions respond (401 without token). Expected: as stated.
75. [N] Finder, login and console pass an axe scan with no serious or critical issues. Expected: report attached.
76. [N] Lighthouse mobile performance is at least 80 on `/`. Expected: score recorded.

## Totals
Must-have: 63. Nice-to-have: 13. Total: 76.
