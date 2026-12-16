// Rules for agent code proposals (owner: tech-lead). Used by agent-chat (to build a
// proposal) and agent-approve (to re-check it before committing). App build brief:
// no "..", no .git/, no .github/workflows/, no .env, size limit.

export const LIMITS = {
  maxFiles: 20,
  maxFileBytes: 200_000,
  maxTotalBytes: 1_000_000,
  maxPathLength: 200,
  maxSummary: 500,
};

/** Returns null when the path is allowed, otherwise the reason it is rejected. */
export function pathProblem(p) {
  if (typeof p !== 'string' || p.length === 0) return 'path is empty';
  if (p.length > LIMITS.maxPathLength) return 'path is too long';
  if (/[\0-\x1f\\]/.test(p)) return 'path has control characters or backslashes';
  if (p.startsWith('/') || /^[A-Za-z]:/.test(p)) return 'path must be relative to the repo root';
  if (!/^[\w./@+-]+$/.test(p)) return 'path has characters that are not allowed';
  const parts = p.split('/');
  if (parts.some((s) => s === '' || s === '.' || s === '..')) return 'path has empty, "." or ".." segments';
  const lower = p.toLowerCase();
  const segs = lower.split('/');
  if (segs.includes('.git')) return '.git/ is not allowed';
  if (lower.startsWith('.github/workflows/')) return '.github/workflows/ is not allowed';
  if (segs.some((s) => s === '.env' || s.startsWith('.env.'))) {
    if (segs.at(-1) !== '.env.example') return '.env files are not allowed';
  }
  if (segs.includes('node_modules')) return 'node_modules/ is not allowed';
  if (/^\.claude\/settings(\.local)?\.json$/.test(lower)) return 'agent permission settings are not allowed';
  if (segs.at(-1) === '.netlify' || segs.includes('.netlify')) return '.netlify/ is not allowed';
  return null;
}

const SHA_RE = /^[0-9a-f]{40}$/;

/**
 * Validate a proposal sent back by the browser for approval.
 * Returns { ok:true, proposal } with a normalised copy, or { ok:false, status, error }.
 */
export function validateProposal(input) {
  const bad = (error, status = 400) => ({ ok: false, status, error });
  if (!input || typeof input !== 'object' || Array.isArray(input)) return bad('proposal must be an object');
  const { id, summary, baseSha, files, agent } = input;
  if (typeof id !== 'string' || !/^[\w-]{8,64}$/.test(id)) return bad('proposal id is missing or invalid');
  if (typeof summary !== 'string' || !summary.trim()) return bad('summary is required');
  if (summary.length > LIMITS.maxSummary) return bad('summary is too long');
  if (typeof baseSha !== 'string' || !SHA_RE.test(baseSha)) return bad('baseSha must be a 40-character commit SHA');
  if (agent !== undefined && (typeof agent !== 'string' || !/^[a-z0-9-]{1,64}$/.test(agent))) return bad('agent is invalid');
  if (!Array.isArray(files) || files.length === 0) return bad('files must be a non-empty list');
  if (files.length > LIMITS.maxFiles) return bad(`at most ${LIMITS.maxFiles} files per proposal`);
  const seen = new Set();
  let total = 0;
  const out = [];
  for (const f of files) {
    if (!f || typeof f !== 'object') return bad('each file must be an object');
    const problem = pathProblem(f.path);
    if (problem) return bad(`${typeof f.path === 'string' ? f.path : 'file'}: ${problem}`, 422);
    if (seen.has(f.path)) return bad(`${f.path}: listed twice`);
    seen.add(f.path);
    if (typeof f.after !== 'string') return bad(`${f.path}: new content (after) must be text`);
    const size = Buffer.byteLength(f.after);
    if (size > LIMITS.maxFileBytes) return bad(`${f.path}: file is larger than ${LIMITS.maxFileBytes} bytes`, 413);
    total += size;
    out.push({ path: f.path, after: f.after });
  }
  if (total > LIMITS.maxTotalBytes) return bad(`proposal is larger than ${LIMITS.maxTotalBytes} bytes`, 413);
  return { ok: true, proposal: { id, summary: summary.trim(), baseSha, agent, files: out } };
}

export function isSha(s) {
  return typeof s === 'string' && SHA_RE.test(s);
}
