// Service worker cache allow-list (docs/pwa-install.md): never cache functions, account
// pages or other origins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const src = readFileSync(path.resolve(import.meta.dirname, '..', 'public', 'sw.js'), 'utf8');
const self = { location: { origin: 'https://fitnesstogether.netlify.app' }, addEventListener() {} };
vm.runInNewContext(src, { self, URL, caches: {}, fetch() {}, Response, console });
const s = (url, opts) => self.__ftStrategy(url, opts);

test('functions, account pages and other origins are never cached', () => {
  for (const url of [
    '/.netlify/functions/agent-chat', '/.netlify/functions/agents-list',
    'https://bvfinlifuwmonxuuombm.supabase.co/auth/v1/user',
    'https://www.youtube-nocookie.com/embed/abc', 'https://i.ytimg.com/vi/abc/hq.jpg',
    'https://accounts.google.com/o/oauth2/auth',
  ]) assert.equal(s(url), 'network', url);
  for (const url of ['/agents/', '/login/?next=/agents/', '/reset-password/']) {
    assert.equal(s(url, { mode: 'navigate' }), 'network-offline-page', url);
    assert.equal(s(url), 'network', url);
  }
  assert.equal(s('/.netlify/functions/agent-approve', { method: 'POST' }), 'network');
});

test('public shell is cached', () => {
  assert.equal(s('/', { mode: 'navigate' }), 'page');
  assert.equal(s('/?age=S60&style=COMFORT', { mode: 'navigate' }), 'page');
  assert.equal(s('/how-it-works/', { mode: 'navigate' }), 'page');
  assert.equal(s('/assets/index-abc123.js'), 'cache-first');
  assert.equal(s('/catalogue.json'), 'network-first');
  assert.equal(s('/icons/icon-192.png'), 'cache-first');
});
