// Shared page chrome (owner: tech-lead): phone menu, signed-in header state, service
// worker registration and the Android install prompt. Imported by every page entry.
import '../styles/app.css';

/* ---------- Phone menu (app-ui.md 2.1) ---------- */
function initMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('site-nav--open', open);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      set(false);
      toggle.focus();
    }
  });
}

/* ---------- Signed-in header (cosmetic only; the server checks every request) ---------- */
function hasStoredSession() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      if (/^sb-.+-auth-token$/.test(localStorage.key(i) || '')) return true;
    }
  } catch { /* storage off */ }
  return false;
}

async function initAccountLink() {
  // Load the Supabase client only for people who have signed in before, so the public
  // finder stays small and makes no request to Supabase for everyone else.
  if (!hasStoredSession()) return;
  const auth = await import('../lib/auth.js');
  if (!auth.isConfigured()) return;
  const session = await auth.getSession();
  if (!session) return;
  const li = document.querySelector('.site-nav__account');
  if (li) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'site-nav__link site-nav__link--account link-button';
    btn.textContent = 'Sign out';
    btn.addEventListener('click', async () => {
      btn.setAttribute('aria-busy', 'true');
      await auth.logOut();
      await clearCaches();
      window.location.assign('/');
    });
    li.replaceChildren(btn);
  }
  if ((await auth.myRole()) === 'super_admin') {
    document.querySelector('.site-nav__agents')?.removeAttribute('hidden');
  }
}

/** Sign-out clears the service worker caches (docs/pwa-install.md). */
export async function clearCaches() {
  try {
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
  } catch { /* ignore */ }
}

/* ---------- Service worker + install prompt ---------- */
let deferredPrompt = null;
const installListeners = new Set();

export function installPromptAvailable() { return deferredPrompt !== null; }
export function onInstallAvailable(cb) { installListeners.add(cb); if (deferredPrompt) cb(); }
export async function promptInstall() {
  if (!deferredPrompt) return false;
  const p = deferredPrompt;
  deferredPrompt = null;
  p.prompt();
  const choice = await p.userChoice.catch(() => null);
  return choice?.outcome === 'accepted';
}
export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

function initPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // we show our own button, never a pop-up (app-ui.md 6.1)
    deferredPrompt = e;
    for (const cb of installListeners) cb();
  });
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => { /* site works without it */ });
    });
  }
}

initMenu();
initPwa();
initAccountLink().catch(() => { /* header stays "Sign in" */ });
