import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  parseAgentFile, resolveModel, firstParagraph, cap, buildAgents, DEFAULT_MODEL,
} from '../scripts/build-agents.mjs';

async function fixtureRepo() {
  const root = await mkdtemp(path.join(tmpdir(), 'ft-agents-'));
  const w = async (p, text) => {
    await mkdir(path.dirname(path.join(root, p)), { recursive: true });
    await writeFile(path.join(root, p), text);
  };
  await w('.claude/agents/alpha.md', `---
name: alpha
description: Alpha does things.
model: inherit
skills: alpha-skill
---

You are **Alpha**, a careful
reviewer of \`code\`.

Your knowledge folder is \`docs/knowledge/alpha-notes/\`.
`);
  await w('.claude/agents/beta.md', `---
name: beta
description: Beta.
model: claude-sonnet-4-6
---

# Heading first

Beta paragraph.
`);
  await w('.claude/agent-memory/alpha/MEMORY.md', '# Memory alpha\n');
  await w('.claude/skills/alpha-skill/SKILL.md', 'skill text');
  await w('docs/knowledge/alpha-notes/README.md', 'notes ' + 'x'.repeat(500));
  await w('docs/knowledge/alpha-notes/examples/a.mjs', 'export const a = 1;');
  await w('docs/owned.md', '# Doc\n\nOwner: alpha. Draft.\n');
  await w('docs/other.md', '# Doc\n\nOwner: alpha-team-lead.\n');  // must not match "alpha"
  await w('docs/beta-doc.md', '# Doc\n\nOwners: gamma (x), beta (y).\n');
  await w('docs/agent-brains.md', '# Agent brains\n\n## alpha\nThinks slowly.\n\n## beta\nThinks fast.\n');
  return root;
}

test('parseAgentFile splits front matter and body', () => {
  const { meta, body } = parseAgentFile('---\nname: x\nmodel: inherit\n---\n\nHello\n');
  assert.equal(meta.name, 'x');
  assert.equal(meta.model, 'inherit');
  assert.equal(body, 'Hello');
});

test('resolveModel maps inherit to claude-opus-5-5 and keeps explicit ids', () => {
  assert.equal(resolveModel('inherit'), 'claude-opus-5-5');
  assert.equal(resolveModel(undefined), DEFAULT_MODEL);
  assert.equal(resolveModel('claude-sonnet-4-6'), 'claude-sonnet-4-6');
});

test('firstParagraph skips headings and strips markdown', () => {
  assert.equal(firstParagraph('# T\n\nYou are **X**, a\n`y`.\n\nMore.'), 'You are X, a y.');
});

test('cap marks truncation', () => {
  assert.deepEqual(cap('abc', 5), { text: 'abc', truncated: false });
  const c = cap('abcdefgh', 3);
  assert.equal(c.truncated, true);
  assert.match(c.text, /^abc\n\n\[truncated: kept 3 of 8 characters\]$/);
});

test('buildAgents collects metadata and knowledge files', async () => {
  const root = await fixtureRepo();
  try {
    const { publicData, serverData } = await buildAgents({ root });
    assert.equal(publicData.agents.length, 2);
    const alpha = publicData.agents.find((a) => a.name === 'alpha');
    assert.equal(alpha.model, 'claude-opus-5-5');
    assert.equal(alpha.personality, 'You are Alpha, a careful reviewer of code.');
    assert.deepEqual(alpha.knowledge, [
      'docs/agent-brains.md#alpha',
      '.claude/agent-memory/alpha/MEMORY.md',
      'docs/knowledge/alpha-notes/README.md',
      'docs/knowledge/alpha-notes/examples/a.mjs',
      '.claude/skills/alpha-skill/SKILL.md',
      'docs/owned.md',
    ]);
    const beta = publicData.agents.find((a) => a.name === 'beta');
    assert.equal(beta.model, 'claude-sonnet-4-6');
    assert.equal(beta.personality, 'Beta paragraph.');
    assert.deepEqual(beta.knowledge, ['docs/agent-brains.md#beta', 'docs/beta-doc.md']);

    // Public file has no instructions or knowledge text; server bundle has both.
    assert.equal('instructions' in alpha, false);
    const srv = serverData.agents.alpha;
    assert.match(srv.instructions, /Your knowledge folder/);
    assert.equal(srv.knowledgeText.find((k) => k.path === 'docs/owned.md').text.includes('Owner: alpha'), true);
    assert.match(srv.knowledgeText[0].text, /Thinks slowly/);
    assert.doesNotMatch(srv.knowledgeText[0].text, /Thinks fast/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('buildAgents enforces per-file and per-agent caps and records notes', async () => {
  const root = await fixtureRepo();
  try {
    const { serverData, notes } = await buildAgents({ root, caps: { perFile: 100, perAgent: 150, total: 10_000 } });
    const k = serverData.agents.alpha.knowledgeText;
    const readme = k.find((x) => x.path === 'docs/knowledge/alpha-notes/README.md');
    assert.equal(readme.truncated, true);
    assert.ok(k.some((x) => x.omitted), 'files past the per-agent cap are omitted');
    assert.ok(notes.some((n) => n.startsWith('alpha: truncated')));
    assert.deepEqual(serverData.truncation, notes);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('the real repo builds: every agent has a model, personality and its memory file', async () => {
  const root = path.resolve(import.meta.dirname, '..');
  const { publicData, serverData } = await buildAgents({ root });
  assert.ok(publicData.agents.length >= 18);
  for (const a of publicData.agents) {
    assert.ok(a.model.startsWith('claude-'), a.name);
    assert.ok(a.personality.length > 20, a.name);
    assert.ok(a.knowledge.includes(`.claude/agent-memory/${a.name}/MEMORY.md`), a.name);
  }
  assert.ok(JSON.stringify(serverData).length < 2_500_000, 'server bundle stays small');
});
