# App UI spec: look and flow (Wave 1)

Owner: ux-accessibility-designer ("look and flow"). Version 1.0, 2026-12-15.
Build from this file plus `src/styles/tokens.css` and `src/styles/app.css`. Every class
name below exists in `app.css`; use them as written. Copy in quotes is final for the build
unless marked [copy-check] (growth-marketer) or [legal-check] (legal-compliance-advisor);
build it as written and we will patch strings later.

Inputs: docs/build/app-build-brief.md, docs/mvp-flow.md (accessibility criteria A1-A21
still apply), docs/security.md, docs/pwa-install.md, D-003, D-004, D-006, D-007, D-008.
Where this file and mvp-flow.md disagree on login, this file wins (D-007 replaced magic
links with email + password and Google).

**Legal text wins.** docs/legal/app-copy.md (legal-compliance-advisor) is the source for
all legal and privacy wording. Where it covers a string, use its text, not mine:
- Footer disclaimer: app-copy section 1 long version in the footer; short version under
  the video player and on the results page under the list.
- Login/sign-up privacy box: app-copy section 2 (`.notice--info` titled "Your privacy, in
  short", placed above the sign-up buttons). In this build omit the "Usage tracking"
  bullet and the D-006 tracking box (login gates only the Agent Console; PM + legal).
- Terms line: app-copy section 3 sentence next to the Create account button replaces my
  required checkbox in 9.2.
- Play-video placeholder: app-copy section 4 replaces my note in 5.1.
- Agent Console notice: app-copy section 5, as a `.notice--warning` at the top of
  `/agents/` every session.
- Resources and footer links: app-copy section 6 (Privacy notice, Terms, WA consumer
  health data policy, third-party policies, 988/911 line).

---

## 0. Rules the tech-lead must follow (summary)

1. **Every page**: `<html lang="en">`, a skip link as the first focusable element
   (`.skip-link` → `#main`), `<header class="site-header">`, `<main id="main"
   class="site-main" tabindex="-1">`, `<footer class="site-footer">`. Exactly one `<h1>`
   per page or view. `<title>` = "Page name - FitnessTogether".
2. **Viewport** never blocks zoom: `width=device-width, initial-scale=1, viewport-fit=cover`.
   `<meta name="theme-color" content="#0f766e">`.
3. **Native elements first**: `<button>` for actions, `<a href>` for navigation, radios
   for single choice, checkboxes for multi choice, `<select>` for month/year, `<dialog>`
   for confirm dialogs, `<fieldset>` + `<legend>` for every group.
4. **Targets** at least 48 x 48 CSS px with 8 px between them (the CSS sets
   `--tap: 48px`; do not override with smaller heights).
5. **No colour-only meaning**: every state has text or a symbol too (selected chips show
   a check, errors start with "Error:", diff lines carry `+`/`-` and hidden "Added:"/
   "Removed:" text).
6. **Focus**: never remove outlines. After a view change, move focus to the new `<h1>`
   (give it `tabindex="-1"`). Dialogs return focus to the button that opened them.
7. **Status messages** go into one polite live region per page:
   `<div class="visually-hidden" role="status" aria-live="polite" id="live"></div>`.
   Errors that block a form go into `.error-summary` (focused, `role="alert"` not needed
   because we move focus to it).
8. **Header is not sticky** (keeps the 360 px screen free and avoids WCAG 2.4.11 "focus
   not obscured"). The only sticky element is `.sticky-actions` on the finder; `app.css`
   adds `scroll-padding-bottom` so focused fields are never hidden behind it.
9. **No autoplay, no animation required to understand anything**. All motion is wrapped
   by `prefers-reduced-motion` in the CSS; do not add JS animations.
10. **Weight**: the weight fieldset is not rendered at all (absent from the DOM) when the
    age group is TEEN, and any saved weight range is deleted when TEEN is chosen (D-004).
11. **Floor setting** (D-003): only rendered for Senior 60+ with Comfort. Default off.
12. **No remote thumbnails in Wave 1** (see 4.3): result cards are text cards. Nothing
    loads from YouTube/Google until the user presses Play.
13. **Copy**: weight-neutral, no calories, no "burn", no "tone your belly", no spot
    reduction. Plain words, short sentences, reading age about 12.
14. **CSS wiring**: import only `src/styles/app.css` (it `@import`s `tokens.css`). Put
    `<script>document.documentElement.classList.add('js')</script>` in `<head>` so the
    phone menu collapses only when JS runs. Error text (`.field__error`, error summary)
    starts with "Error:" in the HTML; CSS does not add it.
15. **Radio cards and chips** must use this exact structure (CSS uses the sibling
    selector, so the input comes first):
    `<label class="choice-card"><input class="choice-card__input" type="radio" name="style" value="COMFORT"><span class="choice-card__body"><span class="choice-card__title">Comfort</span><span class="choice-card__desc">…</span></span></label>`
    and `<label class="chip"><input class="chip__input" type="checkbox" name="focus" value="CORE"><span class="chip__text">Core &amp; belly<span class="chip__sub">Strength, stability and posture</span></span></label>`.
    Wrap groups in `.choice-cards` (`--3` for 3 options, `--4` for 4) and `.chips`.
    Consent and floor checkboxes use `<div class="check"><input id="x" type="checkbox"><label class="check__label" for="x">…</label><p class="check__hint">…</p></div>`.

---

## 1. Sitemap

```
/                     Finder (public)  ── view: finder form
                                        ── view: results       (?age=…&style=…&focus=…)
                                        ── view: video          (?video=<id>)
/how-it-works/        How it works (includes #install: "Add to your Home Screen")
/resources/           Resources (every link the project relies on)
/guide/               Owner's setup guide (Supabase, Google, Netlify env vars, super_admin)
/login/               Sign in            (?mode=signup → Create an account)
/reset-password/      Forgot password + set a new password
/agents/              Agent Console (super_admin only)
/offline.html         Offline fallback (served by the service worker)
```

Routing note: the brief fixes the page folders, so results and video are views of
`index.html` driven by the query string. Each view must still: change `<title>`, render
its own `<h1>`, push a history entry (Back works), and move focus to the `<h1>`.

---

## 2. Global chrome

### 2.1 Header (`.site-header`)

```
360 px                                   ≥ 768 px
┌──────────────────────────────┐         ┌──────────────────────────────────────────────────────────┐
│ [FT] FitnessTogether  [Menu] │         │ [FT] FitnessTogether   Find workouts  How it works        │
└──────────────────────────────┘         │                        Resources  Guide  [Sign in]        │
  Menu open:                             └──────────────────────────────────────────────────────────┘
  Find workouts / How it works /
  Resources / Guide / Sign in
```

Markup:
```html
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="site-header__inner container">
    <a class="brand" href="/"><span class="brand__mark" aria-hidden="true">FT</span>
      <span class="brand__name">FitnessTogether</span></a>
    <button class="nav-toggle btn btn--ghost" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul class="site-nav__list">
        <li><a class="site-nav__link" href="/" aria-current="page">Find workouts</a></li>
        <li><a class="site-nav__link" href="/how-it-works/">How it works</a></li>
        <li><a class="site-nav__link" href="/resources/">Resources</a></li>
        <li><a class="site-nav__link" href="/guide/">Guide</a></li>
        <li class="site-nav__agents" hidden><a class="site-nav__link" href="/agents/">Agents</a></li>
        <li><a class="site-nav__link site-nav__link--account" href="/login/">Sign in</a></li>
      </ul>
    </nav>
  </div>
</header>
```
- Below 768 px the nav is hidden until `.nav-toggle` is pressed. JS toggles
  `aria-expanded` and the class `.site-nav--open`. Escape closes it and returns focus to
  the toggle. The button says "Menu" in words (not an icon only).
- Without JS the nav is visible (CSS shows it unless `html.js` is set), so it never traps
  content.
- Signed in: the account link becomes a `<button class="site-nav__link
  site-nav__link--account">Sign out</button>`. For `super_admin` remove `hidden` from
  `.site-nav__agents`. Hiding the link is cosmetic; the server check protects (D-007).
- `aria-current="page"` on the current link (CSS underlines it, not colour only).

### 2.2 Footer (`.site-footer`)
```html
<footer class="site-footer">
  <div class="container">
    <p class="site-footer__disclaimer"><strong>General fitness information, not medical advice.</strong>
      Check with a doctor before you start, especially if you have an injury, a health
      condition, are pregnant or are older.</p>
    <nav aria-label="Footer"><ul class="site-footer__links">
      <li><a href="/how-it-works/">How it works</a></li>
      <li><a href="/resources/">Resources</a></li>
      <li><a href="/guide/">Guide</a></li>
      <li><a href="/how-it-works/#install">Install the app</a></li>
    </ul></nav>
    <p class="site-footer__meta">Stop and see a doctor if you feel chest pain, dizziness or sharp joint pain.</p>
  </div>
</footer>
```
- Same footer on every page, same order (WCAG 3.2.6 consistent help).
- Privacy notice / Terms links go here as soon as those pages exist (legal).

### 2.3 Shared building blocks
| Need | Class(es) |
|---|---|
| Page width | `.container` (max 72rem), `.container--narrow` (max 40rem, forms and reading) |
| Vertical rhythm | `.stack` (gap 1rem), `.stack--lg` (gap 2rem) |
| Inline wrap row | `.cluster` |
| Hidden but read aloud | `.visually-hidden` |
| Buttons | `.btn` + `.btn--primary` / `.btn--secondary` / `.btn--ghost` / `.btn--danger` / `.btn--google`; `.btn--block` full width |
| Button that looks like a link | `.link-button` |
| Boxes | `.notice` + `--info` / `--success` / `--warning` / `--error` / `--offline` |
| Card | `.card` |
| Badge (text label) | `.badge` + `--fit` / `--mods` / `--info` / `--warn` |
| Loading | `.spinner` (decorative), `.skeleton` blocks, `aria-busy="true"` on the container |
| Empty | `.empty-state` |
| Dialog | `<dialog class="dialog">` with `.dialog__title`, `.dialog__body`, `.dialog__actions` |

Busy buttons: set `aria-busy="true"` and `disabled`, change the text ("Signing in…");
CSS adds a spinner. Never leave a button disabled without visible text saying why.

---

## 3. Finder (`/`, view "finder")

Title "Find a workout - FitnessTogether". Public; no account needed (choices are kept in
`localStorage`, weight range only on the device).

```
360 px
┌──────────────────────────────┐
│ h1 Find workouts that fit you│
│ By age, by how you like to   │
│ move, and what to work on.   │
│                              │
│ ┌ Your age group ──────────┐ │   fieldset.fieldset > .choice-cards (radio)
│ │ ( ) Teen 13-17           │ │
│ │ ( ) Adult 18-39          │ │
│ │ ( ) Adult 40-59          │ │
│ │ ( ) 60 and over          │ │
│ └──────────────────────────┘ │
│ ┌ How do you like to move? ┐ │   .choice-cards (radio), each with description
│ │ ( ) Comfort              │ │
│ │     Low impact. No       │ │
│ │     jumping. Seated      │ │
│ │     options.             │ │
│ │ ( ) Standard …           │ │
│ │ ( ) Strength-focus …     │ │
│ └──────────────────────────┘ │
│ ┌ What do you want to work ┐ │   .chips (checkbox), max 2
│ │ on? (optional, up to 2)  │ │
│ │ [✓ No preference]        │ │
│ │ [Legs & glutes] [Core &  │ │
│ │  belly] [Full body] …    │ │
│ │ Coming soon: Arms, chest │ │
│ │ & shoulders; Back &      │ │
│ │ posture.                 │ │
│ └──────────────────────────┘ │
│ ▸ More options (optional)    │   <details class="disclosure">
│                              │
│▓▓▓▓▓[ Show my workouts ]▓▓▓▓▓│   .sticky-actions (sticky on phones only)
└──────────────────────────────┘
```
Desktop (≥ 960 px): `.finder` becomes two columns: age group + style on the left, focus +
more options on the right; the button is not sticky and sits under both columns.

### 3.1 Fields
1. **Age group** (required, `name="age"`, values TEEN/A18/A40/S60). Legend "Your age
   group". Labels: "Teen 13-17", "Adult 18-39", "Adult 40-59", "60 and over"
   [label "60 and over" vs "Senior 60+" waits on active-aging-specialist; build "60 and over"].
   Nothing pre-selected on first visit; pre-filled from `localStorage` on return.
2. **How do you like to move?** (required, `name="style"`). Cards:
   - Comfort: "Low impact. No jumping, at least one foot on the floor. Seated options."
   - Standard: "A mix of low and moderate impact, with easier swaps for any jumps."
   - Strength-focus: "Building strength with weights, bands or your own body."
3. **What do you want to work on?** (optional, `name="focus"`, checkboxes). Legend text
   includes "(optional, pick up to 2)". Chips: No preference (checked by default),
   Legs & glutes, Core & belly (subtitle "Strength, stability and posture"), Full body,
   Cardio & conditioning, Mobility & flexibility, Balance & stability.
   - Picking a focus unticks "No preference"; unticking all re-ticks it.
   - A 3rd pick is refused (the checkbox is re-unchecked) and the live region says "You
     can pick up to 2. Unselect one to choose another." The same text is shown under the
     chips in `.field__hint` while at the limit. Never silently untick an earlier pick.
   - Only offer focuses that have at least one approved video in `catalogue.json`. Others
     go in the single "Coming soon: …" text line. No disabled chips.
4. **More options** (`<details class="disclosure">`, summary "More options (optional)"):
   - **Weight range** (adults only; *not in the DOM* when age = TEEN or no age chosen yet).
     Fieldset legend "Weight range (optional)". Radios: **Prefer not to say** (first,
     default, same size), "Under 60 kg (under 132 lb)", "60-85 kg (132-187 lb)",
     "85-110 kg (187-243 lb)", "110 kg and over (243 lb and over)". Hint: "Only used to
     show low-impact options first. Kept on this device, never shared. No BMI."
   - **Floor workouts** (only when age = S60 and style = COMFORT): one checkbox in
     `.check`: "I can get down to and up from the floor safely". Hint: "Off by default.
     When it is off, we show seated, standing or bed versions of floor core workouts."
     Unchecked by default; ticking it in the finder needs no extra dialog because the
     label itself is the confirmation, but the results floor line (4.2) still appears.
   - When neither applies (teen on Standard), the disclosure is not rendered.
5. **Show my workouts** (`.btn--primary .btn--block` inside `.sticky-actions`).

### 3.2 Validation
On submit with missing required groups: show `.error-summary` at the top of the form,
focused, heading "There is a problem", with links to each group:
- "Error: Choose your age group." → `#age-group`
- "Error: Choose how you like to move." → `#style-group`
Each fieldset with an error gets `.fieldset--error` and a `.field__error` paragraph
(id referenced by `aria-describedby` on the fieldset). Values already chosen stay chosen.

### 3.3 States
- **Loading catalogue**: the form is usable at once; the focus chips area shows a
  `.skeleton` line until `catalogue.json` arrives (focus list depends on it). If it is
  slow, the full chip list is shown and "Coming soon" is computed later.
- **Catalogue error**: `.notice--error` above the button: "We couldn't load the workout
  list. Check your connection and try again." + `.btn--secondary` "Try again".
- **Offline** (`navigator.onLine === false` or fetch fails with cached copy): if a cached
  catalogue exists, use it and show `.notice--offline` "You're offline. You can browse
  workouts you have loaded before, but videos need an internet connection."

---

## 4. Results (`/` view "results")

Title "Your workouts - FitnessTogether". `<h1 tabindex="-1">Your workouts</h1>`.

```
360 px
┌──────────────────────────────┐
│ h1 Your workouts             │
│ For: 60 and over · Comfort · │   .results-summary
│ Core & belly  [Change]       │
│ ┌ i Floor versions of core ─┐│   .floor-line (.notice--info), S60+COMFORT only
│ │ workouts are hidden for   ││
│ │ you. We show seated,      ││
│ │ standing or bed versions. ││
│ │ [I can get down to and up ││
│ │  from the floor safely]   ││
│ └───────────────────────────┘│
│ Filters: [Under 20 min] [No  │   .filters (optional, toggle buttons)
│  equipment] [Captions]       │
│ 12 workouts, best match first│   .results-count
│ ┌───────────────────────────┐│   ol.result-list > li > article.result-card
│ │ 1  Good fit for you       ││   .result-card__rank  .badge--fit
│ │ Seated core strength      ││   h2.result-card__title > a.result-card__link
│ │ Creator name · 20 min ·   ││   .result-card__meta
│ │ Low impact · Easy, 3 of 10││
│ │ Why this is ranked here:  ││   .why
│ │ ✓ Made for 60 and over    ││
│ │ ✓ Low impact, seated      ││
│ │ ✓ Core & belly focus      ││
│ │ Safety: Keep a sturdy     ││   .safety-note
│ │ chair within reach.       ││
│ │ [Chair option] [Captions] ││   .badges
│ └───────────────────────────┘│
└──────────────────────────────┘
```
Desktop: `.result-list` is a 2-column grid at ≥ 768 px, 3 columns at ≥ 1200 px. Rank
order must read left-to-right, top-to-bottom, same as DOM order.

### 4.1 Summary line
`<p class="results-summary">For: <strong>60 and over · Comfort · Core &amp; belly</strong>
<a href="/" class="results-summary__change">Change<span class="visually-hidden"> your
choices</span></a></p>`. "Change" goes back to the finder view with values kept.

### 4.2 Floor line (D-003; S60 + COMFORT only, and only when a floor item was hidden or swapped)
- `<section class="floor-line notice notice--info" aria-labelledby="floor-line-title">`.
- Off: text "Floor versions of core workouts are hidden for you. We show seated,
  standing or bed versions instead." Button `.btn--secondary`: "I can get down to and up
  from the floor safely".
- Pressing it opens `<dialog class="dialog">`: title "Show floor versions?"; body "Only
  turn this on if you can get down to the floor and back up on your own, without help.";
  actions **Keep them hidden** (`.btn--primary`, gets focus first) and **Show floor
  versions** (`.btn--secondary`).
- On: text "Floor versions are shown." + `.link-button` "Hide them again" (no dialog).
- Every change: re-rank, live region says "Floor versions are now shown" / "Floor
  versions are now hidden", focus returns to the box's button. Never dismissible.
- Same setting as the finder checkbox (one source of truth).

### 4.3 Result card (`article.result-card`)
```html
<li>
  <article class="result-card" aria-labelledby="v-abc-title">
    <p class="result-card__rank"><span class="visually-hidden">Rank </span>1<span class="visually-hidden"> of 12</span></p>
    <h2 class="result-card__title" id="v-abc-title">
      <a class="result-card__link" href="/?video=abc">Seated core strength<span class="visually-hidden">, 20 minutes</span></a>
    </h2>
    <p class="badge badge--fit">Good fit for you</p>   <!-- or badge--mods "Good with changes" -->
    <ul class="result-card__meta">
      <li>Creator name</li><li>20 min</li><li>Low impact</li><li>Easy, 3 of 10</li>
    </ul>
    <div class="why">
      <p class="why__title">Why this is ranked here:</p>
      <ul class="why__list"><li>Made for 60 and over</li><li>Low impact, seated option</li><li>Matches Core &amp; belly</li></ul>
    </div>
    <p class="safety-note"><strong>Safety:</strong> Keep a sturdy chair within reach.</p>
    <ul class="badges"><li class="badge badge--info">Chair option</li><li class="badge badge--info">Captions</li></ul>
  </article>
</li>
```
- **Reasons**: 2-3 items from `rank.js` (ranking-data-scientist owns the wording). The
  ✓ is drawn by CSS and is decorative. Reasons must be about fit (age, impact, focus,
  equipment, length), never about body size.
- **Safety note**: first safety cue from the catalogue; omit the paragraph if none.
- **Badges** in text: "Chair option", "Captions" or "No captions", "Includes floor
  work" (other profiles), "Equipment: dumbbells". Never icon-only.
- One link per card (the title). The whole card is clickable through the stretched-link
  CSS, but it is one tab stop. A future Save button is a second tab stop and must sit
  above the stretched link (`.result-card__action`, CSS handles z-index).
- **No thumbnails in Wave 1.** Loading `i.ytimg.com` images on the results page sends
  every visitor's IP to Google before they choose a video, which undercuts the
  click-to-load privacy promise. `.result-card__thumb` exists in CSS for later, with a
  self-hosted image and alt text describing who is shown and what they do.

### 4.4 Filters (optional, build if time allows)
`<div class="filters" role="group" aria-label="Filter workouts">` with toggle buttons
`.chip-toggle[aria-pressed]`: "Under 20 min", "No equipment", "Captions", "Chair option".
Changing a filter updates `.results-count` text and announces it ("8 workouts shown").
Filters never relax safety rules.

### 4.5 States
- **Loading**: `<ol class="result-list" aria-busy="true">` with 3 `.result-card
  .result-card--skeleton` items; live region "Loading workouts".
- **Thin results** (fewer than 3 for the focus): `.notice--info` above the list: "We have
  only a few Core & belly workouts for your choices so far, so we added some Full body
  workouts too." + `.link-button` "Change choices".
- **Empty after safety rules**: `.empty-state`: h2 "We don't have workouts for this mix
  yet", text "We're adding more. Try a different focus, or see everything for your age
  group and style.", buttons `.btn--primary` "See all workouts for 60 and over on
  Comfort" and `.btn--secondary` "Change choices". Never relax safety to fill the list.
- **Error**: `.notice--error` "We couldn't load workouts. Check your connection and try
  again." + "Try again".
- **Offline**: `.notice--offline` at the top: "You're offline. You can read this list,
  but videos need an internet connection."

---

## 5. Video view (`/?video=<id>`)

Title "<Video title> - FitnessTogether".

```
┌──────────────────────────────┐
│ ‹ Back to your workouts      │   a.back-link
│ h1 Seated core strength      │
│ Creator · 20 min · Low impact│   .video-meta
│ · Easy, 3 of 10              │
│ [Good fit for you]           │
│ ┌ Before you start ─────────┐│   .before-start (.notice--warning)
│ │ • Keep a sturdy chair or  ││
│ │   counter within reach.   ││
│ │ • Go at your own pace.    ││
│ └───────────────────────────┘│
│ ┌───────────────────────────┐│   .video-embed (16:9)
│ │   [▶ Play video]          ││   button.video-embed__play
│ │ Playing loads the video   ││   .video-embed__note
│ │ from YouTube (privacy-    ││
│ │ enhanced mode).           ││
│ └───────────────────────────┘│
│ Make it easier | Make it     │   .mods (2 cols ≥ 768 px)
│ harder                       │
│ ┌ Stop and see a doctor if ─┐│   .stop-box (.notice--error style)
│ │ chest pain, dizziness,    ││
│ │ sharp joint pain          ││
│ └───────────────────────────┘│
│ h2 Next picks for you        │   .next-picks (3 compact result cards)
└──────────────────────────────┘
```

### 5.1 Click-to-load embed
- Before the click there is **no** iframe and no request to YouTube or Google (no
  thumbnail either). The poster is our own `.video-embed__poster` (title on a teal
  pattern from CSS).
- Button text: "Play video" + hidden ", Seated core strength". Note under it [legal-check]:
  "Playing loads the video from YouTube in privacy-enhanced mode. YouTube may set
  cookies once it plays."
- On click: replace the poster with
  `<iframe class="video-embed__frame" title="Video: Seated core strength"
  src="https://www.youtube-nocookie.com/embed/<id>?autoplay=1&cc_load_policy=1&rel=0&modestbranding=1"
  allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
  referrerpolicy="strict-origin-when-cross-origin"></iframe>`, then move focus to the
  iframe. `autoplay=1` is allowed here only because the user pressed Play.
  `cc_load_policy=1` turns captions on by default.
- **Flashing-risk** videos (`safety_flags` contains a flashing flag): the Play button first
  opens a `.dialog`: "This video has flashing lights. Play it anyway?" [Go back]
  (focused) / [Play video].
- **Offline**: the Play button is replaced by `.notice--offline` "You're offline. Videos
  need an internet connection." plus "Try again".
- **No captions**: show `.badge--warn` "No captions" next to the meta.

### 5.2 Sections
- `.before-start`: 2-3 cues from the catalogue. Always above the video.
- `.mods`: two `.card`s, h2 "Make it easier" and h2 "Make it harder", from catalogue
  regression/progression fields. If missing, show "Go slower, make the movement smaller,
  or use a chair for support." for easier, and omit harder.
- `.stop-box`: always shown. "Stop and see a doctor if you feel chest pain, dizziness, or
  sharp joint pain."
- **Not found** (`?video=` unknown or not approved): h1 "We can't find that workout",
  text "It may have been removed.", button "Back to your workouts".

---

## 6. How it works (`/how-it-works/`)

`.container--narrow .prose`. h1 "How FitnessTogether works". Sections (h2):
1. "What it does": three sentences.
2. "How we rank workouts" as an `ol.steps`: (1) Is it suitable for your age group?
   (2) Does it pass the safety checks for your choices? (3) Does the impact match how you
   like to move? (4) Does it match what you want to work on? (5) Quality and how recent
   it is. Then: "Your weight range, if you add one, only moves low-impact workouts higher.
   It never hides anything."
3. "Safety first": every workout is checked by a physical therapist before it is shown;
   floor core workouts are hidden by default for 60 and over on Comfort; the disclaimer.
4. "Your privacy": what is stored where, in plain words (no account needed to use the
   finder; weight range stays on the device; videos load only when you press Play).
5. `id="install"` "Install the app" (answers tech-lead-04, see 6.1).
6. "Who builds it": short note on the expert team, link to Resources.

### 6.1 Install the app (`section.install-help#install`)
- **iPhone and iPad** (`.install-help__ios`, shown on iOS Safari and when not
  installed; shown to everyone with JS off): h3 "On iPhone or iPad", `ol.steps`:
  1. "Tap the **Share** button (a square with an arrow pointing up) at the bottom or top
     of Safari."
  2. "Scroll down and tap **Add to Home Screen**."
  3. "Tap **Add**. FitnessTogether now opens from your Home Screen like an app."
  Each step can carry a screenshot (`.steps__img`, alt describes the button, not
  decorative). Text alone must be enough.
- **Android** (`.install-help__android`): h3 "On Android". If `beforeinstallprompt` was
  captured: `.btn--primary` "Install the app". Otherwise steps: "Open the Chrome menu
  (three dots), then tap **Install app** or **Add to Home screen**."
- Already installed (`display-mode: standalone`): replace both with "You're using the
  installed app."
- **Install app button placement** (Android, only when the prompt event exists): (a) on
  this page; (b) a `.notice--info` under the first results list, once per device, text
  "Want quick access? Install FitnessTogether on your phone." [Install the app]
  [No thanks] (No thanks hides it for good, stored in `localStorage`). Never on
  `/login/`, never on the finder form, never as a pop-up.

---

## 7. Resources (`/resources/`)

h1 "Resources". Grouped with h2: "This project" (GitHub repo
https://github.com/fndungu2025/FITNESSTOGETHER, the Guide `/guide/`, How it works),
"Supabase", "Netlify" (incl. https://mcp-api.netlify.app/), "Anthropic / Claude",
"YouTube", "Google sign-in", "Fitness guidelines" (WHO, CDC, NIA, ACSM).
```html
<ul class="resource-list">
  <li class="resource-list__item">
    <a href="https://supabase.com/docs/guides/auth">Supabase Auth docs</a>
    <p class="resource-list__desc">How sign-in, passwords and Google login work.</p>
    <p class="resource-list__url">supabase.com/docs/guides/auth</p>
  </li>
</ul>
```
- Link text says where it goes (never "click here"). Links open in the same tab; if the
  tech-lead uses `target="_blank"`, add hidden text " (opens in a new tab)".
- `.resource-list__url` shows the address as text so it can be read aloud or copied.

## 8. Guide (`/guide/`)

h1 "Setup guide". Intro: "Steps for the site owner. Do them in order." `ol.guide-steps`
where each `li` has an h2 (Step 1 Supabase project, Step 2 Google sign-in, Step 3
Netlify environment variables, Step 4 Make yourself super_admin, Step 5 Check it works).
Code and SQL go in:
```html
<div class="code-block">
  <pre><code>update public.profiles set role = 'super_admin' where id = '…';</code></pre>
  <button class="btn btn--secondary code-block__copy" type="button">Copy<span class="visually-hidden"> SQL for step 4</span></button>
</div>
```
Copy success: live region "Copied". Env var tables use `<table class="table">` with
`<th scope="col">` headings (Name, Where to set it, Example). Never print a secret value;
show placeholders like `your-anthropic-key`.

---

## 9. Login (`/login/`)

`.container--narrow`, `.auth-card .card`. Answers supabase-auth-engineer-01 for UX.

### 9.1 Sign in (default)
```
┌──────────────────────────────┐
│ h1 Sign in                   │
│ [ G  Continue with Google  ] │  .btn--google .btn--block
│ ───────────── or ─────────── │  .divider
│ Email                        │
│ [__________________________] │  autocomplete=email, type=email
│ Password                     │
│ [____________________][Show] │  .password-field + .password-toggle
│ Forgot password?             │  a → /reset-password/
│ [        Sign in           ] │  .btn--primary .btn--block
│ New here? Create an account  │  a → /login/?mode=signup
└──────────────────────────────┘
```
- Password input: `type="password" autocomplete="current-password"`. Paste allowed. No
  CAPTCHA puzzles (WCAG 3.3.8).
- Show/hide: `<button type="button" class="password-toggle" aria-controls="password"
  aria-pressed="false">Show<span class="visually-hidden"> password</span></button>`;
  pressed → input `type="text"`, button text "Hide", `aria-pressed="true"`. Focus stays on
  the toggle. Reset to hidden on submit.
- Wrong details: `.error-summary` "Error: That email and password don't match. Check them
  and try again, or reset your password." Same message whether or not the account exists.
- Email not confirmed: "Error: Please confirm your email first. We sent you a link when
  you signed up." + `.link-button` "Send the link again" (then: "If that email needs
  confirming, we've sent a new link.").
- Busy: button text "Signing in…", `aria-busy="true"`.
- After success: back to the page they came from (`?next=` same-origin only), else `/`.
- **Google on Sign in**: allowed. If Google returns a user who has no age confirmation
  yet (a new account), show the age gate (9.2 step 1) before anything else; under 13 →
  sign out and show 9.4. (supabase-auth-engineer to implement the check.)

### 9.2 Create an account (`?mode=signup`), age gate first
Step 1 (only this is on screen at first):
```
h1 Create an account
fieldset legend "When were you born?"
  Month [Select ▾]   Year [Select ▾]      (native selects, no default, no age hint)
[ Continue ]
```
- Under 13 → 9.4. 13 and over → step 2 on the same page (focus to step-2 heading
  "Your sign-in details"). No email, no Google button until step 1 passes. The Google
  button is not rendered at all before the gate (stronger than "disabled", which PM and
  legal asked for; a disabled button cannot be focused and does not say why). Store the
  age band only, never the birth date (legal).
Step 2:
- `.btn--google` "Continue with Google"
- `.divider` "or"
- Email (`autocomplete="email"`)
- Password (`autocomplete="new-password"`), `.password-field` with toggle, hint "At least
  10 characters. A short sentence you will remember works well."
- Fieldset "Agreements":
  - required `.check`: "I agree to the [Terms of use] and have read the [Privacy notice]."
  - optional `.check .check--optional` [legal-check]: "Optional: link my workout activity
    (which videos I open and finish) to my account so FitnessTogether can see how the
    app is used. You can change this later." Both unticked (D-006).
- `.btn--primary` "Create account".
- Errors (in `.error-summary` and next to fields): "Error: Enter your email address, like
  name@example.com.", "Error: Your password needs at least 10 characters.", "Error: This
  password has appeared in a data leak. Choose a different one.", "Error: Tick the box to
  agree to the Terms of use." Values stay filled (3.3.7), except the password.
- Teen accounts (13-17): no extra questions; the finder later never shows weight.

### 9.3 Check your email (after Create account)
h1 "Check your email". "We've sent a link to **name@example.com**. Open it to confirm your
email, then sign in." + "Can't find it? Check your spam or junk folder." + `.link-button`
"Send the link again" (enabled after 30 s, countdown shown as text, not announced each
second) + link "Back to sign in". Same screen whether the email was new or already
registered (no account enumeration).
- **Installed app note** (answers tech-lead-04 point 1): with passwords, the code box is
  no longer needed. When `display-mode: standalone`, add: "The link may open in your
  browser. That's fine: after confirming, come back to this app and sign in with your
  email and password." Only if magic links/OTP come back do we need the 6-digit code box.

### 9.4 Can't create an account (under 13)
h1 "Sorry, you can't create an account". "FitnessTogether accounts are for people aged 13
and over. You can still use the workout finder without an account." Link "Back to the
finder". No "change date" path in this session (session flag blocks back/retry; for a
Google account the callback deletes the account first, legal app-copy section 2 point 2).

---

## 10. Reset password (`/reset-password/`)

Three states, one `<h1>` each:
1. **Request** h1 "Reset your password": Email field, `.btn--primary` "Send reset link".
   After: `.notice--success` "If there's an account for name@example.com, we've sent a
   link to reset the password. It works for 1 hour." [check expiry with
   supabase-auth-engineer] (same message always).
2. **Set new** (after the `PASSWORD_RECOVERY` event) h1 "Choose a new password": new
   password with toggle (`autocomplete="new-password"`), hint as 9.2, `.btn--primary`
   "Save new password". Success: `.notice--success` "Your password is changed and you're
   signed in." + link "Go to the finder".
3. **Link expired or invalid** h1 "This link has expired": "Reset links work once and
   expire after a while. Ask for a new one." + `.btn--primary` "Send a new link".

---

## 11. Offline page (`/offline.html`)

Self-contained (inline the CSS or precache `app.css`). h1 "You're offline". "Check your
internet connection. Workout videos need a connection to play." `.btn--primary` "Try
again" (reloads). Link "See your last workouts" (to `/`, which works from cache if the
shell was cached). Same header brand, footer disclaimer, no nav needing network.

---

## 12. Agent Console (`/agents/`, super_admin only)

Title "Agent Console - FitnessTogether". `.console`.

```
360 px (stacked)                         ≥ 1024 px
┌──────────────────────────────┐         ┌────────────────┬─────────────────────────────────┐
│ h1 Agent Console             │         │ h1 Agent Console                                 │
│ Search agents [__________]   │         ├────────────────┼─────────────────────────────────┤
│ ┌ agent-card ──────────────┐ │         │ agent list     │ Chat with Core specialist        │
│ │ Core specialist          │ │         │ (scrolls)      │ ┌ log ────────────────────────┐ │
│ │ Model: claude-opus-5-5   │ │         │ [card]         │ │ You: …                      │ │
│ │ Personality: Calm, myth- │ │         │ [card ✓]       │ │ Core specialist: …          │ │
│ │ busting, evidence first  │ │         │ [card]         │ │ ┌ proposal ───────────────┐ │ │
│ │ Knowledge: core/ (6 files│ │         │                │ │ │ Proposed change: 2 files│ │ │
│ │ [Chat with Core spec…]   │ │         │                │ │ │ diff …                  │ │ │
│ └──────────────────────────┘ │         │                │ │ │ [Approve] [Reject]      │ │ │
│ … (list)                     │         │                │ │ └─────────────────────────┘ │ │
│ h2 Chat with … (after pick)  │         │                │ └─────────────────────────────┘ │
│ log / input / Send           │         │                │ Message [__________] [Send]     │
└──────────────────────────────┘         └────────────────┴─────────────────────────────────┘
```

### 12.1 Access states (check before rendering anything else)
- **Loading session**: `.console` has `aria-busy="true"`, `.spinner` + "Checking your
  access…".
- **Signed out**: `.not-authorised .card`: h1 "Sign in to continue", "The Agent Console
  is for the site owner.", `.btn--primary` link "Sign in" → `/login/?next=/agents/`.
- **Signed in, not super_admin** (or any 403): h1 "This page is for the site owner
  only", "You're signed in, but this account can't use the Agent Console.", link "Back
  to the finder". Do not mention roles, tokens or how to get access.
- **Needs MFA (aal2)**: h1 "Confirm it's you", "Enter the 6-digit code from your
  authenticator app." one input `inputmode="numeric" autocomplete="one-time-code"`,
  `.btn--primary` "Confirm". Paste allowed.
- **Session expired mid-use** (401 from a function): `.notice--warning` "You've been
  signed out. Sign in again to keep going. Your message is kept." Keep the draft text.

### 12.2 Agent list (`ul.agent-list > li > article.agent-card`)
```html
<article class="agent-card" aria-labelledby="a-core-name">
  <h2 class="agent-card__name" id="a-core-name">Core specialist</h2>
  <dl class="agent-card__facts">
    <div><dt>Model</dt><dd class="agent-card__model">claude-opus-5-5</dd></div>
    <div><dt>Personality</dt><dd>Calm, myth-busting, evidence first.</dd></div>
    <div><dt>Knowledge</dt><dd><ul class="tag-list"><li class="tag">core/</li><li class="tag">6 files</li></ul></dd></div>
  </dl>
  <button class="btn btn--secondary btn--block agent-card__chat" aria-pressed="false">
    Chat<span class="visually-hidden"> with Core specialist</span></button>
</article>
```
- Display name: agent `name` turned into words ("core-specialist" → "Core specialist").
  Model `inherit` is shown as "claude-opus-5-5 (inherited)". Personality = first sentence
  of `description` or the brain line from docs/agent-brains.md.
- Selected agent: button `aria-pressed="true"` and text "Chatting"; card gets
  `.agent-card--active` (thicker border + "Selected" text via the button, not colour
  only). Selecting moves focus to the chat heading.
- Search box (`.field`, label "Search agents") filters by name/lane; live region "4
  agents shown". Empty: "No agents match "xyz"."
- List loading: 3 `.skeleton` cards. List error: `.notice--error` "We couldn't load the
  agent list." + "Try again".

### 12.3 Chat panel (`section.chat`)
```html
<section class="chat" aria-labelledby="chat-title">
  <h2 id="chat-title" tabindex="-1">Chat with Core specialist</h2>
  <div class="chat__log" role="log" aria-labelledby="chat-title" tabindex="0">
    <div class="chat-msg chat-msg--user"><p class="chat-msg__who">You</p><div class="chat-msg__body">…</div></div>
    <div class="chat-msg chat-msg--agent" aria-busy="true"><p class="chat-msg__who">Core specialist</p><div class="chat-msg__body">…</div></div>
  </div>
  <form class="chat__form">
    <label class="field__label" for="chat-input">Message to Core specialist</label>
    <textarea id="chat-input" class="input chat__input" rows="3"></textarea>
    <p class="field__hint">Enter for a new line. Press Send or Ctrl+Enter to send.</p>
    <div class="cluster"><button class="btn btn--primary">Send</button>
      <button type="button" class="btn btn--ghost chat__stop" hidden>Stop</button></div>
  </form>
</section>
```
- **Streaming and screen readers**: `role="log"` is polite by default and would read
  every token. While a reply streams, set `aria-busy="true"` on the agent message *and*
  on `.chat__log`; put "Core specialist is replying…" in the page live region once. When
  the stream ends, set `aria-busy="false"` and announce "Reply finished". Do not
  auto-scroll if the user has scrolled up; show `.btn--ghost` "Jump to latest" instead.
- Agent text is rendered as plain text or sanitised Markdown (no raw HTML).
- **States**: empty log: `.empty-state` "Ask Core specialist anything about their area.
  They can also propose code changes for you to approve."; sending: Send becomes
  `aria-busy` "Sending…", Stop visible; `stop_reason: refusal`: `.chat-msg--error` "The
  agent couldn't answer this request."; `max_tokens`: append `.notice--warning` inside
  the message "This reply was cut off." + `.link-button` "Ask it to continue"; rate
  limit: "Too many requests right now. Wait a minute and try again."; other errors:
  "Something went wrong. Your message is kept; try again." (draft kept).
- Chat messages, proposals and diffs are never cached by the service worker.

### 12.4 Proposed change (`article.proposal`) and diff view
```html
<article class="proposal" aria-labelledby="p1-title">
  <h3 class="proposal__title" id="p1-title">Proposed change: Add seated core cue</h3>
  <p class="proposal__summary">Agent's summary text.</p>
  <p class="proposal__stats">2 files · 5 lines added · 1 line removed</p>
  <div class="diff">
    <section class="diff__file" aria-labelledby="p1-f1">
      <h4 class="diff__file-name" id="p1-f1">catalogue/notes.md <span class="badge badge--info">changed</span></h4>
      <div class="diff__scroll" role="region" aria-labelledby="p1-f1" tabindex="0">
        <ol class="diff__lines">
          <li class="diff__line diff__line--ctx"><span class="diff__no" aria-hidden="true">12</span><span class="diff__marker" aria-hidden="true"> </span><code>…</code></li>
          <li class="diff__line diff__line--del"><span class="diff__no" aria-hidden="true">13</span><span class="diff__marker" aria-hidden="true">-</span><span class="visually-hidden">Removed: </span><code>…</code></li>
          <li class="diff__line diff__line--add"><span class="diff__no" aria-hidden="true">13</span><span class="diff__marker" aria-hidden="true">+</span><span class="visually-hidden">Added: </span><code>…</code></li>
          <li class="diff__hunk">… 40 unchanged lines …</li>
        </ol>
      </div>
    </section>
  </div>
  <div class="proposal__actions cluster">
    <button class="btn btn--primary">Approve and commit</button>
    <button class="btn btn--secondary">Reject</button>
  </div>
  <p class="proposal__status" role="status"></p>
</article>
```
- Not colour alone: `+`/`-` markers, hidden "Added:/Removed:" text, a solid left bar for
  added and a dashed left bar for removed lines, and the stats line in words. New files
  show badge "new file"; deleted files badge "deleted".
- Long lines scroll sideways inside `.diff__scroll` only (keyboard-focusable region);
  the page itself never scrolls sideways at 320 px.
- Collapse unchanged runs over 6 lines into `.diff__hunk` ("… 40 unchanged lines …").
  Files over 400 changed lines start collapsed in `<details>` with "Show changes".
- **Approve flow**: Approve opens `.dialog`: title "Commit this change?", body "This
  commits 2 files to the main branch on GitHub. Netlify will then rebuild the live site
  in a few minutes.", actions **Cancel** (focused first) / **Commit to GitHub**
  (`.btn--primary`).
- **Proposal states** (class on `.proposal` + text in `.proposal__status`, announced):
  - `--pending`: buttons enabled.
  - `--committing`: Approve `aria-busy` "Committing…", Reject disabled.
  - `--approved`: "Committed. Netlify is rebuilding the site." + link "View the commit on
    GitHub". Buttons removed.
  - `--rejected`: "Rejected. Nothing was changed." Buttons removed; diff collapsed.
  - `--stale` (409): `.notice--warning` "The code changed since this was proposed, so it
    wasn't committed. Ask the agent to propose it again." + `.btn--secondary` "Ask again"
    (sends "Please re-propose against the latest code.").
  - `--blocked` (path rule, e.g. `.env`, workflows, `..`): `.notice--error` "This change
    touches a file the console is not allowed to change: .github/workflows/x.yml.
    Nothing was committed."
  - `--error`: "We couldn't commit this. Nothing was changed. Try again." Approve stays.
- Reject asks no confirmation (nothing changes) but can be undone until the next message
  ("Undo" `.link-button` in the status line).

---

## 13. Accessibility checklist for this build (adds to mvp-flow A1-A21)
- Focus order = visual order = DOM order on every layout (no CSS `order` on interactive
  items; the finder's desktop columns keep DOM order age → style → focus → more).
- Focus ring: 3 px solid `--focus` with 2 px offset (meets 2.4.13-style size, 3:1 in both
  themes). Windows High Contrast: `forced-colors` rules keep rings and diff markers.
- Contrast (checked by my calculation, 2026-12-15): dark text #f1f5f9 on #0f1419 about
  17:1; muted #b6c2cc on surface #172026 about 9:1; link #5eead4 on #0f1419 about 12:1;
  white on #0f766e about 5.5:1; border-strong #6b7a86 on surface about 3.7:1. Light: text
  #0f172a on white about 17:1; link #0f766e on white about 5.5:1; muted #475569 about
  7.6:1; border-strong #64748b about 4.7:1. Re-run axe after build.
- Text at 200% and reflow at 320 px: all layouts are single column below 768 px; only
  `.diff__scroll`, `.code-block pre` and `.table-wrap` may scroll sideways.
- Reduced motion: CSS turns off transitions, skeleton shimmer and smooth scroll.
- Plain language: every new string above is written for a reading age of about 12.

## 14. Usability test (Wave 1, 20 minutes each)
- 70-year-old on a phone at 200% text: find a Comfort workout for Core & belly, notice
  the floor line, open a video and press Play. Measure time to Play, count wrong taps.
- Teen 13-17 (with parental consent): confirm no weight question appears anywhere.
- Screen-reader user (VoiceOver iOS): finder → results → read the "Why" reasons → video.
- Owner on desktop with keyboard only: sign in with MFA, chat with an agent, read a diff,
  approve, see a stale (409) proposal.
