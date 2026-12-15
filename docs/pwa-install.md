# Making FitnessTogether installable (iPhone and Android)

Owner: tech-lead. Status: **DRAFT v0.1, 2026-12-15**. Nothing here is built yet.
Applies to the static Netlify site in `docs/architecture.md`. Verification status of each
claim is in section 6.

## 1. Shared basics (both platforms)
- [ ] Served over **HTTPS** (Netlify does this; keep HSTS in `netlify.toml`).
- [ ] `<link rel="manifest" href="/manifest.webmanifest">` on every page, served with
      `Content-Type: application/manifest+json`.
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
      (never disable zoom: accessibility, 60+ users).
- [ ] `<meta name="theme-color" content="...">` matching the manifest `theme_color`.
- [ ] Manifest CSP: `manifest-src 'self'`, `worker-src 'self'` in the CSP header.

## 2. Android (Chrome, also Edge and Samsung Internet)
Manifest (`/manifest.webmanifest`):
- [ ] `name` "FitnessTogether" and `short_name` (12 characters or fewer, e.g. "FitTogether").
- [ ] `id: "/"`, `start_url: "/?source=pwa"` (the query is for our own funnel only, no
      third-party analytics), `scope: "/"`.
- [ ] `display: "standalone"` (allowed: fullscreen, standalone, minimal-ui,
      window-controls-overlay).
- [ ] `icons`: PNG **192x192** and **512x512** (`purpose: "any"`), plus a separate
      **maskable** 512x512 with the logo inside the central 80% safe zone.
- [ ] `background_color`, `theme_color`, `lang: "en"`, `description`.
- [ ] `prefer_related_applications` absent or `false` (we have no native app).
- [ ] Optional for the richer install sheet: `screenshots` (one `form_factor: "narrow"`).

Service worker:
- [ ] Not needed for "Install app" in the Chrome menu (dropped in Chrome 108 mobile /
      112 desktop). The **automatic prompt / `beforeinstallprompt`** was still documented
      as needing a real (non-empty) `fetch` handler. We ship a small one anyway
      (section 4), so both paths work.

How install is offered:
- Chrome fires `beforeinstallprompt` only when the app is not installed and after user
  engagement (at least one tap and about 30 s on the page). We call `preventDefault()`,
  keep the event, and show our own **Install app** button in S7 Settings and after the
  first results (never on the sign-up screen). Listen for `appinstalled` to hide it.
- Fallback: Chrome menu (three dots) > **Install app** / **Add to Home screen**.
- Firefox for Android has no `beforeinstallprompt`; menu install only.

## 3. iPhone and iPad (Safari, and other iOS browsers via Share)
- [ ] There is **no install prompt and no `beforeinstallprompt`** on iOS. Users install
      via **Share > Add to Home Screen**.
- [ ] iOS 26 / iPadOS 26: every site added to the Home Screen opens as a web app by
      default ("Open as Web App" toggle in the dialog, on by default). On iOS 16.4-18 the
      manifest `display: standalone` is what makes it open as an app. Keep the manifest.
- [ ] `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">` **180x180**,
      opaque background (iOS fills transparency with black). It takes precedence over
      manifest icons; manifest icons are read since iOS 15.4.
- [ ] `<meta name="apple-mobile-web-app-title" content="FitnessTogether">` (optional,
      otherwise `short_name`/`<title>`).
- [ ] Status bar: rely on `theme-color`. `apple-mobile-web-app-status-bar-style` is
      largely legacy; only use `black-translucent` if we want content under the status bar.
- [ ] Safe areas: with `viewport-fit=cover`, pad fixed headers/footers with
      `env(safe-area-inset-top/bottom/left/right)` so buttons are not under the notch or
      home indicator. Test in landscape.
- [ ] iOS ignores or limits: `beforeinstallprompt`, maskable icons, `screenshots`, install
      sheet. Treat `orientation` and `shortcuts` as unsupported (not verified).
- [ ] Tell users how: an **"Add to your Home Screen"** help page (S7 Settings and the
      welcome footer) with 3 steps and pictures: tap Share, tap Add to Home Screen, tap Add.
      Show it only on iOS Safari and not when already installed
      (`matchMedia('(display-mode: standalone)')` or `navigator.standalone`).
      Copy and senior-friendly layout: ux-accessibility-designer.

## 4. What this means for FitnessTogether
1. **Offline caching never touches personal data.** The service worker (`src/sw.js`)
   precaches only the app shell (HTML, CSS, JS, icons) and `catalogue.json`
   (stale-while-revalidate). It must **never cache**: any Supabase request (`*.supabase.co`,
   auth, REST, RPC), Netlify Functions (`/.netlify/functions/*`), anything under `/owner/`
   (dashboard is network-only, `Cache-Control: no-store`), or YouTube.
   Rule as code: an allow-list of same-origin static paths; everything else passes
   through untouched. A unit test checks the list; a Playwright test checks the Cache
   Storage holds no Supabase or `/owner/` entries after sign-in.
   Sign out and "Delete my account" also clear Cache Storage and localStorage.
2. **iOS sign-in is the biggest risk.** An installed web app on iOS has its own storage,
   separate from Safari. A magic link tapped in Mail opens **Safari**, so the user ends up
   signed in in Safari while the Home Screen app stays signed out. Fix: every sign-in
   email carries **both the link and a 6-digit code**, and S2 shows a code box on the same
   screen. When running installed (`display-mode: standalone`), S2 leads with the code:
   "Type the 6-digit code from the email here." The Supabase email templates must include
   the code (token) variable, and we verify with `verifyOtp({ email, token, type: 'email' })`.
   Playwright covers the code path. Same advice for Android in-app mail browsers.
3. **Videos need a connection.** YouTube nocookie embeds cannot be cached or played
   offline (and caching them would break YouTube terms). Offline, the app shows the
   cached results list with a clear "You're offline. Videos need an internet connection."
   message, not a broken player.
4. **Updates:** HTML is network-first so a new deploy reaches installed users; bump the
   cache name per deploy and delete old caches in `activate`.
5. **Deploy previews** run on their own origin with staging Supabase, so their caches
   and installs never mix with production.

## 5. The most common mistake
**Building install around the Chrome prompt and forgetting iPhone.** `beforeinstallprompt`
never fires on iOS, so a custom Install button silently never appears there and iPhone
users are never told they can install. Avoid it: feature-detect the event for Android,
show the Share > Add to Home Screen instructions on iOS Safari, and test install on a
real iPhone and a real Android phone before launch.
Runner-up: a cache-first service worker on `index.html`, which leaves installed users
stuck on an old version (see 4.4).

## 6. What was and was not verified (2026-12-15)
Verified by web search summaries (primary pages could not be opened from this
environment; web.dev, developer.chrome.com, developer.mozilla.org and supabase.com were
blocked):
- Chrome manifest fields, 192/512 icons, engagement heuristic, fetch handler dropped for
  menu install (Chrome 108/112) but documented as still needed for the prompt:
  web.dev/articles/install-criteria, developer.chrome.com/blog/update-install-criteria.
- iOS 26 "Open as Web App" default for all sites: webkit.org WWDC25 post, heise, iDB.
- No `beforeinstallprompt` on iOS; manifest icons since 15.4; apple-touch-icon takes
  precedence; status-bar-style legacy: firt.dev/notes/pwa-ios, WebKit bug tracker.
- Separate storage Safari vs Home Screen app; magic links open in Safari:
  bugs.webkit.org 181849, Progressier help article.
Not verified: whether Chrome has since dropped the fetch-handler need for the prompt;
Supabase OTP template variable, code length and expiry defaults; iOS support for
`orientation`/`shortcuts`; exact iOS 26 safe-area behaviour. Check before building.
