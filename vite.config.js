// Vite multi-page build (owner: tech-lead). Each page is a real HTML file; no SPA fallback.
// - Shared header/footer: <!-- @header --> / <!-- @footer --> in each page are replaced from
//   src/partials/*.html at build and dev time (one source, same chrome on every page).
// - /catalogue.json is served from catalogue/catalogue.json (dev) and emitted into dist
//   (build). Missing file -> an empty catalogue, so the site still builds and shows
//   "coming soon" instead of breaking.
// - FT_CATALOGUE=<file> serves a QA fixture instead (never in production).
// - Optional local mocks (QA): MOCK_SERVICES_URL=http://127.0.0.1:9999 proxies
//   /mock-supabase/* to the mock so the browser stays same-origin under the CSP.
import { defineConfig } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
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
  account: 'account/index.html',
  offline: 'offline.html',
};

const input = Object.fromEntries(
  Object.entries(PAGES)
    .map(([name, file]) => [name, resolve(root, file)])
    .filter(([, file]) => existsSync(file)),
);

const EMPTY_CATALOGUE = JSON.stringify({ schema_version: null, generated_at: null, videos: [] });

// FT_CATALOGUE (QA only) points at a test fixture such as
// tests/fixtures/catalogue.published.json. Refused on Netlify production builds so test data
// can never reach the live site.
const override = process.env.FT_CATALOGUE;
if (override && process.env.NETLIFY === 'true' && process.env.CONTEXT === 'production') {
  throw new Error('FT_CATALOGUE is for local QA only and is not allowed in a production build.');
}

export function readCatalogue() {
  const p = override ? resolve(root, override) : resolve(root, 'catalogue', 'catalogue.json');
  if (!existsSync(p)) return EMPTY_CATALOGUE;
  const text = readFileSync(p, 'utf8');
  JSON.parse(text); // fail the build on invalid JSON rather than ship it
  return text;
}

/** Nav links: [href, label]. The current page gets aria-current="page". */
const NAV = [
  ['/', 'Find workouts'],
  ['/how-it-works/', 'How it works'],
  ['/resources/', 'Resources'],
  ['/guide/', 'Guide'],
];

function pagePath(filename) {
  const rel = filename.slice(root.length).replace(/\\/g, '/');
  if (rel === '/index.html') return '/';
  return rel.replace(/index\.html$/, '');
}

function chromePlugin() {
  const partial = (name) => readFileSync(resolve(root, 'src', 'partials', `${name}.html`), 'utf8');
  return {
    name: 'ft-chrome',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const here = pagePath(ctx.filename);
        const nav = NAV.map(([href, label]) =>
          `<li><a class="site-nav__link" href="${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a></li>`,
        ).join('\n          ');
        return html
          .replace('<!-- @header -->', partial('header').replace('<!-- @nav -->', nav))
          .replace('<!-- @footer -->', partial('footer'))
          .replace('<!-- @head -->', partial('head'));
      },
    },
  };
}

/**
 * Dev server only: Vite injects CSS as <style> tags and uses a websocket for hot reload,
 * which the production CSP (netlify.toml) blocks. `netlify dev` lets the upstream header win,
 * so the dev server sends the same policy plus exactly those two allowances.
 * Production builds are unaffected (CSS ships as files).
 */
function devCspPlugin() {
  const toml = readFileSync(resolve(root, 'netlify.toml'), 'utf8');
  const prod = toml.match(/Content-Security-Policy = "([^"]+)"/)?.[1] || "default-src 'self'";
  const dev = prod
    .replace("style-src 'self'", "style-src 'self' 'unsafe-inline'")
    .replace("connect-src 'self'", "connect-src 'self' ws://localhost:* ws://127.0.0.1:*")
    .replace(/;?\s*upgrade-insecure-requests/, '');
  return {
    name: 'ft-dev-csp',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('content-security-policy', dev);
        next();
      });
    },
  };
}

function cataloguePlugin() {
  return {
    name: 'ft-catalogue',
    configureServer(server) {
      server.middlewares.use('/catalogue.json', (_req, res) => {
        res.setHeader('content-type', 'application/json');
        res.setHeader('cache-control', 'no-cache');
        res.end(readCatalogue());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'catalogue.json', source: readCatalogue() });
    },
  };
}

const mock = process.env.MOCK_SERVICES_URL;

export default defineConfig({
  root,
  publicDir: 'public',
  envPrefix: 'VITE_',
  plugins: [chromePlugin(), cataloguePlugin(), devCspPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: { input },
  },
  server: {
    port: 5173,
    strictPort: true,
    ...(mock ? {
      proxy: {
        '/mock-supabase': { target: mock, changeOrigin: true, rewrite: (p) => p.replace(/^\/mock-supabase/, '') },
      },
    } : {}),
  },
});
