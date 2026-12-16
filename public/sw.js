/* FitnessTogether service worker (owner: tech-lead; plan in docs/pwa-install.md).
   Caches the public app shell and the catalogue only, so the finder works offline.
   NEVER cached: Netlify Functions (agent chat, approvals), account pages (/agents/, /login/,
   /reset-password/), and anything from another origin (Supabase, YouTube, Google).
   Sign-out deletes every cache (src/app/chrome.js). */
const VERSION = 'ft-v1';
const SHELL = `${VERSION}-shell`;
const RUNTIME = `${VERSION}-runtime`;
const OFFLINE_URL = '/offline.html';
const SHELL_URLS = ['/', OFFLINE_URL, '/how-it-works/', '/manifest.webmanifest', '/catalogue.json',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon.svg', '/js-flag.js'];
const CACHEABLE_PAGES = ['/', '/how-it-works/', '/resources/', '/privacy/', '/terms/', '/guide/'];
const NEVER = [/^\/\.netlify\//, /^\/agents(\/|$)/, /^\/login(\/|$)/, /^\/reset-password(\/|$)/, /^\/api\//];

/** Decide how to handle a request. Pure, so tests can check the allow-list. */
function strategyFor(url, { method = 'GET', mode = 'no-cors', origin = self.location.origin } = {}) {
  const u = new URL(url, origin);
  if (method !== 'GET') return 'network';
  if (u.origin !== origin) return 'network';                 // Supabase, YouTube, Google: never cached
  if (NEVER.some((re) => re.test(u.pathname))) return mode === 'navigate' ? 'network-offline-page' : 'network';
  if (mode === 'navigate') return CACHEABLE_PAGES.includes(u.pathname) ? 'page' : 'network-offline-page';
  if (u.pathname.startsWith('/assets/')) return 'cache-first';
  if (u.pathname === '/catalogue.json') return 'network-first';
  if (u.pathname.startsWith('/icons/') || u.pathname === '/manifest.webmanifest' || u.pathname === '/js-flag.js') return 'cache-first';
  return 'network';
}
self.__ftStrategy = strategyFor;

async function precache() {
  const cache = await caches.open(SHELL);
  await cache.addAll(SHELL_URLS);
  // Also cache the hashed JS/CSS that the shell pages load (names change every build).
  for (const page of ['/', OFFLINE_URL]) {
    const res = await cache.match(page);
    if (!res) continue;
    const html = await res.text();
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    await cache.addAll([...new Set(assets)]);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (!key.startsWith(VERSION)) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function offlinePage() {
  return (await caches.match(OFFLINE_URL)) || new Response("You're offline.", { status: 503, headers: { 'content-type': 'text/plain' } });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const strategy = strategyFor(req.url, { method: req.method, mode: req.mode });
  if (strategy === 'network') return;

  if (strategy === 'network-offline-page') {
    event.respondWith(fetch(req).catch(offlinePage));
    return;
  }
  if (strategy === 'page') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) {
          const copy = res.clone();
          const key = new URL(req.url).pathname; // results/video views are query strings of "/"
          caches.open(RUNTIME).then((c) => c.put(key, copy));
        }
        return res;
      } catch {
        const key = new URL(req.url).pathname;
        return (await caches.match(key)) || offlinePage();
      }
    })());
    return;
  }
  if (strategy === 'cache-first') {
    event.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { const copy = res.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
      return res;
    })());
    return;
  }
  if (strategy === 'network-first') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) { const copy = res.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
        return res;
      } catch {
        const hit = await caches.match(req);
        if (hit) return hit;
        throw new Error('offline');
      }
    })());
  }
});
