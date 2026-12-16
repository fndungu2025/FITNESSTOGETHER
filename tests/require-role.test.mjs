// node --test tests/require-role.test.mjs  (Node 18+; no dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import { requireRole } from '../netlify/functions/_shared/require-role.mjs';

const env = { SUPABASE_URL: 'https://proj.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (claims = {}) => `${b64({ alg: 'ES256' })}.${b64({ sub: 'u1', aal: 'aal1', ...claims })}.sig`;
const req = (auth) => new Request('https://x/.netlify/functions/f', { headers: auth ? { authorization: auth } : {} });
function fakeFetch({ userOk = true, role = 'user', throwAuth = false } = {}) {
  const calls = [];
  const fn = async (url, opts) => {
    calls.push({ url, opts });
    if (url.endsWith('/auth/v1/user')) {
      if (throwAuth) throw new Error('down');
      return userOk ? Response.json({ id: 'u1' }) : new Response('{}', { status: 401 });
    }
    return Response.json(role ? [{ role }] : []);
  };
  fn.calls = calls; return fn;
}

test('500 when env is missing', async () => {
  const r = await requireRole(req(`Bearer ${jwt()}`), { env: {}, fetchImpl: fakeFetch() });
  assert.equal(r.response.status, 500);
});
test('401 without a bearer token', async () => {
  const r = await requireRole(req(), { env, fetchImpl: fakeFetch() });
  assert.equal(r.response.status, 401);
});
test('401 for a malformed token', async () => {
  const r = await requireRole(req('Bearer not-a-jwt'), { env, fetchImpl: fakeFetch() });
  assert.equal(r.response.status, 401);
});
test('401 when Supabase Auth rejects the token', async () => {
  const r = await requireRole(req(`Bearer ${jwt()}`), { env, fetchImpl: fakeFetch({ userOk: false }) });
  assert.equal(r.response.status, 401);
});
test('503 when Auth is unreachable', async () => {
  const r = await requireRole(req(`Bearer ${jwt()}`), { env, fetchImpl: fakeFetch({ throwAuth: true }) });
  assert.equal(r.response.status, 503);
});
test('403 for a normal user on a super_admin function', async () => {
  const r = await requireRole(req(`Bearer ${jwt()}`), { env, fetchImpl: fakeFetch({ role: 'user' }) });
  assert.equal(r.response.status, 403);
});
test('403 when no profile row comes back', async () => {
  const r = await requireRole(req(`Bearer ${jwt()}`), { env, fetchImpl: fakeFetch({ role: null }) });
  assert.equal(r.response.status, 403);
});
test('allows super_admin and sends only the publishable key', async () => {
  const f = fakeFetch({ role: 'super_admin' });
  const r = await requireRole(req(`Bearer ${jwt()}`), { env, fetchImpl: f });
  assert.equal(r.ok, true);
  for (const c of f.calls) {
    assert.equal(c.opts.headers.apikey, 'sb_publishable_test');
    assert.match(c.opts.headers.Authorization, /^Bearer /);
  }
  assert.match(f.calls[1].url, /profiles\?select=role&id=eq\.u1$/);
});
test('role "user" allows any signed-in account without a role lookup', async () => {
  const f = fakeFetch();
  const r = await requireRole(req(`Bearer ${jwt()}`), { role: 'user', env, fetchImpl: f });
  assert.equal(r.ok, true); assert.equal(f.calls.length, 1);
});
test('requireMfa blocks aal1 and allows aal2', async () => {
  const a = await requireRole(req(`Bearer ${jwt()}`), { requireMfa: true, env, fetchImpl: fakeFetch({ role: 'super_admin' }) });
  assert.equal(a.response.status, 403);
  const b = await requireRole(req(`Bearer ${jwt({ aal: 'aal2' })}`), { requireMfa: true, env, fetchImpl: fakeFetch({ role: 'super_admin' }) });
  assert.equal(b.ok, true);
});
