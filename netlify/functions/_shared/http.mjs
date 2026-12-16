// Small response helpers shared by the Agent Console functions (owner: tech-lead).
// Every response is JSON (or NDJSON for the chat stream) and never cached.

export const NO_STORE = { 'cache-control': 'no-store' };

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...NO_STORE, ...extra },
  });
}

export function error(status, message, extra = {}) {
  return json({ error: message, ...extra }, status);
}

export function methodNotAllowed(allowed) {
  return json({ error: 'method not allowed' }, 405, { allow: allowed });
}

/** Parse a JSON body with a size limit. Returns { ok, value } or { ok:false, response }. */
export async function readJson(request, maxBytes) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > maxBytes) return { ok: false, response: error(413, 'request too large') };
  let text;
  try {
    text = await request.text();
  } catch {
    return { ok: false, response: error(400, 'could not read request body') };
  }
  if (Buffer.byteLength(text) > maxBytes) return { ok: false, response: error(413, 'request too large') };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, response: error(400, 'body must be JSON') };
  }
}
