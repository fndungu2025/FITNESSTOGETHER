// Agent Console (owner: tech-lead). Spec: docs/design/app-ui.md section 12; function
// shapes: netlify/functions/agent-chat.mjs and agent-approve.mjs. Notice text:
// docs/legal/app-copy.md section 5.
// Access: ensureAgeGroup() first, then myRole(). Hiding the page is cosmetic; every
// function re-checks the token and super_admin role on every request (D-007).
// Nothing here reads user tables or sends user data to Anthropic; only what the owner types.
import {
  isConfigured, getSession, ensureAgeGroup, myRole, authFetch, AuthRequiredError,
} from '../lib/auth.js';
import { h, $, sr, announce, focusEl, confirmDialog } from '../app/dom.js';
import { renderMarkdown } from '../app/markdown.js';
import { renderDiff, diffStats } from '../app/diffview.js';

const root = $('#console');
const MAX_HISTORY = 40;

/* ---------- small helpers ---------- */
const displayName = (name) => {
  const s = name.replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

function setBusy(on) { root.setAttribute('aria-busy', String(on)); }

function consoleNotice() {
  return h('div', { class: 'notice notice--warning' },
    h('p', { class: 'notice__title' }, 'Owner-only tool.'),
    h('p', {}, 'Messages you type here, and the project files an agent uses to answer, are sent to Anthropic\'s API to generate replies. Do not paste personal data about app users, passwords, API keys or other secrets. Proposed code changes are committed to GitHub only when you click Approve; review every diff first.'));
}

function stateCard(title, text, link) {
  const h1 = h('h1', { tabindex: '-1' }, title);
  const card = h('div', { class: 'not-authorised card stack' }, h1, h('p', {}, text), link);
  $('#main .container').replaceChildren(card);
  focusEl(h1);
  document.title = `${title} - FitnessTogether`;
}

const signedOut = () => stateCard('Sign in to continue', 'The Agent Console is for the site owner.',
  h('a', { class: 'btn btn--primary', href: '/login/?next=/agents/' }, 'Sign in'));
const notOwner = () => stateCard('This page is for the site owner only',
  "You're signed in, but this account can't use the Agent Console.",
  h('a', { href: '/' }, 'Back to the finder'));

/* ---------- state ---------- */
let agents = [];
let current = null;          // agent name
const chats = new Map();     // name -> { history: [{role, content}], log: Element, draft: string }
let streaming = null;        // AbortController while a reply streams
let els = {};

/* ---------- start ---------- */
async function start() {
  if (!isConfigured()) {
    stateCard('Sign-in is not set up', 'This site is missing its Supabase settings. See the setup guide.',
      h('a', { class: 'btn btn--primary', href: '/guide/' }, 'Open the setup guide'));
    return;
  }
  const session = await getSession();
  if (!session) { signedOut(); return; }
  if (!(await ensureAgeGroup())) return; // redirects to the age question when needed
  if ((await myRole()) !== 'super_admin') { notOwner(); return; }
  buildShell();
  await loadAgents();
}

function buildShell() {
  setBusy(false);
  document.title = 'Agent Console - FitnessTogether';
  const h1 = h('h1', { tabindex: '-1' }, 'Agent Console');
  const search = h('input', { class: 'input', id: 'agent-search', type: 'search', autocomplete: 'off' });
  const list = h('ul', { class: 'agent-list', 'aria-busy': 'true' },
    [1, 2, 3].map(() => h('li', {}, h('div', { class: 'card skeleton', 'aria-hidden': 'true' }))));
  const listCol = h('div', { class: 'console__list stack' },
    h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'agent-search' }, 'Search agents'), search),
    h('div', { id: 'agent-list-status' }), list);
  const chat = h('section', { class: 'chat', 'aria-labelledby': 'chat-title' },
    h('h2', { id: 'chat-title', tabindex: '-1' }, 'Pick an agent to chat with'),
    h('p', {}, 'Choose an agent from the list. Each one answers with its own instructions, knowledge files and model.'));
  const adminLinks = h('p', {}, 'Owner pages: ', h('a', { href: '/guide/' }, 'Setup guide'), ' · ', h('a', { href: '/resources/' }, 'Resources'));
  const top = h('div', { class: 'stack' }, h1, adminLinks, consoleNotice());
  root.replaceChildren(listCol, chat);
  root.before(top);
  root.querySelector('#console-loading')?.remove();
  els = { h1, search, list, listCol, chat };
  search.addEventListener('input', renderList);
  focusEl(h1);
}

async function loadAgents() {
  const status = $('#agent-list-status');
  status.replaceChildren();
  els.list.setAttribute('aria-busy', 'true');
  let res;
  try {
    res = await authFetch('/.netlify/functions/agents-list');
  } catch (e) {
    if (e instanceof AuthRequiredError) { signedOut(); return; }
    res = null;
  }
  if (res && res.status === 401) { signedOut(); return; }
  if (res && res.status === 403) { notOwner(); return; }
  if (!res || !res.ok) {
    els.list.replaceChildren();
    els.list.removeAttribute('aria-busy');
    status.append(h('div', { class: 'notice notice--error stack' }, h('p', {}, "We couldn't load the agent list."),
      h('button', { class: 'btn btn--secondary', type: 'button', onclick: loadAgents }, 'Try again')));
    return;
  }
  agents = (await res.json()).agents || [];
  els.list.removeAttribute('aria-busy');
  renderList();
}

function renderList() {
  const q = els.search.value.trim().toLowerCase();
  const shown = agents.filter((a) => !q || `${a.name} ${a.description}`.toLowerCase().includes(q));
  els.list.replaceChildren(...shown.map(agentCard));
  if (!shown.length) els.list.append(h('li', { class: 'empty-state' }, `No agents match "${els.search.value.trim()}".`));
  if (q) announce(`${shown.length} ${shown.length === 1 ? 'agent' : 'agents'} shown`);
}

function knowledgeTags(paths) {
  const folders = new Set();
  for (const p of paths) {
    const m = p.match(/^docs\/knowledge\/([^/]+)\//);
    if (m) folders.add(`${m[1]}/`);
  }
  const tags = [...folders];
  tags.push(`${paths.length} ${paths.length === 1 ? 'file' : 'files'}`);
  return tags;
}

function agentCard(a) {
  const id = `a-${a.name}-name`;
  const active = a.name === current;
  const btn = h('button', { class: 'btn btn--secondary btn--block agent-card__chat', type: 'button', 'aria-pressed': String(active) },
    active ? 'Chatting' : 'Chat', sr(` with ${displayName(a.name)}`));
  btn.addEventListener('click', () => selectAgent(a.name));
  const knowledge = h('details', {}, h('summary', {}, 'Show files'),
    h('ul', {}, a.knowledge.map((k) => h('li', {}, h('code', {}, k)))));
  return h('li', {}, h('article', { class: `agent-card${active ? ' agent-card--active' : ''}`, 'aria-labelledby': id },
    h('h2', { class: 'agent-card__name', id }, displayName(a.name)),
    h('dl', { class: 'agent-card__facts' },
      h('div', {}, h('dt', {}, 'Model'), h('dd', { class: 'agent-card__model' }, a.model)),
      h('div', {}, h('dt', {}, 'Personality'), h('dd', {}, a.personality)),
      h('div', {}, h('dt', {}, 'Knowledge'), h('dd', {},
        h('ul', { class: 'tag-list' }, knowledgeTags(a.knowledge).map((t) => h('li', { class: 'tag' }, t))), knowledge))),
    btn));
}

/* ---------- chat ---------- */
function chatFor(name) {
  if (!chats.has(name)) {
    const log = h('div', { class: 'chat__log', role: 'log', 'aria-labelledby': 'chat-title', tabindex: '0' },
      h('div', { class: 'empty-state' },
        `Ask ${displayName(name)} anything about their area. They can also propose code changes for you to approve.`));
    chats.set(name, { history: [], log, draft: '' });
  }
  return chats.get(name);
}

function selectAgent(name) {
  if (streaming) return; // keep one reply at a time
  if (current) chatFor(current).draft = $('#chat-input')?.value || '';
  current = name;
  renderList();
  const c = chatFor(name);
  const label = displayName(name);
  const title = h('h2', { id: 'chat-title', tabindex: '-1' }, `Chat with ${label}`);
  const input = h('textarea', { id: 'chat-input', class: 'input chat__input', rows: '3', 'aria-describedby': 'chat-hint' });
  input.value = c.draft;
  const send = h('button', { class: 'btn btn--primary', type: 'submit' }, 'Send');
  const stop = h('button', { class: 'btn btn--ghost chat__stop', type: 'button', hidden: true }, 'Stop');
  const jump = h('button', { class: 'btn btn--ghost chat__jump', type: 'button', hidden: true }, 'Jump to latest');
  const sessionNote = h('div', { id: 'session-note' });
  const formEl = h('form', { class: 'chat__form stack' },
    h('label', { class: 'field__label', for: 'chat-input' }, `Message to ${label}`), input,
    h('p', { class: 'field__hint', id: 'chat-hint' }, 'Enter for a new line. Press Send or Ctrl+Enter to send.'),
    h('div', { class: 'cluster' }, send, stop));
  const chat = h('section', { class: 'chat', 'aria-labelledby': 'chat-title' }, title, c.log, jump, sessionNote, formEl);
  els.chat.replaceWith(chat);
  els.chat = chat;
  els.send = send; els.stop = stop; els.input = input; els.jump = jump;

  c.log.addEventListener('scroll', () => { if (nearBottom(c.log)) jump.hidden = true; });
  jump.addEventListener('click', () => { c.log.scrollTop = c.log.scrollHeight; jump.hidden = true; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); formEl.requestSubmit(); }
  });
  stop.addEventListener('click', () => streaming?.abort());
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text && !streaming) sendMessage(text);
  });
  focusEl(title);
}

function nearBottom(el) { return el.scrollHeight - el.scrollTop - el.clientHeight < 40; }

function addMsg(log, who, kind, bodyNode) {
  log.querySelector('.empty-state')?.remove();
  const body = h('div', { class: 'chat-msg__body' }, bodyNode);
  const msg = h('div', { class: `chat-msg chat-msg--${kind}` }, h('p', { class: 'chat-msg__who' }, who), body);
  const stick = nearBottom(log);
  log.append(msg);
  if (stick) log.scrollTop = log.scrollHeight;
  return { msg, body };
}

function trimmedHistory(history) {
  let msgs = history.slice(-MAX_HISTORY);
  while (msgs.length && msgs[0].role !== 'user') msgs = msgs.slice(1);
  return msgs;
}

async function sendMessage(text, { agent = current } = {}) {
  const c = chatFor(agent);
  const label = displayName(agent);
  addMsg(c.log, 'You', 'user', text);
  c.history.push({ role: 'user', content: text });
  els.input.value = '';
  c.draft = '';
  $('#session-note')?.replaceChildren();

  const { msg, body } = addMsg(c.log, label, 'agent', '');
  msg.setAttribute('aria-busy', 'true');
  c.log.setAttribute('aria-busy', 'true');
  announce(`${label} is replying…`);
  els.send.setAttribute('aria-busy', 'true');
  els.send.disabled = true;
  els.send.textContent = 'Sending…';
  els.stop.hidden = false;

  streaming = new AbortController();
  let text_ = '';
  const proposals = [];
  let gotDone = false;
  let failed = null;
  let notice = null;
  let refused = false;

  const onEvent = (ev) => {
    switch (ev.type) {
      case 'text':
        text_ += ev.text;
        body.textContent = text_;
        if (nearBottom(c.log)) c.log.scrollTop = c.log.scrollHeight; else els.jump.hidden = false;
        break;
      case 'tool':
        announce(ev.name === 'read_file' ? `${label} is reading ${ev.path || 'a file'}` : `${label} is preparing a change`);
        break;
      case 'proposal': proposals.push(ev.proposal); break;
      case 'notice': notice = ev.message; break;
      case 'refusal': refused = true; break;
      case 'error': failed = ev; break;
      case 'done': gotDone = true; break;
      default: break;
    }
  };

  try {
    const res = await authFetch('/.netlify/functions/agent-chat', {
      method: 'POST',
      body: JSON.stringify({ agent, messages: trimmedHistory(c.history) }),
      signal: streaming.signal,
    });
    if (res.status === 401) throw new AuthRequiredError();
    if (res.status === 403) { notOwner(); return; }
    if (!res.ok || !res.body) {
      const j = await res.json().catch(() => ({}));
      failed = { status: res.status, error: j.error };
    } else {
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (line) { try { onEvent(JSON.parse(line)); } catch { /* skip a bad line */ } }
        }
      }
      if (!gotDone && !failed) notice = 'This reply was cut off.';
    }
  } catch (e) {
    if (e instanceof AuthRequiredError) {
      failed = { status: 401 };
    } else if (e?.name === 'AbortError') {
      notice = 'You stopped this reply.';
    } else {
      failed = { status: 0 };
    }
  } finally {
    streaming = null;
  }

  // Render the final reply.
  body.replaceChildren();
  if (text_) body.append(renderMarkdown(text_));
  if (refused) {
    msg.classList.add('chat-msg--error');
    body.append(h('p', {}, "The agent couldn't answer this request."));
  }
  if (notice) {
    const n = h('div', { class: 'notice notice--warning stack' }, h('p', {}, notice));
    if (/cut off|more time|file reads/.test(notice)) {
      n.append(h('button', { class: 'link-button', type: 'button', onclick: () => !streaming && sendMessage('Please continue.', { agent }) }, 'Ask it to continue'));
    }
    body.append(n);
  }
  if (failed) {
    msg.classList.add('chat-msg--error');
    if (failed.status === 401) {
      $('#session-note')?.replaceChildren(h('p', { class: 'notice notice--warning' },
        "You've been signed out. Sign in again to keep going. Your message is kept. ",
        h('a', { href: '/login/?next=/agents/' }, 'Sign in')));
    }
    const msgText = failed.status === 429 ? 'Too many requests right now. Wait a minute and try again.'
      : failed.status === 422 && failed.error ? failed.error
        : 'Something went wrong. Your message is kept; try again.';
    body.append(h('p', {}, msgText));
  }
  for (const p of proposals) body.append(proposalView(p, agent));

  // History: keep what the agent said plus a short marker for each proposal.
  const markers = proposals.map((p) => `[Proposed change ${p.id}: ${p.summary} (awaiting approval)]`);
  const content = [text_, ...markers].filter(Boolean).join('\n\n');
  if (content) c.history.push({ role: 'assistant', content });
  if (failed && !text_ && !proposals.length) {
    // Keep the draft so nothing is lost; remove the unanswered user turn from history.
    c.history.pop();
    els.input.value = text;
    c.draft = text;
  }

  msg.setAttribute('aria-busy', 'false');
  c.log.setAttribute('aria-busy', 'false');
  els.send.removeAttribute('aria-busy');
  els.send.disabled = false;
  els.send.textContent = 'Send';
  els.stop.hidden = true;
  announce(failed ? 'Reply failed' : 'Reply finished');
}

/* ---------- proposals ---------- */
function updateHistoryMarker(agent, id, text) {
  const c = chatFor(agent);
  for (const m of c.history) {
    if (m.role === 'assistant' && m.content.includes(`[Proposed change ${id}:`)) {
      m.content = m.content.replace(new RegExp(`(\\[Proposed change ${id}:[^\\]]*?)\\((awaiting approval|[^)]*)\\)\\]`), `$1(${text})]`);
    }
  }
}

function proposalView(p, agent) {
  const pid = `p-${p.id.slice(0, 8)}`;
  const status = h('p', { class: 'proposal__status', role: 'status' });
  const approve = h('button', { class: 'btn btn--primary', type: 'button' }, 'Approve and commit');
  const reject = h('button', { class: 'btn btn--secondary', type: 'button' }, 'Reject');
  const actions = h('div', { class: 'proposal__actions cluster' }, approve, reject);
  const diff = renderDiff(p.files, pid);
  const art = h('article', { class: 'proposal proposal--pending', 'aria-labelledby': `${pid}-title` },
    h('h3', { class: 'proposal__title', id: `${pid}-title` }, `Proposed change: ${p.summary.split('\n')[0].slice(0, 120)}`),
    h('p', { class: 'proposal__summary' }, p.summary),
    h('p', { class: 'proposal__stats' }, diffStats(p.files)),
    diff, actions, status);
  const setState = (s) => { art.className = `proposal proposal--${s}`; };

  reject.addEventListener('click', () => {
    setState('rejected');
    actions.hidden = true;
    diff.hidden = true;
    updateHistoryMarker(agent, p.id, 'rejected by the owner');
    const undo = h('button', { class: 'link-button', type: 'button' }, 'Undo');
    undo.addEventListener('click', () => {
      setState('pending'); actions.hidden = false; diff.hidden = false; status.replaceChildren();
      updateHistoryMarker(agent, p.id, 'awaiting approval');
      approve.focus();
    });
    status.replaceChildren('Rejected. Nothing was changed. ', undo);
  });

  approve.addEventListener('click', async () => {
    const n = p.files.length;
    const ok = await confirmDialog({
      title: 'Commit this change?',
      body: `This commits ${n} ${n === 1 ? 'file' : 'files'} to the main branch on GitHub. Netlify will then rebuild the live site in a few minutes.`,
      cancel: 'Cancel', confirm: 'Commit to GitHub', opener: approve,
    });
    if (!ok) return;
    setState('committing');
    approve.setAttribute('aria-busy', 'true');
    approve.disabled = true;
    approve.textContent = 'Committing…';
    reject.disabled = true;
    status.textContent = 'Committing…';
    let res = null;
    let body = {};
    try {
      res = await authFetch('/.netlify/functions/agent-approve', {
        method: 'POST',
        body: JSON.stringify({ id: p.id, agent: p.agent, summary: p.summary, baseSha: p.baseSha, files: p.files.map((f) => ({ path: f.path, after: f.after })) }),
      });
      body = await res.json().catch(() => ({}));
    } catch (e) {
      res = e instanceof AuthRequiredError ? { status: 401 } : null;
    }
    approve.removeAttribute('aria-busy');
    approve.disabled = false;
    approve.textContent = 'Approve and commit';
    reject.disabled = false;
    if (res?.status === 200) {
      setState('approved');
      actions.remove();
      updateHistoryMarker(agent, p.id, `approved and committed as ${String(body.commitSha).slice(0, 7)}`);
      status.replaceChildren('Committed. Netlify is rebuilding the site. ',
        body.commitUrl ? h('a', { href: body.commitUrl }, 'View the commit on GitHub') : null);
      announce('Committed. Netlify is rebuilding the site.');
    } else if (res?.status === 409) {
      setState('stale');
      actions.remove();
      updateHistoryMarker(agent, p.id, 'not committed: the code changed since');
      const again = h('button', { class: 'btn btn--secondary', type: 'button', onclick: () => !streaming && sendMessage('Please re-propose against the latest code.', { agent }) }, 'Ask again');
      status.replaceChildren(h('div', { class: 'notice notice--warning stack' },
        h('p', {}, "The code changed since this was proposed, so it wasn't committed. Ask the agent to propose it again."), again));
      announce("Not committed: the code changed since this was proposed.");
    } else if (res?.status === 422) {
      setState('blocked');
      actions.remove();
      const path = (body.error || '').split(':')[0];
      status.replaceChildren(h('p', { class: 'notice notice--error' },
        `This change touches a file the console is not allowed to change: ${path}. Nothing was committed.`));
    } else if (res?.status === 401) {
      setState('error');
      status.replaceChildren(h('p', { class: 'notice notice--warning' }, "You've been signed out. Sign in again, then press Approve again. ",
        h('a', { href: '/login/?next=/agents/' }, 'Sign in')));
    } else {
      setState('error');
      status.textContent = "We couldn't commit this. Nothing was changed. Try again.";
    }
  });
  return art;
}

start().catch(() => {
  stateCard('Something went wrong', "We couldn't open the Agent Console. Reload the page to try again.", h('a', { href: '/agents/' }, 'Reload'));
});
