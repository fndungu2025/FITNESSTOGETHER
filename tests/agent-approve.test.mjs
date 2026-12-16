import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { handleApprove } from '../netlify/functions/agent-approve.mjs';
import { pathProblem, validateProposal } from '../netlify/functions/_shared/proposal.mjs';
import { requireRole } from '../netlify/functions/_shared/require-role.mjs';
import { startMockServices, TOKENS, bearer } from './helpers/mock-services.mjs';

let mock;
before(async () => { mock = await startMockServices(); });
after(async () => { await mock.close(); });

const deps = () => ({
  env: mock.env,
  role: (req, opts) => requireRole(req, { ...opts, env: mock.env }),
});

function post(body, token = TOKENS.admin, method = 'POST') {
  return new Request('http://localhost/.netlify/functions/agent-approve', {
    method,
    headers: { 'content-type': 'application/json', ...(token ? bearer(token) : {}) },
    body: method === 'GET' ? undefined : JSON.stringify(body),
  });
}

const proposal = (over = {}) => ({
  id: 'prop-12345678',
  agent: 'tech-lead',
  summary: 'Fix the greeting',
  baseSha: mock.state.head,
  files: [{ path: 'src/app.js', before: 'console.log(1);\n', after: 'console.log(2);\n' }],
  ...over,
});

test('rejects callers without a token (401) and non-super_admin users (403)', async () => {
  let res = await handleApprove(post(proposal(), null), deps());
  assert.equal(res.status, 401);
  res = await handleApprove(post(proposal(), TOKENS.user), deps());
  assert.equal(res.status, 403);
  assert.equal(mock.state.commits.length, 0);
});

test('only POST', async () => {
  const res = await handleApprove(post(null, TOKENS.admin, 'GET'), deps());
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('pathProblem rejects unsafe paths', () => {
  for (const p of [
    '../etc/passwd', 'a/../b', '/abs/path', '.git/config', 'x/.git/HEAD', '.github/workflows/ci.yml',
    '.env', 'config/.env.production', 'a\\b', 'node_modules/x/index.js', '.claude/settings.json',
    '.claude/settings.local.json', 'a//b', './a', '', 'C:/x', 'with space.md', '.netlify/state.json',
  ]) {
    assert.ok(pathProblem(p), `should reject ${JSON.stringify(p)}`);
  }
  for (const p of ['src/app.js', '.env.example', '.github/dependabot.yml', 'docs/a-b_c.md', '.claude/agents/tech-lead.md']) {
    assert.equal(pathProblem(p), null, `should allow ${p}`);
  }
});

test('validateProposal checks shape and size', () => {
  const base = { id: 'prop-12345678', summary: 's', baseSha: 'a'.repeat(40), files: [{ path: 'a.md', after: 'x' }] };
  assert.equal(validateProposal(base).ok, true);
  assert.equal(validateProposal({ ...base, baseSha: 'main' }).ok, false);
  assert.equal(validateProposal({ ...base, files: [] }).ok, false);
  assert.equal(validateProposal({ ...base, files: [{ path: 'a.md', after: 1 }] }).ok, false);
  assert.equal(validateProposal({ ...base, files: [{ path: 'a.md', after: 'x' }, { path: 'a.md', after: 'y' }] }).ok, false);
  const big = validateProposal({ ...base, files: [{ path: 'a.md', after: 'x'.repeat(200_001) }] });
  assert.equal(big.status, 413);
});

test('path traversal and .github/workflows are rejected with 422 and nothing is committed', async () => {
  for (const bad of ['../secrets.txt', '.github/workflows/deploy.yml', '.env', '.git/hooks/pre-commit']) {
    const res = await handleApprove(post(proposal({ files: [{ path: bad, after: 'x' }] })), deps());
    assert.equal(res.status, 422, bad);
    const body = await res.json();
    assert.match(body.error, /not allowed|segments|relative/);
  }
  assert.equal(mock.state.commits.length, 0);
  assert.equal(mock.state.treeRequests.length, 0);
});

test('stale baseSha returns 409 with the current head and commits nothing', async () => {
  const res = await handleApprove(post(proposal({ baseSha: 'b'.repeat(40) })), deps());
  assert.equal(res.status, 409);
  const body = await res.json();
  assert.equal(body.headSha, mock.state.head);
  assert.equal(mock.state.commits.length, 0);
});

test('a valid proposal is committed through the Git Data API on the branch', async () => {
  const oldHead = mock.state.head;
  const res = await handleApprove(post(proposal({
    files: [
      { path: 'src/app.js', after: 'console.log(2);\n' },
      { path: 'docs/new-file.md', after: '# New\n' },
    ],
  })), deps());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.branch, 'main');
  assert.match(body.commitSha, /^[0-9a-f]{40}$/);
  assert.equal(mock.state.head, body.commitSha);
  assert.equal(mock.state.files['src/app.js'], 'console.log(2);\n');
  assert.equal(mock.state.files['docs/new-file.md'], '# New\n');
  const commit = mock.state.commits.at(-1);
  assert.deepEqual(commit.parents, [oldHead]);
  assert.match(commit.message, /^Agent proposal: Fix the greeting/);
  assert.match(commit.message, /Proposed-by: tech-lead/);
  assert.doesNotMatch(commit.message, /u-admin/, 'no user id in the public commit');
  // Every GitHub call carried the server token.
  assert.ok(mock.state.githubRequests.every((r) => r.auth === 'Bearer gh-test-token'));
});

test('the old proposal is now stale (409)', async () => {
  const res = await handleApprove(post(proposal({ baseSha: mock.sha('commit-0') })), deps());
  assert.equal(res.status, 409);
});

test('branch moving during the commit (non-fast-forward) returns 409', async () => {
  mock.state.refUpdateStatus = 422;
  try {
    const res = await handleApprove(post(proposal({ baseSha: mock.state.head })), deps());
    assert.equal(res.status, 409);
  } finally {
    mock.state.refUpdateStatus = null;
  }
});

test('missing GitHub configuration is a 500 JSON error without secrets', async () => {
  const env = { ...mock.env, GITHUB_TOKEN: '' };
  const res = await handleApprove(post(proposal({ baseSha: mock.state.head })), { ...deps(), env });
  assert.equal(res.status, 500);
  const text = await res.text();
  assert.match(text, /not configured/);
  assert.doesNotMatch(text, /gh-test-token|header\.admin/);
});
