// Minimal GitHub REST client for the Agent Console (owner: tech-lead).
// Uses GITHUB_TOKEN, GITHUB_REPO (owner/name), GITHUB_BRANCH (default main) and
// GITHUB_API_URL (default https://api.github.com; tests point it at a local mock).
// The token never leaves the server and is never echoed in errors.

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

export function githubConfig(env = process.env) {
  const token = env.GITHUB_TOKEN;
  const repo = env.GITHUB_REPO;
  const branch = env.GITHUB_BRANCH || 'main';
  const apiUrl = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '');
  if (!token || !repo) return { ok: false, error: 'GitHub is not configured (GITHUB_TOKEN, GITHUB_REPO)' };
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return { ok: false, error: 'GITHUB_REPO must be owner/name' };
  if (!/^[\w./-]+$/.test(branch) || branch.includes('..')) return { ok: false, error: 'GITHUB_BRANCH is invalid' };
  return { ok: true, token, repo, branch, apiUrl };
}

export function createGitHub(cfg, fetchImpl = fetch) {
  async function call(method, route, body, accept = 'application/vnd.github+json') {
    let res;
    try {
      res = await fetchImpl(`${cfg.apiUrl}/repos/${cfg.repo}${route}`, {
        method,
        headers: {
          accept,
          authorization: `Bearer ${cfg.token}`,
          'x-github-api-version': '2022-11-28',
          'user-agent': 'fitnesstogether-agent-console',
          ...(body ? { 'content-type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new GitHubError(502, 'GitHub is unreachable');
    }
    return res;
  }

  async function ok(res, what) {
    if (res.ok) return res;
    throw new GitHubError(res.status, `GitHub ${what} failed (${res.status})`);
  }

  const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');

  return {
    branch: cfg.branch,

    /** Current head commit SHA of the configured branch. */
    async headSha() {
      const res = await ok(await call('GET', `/git/ref/heads/${encPath(cfg.branch)}`), 'read branch');
      return (await res.json()).object.sha;
    },

    /** File text at a commit, or null when the file does not exist. */
    async fileAt(path, ref) {
      const res = await call('GET', `/contents/${encPath(path)}?ref=${encodeURIComponent(ref)}`, null,
        'application/vnd.github.raw+json');
      if (res.status === 404) return null;
      await ok(res, `read ${path}`);
      return await res.text();
    },

    /**
     * Commit files on top of `baseSha` and move the branch to it (fast-forward only).
     * Throws GitHubError(409) if the branch moved in the meantime.
     */
    async commitFiles({ baseSha, files, message }) {
      const commitRes = await ok(await call('GET', `/git/commits/${baseSha}`), 'read base commit');
      const baseTree = (await commitRes.json()).tree.sha;
      const treeRes = await ok(await call('POST', '/git/trees', {
        base_tree: baseTree,
        tree: files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.after })),
      }), 'create tree');
      const tree = (await treeRes.json()).sha;
      const newCommitRes = await ok(await call('POST', '/git/commits', {
        message, tree, parents: [baseSha],
      }), 'create commit');
      const commit = await newCommitRes.json();
      const refRes = await call('PATCH', `/git/refs/heads/${encPath(cfg.branch)}`, { sha: commit.sha, force: false });
      if (refRes.status === 422 || refRes.status === 409) {
        throw new GitHubError(409, 'the branch changed while committing; ask the agent again');
      }
      await ok(refRes, 'update branch');
      return {
        sha: commit.sha,
        url: commit.html_url || `https://github.com/${cfg.repo}/commit/${commit.sha}`,
      };
    },
  };
}
