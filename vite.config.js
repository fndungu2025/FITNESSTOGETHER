// Vite multi-page build (owner: tech-lead). Each page is a real HTML file; no SPA fallback.
// Pages that do not exist yet (wave 2) are skipped so the build keeps working while they land.
import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

const PAGES = {
  index: 'index.html',
  'how-it-works': 'how-it-works/index.html',
  resources: 'resources/index.html',
  guide: 'guide/index.html',
  login: 'login/index.html',
  'reset-password': 'reset-password/index.html',
  agents: 'agents/index.html',
  privacy: 'privacy/index.html',
  terms: 'terms/index.html',
  offline: 'offline.html',
};

const input = Object.fromEntries(
  Object.entries(PAGES)
    .map(([name, file]) => [name, resolve(root, file)])
    .filter(([, file]) => existsSync(file)),
);

export default defineConfig({
  root,
  publicDir: 'public',
  envPrefix: 'VITE_',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: { input },
  },
  server: { port: 5173, strictPort: true },
});
