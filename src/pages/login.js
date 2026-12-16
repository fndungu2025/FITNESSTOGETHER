// /login/ page logic. Owner: supabase-auth-engineer. Styles: ux-accessibility-designer
// (src/styles). HTML: tech-lead (login/index.html) must provide the ids below.
//
// Rules built in (D-007, legal-compliance-advisor answer in supabase-auth-engineer-01):
// - The age gate (birth month + year, neutral, no default, no hint of the cut-off) must pass
//   before the sign-up form is shown AND before Continue with Google is enabled, on both tabs.
// - Under 13: kind message, nothing sent, device flag blocks a retry this session. If the
//   person is already signed in (first Google sign-in), their new account is deleted.
// - Only the age band is kept (sessionStorage, then profiles.age_group); never the birth date.
// - A signed-in account with no age group answers the gate before anything else (?gate=1).
// - Messages never reveal whether an account exists.
//
// URL params read: ?mode=login|signup|forgot  ?next=/same-origin/path  ?confirmed=1  ?gate=1
//                  ?error / ?error_description (failed Google redirect; never shown raw)
//
// REQUIRED HTML (ids). Hidden = start with the `hidden` attribute.
//   #auth-app                     wrapper; the script does nothing without it
//   #auth-status                  role="status" aria-live="polite" (gets class .alert + .alert-error|.alert-success|.alert-info)
//   #age-blocked        hidden    under-13 panel (text from docs/legal + mvp-flow S1b, link "Back to start" to /)
//   #signed-in          hidden    panel: #signed-in-email (text), #continue-link (<a>), #logout-btn
//   #age-section                  <form id="age-form" novalidate> with
//                                   <fieldset><legend>When were you born?</legend>
//                                   <label for="birth-month">Month</label><select id="birth-month"><option value="">Select</option></select>
//                                   <label for="birth-year">Year</label><select id="birth-year"><option value="">Select</option></select>
//                                   </fieldset> <button id="age-continue" class="btn btn-primary">Continue</button>
//                                 (options are filled in by this script)
//                                 #age-done hidden  short "Thanks" line shown after the gate passes
//   #auth-tabs                    role="tablist" with buttons #tab-login and #tab-signup (role="tab",
//                                 aria-controls="panel-login" / "panel-signup")
//   #panel-login                  role="tabpanel":
//                                   <form id="login-form" novalidate> #login-email, #login-password, #login-submit
//                                   <button type="button" id="show-forgot">Forgot password?</button>
//                                   <form id="forgot-form" hidden novalidate> #forgot-email, #forgot-submit,
//                                   <button type="button" id="back-to-login">Back to log in</button>
//   #panel-signup       hidden    role="tabpanel":
//                                   <p id="signup-needs-age">  shown until the gate passes
//                                   <form id="signup-form" hidden novalidate> #signup-email, #signup-password,
//                                   <input type="checkbox" id="signup-terms" required> (docs/legal/app-copy.md section 3),
//                                   #signup-submit
//   #google-section               #privacy-short (docs/legal/app-copy.md section 2, without the usage bullet),
//                                 <button type="button" id="google-btn" class="btn" disabled>Continue with Google</button>,
//                                 <p id="google-needs-age"> shown while the button is disabled
// Optional: <button type="button" data-toggle-password="login-password"> (also signup-password).
// Each input should sit in a .field wrapper with its <label>. Field errors are added as
// <p class="field-error" id="<input-id>-error"> after the input, with aria-invalid/aria-describedby.
import {
  isConfigured, safeNext, ageFromBirth, ageGroupFor, MESSAGES, PATHS,
  signUp, logIn, logOut, continueWithGoogle, forgotPassword, getSession,
  myProfile, setMyAgeGroup, deleteMyAccount, gateState, setGateState,
} from '../lib/auth.js';

const $ = (id) => document.getElementById(id);
const show = (el, on = true) => { if (el) el.hidden = !on; };
const MIN_PASSWORD = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function initLoginPage() {
  const app = $('auth-app');
  if (!app) return;

  const params = new URLSearchParams(window.location.search);
  const next = safeNext(params.get('next'));
  const hasNext = params.has('next');
  let finishing = false; // true = signed in, account has no age group yet

  // ---------- status + field errors ----------
  const statusEl = $('auth-status');
  function status(text, kind = 'info') {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.classList.add('alert');
    statusEl.classList.remove('alert-error', 'alert-success', 'alert-info');
    if (text) statusEl.classList.add(`alert-${kind}`);
    show(statusEl, Boolean(text));
  }
  function fieldError(input, text) {
    if (!input) return;
    const id = `${input.id}-error`;
    let el = $(id);
    if (!text) {
      input.removeAttribute('aria-invalid');
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('p');
      el.id = id;
      el.className = 'field-error';
      input.insertAdjacentElement('afterend', el);
    }
    el.textContent = text;
    input.setAttribute('aria-invalid', 'true');
    const described = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    described.add(id);
    input.setAttribute('aria-describedby', [...described].join(' '));
  }
  function clearErrors(form) {
    form?.querySelectorAll('input, select').forEach((i) => fieldError(i, ''));
  }
  async function busy(button, fn) {
    if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
    try { return await fn(); } finally {
      if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
    }
  }

  // ---------- age gate ----------
  fillBirthSelects($('birth-month'), $('birth-year'));

  function applyGate() {
    const gate = gateState();
    const ok = gate?.status === 'ok';
    const blocked = gate?.status === 'blocked';
    show($('age-blocked'), blocked);
    show($('age-section'), !blocked);
    show($('age-form'), !blocked && !ok);
    show($('age-done'), ok);
    show($('signup-form'), ok);
    show($('signup-needs-age'), !ok);
    const g = $('google-btn');
    if (g) g.disabled = !ok;
    show($('google-needs-age'), !ok);
    if (blocked) {
      ['auth-tabs', 'panel-login', 'panel-signup', 'google-section', 'signed-in']
        .forEach((id) => show($(id), false));
    }
    return gate;
  }

  $('age-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const month = $('birth-month');
    const year = $('birth-year');
    clearErrors(e.currentTarget);
    status('');
    if (!month.value) fieldError(month, 'Select the month you were born.');
    if (!year.value) fieldError(year, 'Select the year you were born.');
    if (!month.value || !year.value) { (month.value ? year : month).focus(); return; }
    const age = ageFromBirth(month.value, year.value);
    if (age === null) { fieldError(month, 'Check the month and year.'); month.focus(); return; }
    const group = ageGroupFor(age);
    // Forget the answer itself straight away; only the result is kept.
    month.value = ''; year.value = '';

    if (!group) {
      setGateState({ status: 'blocked' });
      if (finishing) await removeUnderageAccount();
      applyGate();
      $('age-blocked')?.focus?.();
      return;
    }
    setGateState({ status: 'ok', group });
    if (finishing) { await finishWithGroup(group); return; }
    applyGate();
    status('Thanks. You can now create an account or continue with Google.', 'success');
  });

  async function removeUnderageAccount() {
    // Legal: keep no account and no email for an under-13 answer.
    await deleteMyAccount();
    await logOut();
    finishing = false;
  }

  async function finishWithGroup(group) {
    const r = await setMyAgeGroup(group);
    if (!r.ok) {
      const p = await myProfile(); // maybe set already in another tab
      if (!p?.age_group) { status(r.message, 'error'); return; }
    }
    window.location.replace(next);
  }

  // ---------- tabs ----------
  const tabs = [$('tab-login'), $('tab-signup')].filter(Boolean);
  function setMode(mode) {
    const signup = mode === 'signup';
    tabs.forEach((t) => {
      const on = (t.id === 'tab-signup') === signup;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    show($('panel-login'), !signup);
    show($('panel-signup'), signup);
    show($('login-form'), mode === 'login');
    show($('forgot-form'), mode === 'forgot');
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { status(''); setMode(t.id === 'tab-signup' ? 'signup' : 'login'); });
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const other = tabs[(i + 1) % tabs.length];
      other.focus(); other.click();
    });
  });
  $('show-forgot')?.addEventListener('click', () => {
    status(''); setMode('forgot');
    const f = $('forgot-email'); if (f) { f.value = f.value || $('login-email')?.value || ''; f.focus(); }
  });
  $('back-to-login')?.addEventListener('click', () => { status(''); setMode('login'); $('login-email')?.focus(); });

  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.getAttribute('data-toggle-password'));
      if (!input) return;
      const reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(reveal));
      btn.textContent = reveal ? 'Hide password' : 'Show password';
    });
  });

  // ---------- log in ----------
  $('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('login-email'); const pw = $('login-password');
    clearErrors(e.currentTarget); status('');
    if (!EMAIL_RE.test(email.value.trim())) fieldError(email, 'Enter your email address, like name@example.com.');
    if (!pw.value) fieldError(pw, 'Enter your password.');
    const bad = e.currentTarget.querySelector('[aria-invalid="true"]');
    if (bad) { bad.focus(); return; }
    const r = await busy($('login-submit'), () => logIn(email.value, pw.value));
    if (!r.ok) { status(r.message, 'error'); pw.value = ''; pw.focus(); return; }
    pw.value = '';
    await afterSignedIn();
  });

  // ---------- forgot password ----------
  $('forgot-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('forgot-email');
    clearErrors(e.currentTarget); status('');
    if (!EMAIL_RE.test(email.value.trim())) {
      fieldError(email, 'Enter your email address, like name@example.com.'); email.focus(); return;
    }
    const r = await busy($('forgot-submit'), () => forgotPassword(email.value));
    status(r.message, r.ok ? 'success' : 'error');
  });

  // ---------- sign up ----------
  $('signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gate = gateState();
    if (gate?.status !== 'ok') { applyGate(); status(MESSAGES.ageFirst, 'error'); return; }
    const email = $('signup-email'); const pw = $('signup-password'); const terms = $('signup-terms');
    clearErrors(e.currentTarget); status('');
    if (!EMAIL_RE.test(email.value.trim())) fieldError(email, 'Enter your email address, like name@example.com.');
    if (pw.value.length < MIN_PASSWORD) fieldError(pw, `Use at least ${MIN_PASSWORD} characters.`);
    if (terms && !terms.checked) fieldError(terms, 'Tick this box to agree to the Terms and confirm you have read the Privacy notice.');
    const bad = e.currentTarget.querySelector('[aria-invalid="true"]');
    if (bad) { bad.focus(); return; }
    const r = await busy($('signup-submit'), () => signUp(email.value, pw.value, gate.group));
    status(r.message, r.ok ? 'success' : 'error');
    if (r.ok) { pw.value = ''; statusEl?.focus?.(); }
  });

  // ---------- Google ----------
  $('google-btn')?.addEventListener('click', async () => {
    if (gateState()?.status !== 'ok') { applyGate(); status(MESSAGES.ageFirst, 'error'); $('birth-month')?.focus(); return; }
    status('');
    const r = await busy($('google-btn'), () => continueWithGoogle(next));
    if (!r.ok) status(r.message, 'error');
  });

  // ---------- signed in ----------
  $('logout-btn')?.addEventListener('click', async () => {
    const r = await logOut();
    show($('signed-in'), false);
    showSignedOut('login');
    status(r.message, 'info');
  });

  function showSignedOut(mode) {
    finishing = false;
    show($('auth-tabs'), true);
    show($('google-section'), true);
    setMode(mode);
    applyGate();
  }

  async function afterSignedIn() {
    const profile = await myProfile();
    if (!profile) { showSignedOut('login'); return; }
    if (gateState()?.status === 'blocked') {
      if (!profile.age_group) await removeUnderageAccount(); else await logOut();
      applyGate();
      return;
    }
    if (!profile.age_group) {
      const gate = gateState();
      if (gate?.status === 'ok') { finishing = true; await finishWithGroup(gate.group); return; }
      // Ask the age question before anything else.
      finishing = true;
      ['auth-tabs', 'panel-login', 'panel-signup', 'google-section', 'signed-in']
        .forEach((id) => show($(id), false));
      show($('age-section'), true); show($('age-form'), true); show($('age-done'), false);
      status('One more step: please answer "When were you born?" to continue.', 'info');
      $('birth-month')?.focus();
      return;
    }
    if (hasNext) { window.location.replace(next); return; }
    ['auth-tabs', 'panel-login', 'panel-signup', 'google-section', 'age-section']
      .forEach((id) => show($(id), false));
    const session = await getSession();
    const emailEl = $('signed-in-email');
    if (emailEl) emailEl.textContent = session?.user?.email || '';
    const link = $('continue-link');
    if (link) link.setAttribute('href', next);
    show($('signed-in'), true);
  }

  // ---------- start ----------
  (async () => {
    const mode = ['login', 'signup', 'forgot'].includes(params.get('mode')) ? params.get('mode') : 'login';
    showSignedOut(mode);
    if (!isConfigured()) {
      status(MESSAGES.notConfigured, 'error');
      ['login-submit', 'signup-submit', 'forgot-submit', 'google-btn', 'age-continue']
        .forEach((id) => { const b = $(id); if (b) b.disabled = true; });
      return;
    }
    if (params.get('confirmed') === '1') status('Thanks, your email is confirmed. You can log in now.', 'success');
    if (params.has('error') || params.has('error_description')) {
      status('Sign-in did not finish. Please try again.', 'error'); // never echo the raw text
    }
    // Remove one-time params from the address bar (keep next/mode).
    const clean = new URL(window.location.href);
    ['confirmed', 'error', 'error_code', 'error_description'].forEach((k) => clean.searchParams.delete(k));
    window.history.replaceState(window.history.state, '', clean.toString());

    const session = await getSession(); // waits for any Google / confirmation code exchange
    if (session) await afterSignedIn();
  })();
}

/** Fill the month and year selects; "Select" stays first and selected (no default answer). */
export function fillBirthSelects(month, year, now = new Date()) {
  if (month && month.options.length <= 1) {
    const fmt = new Intl.DateTimeFormat('en', { month: 'long' });
    for (let m = 1; m <= 12; m++) month.add(new Option(fmt.format(new Date(2000, m - 1, 1)), String(m)));
  }
  if (year && year.options.length <= 1) {
    const cy = now.getFullYear();
    for (let y = cy; y >= cy - 110; y--) year.add(new Option(String(y), String(y)));
  }
  if (month) month.value = '';
  if (year) year.value = '';
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLoginPage);
  else initLoginPage();
}

export { PATHS };
