// POST /.netlify/functions/agent-approve  (super_admin only)
// Body: the proposal from agent-chat: { id, summary, baseSha, agent?, files: [{ path, after, before? }] }
//   (`before` is ignored; only `after` is committed.)
// 200: { ok: true, commitSha, commitUrl, branch }
// 400/413/422: { error }  invalid proposal or path (nothing committed)
// 409: { error, headSha }  branch moved since the proposal was made (stale) -> ask the agent again
// 500/502: { error }  GitHub not configured / unreachable
import { requireRole } from './_shared/require-role.mjs';
import { json, error, methodNotAllowed, readJson } from './_shared/http.mjs';
import { validateProposal, LIMITS } from './_shared/proposal.mjs';
import { githubConfig, createGitHub, GitHubError } from './_shared/github.mjs';

export async function handleApprove(request, { env = process.env, fetchImpl = fetch, role = requireRole } = {}) {
  const gate = await role(request, { role: 'super_admin' });
  if (!gate.ok) return gate.response;
  if (request.method !== 'POST') return methodNotAllowed('POST');

  const body = await readJson(request, LIMITS.maxTotalBytes * 2 + 50_000);
  if (!body.ok) return body.response;
  const v = validateProposal(body.value);
  if (!v.ok) return error(v.status, v.error);
  const p = v.proposal;

  const cfg = githubConfig(env);
  if (!cfg.ok) return error(500, cfg.error);
  const gh = createGitHub(cfg, fetchImpl);

  try {
    const head = await gh.headSha();
    if (head !== p.baseSha) {
      return json({
        error: 'This proposal is out of date: the branch has new commits. Ask the agent to propose it again.',
        headSha: head,
      }, 409);
    }
    const message = [
      `Agent proposal: ${p.summary.split('\n')[0].slice(0, 120)}`,
      '',
      p.summary,
      '',
      `Proposed-by: ${p.agent || 'agent'} (Agent Console, proposal ${p.id})`,
      'Approved-by: super_admin in the Agent Console',
    ].join('\n');
    const commit = await gh.commitFiles({ baseSha: p.baseSha, files: p.files, message });
    return json({ ok: true, commitSha: commit.sha, commitUrl: commit.url, branch: gh.branch });
  } catch (e) {
    if (e instanceof GitHubError) return error(e.status === 409 ? 409 : 502, e.message);
    return error(500, 'unexpected error while committing');
  }
}

export default (request) => handleApprove(request);
