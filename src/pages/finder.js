// Finder, results and video views of index.html (owner: tech-lead).
// Spec: docs/design/app-ui.md sections 3-5 with the peer-review changes in
// .claude/team/messages/ux-accessibility-designer-02.md. Ranking runs on the device with
// src/lib/rank.js; nothing about the person is sent anywhere. The weight range never leaves
// this file's storage helper: only the derived jointFriendly boolean reaches the ranker.
import { rankCatalogue, SAFETY_NOTE } from '../lib/rank.js';
import { h, $, $$, sr, announce, focusEl, confirmDialog } from '../app/dom.js';
import { loadCatalogue, listOf, effortText, hasCaptions, hasFlashing } from '../app/catalogue.js';
import { loadProfile, saveProfile, jointFriendlyFrom, nudgeDismissed, dismissNudge } from '../app/storage.js';
import { onInstallAvailable, installPromptAvailable, promptInstall, isStandalone } from '../app/chrome.js';

export const AGE_LABEL = { TEEN: 'Teen 13-17', A18: 'Adult 18-39', A40: 'Adult 40-59', S60: '60 and over' };
export const STYLE_LABEL = { COMFORT: 'Comfort', STANDARD: 'Standard', STRENGTH: 'Strength-focus' };
export const FOCUS_LABEL = {
  LEGS: 'Legs & glutes', CORE: 'Core & belly', FULL: 'Full body', CARDIO: 'Cardio & conditioning',
  MOBILITY: 'Mobility & flexibility', BALANCE: 'Balance & stability',
  UPPER: 'Arms, chest & shoulders', BACK: 'Back & posture',
};
const IMPACT_LABEL = { LOW: 'Low impact', MODERATE: 'Moderate impact', HIGH: 'High impact' };
const EQUIPMENT_LABEL = {
  DUMBBELLS: 'dumbbells', KETTLEBELL: 'kettlebell', BARBELL: 'barbell', RESISTANCE_BAND: 'resistance band',
  MINI_BAND: 'mini band', STRAP: 'strap', STEP: 'step', BENCH: 'bench',
};
const SITE = 'FitnessTogether';

const BEFORE_START_FALLBACK = [
  'Clear the space around you. Wear shoes with grip, not socks.',
  'Keep a sturdy chair or counter within reach (not a chair that folds or has wheels).',
  "Go at your own pace. It's fine to pause or sit down.",
];
const EASIER_FALLBACK = 'Go slower, make the movement smaller, hold a sturdy chair or counter, or do it seated. Rest whenever you need to.';

const views = { finder: $('#view-finder'), results: $('#view-results'), video: $('#view-video') };
const form = $('#finder-form');
let catalogue = null;
const filters = { under20: false, noEquipment: false, chair: false };

/* ------------------------------------------------------------------------------------ */
/* Routing: views are driven by the query string; Back works through history entries.  */
/* ------------------------------------------------------------------------------------ */

function currentView(params = new URLSearchParams(location.search)) {
  if (params.has('video')) return 'video';
  if (params.has('age') && params.has('style')) return 'results';
  return 'finder';
}

function navigate(url, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  render({ moveFocus: true });
}

function showView(name) {
  for (const [k, el] of Object.entries(views)) el.hidden = k !== name;
}

async function render({ moveFocus = false } = {}) {
  const params = new URLSearchParams(location.search);
  const view = currentView(params);
  showView(view);
  if (view === 'finder') {
    document.title = `Find a workout - ${SITE}`;
    fillFormFromProfile(profileFromParams(params) || loadProfile());
    if (moveFocus) focusEl($('#finder-title'));
    return;
  }
  if (view === 'results') await renderResults(params, moveFocus);
  else await renderVideo(params.get('video'), moveFocus);
}

/* ------------------------------------------------------------------------------------ */
/* Profile                                                                               */
/* ------------------------------------------------------------------------------------ */

function profileFromParams(params) {
  const age = params.get('age');
  const style = params.get('style');
  if (!AGE_LABEL[age] || !STYLE_LABEL[style]) return null;
  const focus = (params.get('focus') || '').split(',').filter((f) => FOCUS_LABEL[f]).slice(0, 2);
  const stored = loadProfile() || {};
  return {
    ...stored,
    age_group: age,
    movement_style: style,
    body_focus: focus,
    floor_opt_in: age === 'S60' && style === 'COMFORT' ? stored.floor_opt_in === true : false,
  };
}

function resultsUrl(p) {
  const q = new URLSearchParams({ age: p.age_group, style: p.movement_style });
  if (p.body_focus?.length) q.set('focus', p.body_focus.join(','));
  return `/?${q}`;
}

function rankFor(p, extra = {}) {
  return rankCatalogue(catalogue.normalized, {
    ageGroup: p.age_group,
    movementStyle: p.movement_style,
    bodyFocus: p.body_focus,
    floorOk: p.floor_opt_in === true,
    jointFriendly: jointFriendlyFrom(p),
    ...extra,
  });
}

/* ------------------------------------------------------------------------------------ */
/* Finder form (app-ui.md 3)                                                             */
/* ------------------------------------------------------------------------------------ */

function fillFormFromProfile(p) {
  if (!p) { updateMoreOptions(); return; }
  for (const r of $$('input[name="age"]', form)) r.checked = r.value === p.age_group;
  for (const r of $$('input[name="style"]', form)) r.checked = r.value === p.movement_style;
  const focus = p.body_focus || [];
  for (const c of $$('input[name="focus"]', form)) {
    c.checked = c.value === 'ANY' ? focus.length === 0 : focus.includes(c.value);
  }
  updateMoreOptions(p);
  updateFocusHint();
}

function formValues() {
  const age = $('input[name="age"]:checked', form)?.value || null;
  const style = $('input[name="style"]:checked', form)?.value || null;
  const focus = $$('input[name="focus"]:checked', form).map((c) => c.value).filter((v) => v !== 'ANY');
  const weight = $('input[name="weight"]:checked', form)?.value || 'NO_ANSWER';
  const floor = $('#floor-ok', form)?.checked === true;
  return { age, style, focus, weight, floor };
}

function updateFocusHint() {
  const picked = $$('input[name="focus"]:checked', form).filter((c) => c.value !== 'ANY').length;
  $('#focus-hint').hidden = picked < 2;
}

form.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'focus') {
    const any = $('input[name="focus"][value="ANY"]', form);
    const picks = $$('input[name="focus"]:checked', form).filter((c) => c.value !== 'ANY');
    if (t.value === 'ANY' && t.checked) {
      for (const c of picks) c.checked = false;
    } else if (t.value !== 'ANY') {
      if (picks.length > 2) {
        t.checked = false; // refuse the 3rd pick; never silently untick an earlier one
        announce('You can pick up to 2. Unselect one to choose another.');
      }
      const now = $$('input[name="focus"]:checked', form).filter((c) => c.value !== 'ANY').length;
      any.checked = now === 0;
    } else if (!t.checked && picks.length === 0) {
      any.checked = true;
    }
    updateFocusHint();
  }
  if (t.name === 'age' || t.name === 'style') {
    const v = formValues();
    updateMoreOptions({ ...(loadProfile() || {}), age_group: v.age, movement_style: v.style });
    // D-004: choosing TEEN deletes any saved weight range at once.
    if (v.age === 'TEEN') {
      const stored = loadProfile();
      if (stored) saveProfile({ ...stored, age_group: 'TEEN' });
    }
  }
});

/** "More options": weight range (adults only, absent from the DOM otherwise) and the
 *  D-003 floor checkbox (S60 + COMFORT only). Not rendered when neither applies. */
function updateMoreOptions(p = {}) {
  const slot = $('#more-options-slot');
  const v = formValues();
  const age = v.age ?? p.age_group;
  const style = v.style ?? p.movement_style;
  const showWeight = age && age !== 'TEEN';
  const showFloor = age === 'S60' && style === 'COMFORT';
  const prevOpen = $('details', slot)?.open;
  const weightNow = $('input[name="weight"]:checked', form)?.value ?? p.weight_range ?? 'NO_ANSWER';
  const floorNow = $('#floor-ok', form)?.checked ?? p.floor_opt_in === true;
  slot.replaceChildren();
  if (!showWeight && !showFloor) return;

  const body = h('div', { class: 'disclosure__body stack' });
  if (showWeight) {
    const opts = [
      ['NO_ANSWER', 'Prefer not to say'], ['U60', 'Under 60 kg (under 132 lb)'],
      ['60_85', '60-85 kg (132-187 lb)'], ['85_110', '85-110 kg (187-243 lb)'],
      ['110P', '110 kg and over (243 lb and over)'],
    ];
    body.append(h('fieldset', { class: 'fieldset', id: 'weight-group', 'aria-describedby': 'weight-hint' },
      h('legend', { class: 'fieldset__legend' }, 'Weight range (optional)'),
      h('p', { class: 'field__hint', id: 'weight-hint' }, 'Only used to show low-impact options first. Kept on this device, never shared. No BMI.'),
      h('div', { class: 'choice-cards' }, opts.map(([val, label]) =>
        h('label', { class: 'choice-card' },
          h('input', { class: 'choice-card__input', type: 'radio', name: 'weight', value: val, checked: weightNow === val }),
          h('span', { class: 'choice-card__body' }, h('span', { class: 'choice-card__title' }, label)))))));
  }
  if (showFloor) {
    body.append(h('div', { class: 'check' },
      h('input', { id: 'floor-ok', type: 'checkbox', checked: floorNow, 'aria-describedby': 'floor-hint' }),
      h('label', { class: 'check__label', for: 'floor-ok' }, 'I can get down to and up from the floor safely'),
      h('p', { class: 'check__hint', id: 'floor-hint' }, "Leave this unticked if you're not sure. We'll show seated, standing or bed versions of core workouts instead of floor versions.")));
  }
  slot.append(h('details', { class: 'disclosure', open: prevOpen === true },
    h('summary', {}, 'More options (optional)'), body));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = formValues();
  const errors = [];
  for (const fs of [$('#age-group'), $('#style-group')]) {
    fs.classList.remove('fieldset--error');
    fs.removeAttribute('aria-describedby');
    $('.field__error', fs)?.remove();
  }
  if (!v.age) errors.push(['age-group', 'Error: Choose your age group.']);
  if (!v.style) errors.push(['style-group', 'Error: Choose how you like to move.']);
  const slot = $('#error-summary-slot');
  slot.replaceChildren();
  if (errors.length) {
    for (const [id, text] of errors) {
      const fs = document.getElementById(id);
      fs.classList.add('fieldset--error');
      const err = h('p', { class: 'field__error', id: `${id}-error` }, text);
      fs.querySelector('legend').after(err);
      fs.setAttribute('aria-describedby', err.id);
    }
    const summary = h('div', { class: 'error-summary', tabindex: '-1' },
      h('h2', { class: 'error-summary__title' }, 'There is a problem'),
      h('ul', {}, errors.map(([id, text]) => h('li', {}, h('a', { href: `#${id}` }, text)))));
    slot.append(summary);
    summary.focus();
    return;
  }
  const p = saveProfile({
    age_group: v.age,
    movement_style: v.style,
    body_focus: v.focus,
    weight_range: v.weight,
    floor_opt_in: v.age === 'S60' && v.style === 'COMFORT' && v.floor,
  });
  navigate(resultsUrl(p));
});

function publishedCount() {
  return catalogue ? catalogue.normalized.videos.filter((v) => v.ptApproved).length : 0;
}

/** Offer only focuses with at least one approved video; the rest go in one "Coming soon" line. */
function updateFocusChips() {
  $('#focus-skeleton')?.remove();
  if (!catalogue) return;
  const available = new Set();
  for (const v of catalogue.normalized.videos) if (v.ptApproved) for (const f of v.bodyFocus) available.add(f);
  const soon = [];
  for (const label of $$('label[data-focus]', form)) {
    const f = label.dataset.focus;
    if (!available.has(f)) {
      soon.push(FOCUS_LABEL[f]);
      $('input', label).checked = false;
      label.remove();
    }
  }
  const cs = $('#coming-soon');
  if (soon.length) {
    cs.textContent = `Coming soon: ${soon.join('; ')}.`;
    cs.hidden = false;
  }
  if (!$$('input[name="focus"]:checked', form).length) $('input[name="focus"][value="ANY"]', form).checked = true;
}

/* ------------------------------------------------------------------------------------ */
/* Results (app-ui.md 4)                                                                 */
/* ------------------------------------------------------------------------------------ */

function offlineNotice(text) {
  return h('p', { class: 'notice notice--offline' }, text);
}

function errorNotice(text, retry) {
  return h('div', { class: 'notice notice--error stack' }, h('p', {}, text),
    h('button', { class: 'btn btn--secondary', type: 'button', onclick: retry }, 'Try again'));
}

function shortDisclaimer() {
  return h('p', { class: 'site-footer__meta' }, 'General fitness information, not medical advice. Stop if you feel pain or dizziness. ',
    h('a', { href: '/terms/#disclaimer' }, 'Full disclaimer'));
}

function fitBadge(suitability) {
  return suitability === 'RECOMMENDED'
    ? h('p', { class: 'badge badge--fit' }, 'Good fit for you')
    : h('p', { class: 'badge badge--mods' }, 'Good fit with a few changes');
}

function metaItems(v, raw) {
  return [
    v.creator || null,
    v.durationMin ? `${v.durationMin} min` : null,
    IMPACT_LABEL[v.impactLevel] || null,
    effortText(raw),
  ].filter(Boolean);
}

function textBadges(r, raw) {
  const v = r.video;
  const out = [];
  if (r.badges.includes('ALTERNATIVE_VERSION')) out.push(['info', 'No floor work']);
  if (r.badges.includes('FLOOR_WORK')) out.push(['info', 'Includes floor work']);
  if (v.position.includes('SEATED') || v.wheelchairAccessible || v.equipment.optional.includes('CHAIR')) out.push(['info', 'Chair option']);
  const cc = hasCaptions(raw);
  if (cc === true) out.push(['info', 'Captions']);
  if (cc === false) out.push(['warn', 'No captions']);
  const eq = v.equipment.required.map((e) => EQUIPMENT_LABEL[e]).filter(Boolean);
  if (eq.length) out.push(['info', `Equipment: ${eq.join(', ')}`]);
  return out;
}

function resultCard(r, index, total) {
  const v = r.video;
  const raw = catalogue.raw.get(v.id);
  const titleId = `v-${v.id.replace(/[^\w-]/g, '_')}-title`;
  const badges = textBadges(r, raw);
  return h('li', {},
    h('article', { class: 'result-card', 'aria-labelledby': titleId },
      h('a', { class: 'result-card__thumb', href: `/?video=${encodeURIComponent(v.id)}`, 'data-nav': '', tabindex: '-1', 'aria-hidden': 'true' },
        h('img', { src: `https://i.ytimg.com/vi/${encodeURIComponent(v.videoId || v.id)}/hqdefault.jpg`, alt: '', loading: 'lazy', width: '480', height: '360' })),
      h('p', { class: 'result-card__rank' }, sr('Rank '), String(index + 1), sr(` of ${total}`)),
      h('h2', { class: 'result-card__title', id: titleId },
        h('a', { class: 'result-card__link', href: `/?video=${encodeURIComponent(v.id)}`, 'data-nav': '' },
          v.title, v.durationMin ? sr(`, ${v.durationMin} minutes`) : null)),
      fitBadge(r.suitability),
      h('ul', { class: 'result-card__meta' }, metaItems(v, raw).map((m) => h('li', {}, m))),
      r.reasons.length ? h('div', { class: 'why' },
        h('p', { class: 'why__title' }, 'Why this is ranked here:'),
        h('ul', { class: 'why__list' }, r.reasons.map((x) => h('li', {}, x)))) : null,
      r.safetyNotes.length ? h('p', { class: 'safety-note' }, h('strong', {}, 'Safety:'), ` ${r.safetyNotes.join(' ')}`) : null,
      badges.length ? h('ul', { class: 'badges' }, badges.map(([k, t]) => h('li', { class: `badge badge--${k}` }, t))) : null));
}

function floorLine(p, hiddenCount, focusAfter) {
  const titleId = 'floor-line-title';
  const box = h('section', { class: 'floor-line notice notice--info stack', 'aria-labelledby': titleId });
  const setFloor = (on) => {
    const stored = loadProfile() || p;
    saveProfile({ ...stored, ...p, floor_opt_in: on });
    announce(on ? 'Floor versions are now shown' : 'Floor versions are now hidden');
    render({ moveFocus: false }).then(() => $('.floor-line button')?.focus());
  };
  if (!p.floor_opt_in) {
    const btn = h('button', { class: 'btn btn--secondary', type: 'button' }, 'I can get down to and up from the floor safely');
    btn.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Show floor versions?',
        body: 'Only turn this on if you can get down to the floor and back up on your own, without help from another person. Have a sturdy chair or sofa next to you to push up from.',
        cancel: 'Keep them hidden', confirm: 'Show floor versions',
        cancelClass: 'btn btn--primary', confirmClass: 'btn btn--secondary', opener: btn,
      });
      if (ok) setFloor(true);
    });
    box.append(
      h('h2', { class: 'notice__title', id: titleId }, 'Floor workouts'),
      h('p', {}, "We've hidden floor versions of core workouts. You'll see seated, standing or bed versions instead."),
      hiddenCount ? h('p', {}, sr(`${hiddenCount} floor workouts hidden.`)) : null,
      btn);
  } else {
    box.append(
      h('h2', { class: 'notice__title', id: titleId }, 'Floor workouts'),
      h('p', {}, 'Floor versions are shown.'),
      h('button', { class: 'link-button', type: 'button', onclick: () => setFloor(false) }, 'Hide them again'));
  }
  return box;
}

function filterBar(onChange) {
  const make = (key, label) => {
    const b = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': String(filters[key]) }, label);
    b.addEventListener('click', () => {
      filters[key] = !filters[key];
      onChange(key);
    });
    return b;
  };
  return h('div', { class: 'filters cluster', role: 'group', 'aria-label': 'Filter workouts' },
    make('under20', 'Under 20 min'), make('noEquipment', 'No equipment'), make('chair', 'Chair option'));
}

async function ensureCatalogue() {
  if (catalogue) return true;
  try {
    catalogue = await loadCatalogue();
    return true;
  } catch {
    return false;
  }
}

async function renderResults(params, moveFocus) {
  const root = views.results;
  document.title = `Your workouts - ${SITE}`;
  const p = profileFromParams(params);
  if (!p) { navigate('/', { replace: true }); return; }

  const h1 = h('h1', { tabindex: '-1' }, 'Your workouts');
  const summaryBits = [AGE_LABEL[p.age_group], STYLE_LABEL[p.movement_style], ...p.body_focus.map((f) => FOCUS_LABEL[f])];
  const change = h('a', { href: '/', class: 'results-summary__change' }, 'Change', sr(' your choices'));
  change.addEventListener('click', (e) => { e.preventDefault(); saveProfile(p); navigate('/'); });
  const header = [h1, h('p', { class: 'results-summary' }, 'For: ', h('strong', {}, summaryBits.join(' · ')), ' ', change)];

  if (!(await ensureCatalogue())) {
    root.replaceChildren(...header, errorNotice("We couldn't load workouts. Check your connection and try again.", () => render({ moveFocus: true })));
    if (moveFocus) focusEl(h1);
    return;
  }

  const draw = (focusTarget) => {
    const extra = {};
    if (filters.under20) extra.maxMinutes = 20;
    if (filters.noEquipment) extra.equipment = [];
    const ranked = rankFor(p, extra);
    let results = ranked.results;
    if (filters.chair) results = results.filter((r) => r.video.position.includes('SEATED') || r.video.wheelchairAccessible || r.video.equipment.optional.includes('CHAIR'));

    const parts = [...header];
    if (!navigator.onLine) parts.push(offlineNotice("You're offline. You can read this list, but videos need an internet connection."));

    const d003 = p.age_group === 'S60' && p.movement_style === 'COMFORT';
    const hiddenIfOff = d003 ? rankFor({ ...p, floor_opt_in: false }, extra).hiddenFloorCount : 0;
    if (d003 && hiddenIfOff > 0) parts.push(floorLine(p, ranked.hiddenFloorCount));

    const bar = filterBar((key) => {
      draw(`[aria-pressed][data-key="${key}"]`);
    });
    $$('.chip-toggle', bar).forEach((b, i) => { b.dataset.key = ['under20', 'noEquipment', 'chair'][i]; });
    parts.push(bar);

    if (results.length === 0) {
      // Honest wording when videos exist but have not passed the safety gate yet (PT gate:
      // a person must watch each video before it is PUBLISHED).
      const stillChecking = ranked.excluded.notApproved > 0 && !filters.under20 && !filters.noEquipment && !filters.chair;
      const empty = stillChecking && publishedCount() === 0
        ? h('div', { class: 'empty-state stack' },
          h('h2', {}, 'Workouts for this choice are still being safety-checked'),
          h('p', {}, 'Every workout is checked against our safety checklist before it appears. Check back soon.'))
        : h('div', { class: 'empty-state stack' },
          h('h2', {}, stillChecking ? "We don't have checked workouts for this mix yet" : "We don't have workouts for this mix yet"),
          h('p', {}, stillChecking
            ? 'Workouts for this choice are still being safety-checked. Check back soon, try a different focus, or see everything for your age group and style.'
            : "We're adding more. Try a different focus, or see everything for your age group and style."));
      const actions = h('div', { class: 'cluster' });
      if (filters.under20 || filters.noEquipment || filters.chair) {
        actions.append(h('button', {
          class: 'btn btn--primary', type: 'button',
          onclick: () => { filters.under20 = filters.noEquipment = filters.chair = false; draw(); },
        }, 'Turn off filters'));
      } else if (p.body_focus.length) {
        const allUrl = resultsUrl({ ...p, body_focus: [] });
        actions.append(h('a', { class: 'btn btn--primary', href: allUrl, 'data-nav': '' },
          `See all ${STYLE_LABEL[p.movement_style]} workouts for ${AGE_LABEL[p.age_group]}`));
      }
      const changeBtn = h('button', { class: 'btn btn--secondary', type: 'button', onclick: () => { saveProfile(p); navigate('/'); } }, 'Change choices');
      actions.append(changeBtn);
      empty.append(actions);
      parts.push(empty);
      announce('No workouts match these choices yet');
    } else {
      if (p.body_focus.length) {
        const matching = results.filter((r) => r.video.bodyFocus.some((f) => p.body_focus.includes(f))).length;
        if (matching < 3 && results.length > matching) {
          const names = p.body_focus.map((f) => FOCUS_LABEL[f]).join(' and ');
          parts.push(h('div', { class: 'notice notice--info stack' },
            h('p', {}, `We have only a few ${names} workouts for your choices so far, so we added some other workouts too.`),
            h('button', { class: 'link-button', type: 'button', onclick: () => { saveProfile(p); navigate('/'); } }, 'Change choices')));
        }
      }
      const count = h('p', { class: 'results-count' }, `${results.length} ${results.length === 1 ? 'workout' : 'workouts'}, best match first`);
      parts.push(count, h('ol', { class: 'result-list' }, results.map((r, i) => resultCard(r, i, results.length))));
      // PT red-flag line (ranking-data-scientist-02 b): once, under the list.
      parts.push(h('p', { class: 'stop-box notice notice--error' }, h('strong', {}, 'Stop if: '), results[0].redFlagNote || SAFETY_NOTE.RED_FLAG));
      if (focusTarget) announce(`${results.length} workouts shown`);
    }
    parts.push(shortDisclaimer());
    const nudge = installNudge();
    if (nudge && results.length) parts.push(nudge);
    root.replaceChildren(...parts);
    if (focusTarget) $(focusTarget, root)?.focus();
  };
  draw();
  if (moveFocus) focusEl(h1);
}

function installNudge() {
  if (!installPromptAvailable() || nudgeDismissed() || isStandalone()) return null;
  const box = h('div', { class: 'notice notice--info stack' },
    h('p', {}, 'Want quick access? Install FitnessTogether on your phone.'));
  const actions = h('div', { class: 'cluster' },
    h('button', { class: 'btn btn--primary', type: 'button', onclick: async () => { await promptInstall(); box.remove(); } }, 'Install the app'),
    h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => { dismissNudge(); box.remove(); } }, 'No thanks'));
  box.append(actions);
  return box;
}

/* ------------------------------------------------------------------------------------ */
/* Video (app-ui.md 5)                                                                   */
/* ------------------------------------------------------------------------------------ */

const YT_ID = /^[\w-]{6,20}$/;

function lastResultsUrl() {
  const p = loadProfile();
  return p?.age_group && p?.movement_style ? resultsUrl(p) : '/';
}

function notFound(root, moveFocus) {
  document.title = `Workout not found - ${SITE}`;
  const h1 = h('h1', { tabindex: '-1' }, "We can't find that workout");
  root.replaceChildren(h1, h('p', {}, 'It may have been removed.'),
    h('a', { class: 'btn btn--primary', href: lastResultsUrl(), 'data-nav': '' }, 'Back to your workouts'));
  if (moveFocus) focusEl(h1);
}

function embedBlock(v, raw) {
  const wrap = h('div', { class: 'video-embed' });
  const poster = h('div', { class: 'video-embed__poster' });
  const playBtn = h('button', { class: 'btn btn--primary video-embed__play', type: 'button' }, 'Play video', sr(`, ${v.title}`));
  const note = h('p', { class: 'video-embed__note' },
    'This video is hosted on YouTube. Nothing loads from YouTube until you press Play. We use YouTube\'s privacy-enhanced mode, but once the video plays, YouTube may store cookies or similar data on your device under the ',
    h('a', { href: 'https://policies.google.com/privacy' }, 'Google Privacy Policy'), ' and ',
    h('a', { href: 'https://www.youtube.com/t/terms' }, 'YouTube Terms of Service'), '.');

  const offline = () => {
    poster.replaceChildren(h('div', { class: 'notice notice--offline stack' },
      h('p', {}, "You're offline. Videos need an internet connection."),
      h('button', { class: 'btn btn--secondary', type: 'button', onclick: () => { poster.replaceChildren(playBtn, note); } }, 'Try again')));
  };

  playBtn.addEventListener('click', async () => {
    if (!navigator.onLine) { offline(); return; }
    if (hasFlashing(raw, v)) {
      const ok = await confirmDialog({
        title: 'This video has flashing lights',
        body: 'This video has flashing lights. Play it anyway?',
        cancel: 'Go back', confirm: 'Play video', opener: playBtn,
      });
      if (!ok) return;
    }
    const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.videoId)}?autoplay=1&cc_load_policy=1&rel=0&modestbranding=1`;
    const frame = h('iframe', {
      class: 'video-embed__frame', title: `Video: ${v.title}`, src,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true,
      referrerpolicy: 'strict-origin-when-cross-origin',
    });
    wrap.replaceChildren(frame);
    frame.focus();
  });
  poster.append(playBtn, note);
  wrap.append(poster);
  return wrap;
}

async function renderVideo(id, moveFocus) {
  const root = views.video;
  if (!(await ensureCatalogue())) {
    const h1 = h('h1', { tabindex: '-1' }, 'Workout');
    root.replaceChildren(h1, errorNotice("We couldn't load workouts. Check your connection and try again.", () => render({ moveFocus: true })));
    if (moveFocus) focusEl(h1);
    return;
  }
  const v = catalogue.normalized.videos.find((x) => x.id === id);
  const stored = loadProfile();
  // Only PT-approved videos, only YouTube ids we can embed, and never a teen-excluded video for a teen.
  if (!v || !v.ptApproved || v.provider !== 'YOUTUBE' || !YT_ID.test(v.videoId) ||
      (stored?.age_group === 'TEEN' && (v.teenScreen !== 'PASS' || v.bannedPhrase))) {
    notFound(root, moveFocus);
    return;
  }
  const raw = catalogue.raw.get(v.id) || {};
  document.title = `${v.title} - ${SITE}`;

  let ranked = null;
  if (stored?.age_group && stored?.movement_style) ranked = rankFor(stored);
  const mine = ranked?.results.find((r) => r.video.id === v.id) || null;

  const back = h('a', { class: 'back-link', href: lastResultsUrl(), 'data-nav': '' }, 'Back to your workouts');
  const h1 = h('h1', { tabindex: '-1' }, v.title);
  const cc = hasCaptions(raw);
  const meta = h('ul', { class: 'video-meta result-card__meta' }, metaItems(v, raw).map((m) => h('li', {}, m)));
  const cues = listOf(raw.before_you_start ?? raw.safety_cues).slice(0, 3);
  const catalogueNote = typeof raw.safety_note === 'string' && raw.safety_note.trim() ? raw.safety_note.trim() : null;
  const before = h('section', { class: 'before-start notice notice--warning', 'aria-labelledby': 'before-title' },
    h('h2', { class: 'notice__title', id: 'before-title' }, 'Before you start'),
    h('ul', {}, [...(catalogueNote ? [catalogueNote] : []), ...(cues.length ? cues : BEFORE_START_FALLBACK)].map((c) => h('li', {}, c))));
  const easier = listOf(raw.regression ?? raw.easier);
  const harder = listOf(raw.progression ?? raw.harder);
  const mods = h('div', { class: 'mods' },
    h('div', { class: 'card' }, h('h2', {}, 'Make it easier'), easier.length ? h('ul', {}, easier.map((x) => h('li', {}, x))) : h('p', {}, EASIER_FALLBACK)),
    harder.length ? h('div', { class: 'card' }, h('h2', {}, 'Make it harder'), h('ul', {}, harder.map((x) => h('li', {}, x)))) : null);
  const stop = h('section', { class: 'stop-box notice notice--error', 'aria-labelledby': 'stop-title' },
    h('h2', { class: 'stop-box__title', id: 'stop-title' }, 'Stop and get help'),
    h('p', {}, mine?.redFlagNote || SAFETY_NOTE.RED_FLAG));

  const parts = [back, h1, meta];
  if (mine) parts.push(fitBadge(mine.suitability));
  if (cc === false) parts.push(h('p', { class: 'badge badge--warn' }, 'No captions'));
  if (mine?.safetyNotes?.length) parts.push(h('p', { class: 'safety-note' }, h('strong', {}, 'Safety:'), ` ${mine.safetyNotes.join(' ')}`));
  parts.push(before, embedBlock(v, raw), shortDisclaimer(), mods, stop);

  const next = (ranked?.results || []).filter((r) => r.video.id !== v.id).slice(0, 3);
  if (next.length) {
    parts.push(h('section', { class: 'next-picks stack', 'aria-labelledby': 'next-title' },
      h('h2', { id: 'next-title' }, 'Next picks for you'),
      h('ol', { class: 'result-list' }, next.map((r, i) => resultCard(r, i, next.length)))));
  }
  root.replaceChildren(...parts);
  if (moveFocus) focusEl(h1);
}

/* ------------------------------------------------------------------------------------ */
/* Start                                                                                 */
/* ------------------------------------------------------------------------------------ */

// In-page links (cards, back links) change the view without a reload.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[data-nav]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname !== '/') return;
  e.preventDefault();
  navigate(url.pathname + url.search);
});
window.addEventListener('popstate', () => render({ moveFocus: true }));
onInstallAvailable(() => { /* the nudge is offered on the next results render */ });

async function start() {
  render({ moveFocus: false });
  const ok = await ensureCatalogue();
  const status = $('#catalogue-status');
  if (!ok) {
    $('#focus-skeleton')?.remove();
    status.replaceChildren(errorNotice("We couldn't load the workout list. Check your connection and try again.", async () => {
      status.replaceChildren();
      if (await ensureCatalogue()) { updateFocusChips(); render(); }
    }));
    return;
  }
  if (publishedCount() === 0) {
    status.replaceChildren(h('p', { class: 'notice notice--info' },
      'Workouts are still being safety-checked. Check back soon. You can still set your choices now.'));
  }
  if (!navigator.onLine) {
    status.append(offlineNotice("You're offline. You can browse workouts you have loaded before, but videos need an internet connection."));
  }
  updateFocusChips();
}

start();
