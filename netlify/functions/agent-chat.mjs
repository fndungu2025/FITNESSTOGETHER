// POST /.netlify/functions/agent-chat  (super_admin only)
//
// Request JSON: { agent: "<agent name>", messages: [{ role: "user"|"assistant", content: "<text>" }], base?: "<40-hex commit SHA>" }
//   messages = the visible conversation, oldest first, last one from the user.
//   base     = optional commit SHA to read files from / build proposals on (default: head of GITHUB_BRANCH).
//
// Errors before streaming starts: JSON { error } with 400 / 401 / 403 / 404 / 405 / 413 / 500.
// Success: 200, content-type application/x-ndjson, one JSON event per line:
//   { type: "start", agent, model }
//   { type: "text", text }                         text delta, append to the reply
//   { type: "tool", name, path? }                  the agent is reading a file (status line)
//   { type: "proposal", proposal }                 proposal = { id, agent, summary, baseSha, files: [{ path, before, after }] }
//                                                  before = null for a new file
//   { type: "notice", message }                    e.g. reply cut off at max_tokens
//   { type: "refusal", message }                   the model declined
//   { type: "error", status, error }               failure after streaming started
//   { type: "done", stop_reason, model }           always last unless the connection drops
//
// Legal condition (docs/legal/app-copy.md section 5): the agent context is agent files and
// repo knowledge only. This function never reads Supabase user tables; the caller's token is
// used only by requireRole.
import Anthropic from '@anthropic-ai/sdk';
import { randomUUID } from 'node:crypto';
import { requireRole } from './_shared/require-role.mjs';
import { error, methodNotAllowed, readJson, NO_STORE } from './_shared/http.mjs';
import { pathProblem, isSha, LIMITS } from './_shared/proposal.mjs';
import { githubConfig, createGitHub, GitHubError } from './_shared/github.mjs';
import agentsData from './_shared/agents-data.json' with { type: 'json' };

export const BETAS = ['server-side-fallback-2026-07-01'];
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 20_000;
const MAX_CONVERSATION_CHARS = 120_000;
const MAX_ROUNDS = 6;          // tool round trips per request (read_file, pause_turn)
const MAX_TOKENS = 16_000;
const READ_FILE_CAP = 60_000;  // characters of one file returned to the model
// Netlify documents 60 s for streamed functions; users report cut-offs at 30 s. Do not start
// another model round after this many ms; the browser treats a stream without "done" as cut off.
const ROUND_START_BUDGET_MS = 25_000;

const TEAM_PROTOCOL_SUMMARY = `FitnessTogether team rules (summary of .claude/team/PROTOCOL.md):
- Answer from your own specialty; label anything outside your lane and name the teammate who owns it.
- General fitness information only, never medical advice or diagnosis. Give a regression and a progression when you prescribe a move. Red-flag symptoms (chest pain, dizziness, sharp joint pain): stop and see a doctor.
- Weight-neutral, inclusive language. No BMI, no shame, no spot-reduction claims. Teens are never asked their weight (D-004). Floor core moves are hidden by default for Senior 60+ on Comfort (D-003).
- Prefer primary sources (ACSM, WHO, CDC, NSCA, AAP, NIA, ACOG, peer-reviewed studies); say "uncertain" rather than guess.
- Physical-therapist-safety-reviewer and legal-compliance-advisor can veto; the product-manager decides scope; the project owner has the final say.
- Usual reply shape: Summary, Recommendation, Rationale & evidence, Risks / open questions, Handoffs.`;

const CONSOLE_RULES = `You are talking with the project owner in the FitnessTogether Agent Console.
- You have no access to app users or their data, and must not ask for it. Never ask for passwords, API keys or other secrets.
- Use the read_file tool to read a repository file before changing it.
- To change code or docs, call the propose_change tool with a short summary and the complete new content of every file you change (whole files, not diffs or snippets). Do not paste whole files into the chat instead.
- A proposal is only shown to the owner as a diff. Nothing is committed until the owner clicks Approve, so describe what the change does and how to check it.
- Only propose changes inside your own lane or ones the owner asked for. Never touch .env files, .git, .github/workflows or agent permission settings.`;

export const TOOLS = [
  {
    name: 'read_file',
    description: 'Read the current text of one file in the FitnessTogether GitHub repository (path relative to the repo root, for example "src/lib/rank.js"). Returns the text, or a note if the file does not exist.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Path relative to the repo root.' } },
      required: ['path'],
      additionalProperties: false,
    },
  },
  {
    name: 'propose_change',
    description: 'Propose a code or documentation change for the owner to review as a diff. Give the complete new content of each file. Nothing is committed until the owner approves.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        summary: { type: 'string', description: 'One or two sentences: what changes and why.' },
        files: {
          type: 'array',
          description: 'Files to create or replace.',
          items: {
            type: 'object',
            properties: {
              path: { type: 'string', description: 'Path relative to the repo root.' },
              content: { type: 'string', description: 'The complete new file content.' },
            },
            required: ['path', 'content'],
            additionalProperties: false,
          },
        },
      },
      required: ['summary', 'files'],
      additionalProperties: false,
    },
  },
];

export function buildSystem(agent) {
  const knowledge = agent.knowledgeText
    .filter((k) => k.text)
    .map((k) => `<file path="${k.path}"${k.truncated ? ' truncated="true"' : ''}>\n${k.text}\n</file>`)
    .join('\n\n');
  return [
    { type: 'text', text: `${agent.instructions}\n\n${TEAM_PROTOCOL_SUMMARY}\n\n${CONSOLE_RULES}` },
    {
      type: 'text',
      text: `Your knowledge files (from the repository at build time):\n\n${knowledge || '(none)'}`,
      cache_control: { type: 'ephemeral' },
    },
  ];
}

/** Returns { ok, messages } or { ok:false, error }. */
export function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return { ok: false, error: 'messages must be a non-empty list' };
  if (messages.length > MAX_MESSAGES) return { ok: false, error: `at most ${MAX_MESSAGES} messages; start a new chat` };
  let total = 0;
  const out = [];
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) return { ok: false, error: 'each message needs role user or assistant' };
    if (typeof m.content !== 'string' || !m.content.trim()) return { ok: false, error: 'each message needs text content' };
    if (m.content.length > MAX_MESSAGE_CHARS) return { ok: false, error: `a message is longer than ${MAX_MESSAGE_CHARS} characters` };
    total += m.content.length;
    out.push({ role: m.role, content: m.content });
  }
  if (total > MAX_CONVERSATION_CHARS) return { ok: false, error: 'conversation is too long; start a new chat' };
  if (out[0].role !== 'user' || out.at(-1).role !== 'user') return { ok: false, error: 'the conversation must start and end with a user message' };
  return { ok: true, messages: out };
}

function describeError(e) {
  // Most specific first.
  if (e instanceof Anthropic.RateLimitError) return { status: 429, error: 'The AI service is busy. Wait a minute and try again.' };
  if (e instanceof Anthropic.AuthenticationError) return { status: 500, error: 'The AI service rejected the server key (check ANTHROPIC_API_KEY).' };
  if (e instanceof Anthropic.PermissionDeniedError) return { status: 500, error: 'The server key is not allowed to use this model.' };
  if (e instanceof Anthropic.BadRequestError) return { status: 400, error: 'The AI service could not accept this request (the conversation may be too long).' };
  if (e instanceof Anthropic.APIConnectionError) return { status: 502, error: 'Could not reach the AI service. Try again.' };
  if (e instanceof Anthropic.APIError) return { status: e.status && e.status >= 500 ? 502 : (e.status || 502), error: 'The AI service returned an error. Try again.' };
  if (e instanceof GitHubError) return { status: 502, error: e.message };
  return { status: 500, error: 'Unexpected server error.' };
}

export async function handleChat(request, {
  env = process.env,
  fetchImpl = fetch,
  role = requireRole,
  agents = agentsData.agents,
  client,
} = {}) {
  const gate = await role(request, { role: 'super_admin' });
  if (!gate.ok) return gate.response;
  if (request.method !== 'POST') return methodNotAllowed('POST');

  const body = await readJson(request, MAX_CONVERSATION_CHARS * 4 + 10_000);
  if (!body.ok) return body.response;
  const { agent: agentName, messages, base } = body.value || {};
  if (typeof agentName !== 'string' || !Object.hasOwn(agents, agentName)) return error(404, 'unknown agent');
  const agent = agents[agentName];
  const mv = validateMessages(messages);
  if (!mv.ok) return error(400, mv.error);
  if (base !== undefined && base !== null && !isSha(base)) return error(400, 'base must be a 40-character commit SHA');
  if (!client && !env.ANTHROPIC_API_KEY) return error(500, 'The server is missing ANTHROPIC_API_KEY.');

  const anthropic = client || new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
    ...(env.ANTHROPIC_BASE_URL ? { baseURL: env.ANTHROPIC_BASE_URL } : {}),
  });
  const ghCfg = githubConfig(env);
  const gh = ghCfg.ok ? createGitHub(ghCfg, fetchImpl) : null;
  let baseSha = base || null;
  const resolveBase = async () => (baseSha ||= await gh.headSha());

  const system = buildSystem(agent);
  const convo = [...mv.messages];
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event) => controller.enqueue(enc.encode(JSON.stringify(event) + '\n'));
      send({ type: 'start', agent: agent.name, model: agent.model });
      let lastStop = null;
      let servedModel = agent.model;
      const startedAt = Date.now();
      try {
        for (let round = 0; round < MAX_ROUNDS; round++) {
          if (round > 0 && Date.now() - startedAt > ROUND_START_BUDGET_MS) {
            send({ type: 'notice', message: 'The agent needs more time. Send "continue" to let it carry on.' });
            break;
          }
          const s = anthropic.beta.messages.stream({
            model: agent.model,
            max_tokens: MAX_TOKENS,
            system,
            messages: convo,
            tools: TOOLS,
            tool_choice: { type: 'auto' },
            output_config: { effort: 'medium' },
            fallbacks: 'default',
            betas: BETAS,
          });
          s.on('text', (delta) => send({ type: 'text', text: delta }));
          const msg = await s.finalMessage();
          lastStop = msg.stop_reason;
          servedModel = msg.model || servedModel;

          // Check stop_reason before using the content.
          if (msg.stop_reason === 'refusal') {
            send({ type: 'refusal', message: 'The agent declined to answer this request.' });
            break;
          }
          if (msg.stop_reason === 'max_tokens' || msg.stop_reason === 'model_context_window_exceeded') {
            send({ type: 'notice', message: 'The reply was cut off because it got too long. Ask the agent to continue or to split the work.' });
            break;
          }
          if (msg.stop_reason === 'pause_turn') {
            convo.push({ role: 'assistant', content: msg.content });
            continue;
          }
          if (msg.stop_reason !== 'tool_use') break;

          const toolUses = msg.content.filter((b) => b.type === 'tool_use');
          const results = [];
          let proposed = false;
          for (const tu of toolUses) {
            results.push(await runTool(tu));
            if (tu.name === 'propose_change') proposed = true;
          }
          // A proposal ends the turn: the owner reviews it before anything else happens.
          if (proposed) break;
          convo.push({ role: 'assistant', content: msg.content });
          convo.push({ role: 'user', content: results });
          if (round === MAX_ROUNDS - 1) {
            send({ type: 'notice', message: 'The agent used its file reads for this message. Send another message to continue.' });
          }
        }
      } catch (e) {
        send({ type: 'error', ...describeError(e) });
      }
      send({ type: 'done', stop_reason: lastStop, model: servedModel });
      controller.close();

      async function runTool(tu) {
        const reply = (content, isError = false) => ({ type: 'tool_result', tool_use_id: tu.id, content, ...(isError ? { is_error: true } : {}) });
        if (tu.name === 'read_file') {
          const p = tu.input?.path;
          send({ type: 'tool', name: 'read_file', path: typeof p === 'string' ? p : undefined });
          const problem = pathProblem(p);
          if (problem) return reply(`Cannot read ${p}: ${problem}.`, true);
          if (!gh) return reply('Reading files is not available: GitHub is not configured on the server.', true);
          try {
            const text = await gh.fileAt(p, await resolveBase());
            if (text === null) return reply(`${p} does not exist at commit ${baseSha}.`);
            return reply(text.length > READ_FILE_CAP
              ? `${text.slice(0, READ_FILE_CAP)}\n[truncated: showing ${READ_FILE_CAP} of ${text.length} characters]`
              : text);
          } catch (e) {
            return reply(`Could not read ${p}: ${e instanceof GitHubError ? e.message : 'error'}.`, true);
          }
        }
        if (tu.name === 'propose_change') {
          const { summary, files } = tu.input || {};
          send({ type: 'tool', name: 'propose_change' });
          const problems = [];
          if (typeof summary !== 'string' || !summary.trim()) problems.push('summary is empty');
          if (!Array.isArray(files) || files.length === 0) problems.push('no files');
          else if (files.length > LIMITS.maxFiles) problems.push(`more than ${LIMITS.maxFiles} files`);
          for (const f of Array.isArray(files) ? files : []) {
            const pr = pathProblem(f?.path);
            if (pr) problems.push(`${f?.path}: ${pr}`);
            else if (typeof f.content !== 'string') problems.push(`${f.path}: no content`);
            else if (Buffer.byteLength(f.content) > LIMITS.maxFileBytes) problems.push(`${f.path}: too large`);
          }
          if (problems.length) {
            send({ type: 'error', status: 422, error: `The agent's proposal was rejected: ${problems.join('; ')}` });
            return reply(`Proposal rejected: ${problems.join('; ')}`, true);
          }
          if (!gh) {
            send({ type: 'error', status: 500, error: 'Cannot build a proposal: GitHub is not configured on the server.' });
            return reply('GitHub is not configured.', true);
          }
          try {
            const sha = await resolveBase();
            const withBefore = [];
            for (const f of files) {
              withBefore.push({ path: f.path, before: await gh.fileAt(f.path, sha), after: f.content });
            }
            send({
              type: 'proposal',
              proposal: { id: randomUUID(), agent: agent.name, summary: summary.trim().slice(0, LIMITS.maxSummary), baseSha: sha, files: withBefore },
            });
            return reply('The proposal is shown to the owner as a diff for approval.');
          } catch (e) {
            send({ type: 'error', ...describeError(e) });
            return reply('Could not build the proposal.', true);
          }
        }
        return reply(`Unknown tool ${tu.name}.`, true);
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'content-type': 'application/x-ndjson; charset=utf-8',
      'x-content-type-options': 'nosniff',
      ...NO_STORE,
    },
  });
}

export default (request) => handleChat(request);
