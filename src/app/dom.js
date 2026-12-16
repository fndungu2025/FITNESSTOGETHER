// Tiny DOM helpers (owner: tech-lead). Text is always set with textContent: no innerHTML
// with data, so catalogue, agent and model text can never inject markup.

/**
 * h('p', { class: 'x', hidden: true, onclick }, 'text', child)
 * Attributes: false/null/undefined are skipped, true sets an empty attribute,
 * on* functions become event listeners.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Hidden text read by screen readers only. */
export const sr = (text) => h('span', { class: 'visually-hidden' }, text);

/** Announce in the page's polite live region (#live). */
export function announce(text) {
  const live = document.getElementById('live');
  if (!live) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 50);
}

/** Move focus to an element (adds tabindex=-1 when it is not focusable). */
export function focusEl(el) {
  if (!el) return;
  if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|IFRAME)$/.test(el.tagName)) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: false });
}

/** Open a <dialog>, resolve with the value of the button pressed; focus returns to `opener`. */
export function confirmDialog({
  title, body, cancel, confirm, opener,
  cancelClass = 'btn btn--secondary', confirmClass = 'btn btn--primary',
}) {
  return new Promise((resolve) => {
    const titleId = `dlg-${Math.random().toString(36).slice(2, 8)}`;
    const cancelBtn = h('button', { class: cancelClass, type: 'button', value: 'cancel' }, cancel);
    const okBtn = h('button', { class: confirmClass, type: 'button', value: 'ok' }, confirm);
    const dlg = h('dialog', { class: 'dialog', 'aria-labelledby': titleId },
      h('h2', { class: 'dialog__title', id: titleId }, title),
      h('div', { class: 'dialog__body' }, ...(Array.isArray(body) ? body : [h('p', {}, body)])),
      h('div', { class: 'dialog__actions cluster' }, cancelBtn, okBtn));
    const done = (v) => { dlg.close(); dlg.remove(); if (opener) opener.focus(); resolve(v); };
    cancelBtn.addEventListener('click', () => done(false));
    okBtn.addEventListener('click', () => done(true));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); done(false); });
    document.body.append(dlg);
    dlg.showModal();
    cancelBtn.focus(); // the safe choice is focused first
  });
}
