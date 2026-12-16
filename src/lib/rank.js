// FitnessTogether ranker (browser + Node, no dependencies).
// Owner: ranking-data-scientist. Spec: docs/ranking-spec.md (v0.3; sections 8 and 9 list the
// changes made while implementing). Pure and deterministic: no network, no randomness,
// no clock (pass `options.now` for freshness).
//
// The ranker never receives a weight range (D-004/D-006). The device may pass only the
// boolean `jointFriendly`, which is forced off for TEEN.

/* ------------------------------------------------------------------------------------ */
/* Vocabulary (taxonomy.md)                                                              */
/* ------------------------------------------------------------------------------------ */

export const AGE_GROUPS = ['TEEN', 'A18', 'A40', 'S60'];
export const MOVEMENT_STYLES = ['COMFORT', 'STANDARD', 'STRENGTH'];
export const IMPACT_LEVELS = ['LOW', 'MODERATE', 'HIGH'];
export const BODY_FOCUSES = ['LEGS', 'CORE', 'UPPER', 'BACK', 'FULL', 'CARDIO', 'MOBILITY', 'BALANCE'];
export const SUITABILITY = ['RECOMMENDED', 'OK_WITH_MODS', 'NOT_RECOMMENDED'];

/** Equipment every household is assumed to have; never filters a video out. */
export const HOUSEHOLD_EQUIPMENT = ['CHAIR', 'BED', 'COUNTER', 'WALL', 'MAT'];

const PT_REVIEWER = 'physical-therapist-safety-reviewer';

/** Scoring constants (spec section 2). Starting values, to tune on expert-labelled sets. */
export const WEIGHTS = Object.freeze({ age: 0.30, style: 0.25, focus: 0.25, quality: 0.15, fresh: 0.05 });
export const ADJUST = Object.freeze({
  jointFriendly: 0.03,
  supportedBalance: 0.05,
  floorCore: -0.15,
  claimLanguage: -0.10,
});
export const FRESH_HALF_LIFE_DAYS = 180;
export const DIVERSITY_WINDOW = 0.10;
export const MAX_RUN = 2; // never 3 in a row with the same creator or signature

const AGE_SCORE = { RECOMMENDED: 1, OK_WITH_MODS: 0.5, NOT_RECOMMENDED: 0 };
const IMPACT_FIT = {
  COMFORT: { LOW: 1, MODERATE: 0.25, HIGH: 0 },
  STANDARD: { LOW: 0.8, MODERATE: 1, HIGH: 0.6 },
  STRENGTH: { LOW: 1, MODERATE: 1, HIGH: 0.5 },
};

/**
 * PT safety rule table (data owned by physical-therapist-safety-reviewer; copied from
 * catalogue/review/03-pt-signoff.json meta.rule_table, 47 rows, 2026-12-16).
 * A row matches when the video has `flag` and the profile matches `age` and/or `style`
 * (a row with only `style` applies to every age). A match caps the suitability for this
 * profile (the stricter value wins).
 */
export const DEFAULT_SAFETY_RULES = Object.freeze([
  ['SPINAL_FLEXION_REPEATED', 'TEEN', null, 'OK_WITH_MODS'],
  ['SPINAL_FLEXION_REPEATED', 'A40', null, 'OK_WITH_MODS'],
  ['SPINAL_FLEXION_REPEATED', 'S60', null, 'NOT_RECOMMENDED'],
  ['SPINAL_FLEXION_REPEATED', null, 'COMFORT', 'OK_WITH_MODS'],
  ['LOADED_TWIST', 'TEEN', null, 'OK_WITH_MODS'],
  ['LOADED_TWIST', 'A40', null, 'OK_WITH_MODS'],
  ['LOADED_TWIST', 'S60', null, 'NOT_RECOMMENDED'],
  ['LOADED_TWIST', null, 'COMFORT', 'OK_WITH_MODS'],
  ['OVERHEAD_LOAD', 'TEEN', null, 'OK_WITH_MODS'],
  ['OVERHEAD_LOAD', 'S60', null, 'OK_WITH_MODS'],
  ['LOADED_HIP_HINGE', 'TEEN', null, 'OK_WITH_MODS'],
  ['LOADED_HIP_HINGE', 'S60', null, 'OK_WITH_MODS'],
  ['BALLISTIC', 'TEEN', null, 'OK_WITH_MODS'],
  ['BALLISTIC', 'A40', null, 'OK_WITH_MODS'],
  ['BALLISTIC', 'S60', null, 'NOT_RECOMMENDED'],
  ['BALLISTIC_STRETCHING', 'TEEN', null, 'OK_WITH_MODS'],
  ['BALLISTIC_STRETCHING', 'A40', null, 'OK_WITH_MODS'],
  ['BALLISTIC_STRETCHING', 'S60', null, 'NOT_RECOMMENDED'],
  ['JUMPS_PLYOMETRIC', 'A40', null, 'OK_WITH_MODS'],
  ['JUMPS_PLYOMETRIC', 'S60', null, 'NOT_RECOMMENDED'],
  ['NORDIC_HAMSTRING', 'TEEN', null, 'OK_WITH_MODS'],
  ['NORDIC_HAMSTRING', 'A40', null, 'OK_WITH_MODS'],
  ['NORDIC_HAMSTRING', 'S60', null, 'NOT_RECOMMENDED'],
  ['DEEP_KNEE_FLEXION', 'A40', null, 'OK_WITH_MODS'],
  ['DEEP_KNEE_FLEXION', 'S60', null, 'OK_WITH_MODS'],
  ['KNEELING', 'S60', null, 'OK_WITH_MODS'],
  ['SINGLE_LEG_LOAD', 'S60', null, 'OK_WITH_MODS'],
  ['LATERAL_SHIFT', 'S60', null, 'OK_WITH_MODS'],
  ['BALANCE_DEMAND', 'S60', null, 'OK_WITH_MODS'],
  ['BACKWARD_WALKING', 'S60', null, 'OK_WITH_MODS'],
  ['FLOOR_TRANSFER', 'S60', null, 'OK_WITH_MODS'],
  ['BREATH_HOLD', 'TEEN', null, 'NOT_RECOMMENDED'],
  ['BREATH_HOLD', 'A18', null, 'OK_WITH_MODS'],
  ['BREATH_HOLD', 'A40', null, 'OK_WITH_MODS'],
  ['BREATH_HOLD', 'S60', null, 'NOT_RECOMMENDED'],
  ['BREATH_HOLD', null, 'COMFORT', 'NOT_RECOMMENDED'],
  ['INVERSION', 'A40', null, 'OK_WITH_MODS'],
  ['INVERSION', 'S60', null, 'OK_WITH_MODS'],
  ['MAX_EFFORT_LIFT', 'TEEN', null, 'NOT_RECOMMENDED'],
  ['MAX_EFFORT_LIFT', 'A40', null, 'OK_WITH_MODS'],
  ['MAX_EFFORT_LIFT', 'S60', null, 'NOT_RECOMMENDED'],
  ['MAX_EFFORT_LIFT', null, 'COMFORT', 'NOT_RECOMMENDED'],
  ['HIGH_INTENSITY', 'S60', null, 'OK_WITH_MODS'],
  ['EXTREME_FLEXIBILITY', 'TEEN', null, 'OK_WITH_MODS'],
  ['EXTREME_FLEXIBILITY', 'A40', null, 'OK_WITH_MODS'],
  ['EXTREME_FLEXIBILITY', 'S60', null, 'OK_WITH_MODS'],
  ['PLANK_HOLD_OVER_60S', 'TEEN', null, 'OK_WITH_MODS'],
].map(([flag, age, style, cap]) => Object.freeze({ flag, ...(age ? { age } : {}), ...(style ? { style } : {}), cap })));

/** Flag aliases (PT meta.flag_aliases). Applied after the CHECK_ prefix is stripped. */
export const FLAG_ALIASES = Object.freeze({
  LOADED_SPINAL_FLEXION: 'SPINAL_FLEXION_REPEATED',
  JUMP_LANDING: 'JUMPS_PLYOMETRIC',
  JUMPS_OPTIONAL: 'JUMPS_PLYOMETRIC',
  LOADED_HINGE: 'LOADED_HIP_HINGE',
  LOADED_OVERHEAD: 'OVERHEAD_LOAD',
  STEP_UP_HEIGHT: 'SINGLE_LEG_LOAD',
});

/** COMFORT profiles never get videos with these flags (PT, ranking-data-scientist-02 item 1). */
export const COMFORT_EXCLUDED_FLAGS = Object.freeze(['JUMPS_PLYOMETRIC', 'BALLISTIC']);

/**
 * Banned phrases (sourcing-plan 2.4, M-011, M-012, plus the lint gaps the curator found in
 * 01-curator.json: "belly fat", "burn fat", "lose fat", afterburn). Used two ways:
 * (1) a video title that matches is treated as `banned_phrase: true` (defence in depth);
 * (2) the tests check that no reason or safety note ever matches.
 */
export const BANNED_PATTERNS = Object.freeze([
  /flat (belly|stomach|tummy)/i, /belly fat/i, /tummy fat/i, /burn(ing)? (\w+ )?fat/i,
  /fat[- ]?burn/i, /lose (\w+ )?fat/i, /lose (\d+ )?(lbs?|kg|pounds|weight)/i,
  /weight[- ]?loss/i, /abs by summer/i, /bikini body/i, /summer body/i, /beach body/i,
  /\bmelt/i, /\bshred/i, /\bskinny/i, /thigh gap/i, /before\s*(\/|and|&)\s*after/i,
  /what i eat in a day/i, /supplement/i, /diet pill/i, /appetite suppressant/i, /\bdetox/i,
  /\bcleanse/i, /fasting/i, /\bketo\b/i, /calorie/i, /\bton(e|ed|ing)\b/i, /\btrim\b/i,
  /slim (down)?/i, /get rid of/i, /problem areas?/i, /muffin top/i, /love handles/i,
  /six[- ]?pack in/i, /earn your food/i, /cheat meal/i, /\bguilt/i, /no excuses/i,
  /\bin \d+ days\b/i, /afterburn/i, /burn energy for hours/i, /\bbmi\b/i,
]);

/** True when `text` contains a banned phrase. */
export function hasBannedPhrase(text) {
  if (!text) return false;
  return BANNED_PATTERNS.some((re) => re.test(String(text)));
}

/* ------------------------------------------------------------------------------------ */
/* Copy for reasons and safety notes (plain language, weight-neutral)                    */
/* ------------------------------------------------------------------------------------ */

// Exact finder labels from docs/design/app-ui.md 3.1 ("60 and over" per active-aging-specialist).
const AGE_LABEL = { TEEN: 'Teen 13-17', A18: 'Adult 18-39', A40: 'Adult 40-59', S60: '60 and over' };
const FOCUS_LABEL = {
  LEGS: 'Legs & glutes', CORE: 'Core strength', UPPER: 'Arms, chest & shoulders',
  BACK: 'Back & posture', FULL: 'Full body', CARDIO: 'Cardio', MOBILITY: 'Mobility',
  BALANCE: 'Balance',
};
const IMPACT_LABEL = { LOW: 'Low impact', MODERATE: 'Moderate impact', HIGH: 'High impact' };
const POSITION_VERSION = {
  SEATED: 'Seated version', BED: 'Bed version', STANDING: 'Standing version',
  WALL_COUNTER: 'Standing version',
};

// PT copy from 03-pt-signoff.json meta.flag_notes_for_cards (legal wording check pending,
// physical-therapist-safety-reviewer-01 (b)).
export const SAFETY_NOTE = Object.freeze({
  FLOOR_WORK: 'Includes floor work. Get down and up slowly, with a chair nearby for support.',
  OPTIONS_SHOWN: 'Follow the easier options shown in the video.',
  SUPPORT: 'Keep a sturdy chair or counter within reach.',
  JUMPS: 'Has jumps. March or step instead if you prefer.',
  BEND_TWIST: 'Has crunch-type or twisting moves: keep them slow. Skip them if you have osteoporosis or low bone density.',
  BEND_TWIST_TEEN: 'For crunch-type moves, 10-12 slow reps is plenty. Stop a set or hold when your form slips.',
  TWIST_SLOW: 'Has twisting moves. Keep them slow and controlled.',
  HIGH_INTENSITY: 'Hard effort: use the easier options. If you have heart, kidney or metabolic disease, check with a doctor before hard workouts.',
  INVERSION: 'Has head-down poses: come up slowly. With glaucoma or high blood pressure, keep your head above your heart.',
  WRIST_LOAD: 'Puts weight on your hands. Use fists, forearms or a wall if your wrists hurt.',
  BACKWARD_WALKING: 'Walk backward only beside a counter or wall, on a clear floor.',
  BED_POSITION: 'Use a firm mattress. To get up, roll to your side, sit on the edge and pause before standing.',
  LOADED_HIP_HINGE: 'For bending lifts, keep your back long and pick a weight you can control.',
  OVERHEAD_LOAD: 'Lift overhead only as far as your shoulders move without pain.',
  NORDIC_HAMSTRING: 'Nordic curls are hard: lower only as far as you can control and catch yourself with your hands. Expect sore hamstrings for a day or two.',
  EXTREME_FLEXIBILITY: "Stretch to a mild pull, never pain. Don't force end positions.",
  SINGLE_LEG_LOAD: 'One-leg moves: keep a wall or chair within reach.',
  /** Always visible on every card or on the player page (`result.redFlagNote`). */
  RED_FLAG: 'Stop and seek medical care if you have chest pain, unusual shortness of breath, dizziness or fainting, sharp or spreading pain, or numbness.',
});

/** Flag -> card note, in display order (after the video's own note and the generic notes). */
const FLAG_NOTES = [
  ['HIGH_INTENSITY', SAFETY_NOTE.HIGH_INTENSITY],
  ['INVERSION', SAFETY_NOTE.INVERSION],
  ['NORDIC_HAMSTRING', SAFETY_NOTE.NORDIC_HAMSTRING],
  ['LOADED_HIP_HINGE', SAFETY_NOTE.LOADED_HIP_HINGE],
  ['OVERHEAD_LOAD', SAFETY_NOTE.OVERHEAD_LOAD],
  ['SINGLE_LEG_LOAD', SAFETY_NOTE.SINGLE_LEG_LOAD],
  ['BACKWARD_WALKING', SAFETY_NOTE.BACKWARD_WALKING],
  ['EXTREME_FLEXIBILITY', SAFETY_NOTE.EXTREME_FLEXIBILITY],
  ['WRIST_LOAD', SAFETY_NOTE.WRIST_LOAD],
];

/* ------------------------------------------------------------------------------------ */
/* Normalisation                                                                         */
/* ------------------------------------------------------------------------------------ */

/**
 * @typedef {Object} Video  Normalised video (what `result.video` contains).
 * @property {string} id
 * @property {string} title
 * @property {string} provider        e.g. "YOUTUBE"
 * @property {string} videoId         provider video id
 * @property {string} creator         channel name
 * @property {string|null} channelId
 * @property {number|null} durationMin
 * @property {{TEEN:string,A18:string,A40:string,S60:string}} suitability  curator labels
 * @property {string|null} movementStyle   COMFORT | STANDARD | STRENGTH
 * @property {string|null} impactLevel     LOW | MODERATE | HIGH
 * @property {boolean|null} hasJumps       null = unknown
 * @property {string[]} bodyFocus          primary first
 * @property {string[]} position           main first (STANDING, SEATED, FLOOR, BED, WALL_COUNTER)
 * @property {boolean|null} floorWork      true if FLOOR in position or floor_work yes; null = unknown
 * @property {string|null} supportNeeded   NONE | CHAIR | WALL_COUNTER | SPOTTER
 * @property {boolean} supportOptional
 * @property {boolean} wheelchairAccessible
 * @property {{required:string[], optional:string[]}} equipment
 * @property {string[]} safetyFlags        canonical flags (aliases resolved, CHECK_ prefix and notes stripped)
 * @property {string[]} pendingFlags       flags that were still CHECK_ (unresolved); treated as present
 * @property {string|null} safetyNote      the video's own PT safety_note (shown first on the card)
 * @property {number} qualityScore         0..1, 0.5 when missing
 * @property {string|null} alternativeId
 * @property {string|null} addedDate       ISO date
 * @property {boolean} bannedPhrase        curator lint OR title matches BANNED_PATTERNS
 * @property {string|null} teenScreen      PASS | EXCLUDED | null
 * @property {string} status               DRAFT | IN_REVIEW | PUBLISHED | REJECTED | RETIRED
 * @property {boolean} ptApproved          status PUBLISHED + PT reviewed_by + review_date
 */

function upper(v) {
  return typeof v === 'string' ? v.trim().toUpperCase() : v;
}
function oneOf(v, list) {
  const u = upper(v);
  return list.includes(u) ? u : null;
}
function yesNo(v) {
  if (v === true || v === false) return v;
  const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (['yes', 'y', 'true'].includes(s)) return true;
  if (['no', 'n', 'false'].includes(s)) return false;
  return null; // unknown
}
function asList(v) {
  if (v == null || v === '') return [];
  return Array.isArray(v) ? v : [v];
}

/** Curator equipment strings -> { id, optional }. Unknown words are ignored. */
const EQUIPMENT_MAP = {
  CHAIR: 'CHAIR', CHAIR_PROBABLE: 'CHAIR', WHEELCHAIR_OR_CHAIR: 'CHAIR', WHEELCHAIR: 'CHAIR',
  BED: 'BED', COUNTER: 'COUNTER', WALL: 'WALL', MAT: 'MAT', YOGA_MAT: 'MAT',
  DUMBBELLS: 'DUMBBELLS', DUMBBELL: 'DUMBBELLS', DUMBBELLS_LIGHT: 'DUMBBELLS', DUMBBELL_LIGHT: 'DUMBBELLS',
  WEIGHTS: 'DUMBBELLS',
  // "x_or_y" from 02-curator-all.json. A chair is household equipment, so bench-or-chair never
  // filters. dumbbell-or-kettlebell is stored as DUMBBELLS (no either-or in the data model yet).
  BENCH_OR_CHAIR: 'CHAIR', CHAIR_OR_BENCH: 'CHAIR', DUMBBELL_OR_KETTLEBELL: 'DUMBBELLS',
  DUMBBELLS_OR_KETTLEBELL: 'DUMBBELLS',
  KETTLEBELL: 'KETTLEBELL', KETTLEBELLS: 'KETTLEBELL', BARBELL: 'BARBELL',
  RESISTANCE_BAND: 'RESISTANCE_BAND', BAND: 'RESISTANCE_BAND', BANDS: 'RESISTANCE_BAND',
  MINI_BAND: 'MINI_BAND', LOOP_BAND: 'MINI_BAND', STRAP: 'STRAP', STEP: 'STEP', BENCH: 'BENCH',
};
/** Whole-string special cases from 01-curator.json. */
const EQUIPMENT_SPECIAL = {
  NONE: [], UNKNOWN: [],
  NONE_OR_CHAIR: [{ id: 'CHAIR', optional: true }],
  DUMBBELLS_LIGHT_OR_HOUSEHOLD: [{ id: 'DUMBBELLS', optional: true }], // cans/bottles work
};

function normalizeEquipment(list, warnings, id) {
  const required = new Set();
  const optional = new Set();
  for (const raw of asList(list)) {
    let key = upper(String(raw)).replace(/[\s-]+/g, '_');
    let items = EQUIPMENT_SPECIAL[key];
    if (!items) {
      let opt = false;
      if (key.endsWith('_OPTIONAL')) { opt = true; key = key.slice(0, -'_OPTIONAL'.length); }
      const idv = EQUIPMENT_MAP[key];
      if (!idv) { warnings.push(`${id}: unknown equipment "${raw}" ignored`); continue; }
      items = [{ id: idv, optional: opt }];
    }
    for (const it of items) (it.optional ? optional : required).add(it.id);
  }
  for (const r of required) optional.delete(r);
  return { required: [...required].sort(), optional: [...optional].sort() };
}

/** "CHECK_LOADED_TWIST (oblique work)" -> { flag: "LOADED_TWIST", pending: true } */
function normalizeFlag(raw) {
  let s = upper(String(raw)).replace(/\(.*?\)/g, '').trim().replace(/[\s-]+/g, '_');
  let pending = false;
  if (s.startsWith('CHECK_')) { pending = true; s = s.slice(6); }
  return { flag: FLAG_ALIASES[s] || s, pending };
}

function normalizeVideo(src, warnings) {
  // Curator review format nests tags under `tags`; catalogue.json is flat.
  const t = { ...src, ...(src.tags || {}) };
  const id = String(t.id ?? '').trim();
  if (!id) { warnings.push('video without id skipped'); return null; }

  // Suitability: catalogue.json `suitability` map; fall back to curator
  // `age_groups_proposed` / taxonomy `age_groups` (listed -> OK_WITH_MODS, others NOT_RECOMMENDED).
  const suitability = {};
  const proposed = asList(t.age_groups_proposed ?? t.age_groups).map(upper);
  for (const age of AGE_GROUPS) {
    const given = t.suitability && oneOf(t.suitability[age], SUITABILITY);
    if (given) suitability[age] = given;
    else if (proposed.includes(age)) suitability[age] = 'OK_WITH_MODS';
    else suitability[age] = 'NOT_RECOMMENDED';
  }

  let position = asList(t.position).map((p) => upper(String(p)));
  let wheelchair = t.wheelchair_accessible === true;
  position = position.map((p) => {
    if (p === 'SEATED_WHEELCHAIR') { wheelchair = true; return 'SEATED'; }
    if (p === 'WALL' || p === 'COUNTER') return 'WALL_COUNTER';
    return p;
  });
  const floorFlag = yesNo(t.floor_work);
  // FLOOR in position or floor_work yes -> true. floor_work no -> false. An explicit
  // "unknown" stays null (fail-safe for D-003). Absent floor_work (catalogue.json has only
  // position) -> false when a position is given, else null.
  const floorExplicitUnknown = typeof t.floor_work === 'string' && floorFlag === null;
  let floorWork;
  if (position.includes('FLOOR') || floorFlag === true) floorWork = true;
  else if (floorFlag === false) floorWork = false;
  else if (floorExplicitUnknown) floorWork = null;
  else floorWork = position.length ? false : null;

  const flags = new Set();
  const pending = new Set();
  for (const raw of [...asList(t.safety_flags), ...asList(t.safety_flags_inferred)]) {
    const { flag, pending: p } = normalizeFlag(raw);
    if (!flag) continue;
    flags.add(flag);
    if (p) pending.add(flag);
  }
  // PT: FLOOR_TRANSFER is derived from floor work, never tagged by hand.
  if (floorWork === true) { flags.add('FLOOR_TRANSFER'); pending.delete('FLOOR_TRANSFER'); }
  const ownNote = typeof t.safety_note === 'string' && t.safety_note.trim() ? t.safety_note.trim() : null;

  const supportRaw = upper(t.support_needed);
  const supportNeeded = ['NONE', 'CHAIR', 'WALL_COUNTER', 'SPOTTER'].includes(supportRaw) ? supportRaw : null;
  const q = Number(t.quality_score);
  const title = String(t.title ?? '');
  const reviewedBy = asList(t.reviewed_by);
  const status = upper(t.status) || 'DRAFT';
  const durationRaw = t.duration_min ?? t.min;

  return {
    id,
    title,
    provider: upper(t.provider) || 'YOUTUBE',
    videoId: String(t.video_id ?? id),
    creator: String(t.creator ?? t.channel ?? '').trim(),
    channelId: t.channel_id ?? null,
    durationMin: Number.isFinite(Number(durationRaw)) && durationRaw !== null && durationRaw !== '' ? Number(durationRaw) : null,
    suitability,
    movementStyle: oneOf(t.movement_style, MOVEMENT_STYLES),
    impactLevel: oneOf(t.impact_level, IMPACT_LEVELS),
    hasJumps: yesNo(t.has_jumps),
    bodyFocus: asList(t.body_focus).map(upper).filter((f) => BODY_FOCUSES.includes(f)),
    position,
    floorWork,
    supportNeeded,
    supportOptional: t.support_optional === true,
    wheelchairAccessible: wheelchair,
    equipment: normalizeEquipment(t.equipment, warnings, id),
    safetyFlags: [...flags].sort(),
    pendingFlags: [...pending].sort(),
    safetyNote: ownNote,
    qualityScore: Number.isFinite(q) && q >= 0 && q <= 1 ? q : 0.5,
    alternativeId: t.alternative_id ? String(t.alternative_id) : null,
    addedDate: t.added_date ? String(t.added_date).slice(0, 10) : null,
    bannedPhrase: t.banned_phrase === true || hasBannedPhrase(title),
    teenScreen: oneOf(t.teen_screen, ['PASS', 'EXCLUDED']),
    status,
    ptApproved:
      status === 'PUBLISHED' &&
      reviewedBy.includes(PT_REVIEWER) &&
      typeof t.review_date === 'string' && t.review_date.trim() !== '',
  };
}

const NORMALIZED = Symbol.for('fitnesstogether.rank.normalized');

/**
 * Normalise a catalogue into the shape the ranker uses.
 *
 * Accepts:
 * - catalogue.json (sourcing-plan 4.3): `{ schema_version, generated_at, videos: [...] }`
 * - a bare array of such videos
 * - the curator review file (catalogue/review/01-curator.json): `{ meta, slots: { SLOT:
 *   { primary, alternate } } }`; only `primary` entries are read (alternates carry no tags).
 *
 * Curator tag mapping (documented in docs/ranking-spec.md section 8):
 * | curator                         | normalised                                        |
 * |---------------------------------|---------------------------------------------------|
 * | channel                         | creator                                           |
 * | min                             | durationMin                                       |
 * | tags.*                          | read as top-level fields                          |
 * | age_groups_proposed / age_groups| suitability: listed = OK_WITH_MODS, else NOT_RECOMMENDED (only when `suitability` is absent) |
 * | safety_flags_inferred           | merged into safetyFlags                           |
 * | CHECK_X (notes)                 | flag X (treated as present) + listed in pendingFlags |
 * | LOADED_SPINAL_FLEXION etc.      | canonical flag via FLAG_ALIASES (PT meta.flag_aliases) |
 * | floorWork true                  | FLOOR_TRANSFER added to safetyFlags (PT)          |
 * | safety_note                     | safetyNote                                        |
 * | position SEATED_WHEELCHAIR      | SEATED + wheelchairAccessible                     |
 * | floor_work yes/no/unknown       | floorWork true/false/null (FLOOR in position wins)|
 * | has_jumps "unknown"             | hasJumps null                                     |
 * | support_needed "unknown"        | supportNeeded null                                |
 * | equipment "mat", "dumbbells_light", "chair_probable", "x_optional", "none_or_chair", "dumbbells_light_or_household" | ids (see EQUIPMENT_MAP); *_optional -> optional |
 * | no status / reviewed_by         | status DRAFT, ptApproved false (never shown)      |
 *
 * @param {object|object[]} json
 * @returns {{ schemaVersion: string|null, generatedAt: string|null, videos: Video[], warnings: string[] }}
 */
export function normalizeCatalogue(json) {
  if (json && json[NORMALIZED]) return json;
  const warnings = [];
  let rawVideos = [];
  if (Array.isArray(json)) rawVideos = json;
  else if (json && Array.isArray(json.videos)) rawVideos = json.videos;
  else if (json && json.slots && typeof json.slots === 'object') {
    for (const slot of Object.keys(json.slots).sort()) {
      const p = json.slots[slot] && json.slots[slot].primary;
      if (p) rawVideos.push({ slot, ...p });
    }
  } else if (json != null) warnings.push('unrecognised catalogue format; no videos read');

  const seen = new Set();
  const videos = [];
  for (const raw of rawVideos) {
    if (!raw || typeof raw !== 'object') continue;
    const v = normalizeVideo(raw, warnings);
    if (!v) continue;
    if (seen.has(v.id)) { warnings.push(`${v.id}: duplicate id skipped`); continue; }
    seen.add(v.id);
    videos.push(v);
  }
  const out = {
    schemaVersion: json && !Array.isArray(json) ? json.schema_version ?? null : null,
    generatedAt: json && !Array.isArray(json) ? json.generated_at ?? null : null,
    videos,
    warnings,
  };
  Object.defineProperty(out, NORMALIZED, { value: true });
  return out;
}

/* ------------------------------------------------------------------------------------ */
/* Profile                                                                               */
/* ------------------------------------------------------------------------------------ */

/**
 * Profile (taxonomy ids). Nothing here is sent anywhere; ranking runs on the device.
 *
 * @typedef {Object} Profile
 * @property {'TEEN'|'A18'|'A40'|'S60'} ageGroup                 required
 * @property {'COMFORT'|'STANDARD'|'STRENGTH'} movementStyle     required
 * @property {string|string[]|null} [bodyFocus]  0-2 of LEGS, CORE, UPPER, BACK, FULL, CARDIO,
 *           MOBILITY, BALANCE; null, [] or 'ANY' = no preference
 * @property {boolean} [floorOk=false]  D-003 setting "I can get down to and up from the floor
 *           safely". Only changes anything for S60 + COMFORT.
 * @property {string[]} [equipment]  equipment the user has (ids from EQUIPMENT_MAP values).
 *           Omitted = no equipment filter. CHAIR, BED, COUNTER, WALL, MAT are always assumed.
 * @property {number} [maxMinutes]  only videos with durationMin <= maxMinutes (unknown kept)
 * @property {boolean} [jointFriendly=false]  device-computed boolean (never the weight range);
 *           promotes LOW impact by +0.03; ignored for TEEN (D-004)
 *
 * snake_case aliases are accepted (age_group, movement_style, body_focus, floor_ok /
 * floor_opt_in, max_minutes, joint_friendly).
 */

function normalizeProfile(p) {
  if (!p || typeof p !== 'object') throw new TypeError('rank: profile is required');
  const ageGroup = oneOf(p.ageGroup ?? p.age_group, AGE_GROUPS);
  const movementStyle = oneOf(p.movementStyle ?? p.movement_style, MOVEMENT_STYLES);
  if (!ageGroup) throw new TypeError(`rank: unknown ageGroup "${p.ageGroup ?? p.age_group}"`);
  if (!movementStyle) throw new TypeError(`rank: unknown movementStyle "${p.movementStyle ?? p.movement_style}"`);
  const focusRaw = asList(p.bodyFocus ?? p.body_focus).map(upper);
  const bodyFocus = focusRaw.filter((f) => BODY_FOCUSES.includes(f)).slice(0, 2);
  const eq = p.equipment;
  const maxRaw = p.maxMinutes ?? p.max_minutes;
  return {
    ageGroup,
    movementStyle,
    bodyFocus,
    floorOk: (p.floorOk ?? p.floor_ok ?? p.floor_opt_in) === true,
    equipment: Array.isArray(eq) ? eq.map((e) => EQUIPMENT_MAP[upper(String(e)).replace(/[\s-]+/g, '_')] || upper(String(e))) : null,
    maxMinutes: Number.isFinite(Number(maxRaw)) && maxRaw !== null && maxRaw !== '' ? Number(maxRaw) : null,
    // D-004: never for teens, whatever the caller passes.
    jointFriendly: ageGroup !== 'TEEN' && (p.jointFriendly ?? p.joint_friendly) === true,
  };
}

/* ------------------------------------------------------------------------------------ */
/* Ranking                                                                               */
/* ------------------------------------------------------------------------------------ */

const SUIT_ORDER = { RECOMMENDED: 0, OK_WITH_MODS: 1, NOT_RECOMMENDED: 2 };

function ruleMatches(r, age, style) {
  if (!r.age && !r.style) return false; // a row must name an age, a style or both
  return (!r.age || r.age === age) && (!r.style || r.style === style);
}

function effectiveSuitability(video, age, style, rules) {
  let s = video.suitability[age] || 'NOT_RECOMMENDED';
  for (const r of rules) {
    if (ruleMatches(r, age, style) && video.safetyFlags.includes(r.flag) && SUIT_ORDER[r.cap] > SUIT_ORDER[s]) s = r.cap;
  }
  return s;
}

/** COMFORT gate: no HIGH or unknown impact, no jumps or ballistic flags (CHECK_ included),
 *  MODERATE only when has_jumps is known to be false. */
function comfortExcluded(v) {
  if (!v.impactLevel || v.impactLevel === 'HIGH') return true;
  if (v.hasJumps === true) return true;
  if (COMFORT_EXCLUDED_FLAGS.some((f) => v.safetyFlags.includes(f))) return true;
  if (v.impactLevel === 'MODERATE' && v.hasJumps !== false) return true;
  return false;
}

function isFloor(v) {
  return v.floorWork === true;
}

function daysBetween(fromIso, toIso) {
  const a = Date.parse(fromIso);
  const b = Date.parse(toIso);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, (b - a) / 86400000);
}

function scoreVideo(v, profile, suit, now) {
  const age = AGE_SCORE[suit];
  const fit = v.impactLevel ? IMPACT_FIT[profile.movementStyle][v.impactLevel] : 0;
  const styleMatch = v.movementStyle === profile.movementStyle ? 1 : 0.5;
  const style = 0.5 * fit + 0.5 * styleMatch;

  let focus = 0.5;
  let matchedFocus = v.bodyFocus[0] || null;
  if (profile.bodyFocus.length) {
    if (v.bodyFocus[0] && profile.bodyFocus.includes(v.bodyFocus[0])) focus = 1;
    else {
      const sec = v.bodyFocus.slice(1).find((f) => profile.bodyFocus.includes(f));
      if (sec) { focus = 0.5; matchedFocus = sec; } else focus = 0;
    }
  }

  let fresh = 0;
  if (now && v.addedDate) {
    const d = daysBetween(v.addedDate, now);
    if (d !== null) fresh = Math.pow(0.5, d / FRESH_HALF_LIFE_DAYS);
  }

  let score =
    WEIGHTS.age * age + WEIGHTS.style * style + WEIGHTS.focus * focus +
    WEIGHTS.quality * v.qualityScore + WEIGHTS.fresh * fresh;

  if (profile.jointFriendly && v.impactLevel === 'LOW' && !isFloor(v)) score += ADJUST.jointFriendly;
  if (
    profile.ageGroup === 'S60' && profile.movementStyle === 'COMFORT' && v.bodyFocus.includes('BALANCE') &&
    (v.supportNeeded === 'CHAIR' || v.supportNeeded === 'WALL_COUNTER' || v.supportOptional)
  ) score += ADJUST.supportedBalance;
  if (isFloor(v) && v.bodyFocus.includes('CORE')) score += ADJUST.floorCore;
  if (v.bannedPhrase) score += ADJUST.claimLanguage; // TEEN never reaches this (gate G1)

  return { score: Math.round(score * 1e6) / 1e6, matchedFocus };
}

function buildReasons(v, profile, suit, matchedFocus, isAlternative) {
  const reasons = [];
  if (isAlternative && POSITION_VERSION[v.position[0]]) reasons.push(POSITION_VERSION[v.position[0]]);
  else if (v.impactLevel) reasons.push(IMPACT_LABEL[v.impactLevel]);
  // "Suits", not "Made for"/"Good for": we tag suitability (growth-marketer review, ux-accessibility-designer-02).
  reasons.push(suit === 'RECOMMENDED'
    ? `Suits ${AGE_LABEL[profile.ageGroup]}`
    : `Suits ${AGE_LABEL[profile.ageGroup]} with a few changes`);
  if (matchedFocus && FOCUS_LABEL[matchedFocus]) reasons.push(FOCUS_LABEL[matchedFocus]);
  else if (reasons.length < 2) reasons.push(v.movementStyle === profile.movementStyle ? 'Matches your style' : 'Gentle pace');
  return reasons.slice(0, 3);
}

/** First clause of a note (up to ":" or "."), used to skip a flag note the video note already covers. */
function leadClause(note) {
  return note.split(/[:.]/)[0].trim().toLowerCase();
}

function buildSafetyNotes(v, profile, suit) {
  const notes = [];
  const has = (f) => v.safetyFlags.includes(f);
  // The video's own PT note goes first: it carries any condition-claim wording (the card
  // shows the first note next to the title).
  if (v.safetyNote) notes.push(v.safetyNote);
  if (isFloor(v)) notes.push(SAFETY_NOTE.FLOOR_WORK);
  if (suit === 'OK_WITH_MODS') notes.push(SAFETY_NOTE.OPTIONS_SHOWN);
  if (v.supportNeeded === 'CHAIR' || v.supportNeeded === 'WALL_COUNTER' || v.supportOptional || has('BALANCE_DEMAND')) {
    notes.push(SAFETY_NOTE.SUPPORT);
  }
  if (v.hasJumps === true || has('JUMPS_PLYOMETRIC')) notes.push(SAFETY_NOTE.JUMPS);
  if (suit !== 'NOT_RECOMMENDED') {
    if (profile.ageGroup === 'TEEN') {
      if (has('SPINAL_FLEXION_REPEATED')) notes.push(SAFETY_NOTE.BEND_TWIST_TEEN);
      else if (has('LOADED_TWIST')) notes.push(SAFETY_NOTE.TWIST_SLOW);
    } else if (has('SPINAL_FLEXION_REPEATED') || has('LOADED_TWIST')) notes.push(SAFETY_NOTE.BEND_TWIST);
  }
  if (v.position.includes('BED')) notes.push(SAFETY_NOTE.BED_POSITION);
  for (const [flag, note] of FLAG_NOTES) if (has(flag)) notes.push(note);

  const own = v.safetyNote ? v.safetyNote.toLowerCase() : '';
  const out = [];
  for (const n of notes) {
    if (out.includes(n)) continue;
    if (own && n !== v.safetyNote && own.includes(leadClause(n))) continue;
    out.push(n);
  }
  return out;
}

function badgesFor(v, suit, isAlternative) {
  const b = [];
  if (isFloor(v)) b.push('FLOOR_WORK');
  if (suit === 'OK_WITH_MODS') b.push('OPTIONS_SHOWN');
  if (isAlternative) b.push('ALTERNATIVE_VERSION');
  return b;
}

function byScoreThenId(a, b) {
  return b.score - a.score || (a.video.id < b.video.id ? -1 : a.video.id > b.video.id ? 1 : 0);
}

function signature(r) {
  const v = r.video;
  return `${v.bodyFocus[0] || ''}|${v.position[0] || ''}|${v.impactLevel || ''}`;
}

/** Stage 3: no 3-in-a-row by creator or signature, within a score window. */
function diversify(sorted, window) {
  const out = [];
  const rest = sorted.slice();
  const breaksRun = (cand) => {
    if (out.length < MAX_RUN) return false;
    const tail = out.slice(-MAX_RUN);
    const sameCreator = cand.video.creator !== '' && tail.every((r) => r.video.creator === cand.video.creator);
    const sameSig = tail.every((r) => signature(r) === signature(cand));
    return sameCreator || sameSig;
  };
  while (rest.length) {
    const top = rest[0];
    let pick = 0;
    if (breaksRun(top)) {
      const j = rest.findIndex((r, i) => i > 0 && top.score - r.score <= window + 1e-9 && !breaksRun(r));
      if (j > 0) pick = j;
    }
    out.push(rest.splice(pick, 1)[0]);
  }
  return out;
}

/**
 * Full ranking with everything the results page needs.
 *
 * @param {object} catalogue  catalogue.json, a video array, the curator file, or the output
 *        of normalizeCatalogue
 * @param {Profile} profile
 * @param {{ now?: string, limit?: number, safetyRules?: object[], diversityWindow?: number }} [options]
 *        now: ISO date for freshness (default: catalogue generated_at; none = no freshness)
 * @returns {{
 *   results: RankedResult[],
 *   notSuggested: RankedResult[],   // NOT_RECOMMENDED for this age: collapsed section, never mixed in
 *   hiddenFloorCount: number,       // D-003 "Floor versions are hidden" line
 *   gaps: string[],                 // D-003 hidden ids without a usable alternative
 *   excluded: { notApproved: number, teen: number, impact: number, equipment: number, duration: number },
 *   warnings: string[]
 * }}
 *
 * @typedef {Object} RankedResult
 * @property {Video} video
 * @property {number} score         6 decimals
 * @property {string[]} reasons     2-3 short labels, e.g. ["Low impact", "Suits 60 and over", "Legs & glutes"]
 * @property {string[]} safetyNotes plain-language notes (may be empty); the video's own note first
 * @property {string} redFlagNote   SAFETY_NOTE.RED_FLAG; show on every card or always on the player page
 * @property {string[]} badges      FLOOR_WORK | OPTIONS_SHOWN | ALTERNATIVE_VERSION
 * @property {string} suitability   effective suitability after PT rules
 */
export function rankCatalogue(catalogue, profile, options = {}) {
  const cat = normalizeCatalogue(catalogue);
  const p = normalizeProfile(profile);
  const rules = options.safetyRules || DEFAULT_SAFETY_RULES;
  const now = options.now ?? cat.generatedAt ?? null;
  const window = options.diversityWindow ?? DIVERSITY_WINDOW;
  const excluded = { notApproved: 0, teen: 0, impact: 0, equipment: 0, duration: 0 };

  const d003 = p.ageGroup === 'S60' && p.movementStyle === 'COMFORT' && !p.floorOk;

  // Stage 1: safety gates and filters.
  const hidden = [];
  const candidates = [];
  for (const v of cat.videos) {
    // G0: only videos that passed PT sign-off and are published.
    if (!v.ptApproved) { excluded.notApproved++; continue; }
    // G1: teen screen and claim language (M-011, M-012).
    if (p.ageGroup === 'TEEN' && (v.teenScreen !== 'PASS' || v.bannedPhrase)) { excluded.teen++; continue; }
    // G2: D-003. Unknown floor_work counts as floor here (fail-safe).
    if (d003 && v.bodyFocus.includes('CORE') && v.floorWork !== false) { hidden.push(v); continue; }
    // Impact gate: COMFORT means no high impact and no jumping (taxonomy 2, PT ranking-data-scientist-02).
    if (p.movementStyle === 'COMFORT' && comfortExcluded(v)) { excluded.impact++; continue; }
    // User filters (not safety): equipment and duration.
    if (p.equipment) {
      const has = new Set([...p.equipment, ...HOUSEHOLD_EQUIPMENT]);
      if (v.equipment.required.some((e) => !has.has(e))) { excluded.equipment++; continue; }
    }
    if (p.maxMinutes !== null && v.durationMin !== null && v.durationMin > p.maxMinutes) { excluded.duration++; continue; }
    candidates.push(v);
  }

  // Stage 2: G3 PT caps, scoring.
  const scored = candidates.map((v) => {
    const suit = effectiveSuitability(v, p.ageGroup, p.movementStyle, rules);
    const { score, matchedFocus } = scoreVideo(v, p, suit, now);
    return { video: v, score, suit, matchedFocus };
  });
  const mainIds = new Set(scored.filter((r) => r.suit !== 'NOT_RECOMMENDED').map((r) => r.video.id));

  const altIds = new Set();
  const gaps = [];
  for (const h of hidden) {
    if (h.alternativeId && mainIds.has(h.alternativeId) && !hidden.some((x) => x.id === h.alternativeId)) {
      altIds.add(h.alternativeId);
    } else if (effectiveSuitability(h, p.ageGroup, p.movementStyle, rules) !== 'NOT_RECOMMENDED') {
      // Only a gap when the floor video would otherwise have been suggested for this age.
      gaps.push(h.id);
    }
  }
  gaps.sort();

  const finish = (r) => {
    const isAlt = altIds.has(r.video.id);
    return {
      video: r.video,
      score: r.score,
      reasons: buildReasons(r.video, p, r.suit, r.matchedFocus, isAlt),
      safetyNotes: buildSafetyNotes(r.video, p, r.suit),
      badges: badgesFor(r.video, r.suit, isAlt),
      suitability: r.suit,
      redFlagNote: SAFETY_NOTE.RED_FLAG,
    };
  };

  const main = scored.filter((r) => r.suit !== 'NOT_RECOMMENDED').map(finish).sort(byScoreThenId);
  const notSuggested = scored.filter((r) => r.suit === 'NOT_RECOMMENDED').map(finish).sort(byScoreThenId);

  // Stage 3: diversity.
  let results = diversify(main, window);
  if (Number.isInteger(options.limit) && options.limit >= 0) results = results.slice(0, options.limit);

  return { results, notSuggested, hiddenFloorCount: hidden.length, gaps, excluded, warnings: cat.warnings };
}

/**
 * Ranked main list for a profile (what the results page shows first).
 * NOT_RECOMMENDED items are never in this list; use rankCatalogue for the
 * "not suggested" section, the D-003 hidden count and catalogue gaps.
 *
 * @param {object} catalogue
 * @param {Profile} profile
 * @param {object} [options]  see rankCatalogue
 * @returns {RankedResult[]}
 */
export function rankVideos(catalogue, profile, options = {}) {
  return rankCatalogue(catalogue, profile, options).results;
}
