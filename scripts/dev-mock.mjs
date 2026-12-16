#!/usr/bin/env node
// Local stand-in for Supabase, GitHub and the Anthropic API (owner: tech-lead), for QA and
// offline development. Never used in production. Start it, then run the site with the env
// printed below (see README "Run with mocks").
//
//   node scripts/dev-mock.mjs            # listens on 127.0.0.1:9999 (PORT to change)
//
// Accounts (password for both: "correct horse battery"):
//   owner@example.test  role super_admin, age group A40
//   user@example.test   role user,        age group A18
//   newgoogle@example.test role user, no age group (exercises the age question)
// Anthropic: replies with canned text. If your message contains "propose", the agent reads
// README.md and proposes a change to it; "unsafe" proposes a change to .github/workflows/x.yml;
// "refuse" returns a refusal; "long" returns max_tokens.
// GitHub: an in-memory repo; POST /__mock/advance moves the branch head (to test the 409 path).
import http from 'node:http';
import { createHash, randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 9999);
const PASSWORD = 'correct horse battery';
const USERS = {
  'owner@example.test': { id: '00000000-0000-4000-8000-000000000001', role: 'super_admin', age_group: 'A40' },
  'user@example.test': { id: '00000000-0000-4000-8000-000000000002', role: 'user', age_group: 'A18' },
  'newgoogle@example.test': { id: '00000000-0000-4000-8000-000000000003', role: 'user', age_group: null },
};
const sha = (s) => createHash('sha1').update(String(s)).digest('hex');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

const tokens = new Map(); // access token -> email
function issue(email) {
  const u = USERS[email];
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, email, exp, aal: 'aal1', role: 'authenticated' })}.${randomUUID().replace(/-/g, '')}`;
  tokens.set(token, email);
  return {
    access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: randomUUID(),
    user: { id: u.id, aud: 'authenticated', role: 'authenticated', email, app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T00:00:00Z' },
  };
}
const userFor = (req) => {
  const m = (req.headers.authorization || '').match(/^Bearer (.+)$/);
  const email = m && tokens.get(m[1]);
  return email ? { email, ...USERS[email] } : null;
};

const repo = {
  head: sha('commit-0'),
  trees: { [sha('commit-0')]: 'tree-0' },
  files: {
    'README.md': '# FitnessTogether\n\nMock repository for local testing.\n',
    'src/lib/rank.js': '// mock\nexport const x = 1;\n',
  },
  commits: [],
};

function sse(res, blocks, stop) {
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  const send = (ev) => res.write(`event: ${ev.type}\ndata: ${JSON.stringify(ev)}\n\n`);
  send({ type: 'message_start', message: { id: 'msg_mock', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } } });
  blocks.forEach((b, index) => {
    if (b.type === 'text') {
      send({ type: 'content_block_start', index, content_block: { type: 'text', text: '' } });
      for (const piece of b.text.match(/.{1,12}/gs) || []) send({ type: 'content_block_delta', index, delta: { type: 'text_delta', text: piece } });
    } else {
      send({ type: 'content_block_start', index, content_block: { type: 'tool_use', id: b.id, name: b.name, input: {} } });
      send({ type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json: JSON.stringify(b.input) } });
    }
    send({ type: 'content_block_stop', index });
  });
  send({ type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 5 } });
  send({ type: 'message_stop' });
  res.end();
}

function anthropic(body, res) {
  const last = body.messages.at(-1);
  const lastText = typeof last.content === 'string' ? last.content
    : last.content.map((c) => (c.type === 'tool_result' ? '__tool_result__' : c.text || '')).join(' ');
  const firstUser = [...body.messages].reverse().find((m) => typeof m.content === 'string')?.content || '';
  if (lastText.includes('__tool_result__')) {
    const current = repo.files['README.md'];
    return sse(res, [
      { type: 'text', text: 'I read README.md. Here is a **small** change:\n\n- adds one line\n- nothing else' },
      { type: 'tool_use', id: 'toolu_p', name: 'propose_change', input: { summary: 'Add a testing note to README.md', files: [{ path: 'README.md', content: `${current}\nTested locally with the mock services.\n` }] } },
    ], 'tool_use');
  }
  if (/unsafe/i.test(firstUser)) {
    return sse(res, [{ type: 'tool_use', id: 'toolu_u', name: 'propose_change', input: { summary: 'Edit CI', files: [{ path: '.github/workflows/x.yml', content: 'x' }] } }], 'tool_use');
  }
  if (/propose/i.test(lastText)) {
    return sse(res, [{ type: 'text', text: 'Let me read the file first.' }, { type: 'tool_use', id: 'toolu_r', name: 'read_file', input: { path: 'README.md' } }], 'tool_use');
  }
  if (/refuse/i.test(lastText)) return sse(res, [], 'refusal');
  if (/long/i.test(lastText)) return sse(res, [{ type: 'text', text: 'This is a long answer that stops part way' }], 'max_tokens');
  const agent = (body.system?.[0]?.text || '').match(/You are the \*\*([^*]+)\*\*/)?.[1] || 'agent';
  return sse(res, [{ type: 'text', text: `Hello from the mock ${agent}. You said: "${lastText.slice(0, 200)}".\n\nSay "propose" to see a code proposal.` }], 'end_turn');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let raw = '';
  for await (const c of req) raw += c;
  const body = raw ? (() => { try { return JSON.parse(raw); } catch { return {}; } })() : {};
  const send = (status, obj, headers = {}) => {
    res.writeHead(status, { 'content-type': 'application/json', ...headers });
    res.end(obj === undefined ? '' : JSON.stringify(obj));
  };
  const p = url.pathname;

  // ----- Supabase Auth -----
  if (p === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
    if (USERS[body.email] && body.password === PASSWORD) return send(200, issue(body.email));
    return send(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
  }
  if (p === '/auth/v1/token' && url.searchParams.get('grant_type') === 'refresh_token') {
    return send(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
  }
  if (p === '/auth/v1/user') {
    const u = userFor(req);
    return u ? send(200, { id: u.id, email: u.email, aud: 'authenticated', role: 'authenticated' }) : send(401, { msg: 'invalid JWT' });
  }
  if (p === '/auth/v1/logout') return send(204);
  if (p.startsWith('/auth/v1/')) return send(200, {});
  // ----- Supabase REST -----
  if (p === '/rest/v1/profiles') {
    const u = userFor(req);
    const id = (url.searchParams.get('id') || '').replace(/^eq\./, '');
    const rows = u && u.id === id ? [{ id: u.id, role: u.role, age_group: u.age_group }] : [];
    if ((req.headers.accept || '').includes('vnd.pgrst.object')) {
      return rows.length ? send(200, rows[0]) : send(406, { code: 'PGRST116', message: 'no rows' });
    }
    return send(200, rows);
  }
  if (p === '/rest/v1/rpc/set_my_age_group') {
    const u = userFor(req);
    if (!u) return send(401, {});
    USERS[u.email].age_group = body.p_age_group;
    return send(204);
  }
  if (p.startsWith('/rest/v1/rpc/')) return send(204);

  // ----- GitHub -----
  if (p === '/__mock/advance') { const c = sha(`external-${Date.now()}`); repo.trees[c] = `tree-${c}`; repo.head = c; return send(200, { head: c }); }
  const gh = p.match(/^\/repos\/[^/]+\/[^/]+(\/.*)$/);
  if (gh) {
    const r = gh[1];
    let m;
    if (req.method === 'GET' && /^\/git\/ref\/heads\//.test(r)) return send(200, { object: { sha: repo.head } });
    if (req.method === 'GET' && (m = r.match(/^\/contents\/(.+)$/))) {
      const f = decodeURIComponent(m[1]);
      if (!(f in repo.files)) return send(404, { message: 'Not Found' });
      res.writeHead(200, { 'content-type': 'text/plain' }); return res.end(repo.files[f]);
    }
    if (req.method === 'GET' && (m = r.match(/^\/git\/commits\/(\w+)$/))) return repo.trees[m[1]] ? send(200, { sha: m[1], tree: { sha: repo.trees[m[1]] } }) : send(404, {});
    if (req.method === 'POST' && r === '/git/trees') { repo.pendingTree = body; return send(201, { sha: sha(raw) }); }
    if (req.method === 'POST' && r === '/git/commits') { const c = sha(raw); repo.trees[c] = body.tree; repo.pending = { sha: c, ...body }; return send(201, { sha: c, html_url: `https://github.com/mock/repo/commit/${c}` }); }
    if (req.method === 'PATCH' && /^\/git\/refs\/heads\//.test(r)) {
      if (repo.pending?.parents?.[0] !== repo.head) return send(422, { message: 'Update is not a fast forward' });
      repo.head = body.sha;
      for (const t of repo.pendingTree.tree) repo.files[t.path] = t.content;
      repo.commits.push(repo.pending);
      console.log(`[mock github] committed ${body.sha.slice(0, 7)}: ${repo.pending.message.split('\n')[0]}`);
      return send(200, { object: { sha: body.sha } });
    }
    return send(404, { message: 'Not Found (mock)' });
  }

  // ----- Anthropic -----
  if (p === '/v1/messages' && req.method === 'POST') return anthropic(body, res);

  send(404, { error: `mock: no route ${p}` });
});

server.listen(PORT, '127.0.0.1', () => {
  const base = `http://127.0.0.1:${PORT}`;
  console.log(`Mock services on ${base}

Run the site against them (one line):
  MOCK_SERVICES_URL=${base} VITE_SUPABASE_URL=http://localhost:8888/mock-supabase VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_mock \\
  SUPABASE_URL=${base} SUPABASE_PUBLISHABLE_KEY=sb_publishable_mock ANTHROPIC_API_KEY=mock ANTHROPIC_BASE_URL=${base} \\
  GITHUB_TOKEN=mock GITHUB_REPO=mock/repo GITHUB_BRANCH=main GITHUB_API_URL=${base} npx netlify dev --offline

Sign in at http://localhost:8888/login/ as owner@example.test / "${PASSWORD}".`);
});
