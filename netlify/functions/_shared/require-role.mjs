// Guard for every FitnessTogether Netlify Function (D-007).
// Checks the caller's Supabase access token with the Auth server, then reads the caller's
// role from public.profiles using the caller's own token (RLS returns only their row).
// Uses only SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Never the secret key.
// Sources: docs/knowledge/supabase-auth/sources.md (auth-getuser, api-keys, RLS).

export async function requireRole(request, {
  role = 'super_admin',     // role needed for this function; 'user' = any signed-in account
  requireMfa = false,       // turn on once the owner has enrolled MFA (aal2)
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return deny(500, 'server not configured');

  const match = (request.headers.get('authorization') || '').match(/^Bearer\s+([\w-]+\.[\w-]+\.[\w-]+)$/);
  if (!match) return deny(401, 'sign in required');
  const token = match[1];
  const headers = { apikey: key, Authorization: `Bearer ${token}` };

  let user;
  try {
    const res = await fetchImpl(`${url}/auth/v1/user`, { headers });
    if (!res.ok) return deny(401, 'session expired, sign in again');
    user = await res.json();
  } catch {
    return deny(503, 'auth service unavailable');
  }
  if (!user?.id) return deny(401, 'sign in required');

  if (requireMfa && claim(token, 'aal') !== 'aal2') return deny(403, 'two-step sign-in required');

  if (role !== 'user') {
    let rows;
    try {
      const res = await fetchImpl(
        `${url}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}`, { headers });
      if (!res.ok) return deny(403, 'not allowed');
      rows = await res.json();
    } catch {
      return deny(503, 'database unavailable');
    }
    if (!Array.isArray(rows) || rows[0]?.role !== role) return deny(403, 'not allowed');
  }
  return { ok: true, user, token };
}

// Only called after the Auth server accepted the token, so the payload is trustworthy.
function claim(token, name) {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())[name];
  } catch { return undefined; }
}

function deny(status, error) {
  return {
    ok: false,
    response: new Response(JSON.stringify({ error }), {
      status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    }),
  };
}
