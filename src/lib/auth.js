// FitnessTogether browser auth (D-007, D-008). Owner: supabase-auth-engineer.
//
// Uses ONLY the project URL and the publishable key (sb_publishable_...). That key is public
// by design; Row Level Security protects the data. The secret key is never used (D-008).
// Hiding a link in the page is never the protection: every Netlify Function re-checks the
// token and role with netlify/functions/_shared/require-role.mjs.
//
// API (all async functions resolve, they do not throw, unless noted):
//   supabase                         the supabase-js client (null if env vars are missing)
//   isConfigured()                   -> boolean
//   safeNext(next, fallback)         -> same-origin path ("/agents/") or fallback; pure
//   ageFromBirth(month, year, now)   -> whole years, conservative (see below); pure
//   ageGroupFor(age)                 -> 'TEEN' | 'A18' | 'A40' | 'S60' | null (under 13); pure
//   signUp(email, password, ageGroup)-> { ok, message }   confirmation link -> /login/?confirmed=1
//   logIn(email, password)           -> { ok, message, session? }
//   logOut()                         -> { ok, message }
//   continueWithGoogle(next)         -> { ok, message }   returns to /login/?next=..., where the
//                                       age check runs before anything else; leaves the page
//   forgotPassword(email)            -> { ok, message }   link -> /reset-password/
//   setNewPassword(password)         -> { ok, message }   needs the recovery session
//   getSession()                     -> session | null
//   onAuthChange(cb(event, session)) -> unsubscribe()
//   myRole()                         -> 'user' | 'super_admin' | null (not signed in)
//   myProfile()                      -> { role, age_group } | null (not signed in)
//   setMyAgeGroup(group)             -> { ok, message }   rpc set_my_age_group, set once
//   ensureAgeGroup()                 -> true if signed in with an age group, else sends the
//                                       browser to /login/?gate=1&next=<this page> and returns
//                                       false. Call it first on every page that uses a session.
//   gateState() / setGateState(s)    -> device-only age-gate result in sessionStorage:
//                                       { status: 'ok', group } | { status: 'blocked' } | null
//   authFetch(path, init)            -> Response; throws AuthRequiredError if signed out
//   deleteMyAccount()                -> { ok, message }
//
// Messages never say whether an account exists for an email (no account enumeration).
// Sources (docs/knowledge/supabase-auth/sources.md): auth-signup, auth-signinwithpassword,
// auth-signout, auth-signinwithoauth, auth-resetpasswordforemail, auth-updateuser,
// auth-onauthstatechange, redirect-urls, api-keys. PKCE + PASSWORD_RECOVERY behaviour checked
// in @supabase/auth-js 2.120.1 source (GoTrueClient: _initialize, _exchangeCodeForSession).
import { createClient } from '@supabase/supabase-js';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const URL_ = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (KEY && !KEY.startsWith('sb_publishable_')) {
  // Only the publishable key may be used in the browser (D-008); refuse anything else.
  throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must be the sb_publishable_ key.');
}

export const supabase = URL_ && KEY
  ? createClient(URL_, KEY, {
      auth: {
        flowType: 'pkce',          // code in the query string, exchanged once; no tokens in URLs
        detectSessionInUrl: true,  // finishes Google / confirm / recovery redirects on load
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const isConfigured = () => supabase !== null;

const origin = () => (typeof window !== 'undefined' ? window.location.origin : 'http://localhost');

export const PATHS = Object.freeze({
  login: '/login/',
  reset: '/reset-password/',
  afterLogin: '/agents/',
});

// ---------- pure helpers (tested without a browser) ----------

/** Accept only a same-origin path. Anything else (other hosts, "//evil", "javascript:") -> fallback. */
export function safeNext(next, fallback = PATHS.afterLogin, base = origin()) {
  if (typeof next !== 'string' || next.length === 0 || next.length > 512) return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  try {
    const u = new URL(next, base);
    if (u.origin !== new URL(base).origin) return fallback;
    return u.pathname + u.search + u.hash;
  } catch {
    return fallback;
  }
}

/**
 * Age in whole years from birth month (1-12) and year. We do not ask the day, so during the
 * birth month we assume the birthday has NOT happened yet (the safe side for the under-13 rule).
 * Returns null for missing or impossible input.
 */
export function ageFromBirth(month, year, now = new Date()) {
  const m = Number(month);
  const y = Number(year);
  const cy = now.getFullYear();
  const cm = now.getMonth() + 1;
  if (!Number.isInteger(m) || m < 1 || m > 12) return null;
  if (!Number.isInteger(y) || y < cy - 120 || y > cy) return null;
  if (y === cy && m > cm) return null; // in the future
  return cy - y - (cm <= m ? 1 : 0);
}

/** Taxonomy age groups (.claude/team/taxonomy.md). null = under 13 = no account. */
export function ageGroupFor(age) {
  if (!Number.isInteger(age) || age < 13) return null;
  if (age < 18) return 'TEEN';
  if (age < 40) return 'A18';
  if (age < 60) return 'A40';
  return 'S60';
}

// ---------- messages (never reveal whether an account exists) ----------

export const MESSAGES = Object.freeze({
  notConfigured: 'Sign-in is not set up yet. Please try again later.',
  network: 'We could not reach the sign-in service. Check your connection and try again.',
  rateLimited: 'Too many attempts. Please wait a few minutes and try again.',
  signUpSent: 'Check your email. If this address can be used, we have sent a link to confirm it. ' +
    'Open the link, then log in.',
  logInFailed: 'We could not log you in with that email and password. Check them and try again. ' +
    'If you have just signed up, open the confirmation link in your email first.',
  loggedIn: 'You are logged in.',
  loggedOut: 'You are logged out.',
  googleFailed: 'Google sign-in could not start. Please try again.',
  resetSent: 'If an account exists for that email, we have sent a link to reset the password. ' +
    'Open it in this same browser.',
  weakPassword: 'Choose a longer or less common password (at least 10 characters).',
  samePassword: 'Choose a password you have not used for this account before.',
  passwordSet: 'Your new password is saved.',
  recoveryMissing: 'This reset link has expired or was opened in a different browser. ' +
    'Ask for a new link and open it in this browser.',
  deleted: 'Your account has been deleted.',
  deleteFailed: 'We could not delete your account. Please log in again and retry.',
  ageFirst: 'Please answer "When were you born?" first.',
  blocked: "Sorry, you can't create an account right now. FitnessTogether is for people aged 13 and over.",
  generic: 'Something went wrong. Please try again.',
});

function friendly(error, fallback = MESSAGES.generic) {
  if (!error) return fallback;
  const code = error.code || '';
  if (error.status === 429 || /rate_limit/.test(code)) return MESSAGES.rateLimited;
  if (code === 'weak_password') return MESSAGES.weakPassword;
  if (code === 'same_password') return MESSAGES.samePassword;
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return MESSAGES.network;
  return fallback;
}

const notConfigured = () => ({ ok: false, message: MESSAGES.notConfigured });
const cleanEmail = (email) => String(email ?? '').trim();

// ---------- auth actions ----------

/** ageGroup comes from the on-device age gate; only the band is sent, never the birth date. */
export async function signUp(email, password, ageGroup) {
  if (!supabase) return notConfigured();
  if (!AGE_GROUPS.includes(ageGroup)) return { ok: false, message: MESSAGES.ageFirst };
  try {
    const { error } = await supabase.auth.signUp({
      email: cleanEmail(email),
      password,
      options: {
        emailRedirectTo: `${origin()}${PATHS.login}?confirmed=1`,
        data: { age_group: ageGroup }, // copied to profiles.age_group by handle_new_user (002)
      },
    });
    // With email confirmation on, an existing address gets the same (no-error) answer, so
    // we show one message either way. Only password-strength and rate limits are specific.
    if (error && (error.code === 'weak_password' || error.status === 429 || /rate_limit/.test(error.code || ''))) {
      return { ok: false, message: friendly(error) };
    }
    if (error && error.name === 'AuthRetryableFetchError') return { ok: false, message: MESSAGES.network };
    return { ok: true, message: MESSAGES.signUpSent };
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
}

export async function logIn(email, password) {
  if (!supabase) return notConfigured();
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail(email), password });
    if (error) return { ok: false, message: friendly(error, MESSAGES.logInFailed) };
    return { ok: true, message: MESSAGES.loggedIn, session: data.session };
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
}

export async function logOut() {
  if (!supabase) return notConfigured();
  try {
    const { error } = await supabase.auth.signOut(); // ends this session on the server too
    if (error) await supabase.auth.signOut({ scope: 'local' });
  } catch {
    try { await supabase.auth.signOut({ scope: 'local' }); } catch { /* already gone */ }
  }
  return { ok: true, message: MESSAGES.loggedOut };
}

/**
 * Call only after the age gate has passed (src/pages/login.js enforces that). Google always
 * returns to the login page, which checks the account's age group before going on to `next`.
 * Only basic scopes are asked for (legal: never birthday, contacts, calendar or files).
 */
export async function continueWithGoogle(next) {
  if (!supabase) return notConfigured();
  const gate = gateState();
  if (gate?.status !== 'ok') return { ok: false, message: MESSAGES.ageFirst };
  try {
    const back = `${origin()}${PATHS.login}?next=${encodeURIComponent(safeNext(next))}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: back,
        scopes: 'openid email profile',
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) return { ok: false, message: friendly(error, MESSAGES.googleFailed) };
    return { ok: true, message: '' };
  } catch {
    return { ok: false, message: MESSAGES.googleFailed };
  }
}

export async function forgotPassword(email) {
  if (!supabase) return notConfigured();
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail(email), {
      redirectTo: `${origin()}${PATHS.reset}`,
    });
    if (error && (error.status === 429 || /rate_limit/.test(error.code || ''))) {
      return { ok: false, message: MESSAGES.rateLimited };
    }
    return { ok: true, message: MESSAGES.resetSent }; // same answer whether or not the account exists
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
}

export async function setNewPassword(password) {
  if (!supabase) return notConfigured();
  const session = await getSession();
  if (!session) return { ok: false, message: MESSAGES.recoveryMissing };
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, message: friendly(error) };
    return { ok: true, message: MESSAGES.passwordSet };
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
}

/** Waits for supabase-js to finish any redirect in the URL, then returns the session or null. */
export async function getSession() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session ?? null;
  } catch {
    return null;
  }
}

export function onAuthChange(cb) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    // Never await supabase calls inside this callback (it can deadlock); defer instead.
    setTimeout(() => cb(event, session), 0);
  });
  return () => data.subscription.unsubscribe();
}

/** For showing or hiding owner links only. The server check is the real protection. */
export async function myRole() {
  if (!supabase) return null;
  const session = await getSession();
  if (!session) return null;
  try {
    const { data, error } = await supabase
      .from('profiles').select('role').eq('id', session.user.id).maybeSingle();
    if (error) return 'user';
    return data?.role === 'super_admin' ? 'super_admin' : 'user';
  } catch {
    return 'user';
  }
}

/** Own profile row (RLS returns only this user's row). null when signed out. */
export async function myProfile() {
  if (!supabase) return null;
  const session = await getSession();
  if (!session) return null;
  try {
    const { data, error } = await supabase
      .from('profiles').select('role, age_group').eq('id', session.user.id).maybeSingle();
    if (error || !data) return { role: 'user', age_group: null };
    return { role: data.role === 'super_admin' ? 'super_admin' : 'user', age_group: data.age_group ?? null };
  } catch {
    return { role: 'user', age_group: null };
  }
}

export async function setMyAgeGroup(group) {
  if (!supabase) return notConfigured();
  if (!AGE_GROUPS.includes(group)) return { ok: false, message: MESSAGES.ageFirst };
  try {
    const { error } = await supabase.rpc('set_my_age_group', { p_age_group: group });
    if (error) return { ok: false, message: MESSAGES.generic };
    return { ok: true, message: '' };
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
}

/**
 * Legal (supabase-auth-engineer-01): a signed-in account with no age group must answer the age
 * gate before anything else. Returns true when the page may continue.
 */
export async function ensureAgeGroup() {
  const profile = await myProfile();
  if (!profile) return false;
  if (profile.age_group) return true;
  if (typeof window !== 'undefined') {
    const here = window.location.pathname + window.location.search + window.location.hash;
    window.location.assign(`${PATHS.login}?gate=1&next=${encodeURIComponent(safeNext(here))}`);
  }
  return false;
}

// ---------- device-only age-gate state (sessionStorage; cleared when the tab closes) ----------
// Only the result is kept (ok + age band, or blocked). The birth month/year is never stored
// and never sent.
const GATE_KEY = 'ft_age_gate';
export const AGE_GROUPS = Object.freeze(['TEEN', 'A18', 'A40', 'S60']);

export function gateState() {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(GATE_KEY) || 'null');
    if (v?.status === 'blocked') return { status: 'blocked' };
    if (v?.status === 'ok' && AGE_GROUPS.includes(v.group)) return { status: 'ok', group: v.group };
  } catch { /* no storage */ }
  return null;
}

export function setGateState(state) {
  try {
    // Once blocked, stay blocked for this session (no retry with a different date).
    if (gateState()?.status === 'blocked') return;
    window.sessionStorage.setItem(GATE_KEY, JSON.stringify(state));
  } catch { /* storage off: the gate is asked again next time */ }
}

export class AuthRequiredError extends Error {
  constructor() { super('Sign in required'); this.name = 'AuthRequiredError'; }
}

/** fetch() for our own Netlify Functions with the caller's access token. Same-origin paths only. */
export async function authFetch(path, init = {}) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    throw new TypeError('authFetch only calls same-origin paths like /.netlify/functions/name');
  }
  const session = await getSession();
  if (!session) throw new AuthRequiredError();
  const headers = new Headers(init.headers || {});
  headers.set('authorization', `Bearer ${session.access_token}`);
  if (init.body && typeof init.body === 'string' && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return fetch(path, { ...init, headers, credentials: 'same-origin' });
}

/** Deletes the signed-in user's own account (rpc delete_my_account, no secret key; D-008). */
export async function deleteMyAccount() {
  if (!supabase) return notConfigured();
  const session = await getSession();
  if (!session) return { ok: false, message: MESSAGES.deleteFailed };
  try {
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return { ok: false, message: MESSAGES.deleteFailed };
  } catch {
    return { ok: false, message: MESSAGES.network };
  }
  try { await supabase.auth.signOut({ scope: 'local' }); } catch { /* user no longer exists */ }
  return { ok: true, message: MESSAGES.deleted };
}

// A recovery link that landed on another page (for example the Site URL fallback) still
// ends on the reset page. The session is already stored, so the reset form will work there.
if (supabase && typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== PATHS.reset) {
      setTimeout(() => window.location.assign(PATHS.reset), 0);
    }
  });
}
