// Example super_admin-only Netlify Function (Functions v2 syntax). Pattern for the owner
// dashboard, video "Approve" actions and any future Agents/chat page.
import { requireRole } from './require-role.mjs';

export default async (request) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const gate = await requireRole(request, { role: 'super_admin' });
  if (!gate.ok) return gate.response;
  // Do the work with the caller's own token so RLS still applies, e.g.
  // fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/approve_video`, { headers: { apikey, Authorization: `Bearer ${gate.token}` }, ... })
  return Response.json({ ok: true, by: gate.user.id });
};
