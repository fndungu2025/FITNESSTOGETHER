// Ranker tests (owner: ranking-data-scientist). Fixtures E1-E9 from docs/ranking-spec.md.
// Run: node --test tests/rank.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  rankVideos, rankCatalogue, normalizeCatalogue, hasBannedPhrase, BANNED_PATTERNS, SAFETY_NOTE,
} from '../src/lib/rank.js';

const NOW = '2026-12-01';
let n = 0;

/** A PT-approved, published video with the spec section 5 defaults. */
function vid(id, over = {}) {
  n += 1;
  return {
    id,
    title: `Workout ${id}`,
    provider: 'YOUTUBE',
    video_id: `yt-${id}`,
    creator: over.creator ?? `creator-${id}`,
    duration_min: 20,
    suitability: { TEEN: 'RECOMMENDED', A18: 'RECOMMENDED', A40: 'RECOMMENDED', S60: 'RECOMMENDED' },
    movement_style: 'STANDARD',
    impact_level: 'LOW',
    has_jumps: false,
    body_focus: ['FULL'],
    position: ['STANDING'],
    support_needed: 'NONE',
    support_optional: false,
    equipment: [],
    safety_flags: [],
    quality_score: 0.8,
    alternative_id: null,
    added_date: NOW,
    banned_phrase: false,
    teen_screen: 'PASS',
    reviewed_by: 'physical-therapist-safety-reviewer',
    review_date: '2026-11-30',
    status: 'PUBLISHED',
    ...over,
  };
}
const cat = (videos) => ({ schema_version: '0.1', generated_at: NOW, videos });
const ids = (rs) => rs.map((r) => r.video.id);
const scores = (rs) => Object.fromEntries(rs.map((r) => [r.video.id, r.score]));

/* ---------------- E1: score components and body focus ordering ---------------- */
test('E1 body focus ordering: primary > secondary > OK_WITH_MODS > other focus', () => {
  const c = cat([
    vid('e1-d', { body_focus: ['UPPER'], impact_level: 'MODERATE', quality_score: 1.0 }),
    vid('e1-c', {
      body_focus: ['LEGS'], impact_level: 'MODERATE',
      suitability: { TEEN: 'RECOMMENDED', A18: 'RECOMMENDED', A40: 'OK_WITH_MODS', S60: 'RECOMMENDED' },
    }),
    vid('e1-b', { body_focus: ['FULL', 'LEGS'], impact_level: 'MODERATE' }),
    vid('e1-a', { body_focus: ['LEGS'], impact_level: 'MODERATE' }),
  ]);
  const rs = rankVideos(c, { ageGroup: 'A40', movementStyle: 'STANDARD', bodyFocus: 'LEGS' });
  assert.deepEqual(ids(rs), ['e1-a', 'e1-b', 'e1-c', 'e1-d']);
  assert.deepEqual(scores(rs), { 'e1-a': 0.97, 'e1-b': 0.845, 'e1-c': 0.82, 'e1-d': 0.75 });
  assert.ok(rs[2].badges.includes('OPTIONS_SHOWN'));
  assert.ok(rs[2].safetyNotes.includes(SAFETY_NOTE.OPTIONS_SHOWN));
  assert.deepEqual(rs[0].reasons, ['Moderate impact', 'Suits Adult 40-59', 'Legs & glutes']);
  assert.deepEqual(rs[2].reasons, ['Moderate impact', 'Suits Adult 40-59 with a few changes', 'Legs & glutes']);
});

/* ---------------- E2/E3: D-003 default and opt-in ---------------- */
function e2() {
  const base = { movement_style: 'COMFORT' };
  return cat([
    vid('e2-bridge-floor', { ...base, body_focus: ['CORE', 'LEGS'], position: ['FLOOR'], alternative_id: 'e2-bridge-bed' }),
    vid('e2-bridge-bed', { ...base, body_focus: ['CORE', 'LEGS'], position: ['BED'] }),
    vid('e2-deadbug-floor', { ...base, body_focus: ['CORE'], position: ['FLOOR'] }),
    vid('e2-seated-brace', { ...base, body_focus: ['CORE'], position: ['SEATED'], quality_score: 0.7 }),
    vid('e2-twist', { ...base, body_focus: ['CORE'], position: ['SEATED'], safety_flags: ['LOADED_TWIST'] }),
  ]);
}
const s60c = { ageGroup: 'S60', movementStyle: 'COMFORT', bodyFocus: ['CORE'] };

test('E2 D-003 default: floor core hidden for S60 + COMFORT, alternative badged, gap logged', () => {
  const out = rankCatalogue(e2(), s60c);
  assert.deepEqual(ids(out.results), ['e2-bridge-bed', 'e2-seated-brace']);
  assert.deepEqual(scores(out.results), { 'e2-bridge-bed': 0.97, 'e2-seated-brace': 0.955 });
  assert.deepEqual(ids(out.notSuggested), ['e2-twist']);
  assert.equal(out.notSuggested[0].score, 0.67);
  assert.equal(out.hiddenFloorCount, 2);
  assert.deepEqual(out.gaps, ['e2-deadbug-floor']);
  assert.ok(out.results[0].badges.includes('ALTERNATIVE_VERSION'));
  assert.equal(out.results[0].reasons[0], 'Bed version');
  assert.deepEqual(out.results[1].reasons, ['Low impact', 'Suits 60 and over', 'Core strength']);
  for (const r of [...out.results, ...out.notSuggested]) assert.ok(!r.video.position.includes('FLOOR'));
});

test('E3 D-003 opt-in (floorOk): floor core shown, penalised and badged', () => {
  const out = rankCatalogue(e2(), { ...s60c, floorOk: true });
  assert.deepEqual(ids(out.results), ['e2-bridge-bed', 'e2-seated-brace', 'e2-bridge-floor', 'e2-deadbug-floor']);
  assert.deepEqual(scores(out.results), {
    'e2-bridge-bed': 0.97, 'e2-seated-brace': 0.955, 'e2-bridge-floor': 0.82, 'e2-deadbug-floor': 0.82,
  });
  assert.equal(out.hiddenFloorCount, 0);
  assert.deepEqual(out.gaps, []);
  assert.ok(!out.results[0].badges.includes('ALTERNATIVE_VERSION'));
  assert.ok(out.results[2].badges.includes('FLOOR_WORK'));
  assert.ok(out.results[2].safetyNotes.includes(SAFETY_NOTE.FLOOR_WORK));
});

test('D-003 applies only to S60 + COMFORT; unknown floor_work is hidden (fail-safe)', () => {
  const c = cat([
    vid('floor-core', { movement_style: 'COMFORT', body_focus: ['CORE'], position: ['FLOOR'] }),
    vid('unknown-core', { movement_style: 'COMFORT', body_focus: ['CORE'], position: [], floor_work: 'unknown' }),
  ]);
  const s60 = rankCatalogue(c, s60c);
  assert.equal(s60.results.length, 0);
  assert.equal(s60.hiddenFloorCount, 2);
  const a40 = rankCatalogue(c, { ...s60c, ageGroup: 'A40' });
  assert.deepEqual(ids(a40.results).sort(), ['floor-core', 'unknown-core']);
  assert.equal(a40.hiddenFloorCount, 0);
});

/* ---------------- E4: teen rules (D-004, M-011, M-012) ---------------- */
test('E4 teen rules: screen required, banned phrase removed, jointFriendly ignored', () => {
  const c = cat([
    vid('e4-core-standing', { body_focus: ['CORE'], impact_level: 'MODERATE' }),
    vid('e4-core-low', { body_focus: ['CORE'] }),
    vid('e4-flat-belly', { body_focus: ['CORE'], banned_phrase: true }),
    vid('e4-sponsor', { body_focus: ['CORE'], teen_screen: 'EXCLUDED' }),
    vid('e4-unscreened', { body_focus: ['CORE'], teen_screen: undefined }),
    vid('e4-title-lint', { body_focus: ['CORE'], title: 'Burn Fat Fast Core' }),
  ]);
  const out = rankCatalogue(c, { ageGroup: 'TEEN', movementStyle: 'STANDARD', bodyFocus: ['CORE'], jointFriendly: true });
  assert.deepEqual(ids(out.results), ['e4-core-standing', 'e4-core-low']);
  assert.deepEqual(scores(out.results), { 'e4-core-standing': 0.97, 'e4-core-low': 0.945 });
  assert.deepEqual(out.notSuggested, []);
  assert.equal(out.excluded.teen, 4);
  assert.equal(out.results[0].reasons[1], 'Suits Teen 13-17');
});

test('teen profile: weight-related fields are never read; snake_case weight is ignored', () => {
  const c = cat([vid('t1', { impact_level: 'LOW' }), vid('t2', { impact_level: 'MODERATE' })]);
  const a = rankVideos(c, { ageGroup: 'TEEN', movementStyle: 'STANDARD' });
  const b = rankVideos(c, { ageGroup: 'TEEN', movementStyle: 'STANDARD', joint_friendly: true, weightRange: 'X' });
  assert.deepEqual(a, b);
});

/* ---------------- E5: joint-friendly boost ---------------- */
test('E5 jointFriendly promotes LOW (not floor) by 0.03 and never filters', () => {
  const c = cat([
    vid('e5-legs-mod', { body_focus: ['LEGS'], impact_level: 'MODERATE' }),
    vid('e5-legs-low', { body_focus: ['LEGS'] }),
    vid('e5-full-low', { body_focus: ['FULL', 'LEGS'] }),
    vid('e5-legs-low-floor', { body_focus: ['LEGS'], position: ['FLOOR'] }),
  ]);
  const prof = { ageGroup: 'A40', movementStyle: 'STANDARD', bodyFocus: 'LEGS' };
  const off = rankVideos(c, prof);
  assert.deepEqual(ids(off), ['e5-legs-mod', 'e5-legs-low', 'e5-legs-low-floor', 'e5-full-low']);
  const on = rankVideos(c, { ...prof, jointFriendly: true });
  assert.deepEqual(ids(on), ['e5-legs-low', 'e5-legs-mod', 'e5-legs-low-floor', 'e5-full-low']);
  assert.deepEqual(scores(on), {
    'e5-legs-low': 0.975, 'e5-legs-mod': 0.97, 'e5-legs-low-floor': 0.945, 'e5-full-low': 0.85,
  });
  assert.equal(on.length, off.length);
});

/* ---------------- E6: impact filter, PT cap, claim penalty ---------------- */
test('E6 impact filter: COMFORT never gets HIGH impact or jumps; PT cap and claim penalty', () => {
  const C = { movement_style: 'COMFORT', body_focus: ['CORE'] };
  const c = cat([
    vid('e6-standing-core', C),
    vid('e6-belly-melt', { ...C, banned_phrase: true }),
    vid('e6-mobility', { movement_style: 'COMFORT', body_focus: ['MOBILITY'], quality_score: 0.5 }),
    vid('e6-crunch', { ...C, position: ['FLOOR'], safety_flags: ['SPINAL_FLEXION_REPEATED'] }),
    vid('e6-hiit-core', { body_focus: ['CORE'], impact_level: 'HIGH', quality_score: 1.0 }),
    vid('e6-jumps', { ...C, has_jumps: true }),
    vid('e6-no-impact', { ...C, impact_level: undefined }),
  ]);
  const out = rankCatalogue(c, { ageGroup: 'A40', movementStyle: 'COMFORT', bodyFocus: ['CORE'] });
  assert.deepEqual(ids(out.results), ['e6-standing-core', 'e6-belly-melt', 'e6-mobility', 'e6-crunch']);
  assert.deepEqual(scores(out.results), {
    'e6-standing-core': 0.97, 'e6-belly-melt': 0.87, 'e6-mobility': 0.675, 'e6-crunch': 0.67,
  });
  assert.equal(out.excluded.impact, 3);
  const crunch = out.results[3];
  assert.deepEqual(crunch.badges, ['FLOOR_WORK', 'OPTIONS_SHOWN']);
  assert.ok(crunch.safetyNotes.includes(SAFETY_NOTE.BEND_TWIST));

  // STANDARD users still see HIGH impact, ranked by score.
  const std = rankVideos(c, { ageGroup: 'A18', movementStyle: 'STANDARD', bodyFocus: ['CORE'] });
  assert.ok(ids(std).includes('e6-hiit-core'));
});

/* ---------------- E7: diversity ---------------- */
test('E7 diversity: no 3 in a row from one channel when a close alternative exists', () => {
  const S = { movement_style: 'STRENGTH', body_focus: ['UPPER'] };
  const c = cat([
    vid('e7-a', { ...S, creator: 'kim', quality_score: 0.9 }),
    vid('e7-b', { ...S, creator: 'kim', quality_score: 0.9 }),
    vid('e7-c', { ...S, creator: 'kim', quality_score: 0.9 }),
    vid('e7-d', { ...S, creator: 'lee', position: ['SEATED'], quality_score: 0.7 }),
    vid('e7-e', { ...S, creator: 'max', body_focus: ['FULL', 'UPPER'] }),
  ]);
  const rs = rankVideos(c, { ageGroup: 'A18', movementStyle: 'STRENGTH', bodyFocus: ['UPPER'] });
  assert.deepEqual(ids(rs), ['e7-a', 'e7-b', 'e7-d', 'e7-c', 'e7-e']);
});

test('diversity: one channel with many near-identical videos does not flood the top', () => {
  const vids = [];
  for (let i = 0; i < 6; i++) vids.push(vid(`flood-${i}`, { creator: 'same', body_focus: ['LEGS'], quality_score: 0.9 }));
  for (let i = 0; i < 3; i++) vids.push(vid(`other-${i}`, { creator: `o${i}`, body_focus: ['LEGS'], position: ['SEATED'], quality_score: 0.6 }));
  const rs = rankVideos(cat(vids), { ageGroup: 'A18', movementStyle: 'STANDARD', bodyFocus: 'LEGS' });
  for (let i = 2; i < 8; i++) {
    const run = rs.slice(i - 2, i + 1).map((r) => r.video.creator);
    assert.ok(!(run[0] === run[1] && run[1] === run[2]), `3 in a row at ${i}: ${ids(rs).join(',')}`);
  }
});

/* ---------------- E8: tie-break, freshness, fail-safe ---------------- */
test('E8 deterministic tie-break by id, freshness half-life, missing suitability = not suggested', () => {
  const C = { movement_style: 'COMFORT' };
  const c = cat([
    vid('e8-b', C), vid('e8-a', C),
    vid('e8-old', { ...C, added_date: '2026-06-04' }),
    vid('e8-nosuit', { ...C, suitability: { A18: 'RECOMMENDED' } }),
  ]);
  const out = rankCatalogue(c, { ageGroup: 'S60', movementStyle: 'COMFORT' });
  assert.deepEqual(ids(out.results), ['e8-a', 'e8-b', 'e8-old']);
  assert.deepEqual(scores(out.results), { 'e8-a': 0.845, 'e8-b': 0.845, 'e8-old': 0.82 });
  assert.deepEqual(ids(out.notSuggested), ['e8-nosuit']);
  assert.equal(out.notSuggested[0].score, 0.545);
});

/* ---------------- E9: supported balance ---------------- */
test('E9 supported balance boost for S60 + COMFORT', () => {
  const C = { movement_style: 'COMFORT', body_focus: ['BALANCE'] };
  const c = cat([
    vid('e9-free', { ...C, quality_score: 0.9 }),
    vid('e9-counter', { ...C, support_needed: 'WALL_COUNTER' }),
    vid('e9-chair-opt', { ...C, support_optional: true, quality_score: 0.6 }),
  ]);
  const rs = rankVideos(c, { ageGroup: 'S60', movementStyle: 'COMFORT', bodyFocus: 'BALANCE' });
  assert.deepEqual(ids(rs), ['e9-counter', 'e9-chair-opt', 'e9-free']);
  assert.deepEqual(scores(rs), { 'e9-counter': 1.02, 'e9-chair-opt': 0.99, 'e9-free': 0.985 });
  assert.ok(rs[0].safetyNotes.includes(SAFETY_NOTE.SUPPORT));
});

/* ---------------- PT approval gate ---------------- */
test('only PT-approved, published videos are ranked', () => {
  const c = cat([
    vid('ok'),
    vid('draft', { status: 'DRAFT' }),
    vid('no-review-date', { review_date: '' }),
    vid('other-reviewer', { reviewed_by: 'content-curator' }),
    vid('retired', { status: 'RETIRED' }),
  ]);
  const out = rankCatalogue(c, { ageGroup: 'A18', movementStyle: 'STANDARD' });
  assert.deepEqual(ids(out.results), ['ok']);
  assert.deepEqual(out.notSuggested, []);
  assert.equal(out.excluded.notApproved, 4);
});

/* ---------------- reasons and safety notes copy ---------------- */
test('reasons: 2-3 strings for every result, free of banned and weight wording', () => {
  const vids = [];
  const focuses = ['LEGS', 'CORE', 'UPPER', 'BACK', 'FULL', 'CARDIO', 'MOBILITY', 'BALANCE'];
  const impacts = ['LOW', 'MODERATE', 'HIGH'];
  let i = 0;
  for (const f of focuses) for (const imp of impacts) {
    vids.push(vid(`r-${f}-${imp}`, {
      body_focus: [f, focuses[(focuses.indexOf(f) + 1) % 8]], impact_level: imp,
      position: i % 3 === 0 ? ['FLOOR'] : ['STANDING'], has_jumps: imp === 'HIGH',
      support_needed: i % 2 ? 'CHAIR' : 'NONE', movement_style: ['COMFORT', 'STANDARD', 'STRENGTH'][i % 3],
      safety_flags: i % 4 === 0 ? ['LOADED_TWIST', 'BALANCE_DEMAND'] : [],
      suitability: { TEEN: 'OK_WITH_MODS', A18: 'RECOMMENDED', A40: 'OK_WITH_MODS', S60: 'RECOMMENDED' },
    }));
    i++;
  }
  const extra = [/good for/i, /made for/i, /\bweight\b/i, /\bfat\b/i, /\bburn/i, /\bbelly\b/i, /\bslim/i, /\bsize\b/i, /\blose\b/i];
  let checked = 0;
  for (const ageGroup of ['TEEN', 'A18', 'A40', 'S60'])
    for (const movementStyle of ['COMFORT', 'STANDARD', 'STRENGTH'])
      for (const bodyFocus of [[], ...focuses.map((f) => [f])])
        for (const floorOk of [false, true]) {
          const out = rankCatalogue(cat(vids), { ageGroup, movementStyle, bodyFocus, floorOk, jointFriendly: true });
          for (const r of [...out.results, ...out.notSuggested]) {
            assert.ok(r.reasons.length >= 2 && r.reasons.length <= 3, `${r.video.id}: ${r.reasons}`);
            for (const text of [...r.reasons, ...r.safetyNotes]) {
              assert.equal(typeof text, 'string');
              assert.ok(text.length > 0 && text.length <= 90, text);
              assert.ok(!hasBannedPhrase(text), `banned phrase in "${text}"`);
              for (const re of extra) assert.ok(!re.test(text), `"${text}" matches ${re}`);
            }
            checked++;
          }
        }
  assert.ok(checked > 1000);
});

test('banned phrase lint catches the curator lint gaps', () => {
  for (const t of ['Flat Belly in 7 days', 'Walk Off Belly Fat', 'burn fat fast', 'Lose fat at home',
    'Toned arms', 'FAT BURNING HIIT', 'Belly melt', 'lose 10 lbs']) assert.ok(hasBannedPhrase(t), t);
  for (const t of ['Seated Core Workout for Seniors', 'Standing abs', 'Tummy-friendly stretch',
    'Low impact cardio', 'Strong legs at 60']) assert.ok(!hasBannedPhrase(t), t);
  assert.ok(BANNED_PATTERNS.length > 20);
});

/* ---------------- empty and edge cases ---------------- */
test('empty results: empty catalogue, unknown format, everything gated', () => {
  const p = { ageGroup: 'S60', movementStyle: 'COMFORT' };
  assert.deepEqual(rankVideos(cat([]), p), []);
  assert.deepEqual(rankVideos([], p), []);
  assert.deepEqual(rankVideos({}, p), []);
  assert.deepEqual(rankVideos(null, p), []);
  const out = rankCatalogue(cat([vid('hiit', { impact_level: 'HIGH' })]), p);
  assert.deepEqual(out.results, []);
  assert.equal(out.excluded.impact, 1);
});

test('invalid profile throws a TypeError', () => {
  assert.throws(() => rankVideos(cat([]), { ageGroup: 'KID', movementStyle: 'COMFORT' }), TypeError);
  assert.throws(() => rankVideos(cat([]), { ageGroup: 'A18' }), TypeError);
  assert.throws(() => rankVideos(cat([]), null), TypeError);
});

test('equipment and maxMinutes filters; household items never filter', () => {
  const c = cat([
    vid('bw', { equipment: [] }),
    vid('db', { equipment: ['dumbbells'] }),
    vid('db-opt', { equipment: ['dumbbells_light_or_household'] }),
    vid('chair', { equipment: ['chair', 'mat'] }),
    vid('long', { duration_min: 45 }),
  ]);
  const out = rankCatalogue(c, { ageGroup: 'A18', movementStyle: 'STANDARD', equipment: [], maxMinutes: 30 });
  assert.deepEqual(ids(out.results).sort(), ['bw', 'chair', 'db-opt']);
  assert.equal(out.excluded.equipment, 1);
  assert.equal(out.excluded.duration, 1);
  const withDb = rankVideos(c, { ageGroup: 'A18', movementStyle: 'STANDARD', equipment: ['DUMBBELLS'] });
  assert.equal(withDb.length, 5);
});

test('deterministic: same input gives identical output regardless of catalogue order', () => {
  const vids = [];
  for (let i = 0; i < 30; i++) vids.push(vid(`d-${String(i).padStart(2, '0')}`, {
    creator: `c${i % 4}`, body_focus: [['LEGS', 'CORE', 'FULL'][i % 3]],
    impact_level: ['LOW', 'MODERATE'][i % 2], quality_score: [0.6, 0.8, 0.8, 1][i % 4],
  }));
  const p = { ageGroup: 'A40', movementStyle: 'STANDARD', bodyFocus: ['LEGS', 'CORE'] };
  const a = rankVideos(cat(vids), p, { now: NOW });
  const b = rankVideos(cat(vids.slice().reverse()), p, { now: NOW });
  const c2 = rankVideos(cat(vids), p, { now: NOW });
  assert.deepEqual(ids(a), ids(b));
  assert.deepEqual(a, c2);
});

test('limit option and pre-normalised catalogue', () => {
  const norm = normalizeCatalogue(cat([vid('a'), vid('b'), vid('c')]));
  assert.equal(normalizeCatalogue(norm), norm);
  assert.equal(rankVideos(norm, { ageGroup: 'A18', movementStyle: 'STANDARD' }, { limit: 2 }).length, 2);
});

/* ---------------- curator format ---------------- */
test('normalizeCatalogue maps curator tag names', () => {
  const curator = {
    meta: {},
    slots: {
      'S60-01': {
        primary: {
          id: 'abc', title: 'Seated Core', channel: 'Chan', min: 9.5, quality_score: 0.67,
          tags: {
            age_groups_proposed: ['S60', 'A40'], movement_style: 'COMFORT', impact_level: 'LOW',
            has_jumps: 'unknown', body_focus: ['CORE'], position: ['SEATED_WHEELCHAIR'],
            support_needed: 'unknown', equipment: ['chair_probable', 'mat_optional', 'strap_optional'],
            floor_work: 'no', chair_option: 'yes',
            safety_flags_inferred: ['CHECK_LOADED_TWIST (oblique work)', 'LOADED_SPINAL_FLEXION', 'BALANCE_DEMAND (split stance)'],
          },
        },
        alternate: { id: 'alt', title: 'x', channel: 'y', min: 10 },
      },
      'S60-05': { primary: null, alternate: null, empty_reason: 'none' },
    },
  };
  const { videos } = normalizeCatalogue(curator);
  assert.equal(videos.length, 1);
  const v = videos[0];
  assert.equal(v.creator, 'Chan');
  assert.equal(v.durationMin, 9.5);
  assert.deepEqual(v.suitability, { TEEN: 'NOT_RECOMMENDED', A18: 'NOT_RECOMMENDED', A40: 'OK_WITH_MODS', S60: 'OK_WITH_MODS' });
  assert.deepEqual(v.position, ['SEATED']);
  assert.equal(v.wheelchairAccessible, true);
  assert.equal(v.hasJumps, null);
  assert.equal(v.supportNeeded, null);
  assert.equal(v.floorWork, false);
  assert.deepEqual(v.equipment, { required: ['CHAIR'], optional: ['MAT', 'STRAP'] });
  assert.deepEqual(v.safetyFlags, ['BALANCE_DEMAND', 'LOADED_TWIST', 'SPINAL_FLEXION_REPEATED']);
  assert.deepEqual(v.pendingFlags, ['LOADED_TWIST']);
  assert.equal(v.status, 'DRAFT');
  assert.equal(v.ptApproved, false);
});

test('real curator review file normalises and ranks nothing (no PT sign-off yet)', () => {
  const file = fileURLToPath(new URL('../catalogue/review/01-curator.json', import.meta.url));
  if (!existsSync(file)) return;
  const json = JSON.parse(readFileSync(file, 'utf8'));
  const norm = normalizeCatalogue(json);
  assert.equal(norm.videos.length, 48);
  for (const v of norm.videos) {
    assert.ok(v.bodyFocus.length >= 1, v.id);
    assert.ok(v.movementStyle && v.impactLevel, v.id);
  }
  const out = rankCatalogue(json, { ageGroup: 'S60', movementStyle: 'COMFORT' });
  assert.deepEqual(out.results, []);
  assert.equal(out.excluded.notApproved, 48);
});
