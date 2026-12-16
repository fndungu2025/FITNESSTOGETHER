// Very small, safe Markdown renderer for agent replies (owner: tech-lead).
// Builds DOM nodes with textContent only: raw HTML in the text is shown as text, never parsed.
// Supports: paragraphs, # headings (rendered as h3/h4), - / * / 1. lists, ``` code blocks,
// **bold**, `code`, and [text](https://...) links (http/https and same-site paths only).
import { h } from './dom.js';

function inline(text) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2]) out.push(h('strong', {}, m[2]));
    else if (m[3]) out.push(h('code', {}, m[3]));
    else if (m[4]) {
      const href = m[5];
      if (/^https?:\/\//i.test(href) || (href.startsWith('/') && !href.startsWith('//'))) {
        out.push(h('a', { href, rel: 'noopener noreferrer' }, m[4]));
      } else out.push(m[0]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function renderMarkdown(src) {
  const frag = document.createDocumentFragment();
  const lines = String(src).replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let para = [];
  const flush = () => {
    if (para.length) frag.append(h('p', {}, inline(para.join(' '))));
    para = [];
  };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush();
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++;
      frag.append(h('pre', { tabindex: '0' }, h('code', {}, code.join('\n'))));
      continue;
    }
    const head = line.match(/^(#{1,6})\s+(.*)$/);
    if (head) { flush(); frag.append(h(head[1].length <= 2 ? 'h3' : 'h4', {}, inline(head[2]))); i++; continue; }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      flush();
      const ordered = /^\s*\d+\./.test(line);
      const list = h(ordered ? 'ol' : 'ul', {});
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        list.append(h('li', {}, inline(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''))));
        i++;
      }
      frag.append(list);
      continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line.trim());
    i++;
  }
  flush();
  return frag;
}
