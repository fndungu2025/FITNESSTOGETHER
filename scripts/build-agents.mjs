#!/usr/bin/env node
// Build step for the Agent Console (owner: tech-lead).
// Reads .claude/agents/*.md and writes:
//   src/generated/agents.json                      public metadata (name, description, model,
//                                                  personality, knowledge file list)
//   netlify/functions/_shared/agents-data.json     server-only bundle: full instructions +
//                                                  knowledge text for agent-chat
// Both files are generated (git-ignored). Pages must NOT import src/generated/agents.json
// directly: fetch /.netlify/functions/agents-list instead so nothing ships to the public bundle.
// Only repo files written by the team are read (agent files, their memory, their knowledge
// folders, docs they own). Never user data (legal: docs/legal/app-copy.md section 5).

import { readFile, readdir, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_CAPS = {
  perFile: 40_000,      // characters kept from one knowledge file
  perAgent: 120_000,    // characters of knowledge text per agent
  total: 1_800_000,     // characters for the whole server bundle (Netlify function size)
};

const MODEL_ALIASES = {
  inherit: DEFAULT_MODEL,
  opus: DEFAULT_MODEL,
  sonnet: 'claude-sonnet-4-6',
  haiku: 'claude-haiku-4-5',
};

/** Split YAML-ish front matter (simple `key: value` lines) from the body. */
export function parseAgentFile(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text.trim() };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: m[2].trim() };
}

export function resolveModel(model) {
  if (!model) return DEFAULT_MODEL;
  return MODEL_ALIASES[model] ?? model;
}

/** First non-heading paragraph of the body, markdown emphasis removed. */
export function firstParagraph(body) {
  for (const block of body.split(/\r?\n\s*\r?\n/)) {
    const t = block.trim();
    if (!t || t.startsWith('#')) continue;
    return t.replace(/\s*\r?\n\s*/g, ' ').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`/g, '');
  }
  return '';
}

/** Cut text to `max` characters and say so. */
export function cap(text, max) {
  if (text.length <= max) return { text, truncated: false };
  return {
    text: `${text.slice(0, max)}\n\n[truncated: kept ${max} of ${text.length} characters]`,
    truncated: true,
  };
}

async function listMarkdown(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listMarkdown(p)));
    else if (/\.(md|mjs|js|sql|sh|json)$/.test(entry.name)) out.push(p);
  }
  return out.sort();
}

/** Section `## <name>` of docs/agent-brains.md, if present. */
function brainSection(brains, name) {
  if (!brains) return null;
  const re = new RegExp(`^## ${name.replace(/[-]/g, '\\-')}\\s*$`, 'm');
  const m = brains.match(re);
  if (!m) return null;
  const rest = brains.slice(m.index);
  const next = rest.slice(3).search(/^## /m);
  return next === -1 ? rest : rest.slice(0, next + 3);
}

/** Docs files whose header (first 15 lines) has an "Owner:"/"Owners:" line naming the agent. */
async function ownedDocs(root, name) {
  const files = (await listMarkdown(path.join(root, 'docs'))).filter((f) => f.endsWith('.md'));
  const owned = [];
  const re = new RegExp(`^\\W*Owners?\\W*:.*(?<![\\w-])${name}(?![\\w-])`, 'im');
  for (const f of files) {
    const head = (await readFile(f, 'utf8')).split(/\r?\n/).slice(0, 15).join('\n');
    if (re.test(head)) owned.push(f);
  }
  return owned;
}

export async function buildAgents({ root, caps = DEFAULT_CAPS } = {}) {
  const agentsDir = path.join(root, '.claude', 'agents');
  const names = (await readdir(agentsDir)).filter((f) => f.endsWith('.md')).sort();
  const brainsPath = path.join(root, 'docs', 'agent-brains.md');
  const brains = existsSync(brainsPath) ? await readFile(brainsPath, 'utf8') : null;
  const rel = (p) => path.relative(root, p).split(path.sep).join('/');

  const publicList = [];
  const serverAgents = {};
  const notes = [];
  let totalChars = 0;

  for (const file of names) {
    const raw = await readFile(path.join(agentsDir, file), 'utf8');
    const { meta, body } = parseAgentFile(raw);
    const name = meta.name || file.replace(/\.md$/, '');
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`bad agent name in ${file}: ${name}`);

    // Knowledge sources, in priority order (earlier ones survive the per-agent cap).
    const sources = [];
    const memory = path.join(root, '.claude', 'agent-memory', name, 'MEMORY.md');
    if (existsSync(memory)) sources.push(memory);
    const brain = brainSection(brains, name);
    for (const m of body.matchAll(/docs\/knowledge\/([a-z0-9-]+)\/?/g)) {
      const dir = path.join(root, 'docs', 'knowledge', m[1]);
      if (existsSync(dir) && (await stat(dir)).isDirectory()) {
        for (const f of await listMarkdown(dir)) if (!sources.includes(f)) sources.push(f);
      }
    }
    if (meta.skills) {
      for (const s of meta.skills.split(/[,\s]+/).filter(Boolean)) {
        const p = path.join(root, '.claude', 'skills', s, 'SKILL.md');
        if (existsSync(p) && !sources.includes(p)) sources.push(p);
      }
    }
    for (const f of await ownedDocs(root, name)) if (!sources.includes(f)) sources.push(f);

    const knowledge = [];
    let agentChars = 0;
    const add = (p, text) => {
      const room = Math.min(caps.perFile, caps.perAgent - agentChars, caps.total - totalChars);
      if (room <= 0) {
        knowledge.push({ path: p, text: '', truncated: true, omitted: true });
        notes.push(`${name}: omitted ${p} (cap reached)`);
        return;
      }
      const c = cap(text, room);
      if (c.truncated) notes.push(`${name}: truncated ${p} to ${room} characters`);
      knowledge.push({ path: p, text: c.text, truncated: c.truncated });
      agentChars += c.text.length;
      totalChars += c.text.length;
    };
    if (brain) add('docs/agent-brains.md#' + name, brain);
    for (const s of sources) add(rel(s), await readFile(s, 'utf8'));

    const instr = cap(body, caps.perFile * 2);
    totalChars += instr.text.length;
    if (instr.truncated) notes.push(`${name}: instructions truncated`);

    const entry = {
      name,
      description: meta.description || '',
      model: resolveModel(meta.model),
      personality: firstParagraph(body),
      knowledge: knowledge.map((k) => k.path),
    };
    publicList.push(entry);
    serverAgents[name] = { ...entry, instructions: instr.text, knowledgeText: knowledge };
  }

  return {
    publicData: { generatedAt: new Date().toISOString(), agents: publicList },
    serverData: {
      generatedAt: new Date().toISOString(),
      caps,
      totalChars,
      truncation: notes,
      agents: serverAgents,
    },
    notes,
  };
}

export async function writeOutputs(root, { publicData, serverData }) {
  const pub = path.join(root, 'src', 'generated', 'agents.json');
  const srv = path.join(root, 'netlify', 'functions', '_shared', 'agents-data.json');
  await mkdir(path.dirname(pub), { recursive: true });
  await mkdir(path.dirname(srv), { recursive: true });
  await writeFile(pub, JSON.stringify(publicData, null, 2) + '\n');
  await writeFile(srv, JSON.stringify(serverData) + '\n');
  return { pub, srv };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = await buildAgents({ root });
  const { pub, srv } = await writeOutputs(root, result);
  console.log(`build-agents: ${result.publicData.agents.length} agents, ` +
    `${result.serverData.totalChars} characters -> ${path.relative(root, pub)}, ${path.relative(root, srv)}`);
  for (const n of result.notes) console.log(`  note: ${n}`);
}
