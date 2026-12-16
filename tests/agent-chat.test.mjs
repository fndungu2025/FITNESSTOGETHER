import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { handleChat, BETAS, TOOLS, validateMessages } from '../netlify/functions/agent-chat.mjs';
import { listAgents } from '../netlify/functions/agents-list.mjs';
import agentsListHandler from '../netlify/functions/agents-list.mjs';
import { requireRole } from '../netlify/functions/_shared/require-role.mjs';
import { startMockServices, TOKENS, bearer, sseMessage, readEvents } from './helpers/mock-services.mjs';

let mock;
before(async () => { mock = await startMockServices(); });
after(async () => { await mock.close(); });

const AGENTS = {
  'tech-lead': {
    name: 'tech-lead',
    model: 'claude-opus-5-5',
    instructions: 'You are the Tech Lead.',
    knowledgeText: [{ path: '.claude/agent-memory/tech-lead/MEMORY.md', text: 'memory text', truncated: false }],
  },
};

const deps = (over = {}) => ({
  env: mock.env,
  agents: AGENTS,
  role: (req, opts) => requireRole(req, { ...opts, env: mock.env }),
  ...over,
});

function post(body, token = TOKENS.admin) {
  return new Request('http://localhost/.netlify/functions/agent-chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? bearer(token) : {}) },
    body: JSON.stringify(body),
  });
}
const chat = (text = 'Hello') => ({ agent: 'tech-lead', messages: [{ role: 'user', content: text }] });

test('requires super_admin before anything else', async () => {
  assert.equal((await handleChat(post(chat(), null), deps())).status, 401);
  assert.equal((await handleChat(post(chat(), TOKENS.user), deps())).status, 403);
  assert.equal(mock.state.anthropicRequests.length, 0);
});

test('validates agent and messages with JSON errors', async () => {
  let res = await handleChat(post({ ...chat(), agent: 'nobody' }), deps());
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  res = await handleChat(post({ agent: 'tech-lead', messages: [{ role: 'assistant', content: 'hi' }] }), deps());
  assert.equal(res.status, 400);
  res = await handleChat(post({ ...chat(), base: 'main' }), deps());
  assert.equal(res.status, 400);
  assert.equal(validateMessages([{ role: 'system', content: 'x' }]).ok, false);
  assert.equal(validateMessages([{ role: 'user', content: 'x'.repeat(20_001) }]).ok, false);
});

test('streams text and sends the request the brief requires', async () => {
  mock.state.anthropicScript.push(sseMessage([{ type: 'text', text: 'Hello from the tech lead.' }], 'end_turn'));
  const res = await handleChat(post(chat()), deps());
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /application\/x-ndjson/);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const events = await readEvents(res);
  assert.equal(events[0].type, 'start');
  assert.equal(events.filter((e) => e.type === 'text').map((e) => e.text).join(''), 'Hello from the tech lead.');
  assert.deepEqual(events.at(-1), { type: 'done', stop_reason: 'end_turn', model: 'claude-opus-5-5' });

  const { headers, body } = mock.state.anthropicRequests.at(-1);
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.stream, true);
  assert.deepEqual(body.output_config, { effort: 'medium' });
  assert.equal(body.fallbacks, 'default');
  assert.match(headers['anthropic-beta'], new RegExp(BETAS[0]));
  assert.deepEqual(body.tool_choice, { type: 'auto' });
  for (const banned of ['temperature', 'top_p', 'thinking', 'betas']) assert.equal(banned in body, false, banned);
  // The SDK sends the key as x-api-key or Authorization: Bearer depending on version.
  assert.ok(headers['x-api-key'] === 'sk-ant-test' || headers.authorization === 'Bearer sk-ant-test');
  const propose = body.tools.find((t) => t.name === 'propose_change');
  assert.equal(propose.strict, true);
  assert.match(body.system[0].text, /You are the Tech Lead/);
  assert.match(body.system[0].text, /propose_change/);
  assert.match(body.system[1].text, /memory text/);
});

test('read_file then propose_change yields a proposal with before/after and baseSha', async () => {
  const before = mock.state.anthropicRequests.length;
  mock.state.anthropicScript.push(sseMessage([
    { type: 'text', text: 'Let me look.' },
    { type: 'tool_use', id: 'toolu_1', name: 'read_file', input: { path: 'src/app.js' } },
  ], 'tool_use'));
  mock.state.anthropicScript.push(sseMessage([
    { type: 'text', text: 'Here is the change.' },
    {
      type: 'tool_use', id: 'toolu_2', name: 'propose_change',
      input: { summary: 'Log 3 instead', files: [{ path: 'src/app.js', content: 'console.log(3);\n' }, { path: 'docs/x.md', content: 'new' }] },
    },
  ], 'tool_use'));
  const res = await handleChat(post(chat('Change the log')), deps());
  const events = await readEvents(res);

  // Second API call carried the file text as a tool_result.
  const second = mock.state.anthropicRequests[before + 1].body;
  const toolResult = second.messages.at(-1).content[0];
  assert.equal(toolResult.type, 'tool_result');
  assert.equal(toolResult.tool_use_id, 'toolu_1');
  assert.equal(toolResult.content, mock.state.files['src/app.js']);

  const p = events.find((e) => e.type === 'proposal').proposal;
  assert.match(p.id, /^[\w-]{8,64}$/);
  assert.equal(p.agent, 'tech-lead');
  assert.equal(p.summary, 'Log 3 instead');
  assert.equal(p.baseSha, mock.state.head);
  assert.deepEqual(p.files, [
    { path: 'src/app.js', before: mock.state.files['src/app.js'], after: 'console.log(3);\n' },
    { path: 'docs/x.md', before: null, after: 'new' },
  ]);
  assert.equal(events.at(-1).type, 'done');
  assert.equal(events.at(-1).stop_reason, 'tool_use');
  assert.equal(mock.state.anthropicRequests.length, before + 2, 'a proposal ends the turn');
});

test('a proposal with an unsafe path is rejected, not shown', async () => {
  mock.state.anthropicScript.push(sseMessage([
    { type: 'tool_use', id: 'toolu_3', name: 'propose_change', input: { summary: 'x', files: [{ path: '.github/workflows/x.yml', content: 'x' }] } },
  ], 'tool_use'));
  const events = await readEvents(await handleChat(post(chat()), deps()));
  assert.equal(events.some((e) => e.type === 'proposal'), false);
  const err = events.find((e) => e.type === 'error');
  assert.equal(err.status, 422);
});

test('refusal and max_tokens stop reasons are reported', async () => {
  mock.state.anthropicScript.push(sseMessage([], 'refusal'));
  let events = await readEvents(await handleChat(post(chat()), deps()));
  assert.ok(events.some((e) => e.type === 'refusal'));
  mock.state.anthropicScript.push(sseMessage([{ type: 'text', text: 'partial' }], 'max_tokens'));
  events = await readEvents(await handleChat(post(chat()), deps()));
  assert.ok(events.some((e) => e.type === 'notice' && /cut off/.test(e.message)));
});

test('typed API errors become a friendly error event (rate limit)', async () => {
  mock.state.anthropicScript.push({
    status: 429,
    headers: { 'retry-after': '0', 'x-should-retry': 'false' },
    body: { type: 'error', error: { type: 'rate_limit_error', message: 'slow down' } },
  });
  const events = await readEvents(await handleChat(post(chat()), deps()));
  const err = events.find((e) => e.type === 'error');
  assert.equal(err.status, 429);
  assert.match(err.error, /busy/);
  assert.equal(events.at(-1).type, 'done');
});

test('missing ANTHROPIC_API_KEY is a 500 JSON error', async () => {
  const res = await handleChat(post(chat()), deps({ env: { ...mock.env, ANTHROPIC_API_KEY: '' } }));
  assert.equal(res.status, 500);
});

test('tool definitions are strict and closed', () => {
  for (const t of TOOLS) {
    assert.equal(t.strict, true);
    assert.equal(t.input_schema.additionalProperties, false);
  }
});

test('agents-list returns metadata only and is guarded', async () => {
  const list = listAgents();
  assert.ok(list.length >= 18);
  for (const a of list) {
    assert.deepEqual(Object.keys(a).sort(), ['description', 'knowledge', 'model', 'name', 'personality']);
  }
  // Default handler uses process.env; without a token it must refuse.
  const prev = { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY };
  process.env.SUPABASE_URL = mock.env.SUPABASE_URL;
  process.env.SUPABASE_PUBLISHABLE_KEY = mock.env.SUPABASE_PUBLISHABLE_KEY;
  try {
    const noToken = await agentsListHandler(new Request('http://localhost/x'));
    assert.equal(noToken.status, 401);
    const user = await agentsListHandler(new Request('http://localhost/x', { headers: bearer(TOKENS.user) }));
    assert.equal(user.status, 403);
    const ok = await agentsListHandler(new Request('http://localhost/x', { headers: bearer(TOKENS.admin) }));
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get('cache-control'), 'no-store');
    assert.ok((await ok.json()).agents.length >= 18);
  } finally {
    if (prev.url === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = prev.url;
    if (prev.key === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY; else process.env.SUPABASE_PUBLISHABLE_KEY = prev.key;
  }
});
