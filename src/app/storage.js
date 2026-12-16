// Device storage for the finder (owner: tech-lead). Key ft.profile.v1 in localStorage.
// Rules: weight range stays on this device and is never sent anywhere (it is not even
// passed to the ranker; only the derived jointFriendly boolean is). Choosing TEEN deletes
// any saved weight range (D-004). No free text, no search history.

const KEY = 'ft.profile.v1';
const NUDGE_KEY = 'ft.installNudge.v1';
export const WEIGHT_RANGES = ['NO_ANSWER', 'U60', '60_85', '85_110', '110P'];

export function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!p || p.v !== 1) return null;
    if (p.age_group === 'TEEN') delete p.weight_range;
    return p;
  } catch {
    return null;
  }
}

export function saveProfile(p) {
  const clean = {
    v: 1,
    age_group: p.age_group || null,
    movement_style: p.movement_style || null,
    body_focus: Array.isArray(p.body_focus) ? p.body_focus.slice(0, 2) : [],
    floor_opt_in: p.floor_opt_in === true,
  };
  // D-004: never keep a weight range for teens.
  if (clean.age_group !== 'TEEN' && WEIGHT_RANGES.includes(p.weight_range) && p.weight_range !== 'NO_ANSWER') {
    clean.weight_range = p.weight_range;
  }
  try { localStorage.setItem(KEY, JSON.stringify(clean)); } catch { /* storage off */ }
  return clean;
}

/** Device-only: only the two highest ranges promote low-impact options (never filters). */
export function jointFriendlyFrom(profile) {
  if (!profile || profile.age_group === 'TEEN') return false;
  return profile.weight_range === '85_110' || profile.weight_range === '110P';
}

export function clearProfile() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function nudgeDismissed() {
  try { return localStorage.getItem(NUDGE_KEY) === 'dismissed'; } catch { return false; }
}
export function dismissNudge() {
  try { localStorage.setItem(NUDGE_KEY, 'dismissed'); } catch { /* ignore */ }
}
