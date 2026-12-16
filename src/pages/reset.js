// /reset-password/ page logic. Owner: supabase-auth-engineer. HTML: tech-lead
// (reset-password/index.html). Styles: ux-accessibility-designer (src/styles).
//
// Flow: forgotPassword() emails a link -> Supabase verifies it and redirects here with ?code=
// (PKCE) -> supabase-js exchanges the code and emits PASSWORD_RECOVERY -> the person sets a new
// password with updateUser({ password }). The link works only in the browser that asked for it
// (PKCE keeps a verifier in that browser). Sources: auth-resetpasswordforemail,
// auth-onauthstatechange, auth-updateuser (docs/knowledge/supabase-auth/sources.md).
//
// REQUIRED HTML (ids). Hidden = start with the `hidden` attribute.
//   #reset-app                   wrapper; the script does nothing without it
//   #reset-status                role="status" aria-live="polite" (class .alert + .alert-error|.alert-success|.alert-info)
//   #reset-checking              "Checking your link..." text, visible at first
//   #reset-form        hidden    <form novalidate>: #new-password, #confirm-password (type=password,
//                                autocomplete="new-password", minlength="10"), #reset-submit
//   #reset-invalid     hidden    "link expired" panel with an <a href="/login/?mode=forgot">Ask for a new link</a>
//   #reset-done        hidden    success panel with an <a id="reset-continue" href="/agents/">Continue</a>
// Optional: <button type="button" data-toggle-password="new-password">Show password</button>
import {
  isConfigured, getSession, onAuthChange, setNewPassword, MESSAGES, PATHS,
} from '../lib/auth.js';

const $ = (id) => document.getElementById(id);
const show = (el, on = true) => { if (el) el.hidden = !on; };
const MIN_PASSWORD = 10;

export function initResetPage() {
  if (!$('reset-app')) return;
  const statusEl = $('reset-status');
  function status(text, kind = 'info') {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.classList.add('alert');
    statusEl.classList.remove('alert-error', 'alert-success', 'alert-info');
    if (text) statusEl.classList.add(`alert-${kind}`);
    show(statusEl, Boolean(text));
  }
  function fieldError(input, text) {
    const id = `${input.id}-error`;
    let el = $(id);
    if (!text) { input.removeAttribute('aria-invalid'); el?.remove(); return; }
    if (!el) {
      el = document.createElement('p'); el.id = id; el.className = 'field-error';
      input.insertAdjacentElement('afterend', el);
    }
    el.textContent = text;
    input.setAttribute('aria-invalid', 'true');
    const d = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    d.add(id); input.setAttribute('aria-describedby', [...d].join(' '));
  }

  let ready = false;
  function showForm() {
    if (ready) return;
    ready = true;
    show($('reset-checking'), false);
    show($('reset-invalid'), false);
    show($('reset-form'), true);
    $('new-password')?.focus();
  }
  function showInvalid() {
    show($('reset-checking'), false);
    show($('reset-form'), false);
    show($('reset-invalid'), true);
    status(MESSAGES.recoveryMissing, 'error');
  }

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

  $('reset-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = $('new-password'); const again = $('confirm-password');
    fieldError(pw, ''); if (again) fieldError(again, ''); status('');
    if (pw.value.length < MIN_PASSWORD) { fieldError(pw, `Use at least ${MIN_PASSWORD} characters.`); pw.focus(); return; }
    if (again && again.value !== pw.value) { fieldError(again, 'The two passwords do not match.'); again.focus(); return; }
    const btn = $('reset-submit');
    if (btn) btn.disabled = true;
    const r = await setNewPassword(pw.value);
    if (btn) btn.disabled = false;
    if (!r.ok) { status(r.message, 'error'); if (r.message === MESSAGES.recoveryMissing) showInvalid(); return; }
    pw.value = ''; if (again) again.value = '';
    show($('reset-form'), false);
    show($('reset-done'), true);
    const cont = $('reset-continue');
    if (cont && !cont.getAttribute('href')) cont.setAttribute('href', PATHS.afterLogin);
    status(r.message, 'success');
  });

  (async () => {
    if (!isConfigured()) { status(MESSAGES.notConfigured, 'error'); show($('reset-checking'), false); return; }
    const params = new URLSearchParams(window.location.search);
    if (params.has('error') || params.has('error_description')) { showInvalid(); return; }
    onAuthChange((event) => { if (event === 'PASSWORD_RECOVERY') showForm(); });
    const session = await getSession(); // waits for the ?code= exchange to finish
    if (session) showForm(); else if (!ready) showInvalid();
  })();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initResetPage);
  else initResetPage();
}
