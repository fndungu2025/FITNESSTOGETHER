// GET /.netlify/functions/agents-list  (super_admin only)
// Response 200: { agents: [{ name, description, model, personality, knowledge: [path] }], generatedAt }
import { requireRole } from './_shared/require-role.mjs';
import { json, methodNotAllowed } from './_shared/http.mjs';
import data from './_shared/agents-data.json' with { type: 'json' };

export function listAgents(bundle = data) {
  return Object.values(bundle.agents).map(({ name, description, model, personality, knowledge }) => ({
    name, description, model, personality, knowledge,
  }));
}

export default async (request) => {
  const gate = await requireRole(request, { role: 'super_admin' });
  if (!gate.ok) return gate.response;
  if (request.method !== 'GET') return methodNotAllowed('GET');
  return json({ agents: listAgents(), generatedAt: data.generatedAt });
};
