// Loads /catalogue.json (owner: tech-lead). The service worker keeps the last good copy for
// offline use. Returns raw entries too, because the video page shows fields the ranker
// does not normalise (cues, easier/harder options, captions, effort).
import { normalizeCatalogue } from '../lib/rank.js';

let cache = null;

export async function loadCatalogue({ force = false } = {}) {
  if (cache && !force) return cache;
  const res = await fetch('/catalogue.json', { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`catalogue ${res.status}`);
  const json = await res.json();
  const normalized = normalizeCatalogue(json);
  const raw = new Map();
  const list = Array.isArray(json) ? json : Array.isArray(json?.videos) ? json.videos : [];
  for (const v of list) if (v && v.id != null) raw.set(String(v.id), v);
  cache = { json, normalized, raw };
  return cache;
}

/** Text helpers for catalogue fields that are optional. */
export function listOf(v) {
  if (v == null || v === '') return [];
  return (Array.isArray(v) ? v : [v]).map(String).filter((s) => s.trim());
}

export function effortText(raw) {
  const r = raw?.intensity_rpe;
  const n = r && typeof r === 'object' ? Number(r.max ?? r.min) : Number(r);
  if (!Number.isFinite(n) || n <= 0) return null;
  const word = n <= 3 ? 'easy' : n <= 6 ? 'moderate' : 'hard';
  return `Effort: ${word} (${Math.round(n)} of 10)`;
}

/** true / false / null (unknown) */
export function hasCaptions(raw) {
  const c = raw?.captions ?? raw?.has_captions;
  if (c === true || c === 'yes') return true;
  if (c === false || c === 'no') return false;
  return null;
}

export function hasFlashing(raw, video) {
  const flags = [...listOf(raw?.safety_flags), ...(video?.safetyFlags || [])].map((f) => f.toUpperCase());
  return flags.some((f) => f.includes('FLASH'));
}
