#!/usr/bin/env node
// Builds tests/fixtures/catalogue.published.json for QA and smoke tests (owner: tech-lead).
// TEST DATA ONLY: copies a few entries from catalogue/catalogue.json and marks them
// PUBLISHED so the results and video views can be exercised. These videos have NOT been
// watched or cleared by the PT gate. Never serve this file in production (vite.config.js
// refuses FT_CATALOGUE on a Netlify production build).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const real = JSON.parse(readFileSync(resolve(root, 'catalogue/catalogue.json'), 'utf8'));
const byId = new Map(real.videos.map((v) => [v.id, v]));
const pick = (id, over = {}) => {
  const v = byId.get(id);
  if (!v) throw new Error(`fixture: ${id} not in catalogue`);
  return {
    ...v,
    title: `[QA fixture] ${v.title}`,
    floor_work: v.floor_work === 'unknown' ? 'no' : v.floor_work,
    has_jumps: v.has_jumps === 'unknown' ? 'no' : v.has_jumps,
    status: 'PUBLISHED',
    viewed_by: 'qa-fixture (not a real review)',
    viewed_date: '2026-12-16',
    review_date: v.review_date || '2026-12-16',
    reviewed_by: 'physical-therapist-safety-reviewer',
    ...over,
  };
};

const videos = [
  pick('-_1Sy1S2y2A', { captions: true, intensity_rpe: { min: 2, max: 3 },
    before_you_start: ['Use a sturdy chair without wheels.', 'Sit tall with both feet flat.'],
    regression: ['Do fewer repetitions and rest between moves.'], progression: ['Hold each move a little longer.'] }),
  pick('2LFpdBdwk5g', { captions: false }),
  // Synthetic floor core video for the D-003 path (S60 + Comfort): tags changed on purpose.
  pick('8oG7U22sEjg', { suitability: { TEEN: 'OK_WITH_MODS', A18: 'RECOMMENDED', A40: 'OK_WITH_MODS', S60: 'OK_WITH_MODS' },
    movement_style: 'COMFORT', floor_work: 'yes', has_jumps: 'no', alternative_id: '2LFpdBdwk5g', teen_screen: 'PASS' }),
  pick('cqvG7Tm9yok'),
  pick('Hfdajt9lWFo'),
  pick('z4uaQIfNNZw', { safety_flags: ['FLASHING_LIGHTS'] }), // exercises the flashing-lights dialog (synthetic flag)
  pick('JKJ4g42mY0A', { teen_screen: 'PASS' }),
  pick('nV50KXgcgDo'),
  pick('0yYiErHenzs', { equipment: ['dumbbells'] }),
  pick('UY6vVRtl1Yk'),
];

writeFileSync(resolve(root, 'tests/fixtures/catalogue.published.json'), JSON.stringify({
  schema_version: real.schema_version,
  generated_at: '2026-12-16T00:00:00Z',
  fixture: 'QA ONLY. Not safety-checked. See tests/fixtures/make-fixture.mjs.',
  videos,
}, null, 2) + '\n');
console.log(`fixture: ${videos.length} videos`);
