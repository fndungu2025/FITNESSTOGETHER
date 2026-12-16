// CI guard (docs/security.md risk 2): every Netlify Function must call requireRole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const dir = path.resolve(import.meta.dirname, '..', 'netlify', 'functions');

test('every function imports and calls requireRole', async () => {
  const missing = [];
  for (const f of await readdir(dir)) {
    if (!/\.(m?js|ts)$/.test(f)) continue;
    const text = await readFile(path.join(dir, f), 'utf8');
    if (!/from '\.\/_shared\/require-role\.mjs'/.test(text) || !/requireRole\b/.test(text)) missing.push(f);
  }
  assert.deepEqual(missing, [], 'functions without requireRole');
});
