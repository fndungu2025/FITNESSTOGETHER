// CI guard (docs/security.md): app code must never contain a secret key.
// Scans app source and config (not docs, which talk about these names on purpose).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const DIRS = ['src', 'netlify', 'scripts', 'public', 'agents', 'login', 'reset-password', 'guide', 'resources', 'how-it-works', 'privacy', 'terms'];
const ROOT_FILES = ['netlify.toml', 'package.json', 'vite.config.js', '.env.example', 'index.html', 'offline.html'];
// agents-data.json is generated from docs, which name these keys on purpose.
const SKIP = new Set(['node_modules', 'generated', 'dist', 'agents-data.json']);
const PATTERNS = [
  [/sb_secret_[A-Za-z0-9_-]{8,}/, 'Supabase secret key'],
  [/service_role/, 'Supabase service_role key or reference'],
  [/AIzaSy[A-Za-z0-9_-]{20,}/, 'Google API key'],
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'Anthropic API key'],
  [/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/, 'GitHub token'],
];

async function walk(dir, out) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (/\.(m?js|json|html|css|toml|webmanifest|txt|py|sh)$|^\.env/.test(e.name)) out.push(p);
  }
}

test('no secret keys in app code or config', async () => {
  const files = [];
  for (const d of DIRS) if (existsSync(path.join(root, d))) await walk(path.join(root, d), files);
  for (const f of ROOT_FILES) if (existsSync(path.join(root, f))) files.push(path.join(root, f));
  const hits = [];
  for (const f of files) {
    const text = await readFile(f, 'utf8');
    for (const [re, what] of PATTERNS) if (re.test(text)) hits.push(`${path.relative(root, f)}: ${what}`);
  }
  assert.deepEqual(hits, []);
});
