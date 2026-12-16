// One local HTTP server that imitates the three outside services the Agent Console uses:
//   Supabase Auth + REST (for requireRole), the GitHub REST API, and the Anthropic Messages API (SSE).
// Not a test file itself (no .test. in the name).
import http from 'node:http';
import { createHash } from 'node:crypto';

export const TOKENS = {
  admin: 'header.admin.signature',
  user: 'header.user.signature',
};

const sha = (s) => createHash('sha1').update(String(s)).digest('hex');

export async function startMockServices() {
  const state = {
    repo: 'acme/fit',
    branch: 'main',
    head: sha('commit-0'),
    files: { 'README.md': '# Hello\n', 'src/app.js': 'console.log(1);\n' },
    commits: [],          // commits made through the API
    treeRequests: [],
    anthropicScript: [],  // queue of { events } or { status, body }
    anthropicRequests: [],
    githubRequests: [],
    refUpdateStatus: null, // force a status on PATCH ref (e.g. 422)
  };
  const commitTrees = { [state.head]: sha('tree-0') };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    let body = '';
    for await (const chunk of req) body += chunk;
    const send = (status, obj, headers = {}) => {
      res.writeHead(status, { 'content-type': 'application/json', ...headers });
      res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
    };

    // ---------- Supabase ----------
    if (url.pathname === '/auth/v1/user') {
      const auth = req.headers.authorization || '';
      if (auth === `Bearer ${TOKENS.admin}`) return send(200, { id: 'u-admin' });
      if (auth === `Bearer ${TOKENS.user}`) return send(200, { id: 'u-user' });
      return send(401, { msg: 'invalid' });
    }
    if (url.pathname === '/rest/v1/profiles') {
      const id = (url.searchParams.get('id') || '').replace(/^eq\./, '');
      return send(200, id === 'u-admin' ? [{ role: 'super_admin' }] : id === 'u-user' ? [{ role: 'user' }] : []);
    }

    // ---------- GitHub ----------
    const gh = url.pathname.match(/^\/repos\/([^/]+\/[^/]+)(\/.*)$/);
    if (gh) {
      state.githubRequests.push({ method: req.method, path: url.pathname + url.search, auth: req.headers.authorization });
      if (req.headers.authorization !== 'Bearer gh-test-token') return send(401, { message: 'Bad credentials' });
      const route = gh[2];
      if (req.method === 'GET' && route === `/git/ref/heads/${state.branch}`) {
        return send(200, { ref: `refs/heads/${state.branch}`, object: { sha: state.head, type: 'commit' } });
      }
      let m;
      if (req.method === 'GET' && (m = route.match(/^\/contents\/(.+)$/))) {
        const p = decodeURIComponent(m[1]);
        if (!(p in state.files)) return send(404, { message: 'Not Found' });
        res.writeHead(200, { 'content-type': 'text/plain' });
        return res.end(state.files[p]);
      }
      if (req.method === 'GET' && (m = route.match(/^\/git\/commits\/([0-9a-f]{40})$/))) {
        if (!commitTrees[m[1]]) return send(404, { message: 'Not Found' });
        return send(200, { sha: m[1], tree: { sha: commitTrees[m[1]] } });
      }
      if (req.method === 'POST' && route === '/git/trees') {
        const b = JSON.parse(body);
        state.treeRequests.push(b);
        return send(201, { sha: sha('tree-' + body) });
      }
      if (req.method === 'POST' && route === '/git/commits') {
        const b = JSON.parse(body);
        const c = sha('commit-' + body);
        commitTrees[c] = b.tree;
        state.pendingCommit = { sha: c, ...b };
        return send(201, { sha: c, html_url: `https://github.com/${state.repo}/commit/${c}` });
      }
      if (req.method === 'PATCH' && route === `/git/refs/heads/${state.branch}`) {
        if (state.refUpdateStatus) return send(state.refUpdateStatus, { message: 'Update is not a fast forward' });
        const b = JSON.parse(body);
        state.head = b.sha;
        const treeReq = state.treeRequests.at(-1);
        for (const t of treeReq.tree) state.files[t.path] = t.content;
        state.commits.push(state.pendingCommit);
        return send(200, { object: { sha: b.sha } });
      }
      return send(404, { message: 'Not Found (mock)' });
    }

    // ---------- Anthropic ----------
    if (url.pathname === '/v1/messages' && req.method === 'POST') {
      state.anthropicRequests.push({ headers: req.headers, body: JSON.parse(body) });
      const step = state.anthropicScript.shift();
      if (!step) return send(500, { type: 'error', error: { type: 'api_error', message: 'no script' } });
      if (step.status) return send(step.status, step.body, step.headers || {});
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
      for (const ev of step.events) res.write(`event: ${ev.type}\ndata: ${JSON.stringify(ev)}\n\n`);
      return res.end();
    }

    send(404, { error: 'mock: unknown route ' + url.pathname });
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    state,
    sha,
    env: {
      SUPABASE_URL: base,
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
      GITHUB_TOKEN: 'gh-test-token',
      GITHUB_REPO: state.repo,
      GITHUB_BRANCH: state.branch,
      GITHUB_API_URL: base,
      ANTHROPIC_API_KEY: 'sk-ant-test',
      ANTHROPIC_BASE_URL: base,
    },
    close: () => new Promise((r) => server.close(r)),
  };
}

// ---------- Builders for scripted Anthropic streams ----------
export function sseMessage(blocks, stopReason, model = 'claude-opus-5-5') {
  const events = [{
    type: 'message_start',
    message: { id: 'msg_test', type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 0 } },
  }];
  blocks.forEach((b, index) => {
    if (b.type === 'text') {
      events.push({ type: 'content_block_start', index, content_block: { type: 'text', text: '' } });
      for (const piece of b.text.match(/.{1,5}/gs) || []) {
        events.push({ type: 'content_block_delta', index, delta: { type: 'text_delta', text: piece } });
      }
    } else if (b.type === 'tool_use') {
      events.push({ type: 'content_block_start', index, content_block: { type: 'tool_use', id: b.id, name: b.name, input: {} } });
      events.push({ type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json: JSON.stringify(b.input) } });
    }
    events.push({ type: 'content_block_stop', index });
  });
  events.push({ type: 'message_delta', delta: { stop_reason: stopReason, stop_sequence: null }, usage: { output_tokens: 5 } });
  events.push({ type: 'message_stop' });
  return { events };
}

export function bearer(token) {
  return { authorization: `Bearer ${token}` };
}

/** Read an NDJSON Response into an array of events. */
export async function readEvents(res) {
  const text = await res.text();
  return text.split('\n').filter(Boolean).map((l) => JSON.parse(l));
}
