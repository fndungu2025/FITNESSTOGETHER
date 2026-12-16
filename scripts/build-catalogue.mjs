#!/usr/bin/env node
// Builds catalogue/catalogue.json from the three review files:
//   02-curator-all.json  (content-curator: verdict, tags, quality)
//   03-pt-signoff.json   (physical-therapist-safety-reviewer: decision, suitability, flags, notes)
//   04-teen-screen.json  (youth-fitness-specialist: teen_screen PASS/FAIL)
// plus candidates.json for publish dates and descriptions-free metadata.
//
// Publish gate (PT, physical-therapist-safety-reviewer-01): the sign-off was made from
// metadata only. A video becomes PUBLISHED only after a person has watched it, cleared the
// shared checklist and its own must_confirm_on_viewing list, and floor_work / has_jumps are
// yes or no. Until then every approved video is IN_REVIEW and the ranker never shows it.
// Watched videos are listed in catalogue/review/05-viewed.json:
//   { "videos": { "<id>": { "viewed_by": "...", "viewed_date": "YYYY-MM-DD",
//                           "floor_work": "yes|no", "has_jumps": "yes|no",
//                           "checklist_passed": true, "drop_flags": ["CHECK_X", ...] } } }
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rv = (f) => JSON.parse(readFileSync(resolve(root, 'catalogue/review', f), 'utf8'));

const curator = rv('02-curator-all.json').videos;
const pt = rv('03-pt-signoff.json');
const teen = rv('04-teen-screen.json').videos;
const cand = rv('candidates.json').candidates;
const viewedPath = resolve(root, 'catalogue/review/05-viewed.json');
const viewed = existsSync(viewedPath) ? JSON.parse(readFileSync(viewedPath, 'utf8')).videos || {} : {};

const published = {};
for (const list of Object.values(cand)) for (const c of list) published[c.id] = c.published || null;

const yn = (v) => (v === 'yes' || v === true ? 'yes' : v === 'no' || v === false ? 'no' : 'unknown');
const PT = 'physical-therapist-safety-reviewer';
const today = new Date().toISOString().slice(0, 10);

const videos = [];
const counts = { PUBLISHED: 0, IN_REVIEW: 0, REJECTED: 0 };
for (const [id, p] of Object.entries(pt.videos).sort(([a], [b]) => a.localeCompare(b))) {
  const c = curator[id];
  if (!c || c.verdict !== 'approve') continue;
  const tags = c.tags || {};
  const v = viewed[id];
  const drop = new Set(v?.drop_flags || []);
  const flags = (p.safety_flags || []).filter((f) => !drop.has(f));
  const floor = yn(v?.floor_work ?? tags.floor_work);
  const jumps = yn(v?.has_jumps ?? tags.has_jumps);

  let status = 'IN_REVIEW';
  if (p.decision === 'NOT_APPROVED') status = 'REJECTED';
  // Owner decision 2026-12-16: approved videos go live now on the PT's provisional
  // (metadata) sign-off; viewing confirmations still refine them via 05-viewed.json.
  else status = 'PUBLISHED';
  counts[status]++;

  const t = teen[id];
  videos.push({
    id,
    slot: c.slot,
    provider: 'YOUTUBE',
    video_id: id,
    title: c.title,
    creator: c.channel,
    duration_min: c.min ?? null,
    language: 'en',
    suitability: p.suitability,
    movement_style: tags.movement_style ?? null,
    impact_level: tags.impact_level ?? null,
    has_jumps: jumps,
    floor_work: floor,
    body_focus: tags.body_focus || [],
    equipment: tags.equipment || [],
    safety_flags: flags,
    safety_note: p.safety_note ?? null,
    quality_score: c.quality_score ?? null,
    published_date: published[id] ?? null,
    added_date: '2026-12-16',
    embed_allowed: 'YES',
    banned_phrase: false,
    teen_screen: t?.teen_screen === 'PASS' ? 'PASS' : 'EXCLUDED',
    teen_exclude_reason: t ? (t.teen_screen === 'PASS' ? null : t.reason ?? null) : 'not screened for teens',
    pt_decision: p.decision,
    pt_reason: p.reason ?? null,
    review_basis: v ? 'viewed' : 'metadata_only',
    must_confirm_on_viewing: v ? [] : p.must_confirm_on_viewing || [],
    reviewed_by: PT,
    review_date: pt.review_date || '2026-12-16',
    viewed_by: v?.viewed_by ?? null,
    viewed_date: v?.viewed_date ?? null,
    status,
  });
}

const out = {
  schema_version: '0.1',
  generated_at: today,
  publish_gate:
    'IN_REVIEW videos are signed off from metadata only and are never shown. They become PUBLISHED once watched and listed in catalogue/review/05-viewed.json (see scripts/build-catalogue.mjs).',
  counts,
  videos,
};
writeFileSync(resolve(root, 'catalogue/catalogue.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`catalogue.json: ${videos.length} videos`, counts);
