#!/usr/bin/env node
// Generates the PWA icons in public/icons/ (owner: tech-lead). No dependencies: draws a teal
// square with a white "FT" made of rectangles and writes PNGs with node:zlib.
// Run: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const TEAL = [0x0f, 0x76, 0x6e];
const WHITE = [0xff, 0xff, 0xff];

// "FT" on a 10 x 7 grid (units), each letter 4 wide, gap 2.
const RECTS = [
  [0, 0, 4, 1], [0, 0, 1, 7], [0, 3, 3, 1],   // F
  [6, 0, 4, 1], [7.5, 0, 1, 7],               // T
];

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(size, contentScale) {
  const unit = (size * contentScale) / 10;
  const ox = (size - unit * 10) / 2;
  const oy = (size - unit * 7) / 2;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const gx = (x + 0.5 - ox) / unit;
      const gy = (y + 0.5 - oy) / unit;
      const on = RECTS.some(([rx, ry, rw, rh]) => gx >= rx && gx < rx + rw && gy >= ry && gy < ry + rh);
      const [r, g, b] = on ? WHITE : TEAL;
      const i = y * (size * 3 + 1) + 1 + x * 3;
      raw[i] = r; raw[i + 1] = g; raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, 'icon-192.png'), png(192, 0.6));
writeFileSync(path.join(out, 'icon-512.png'), png(512, 0.6));
writeFileSync(path.join(out, 'icon-maskable-512.png'), png(512, 0.45)); // inside the 80% safe zone
writeFileSync(path.join(out, 'apple-touch-icon.png'), png(180, 0.6));   // opaque, iOS adds corners
writeFileSync(path.join(out, 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="#0f766e"/>${RECTS.map(([x, y, w, h]) => `<rect x="${20 + x * 6}" y="${29 + y * 6}" width="${w * 6}" height="${h * 6}" fill="#fff"/>`).join('')}</svg>\n`);
console.log('icons written to', out);
