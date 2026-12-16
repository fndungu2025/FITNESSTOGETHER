// Diff view for agent proposals (owner: tech-lead; markup from app-ui.md 12.4).
// Not colour alone: +/- markers, hidden "Added:"/"Removed:" text and a stats line in words.
import { diffLines } from 'diff';
import { h, sr } from './dom.js';

const CONTEXT = 3;
const COLLAPSE_OVER = 6;
const COLLAPSED_FILE_OVER = 400;

/** Lines with old/new numbers: [{ type: 'ctx'|'add'|'del', text, oldNo, newNo }] */
export function lineDiff(before, after) {
  const parts = diffLines(before ?? '', after ?? '');
  const out = [];
  let oldNo = 1;
  let newNo = 1;
  for (const p of parts) {
    const lines = p.value.replace(/\n$/, '').split('\n');
    if (p.value === '') continue;
    for (const text of lines) {
      if (p.added) out.push({ type: 'add', text, newNo: newNo++ });
      else if (p.removed) out.push({ type: 'del', text, oldNo: oldNo++ });
      else out.push({ type: 'ctx', text, oldNo: oldNo++, newNo: newNo++ });
    }
  }
  return out;
}

/** Collapse long unchanged runs into { type: 'hunk', count }. */
export function collapse(lines) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].type !== 'ctx') { out.push(lines[i++]); continue; }
    let j = i;
    while (j < lines.length && lines[j].type === 'ctx') j++;
    const run = lines.slice(i, j);
    const atStart = i === 0;
    const atEnd = j === lines.length;
    const keepHead = atStart ? 0 : CONTEXT;
    const keepTail = atEnd ? 0 : CONTEXT;
    if (run.length > COLLAPSE_OVER && run.length > keepHead + keepTail) {
      out.push(...run.slice(0, keepHead));
      out.push({ type: 'hunk', count: run.length - keepHead - keepTail });
      out.push(...run.slice(run.length - keepTail));
    } else out.push(...run);
    i = j;
  }
  return out;
}

export function diffStats(files) {
  let added = 0;
  let removed = 0;
  for (const f of files) {
    for (const l of lineDiff(f.before, f.after)) {
      if (l.type === 'add') added++;
      if (l.type === 'del') removed++;
    }
  }
  const n = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;
  return `${n(files.length, 'file')} · ${n(added, 'line')} added · ${n(removed, 'line')} removed`;
}

export function renderDiff(files, idPrefix) {
  const wrap = h('div', { class: 'diff' });
  files.forEach((f, idx) => {
    const fid = `${idPrefix}-f${idx + 1}`;
    const lines = lineDiff(f.before, f.after);
    const changed = lines.filter((l) => l.type !== 'ctx').length;
    const badge = f.before === null ? 'new file' : f.after === null ? 'deleted' : 'changed';
    const list = h('ol', { class: 'diff__lines' }, collapse(lines).map((l) => {
      if (l.type === 'hunk') return h('li', { class: 'diff__hunk' }, `… ${l.count} unchanged lines …`);
      const no = l.type === 'del' ? l.oldNo : l.newNo;
      return h('li', { class: `diff__line diff__line--${l.type}` },
        h('span', { class: 'diff__no', 'aria-hidden': 'true' }, String(no)),
        h('span', { class: 'diff__marker', 'aria-hidden': 'true' }, l.type === 'add' ? '+' : l.type === 'del' ? '-' : ' '),
        l.type === 'add' ? sr('Added: ') : l.type === 'del' ? sr('Removed: ') : null,
        h('code', {}, l.text));
    }));
    const scroll = h('div', { class: 'diff__scroll', role: 'region', 'aria-labelledby': fid, tabindex: '0' }, list);
    const section = h('section', { class: 'diff__file', 'aria-labelledby': fid },
      h('h4', { class: 'diff__file-name', id: fid }, f.path, ' ', h('span', { class: 'badge badge--info' }, badge)),
      changed > COLLAPSED_FILE_OVER ? h('details', {}, h('summary', {}, `Show changes (${changed} lines)`), scroll) : scroll);
    wrap.append(section);
  });
  return wrap;
}
