// 캔버스 위의 도트 도구: 글자, 판, 스프라이트 굽기
import { board } from './ui.js?v=35';
import { ART, person, small } from './art.js?v=35';
import { lay, mute, onSurf, PAL as FLATS, plate, CREAM } from './flat.js?v=35';
import { TOON, INK, NAVY, round, figure as cel, text as celText, textW as celW } from './toon.js?v=35';
import { FONT } from './font.js?v=35';
import { TEXT } from './font-text.js?v=35';
import { PAL, POSES, FW, FH, FOOT, figure, mix } from './sprites.js?v=35';

export const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const FLAT = { k: FLATS.plum, n: '#4c5676', N: '#5a678a', g: '#7785a4', G: '#9aa3b8', l: '#c6c5d0', w: '#ece7e2', c: FLATS.cream, y: '#f4d38e', M: '#a9cdb0', r: '#c8505f', O: '#e08a52', a: '#c3a0e6', v: '#9cc4f2', u: '#5b80b8', p: '#6e5490', q: FLATS.pink, '#10132a': '#ece5da', '#1a1c33': '#d8cdbd', '#3d456b': '#b9b1c0', '#3a2a3c': CREAM, '#e0a53c': FLATS.plum };
export const col = (k) => (TOON.flat ? FLAT[k] ?? mute(PAL[k] ?? k) : PAL[k] ?? k);

const glyphs = new Map();
const ASC = { r: 10, b: 10, s: 8 };
function glyph(ch, font, color) {
  const key = font + color + ch; let g = glyphs.get(key);
  if (g !== undefined) return g;
  const d = FONT[font][ch];
  if (!d) { g = null; } else {
    const [adv, w, h, x, y, hex] = d, per = hex.length / h, c = canvasOf(Math.max(1, w), Math.max(1, h)), q = c.getContext('2d');
    q.fillStyle = col(color);
    for (let j = 0; j < h; j++) { const v = parseInt(hex.slice(j * per, (j + 1) * per), 16); for (let i = 0; i < w; i++) if ((v >> (per * 4 - 1 - i)) & 1) q.fillRect(i, j, 1, 1); }
    g = { c, adv, x, top: ASC[font] - y - h };
  }
  glyphs.set(key, g); return g;
}
const tw = (s, font, k) => [...s].reduce((a, ch) => a + (ch === ' ' ? 4 : FONT[font][ch]?.[0] ?? 6), 0) * k;
/** 고운 글씨: 인물과 같은 반 점으로 찍는다. 큰 글씨는 점을 키우지 않고 모서리를 다듬어 늘린다(scale2x) */
/** 고운 글씨의 글꼴. 납작한 화면은 큰 단추와 같은 굵은체(b)를 제 크기로 이름과 제목에, 획 굵기를 맞춘 TEXT 를 본문에 쓴다. 나머지 화면은 갈무리14. [글자, 띄어쓰기, 기준선] */
const FACES = { f: [FONT.f, 5, 14], b: [FONT.b, 4, 13], t: [TEXT, 4, 13] }, faceOf = (font) => (TOON.flat ? (font === 'b' ? 'b' : 't') : 'f');
const has = (F, ch) => FACES[F][0][ch] ?? FONT.f[ch], fineW = (s, k, font) => { const F = faceOf(font); return [...s].reduce((a, ch) => a + (ch === ' ' ? FACES[F][1] : has(F, ch)?.[0] ?? 8), 0) * k / 2; };
export const textW = (s, font = 'r', k = 1) => (TOON.on && !TOON.flat ? celW(s, font, k) : CHUNK(k) ? tw(s, 'b', CHUNK(k)) / 2 : ART.on ? fineW(s, fit(k), font) : tw(s, font, k));
/** 납작한 화면의 글자는 늘 정수 배로 */
const fit = (k) => (TOON.flat ? 1 : k), CHUNK = (k) => (TOON.flat && k > 1.2 ? Math.round(k * 1.4) : 0); // 큰 글자는 굵은 11점 글꼴을 정수 배로 키운다
const fines = new Map();
function grow(m, w, h, k) { // 비트맵을 k 배로. 2배는 scale2x, 3배는 scale3x, 4배는 2배 두 번
  if (k === 1) return [m, w, h]; if (k === 4 || k === 6) return grow(...grow(m, w, h, k / 2), 2); if (k > 4) return grow(...grow(m, w, h, 2), Math.round(k / 2)); const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]), W = w * k, H = h * k, o = new Uint8Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const E = at(x, y), B = at(x, y - 1), D = at(x - 1, y), F = at(x + 1, y), L = at(x, y + 1), on = B !== L && D !== F, set = (i, j, v) => { o[(y * k + j) * W + x * k + i] = v; };
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) set(i, j, E); if (on) { const z = k - 1; if (D === B) set(0, 0, D); if (B === F) set(z, 0, F); if (D === L) set(0, z, D); if (L === F) set(z, z, F); } }
  return [o, W, H];
}
function fine(ch, color, k, F) {
  const key = `${F}${k}${color}|${ch}`; let g = fines.get(key); if (g !== undefined) return g; const d = has(F, ch); if (!d) { fines.set(key, null); return null; }
  const [adv, w, h, x, y, hex] = d, per = hex.length / h, m = new Uint8Array(w * h); for (let j = 0; j < h; j++) { const v = parseInt(hex.slice(j * per, (j + 1) * per), 16); for (let i = 0; i < w; i++) m[j * w + i] = (v >> (per * 4 - 1 - i)) & 1; }
  const [o, W, H] = grow(m, w, h, k), c = canvasOf(W, H), q = c.getContext('2d'); q.fillStyle = col(color); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (o[j * W + i]) q.fillRect(i, j, 1, 1);
  g = { c, adv, x, top: FACES[F][2] - y - h }; fines.set(key, g); return g;
}
const CELL = { r: 11, b: 11, s: 9 };
function chunkText(q, s, x, y, { color, align, line, k }) {
  const n = CHUNK(k) / 2, h = (v) => Math.round(v * 2) / 2; x = h(x - tw(s, 'b', n) * align); y = h(y + (11 * k - 11 * n) / 2); q.imageSmoothingEnabled = false;
  const run = (dx, dy, c) => { let px = x; for (const ch of s) { if (ch === ' ') { px += 4 * n; continue; } const g = glyph(ch, 'b', c); if (!g) { px += 6 * n; continue; } q.drawImage(g.c, px + g.x * n + dx, y + g.top * n + dy, g.c.width * n, g.c.height * n); px += g.adv * n; } };
  if (line) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, 2]]) run(a, b, line); run(0, 0, color);
}
function fineText(q, s, x, y, { color, font, align, line, k }) {
  if (CHUNK(k)) return chunkText(q, s, x, y, { color, align, line, k });
  const h = (v) => Math.round(v * 2) / 2, k0 = k; const F = faceOf(font); k = fit(k); x = h(x - fineW(s, k, font) * align); y = h(y + (CELL[font] * k0 - 7 * k) / 2);
  const run = (dx, dy, c) => { let px = x; for (const ch of s) { if (ch === ' ') { px += FACES[F][1] * k / 2; continue; } const g = fine(ch, c, k, F); if (!g) { px += 4 * k; continue; } q.drawImage(g.c, px + g.x * k / 2 + dx, y + g.top * k / 2 + dy, g.c.width / 2, g.c.height / 2); px += g.adv * k / 2; } };
  if (line) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, 2]]) run(a / 2, b / 2, line); else if (TOON.flat) ; else if (!DARK.includes(color)) { q.globalAlpha *= 0.5; run(0, 0.5, '#0b0610'); q.globalAlpha /= 0.5; }
  run(0, 0, color); if (font === 'b' && !TOON.flat) run(0.5, 0, color); if (k > 1 && !TOON.flat) run(0, 0.5, color); // 이름과 제목만 한 점 굵게
}
/** 정수 좌표에만 찍는다. align: 0 왼쪽, 0.5 가운데, 1 오른쪽 */
const ONCARD = { k: '#f4ead2', R: 'y', B: '#b9c6ee', m: 'M' }; // 남색 카드 위에서는 짙은 글자를 밝게
const LIT = { l: '#e6dcc6', G: '#d6c8ae', g: '#c2b49c' }; // 나무 판 위에서 읽히는 옅은 글자색
export function text(q, s, x, y, { color = 'c', font = 'r', align = 0, line = null, k = 1 } = {}) {
  if (ART.on && !TOON.flat) color = (ONCARD[color] && HDS.cards.some((c) => x >= c[0] && x <= c[2] && y >= c[1] && y <= c[3]) ? ONCARD : LIT)[color] ?? color;
  if (TOON.on && !TOON.flat) { celText(q, s, x, y, { color: col(color), font, align, line: line && INK, k }); return; }
  if (TOON.flat && !line) color = onSurf(col(color), x - textW(s, font, k) * (align - 0.5) , y + 5);
  if (ART.on) { fineText(q, s, x, y, { color, font, align, line, k }); return; }
  x = Math.round(x - textW(s, font, k) * align); y = Math.round(y);
  const run = (dx, dy, c) => { let px = x; for (const ch of s) { if (ch === ' ') { px += 4 * k; continue; } const g = glyph(ch, font, c); if (!g) { px += 6 * k; continue; } q.drawImage(g.c, px + g.x * k + dx, y + g.top * k + dy, g.c.width * k, g.c.height * k); px += g.adv * k; } };
  if (line) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) run(a * Math.min(k, 2), b * Math.min(k, 2), line);
  else if (ART.on && q === HDS.ui && !DARK.includes(color)) { q.globalAlpha *= 0.55; run(0.5, 0.5, '#0b0610'); q.globalAlpha /= 0.55; } // 얇은 글자가 바탕에서 떨어져 보이게
  run(0, 0, color); if (ART.on && font !== 'b' && k === 1) run(0.5, 0, color); // 본문 획을 한 점 굵게
}
export const rect = (q, x, y, w, h, c) => { if (TOON.flat && w > 16 && h > 9) lay(x, y, w, h, col(c)); q.fillStyle = c === 'k' && TOON.on ? INK : c === 'k' && q === HDS.layer ? '#1b1220' : col(c); q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** 입체 화면 상태. on 이면 인물을 2배 도트로 굽고, 인물 층(layer)에 그린 자리를 shade 로 알린다 */
const DARK = ['k', 'n', 'N', 'R', 'B', 'b', 'm', 'r'];
export const HDS = { on: false, layer: null, cast: null, cards: [] };
const TONE = { k: '#0b0c16', n: '#141828', N: '#1c2338', g: '#3a4562', G: '#5d6a88', r: '#a5302f', c: '#f0e6cf', b: '#3a2622' };
/** 각진 판: 어두운 테두리, 위는 밝은 선, 아래는 두께 */
export function panel(q, x, y, w, h, { fill = 'N', hi = 'g', lo = 'n', edge = 'k', depth = 2, note = false } = {}) {
  if (HDS.on && ART.on && (fill === 'n' || fill === 'N' || fill === 'g')) { board(q, Math.round(x), Math.round(y), Math.round(w), Math.round(h), 'dark', { depth: 1, plain: true }); return; }
  if (HDS.on && ART.on && fill === 'c' && h > 30) { board(q, x - 1, y - 3, w + 2, h + 5, note ? 'paper' : 'card', { depth: 1 }); if (!note) HDS.cards.push([x, y - 3, x + w, y + h + 2]); return; }
  if (TOON.flat) { plate(q, x, y, w, h, 'knNgG'.includes(fill) ? CREAM : col(fill), { n: h > 20 ? 3 : 2 }); return; }
  if (TOON.on) { q.fillStyle = 'knNgG'.includes(fill) ? NAVY : col(fill); q.globalAlpha = 'knNgG'.includes(fill) ? 0.9 : 1; round(q, x, y, w, h, Math.min(3, h * 0.2)); q.fill(); q.globalAlpha = 1; return; }
  if (HDS.on) { // 얇은 금빛 테와 은은한 색 변화
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const f = TONE[fill] ?? col(fill), dark = 'knNgGbB'.includes(fill), F = (a, b, c, d, s, al = 1) => { q.globalAlpha = al; q.fillStyle = s; q.fillRect(a, b, c, d); };
    F(x + 1, y + 1.5, w - 1, h, '#05060c', 0.38); const g = q.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix(f, '#ffffff', dark ? 0.09 : 0.16)); g.addColorStop(0.5, f); g.addColorStop(1, mix(f, '#0b0818', dark ? 0.35 : fill === 'c' ? 0.1 : 0.32)); F(x + 0.5, y, w - 1, h, g, fill === 'n' || fill === 'N' ? 0.9 : 1); F(x, y + 0.5, w, h - 1, g, fill === 'n' || fill === 'N' ? 0.9 : 1);
    const l = fill === 'r' ? '#f0b872' : fill === 'c' ? '#c99a4e' : fill === 'g' ? '#66718f' : '#8a7a5c', a = fill === 'g' ? 0.5 : 0.85; F(x + 1, y, w - 2, 0.5, l, a); F(x + 1, y + h - 0.5, w - 2, 0.5, l, a * 0.6); F(x, y + 1, 0.5, h - 2, l, a * 0.75); F(x + w - 0.5, y + 1, 0.5, h - 2, l, a * 0.75); for (const [X, Y] of [[x + 0.5, y + 0.5], [x + w - 1, y + 0.5], [x + 0.5, y + h - 1], [x + w - 1, y + h - 1]]) F(X, Y, 0.5, 0.5, l, a); F(x + 1.5, y + 1.5, w - 3, 0.5, '#ffffff', 0.13); q.globalAlpha = 1; return;
  }
  rect(q, x + 1, y, w - 2, h, edge); rect(q, x, y + 1, w, h - 2, edge);
  rect(q, x + 1, y + 1, w - 2, h - 2, lo); rect(q, x + 1, y + 1, w - 2, h - 2 - depth, fill); rect(q, x + 1, y + 1, w - 2, 1, hi);
}

const bank = new Map();
/** who/자세/프레임 → 캔버스. variant: null | 'ink'(실루엣) | 'white' */
export function sprite(who, anim, f, face = null, variant = null) {
  if (HDS.on && ART.on) return person(who, anim, f, variant);
  const u = HDS.on ? 2 : 1, key = `${u}${who}|${anim}|${f}|${face}|${variant}`; let c = bank.get(key);
  if (c) return c;
  const g = figure(who, POSES[anim][f], face, u); c = canvasOf(FW * u, FH * u); const q = c.getContext('2d');
  for (let y = 0; y < FH * u; y++) for (let x = 0; x < FW * u; x++) { const p = g.get(x, y); if (p === '.') continue; q.fillStyle = variant === 'ink' ? PAL.k : variant === 'white' ? PAL.c : PAL[p] ?? p; q.fillRect(x, y, 1, 1); }
  bank.set(key, c); return c;
}
export function drawFigure(q, who, anim, f, x, y, { flip = false, face = null, variant = null, float = false, far = false, size = 0, walk = null } = {}) {
  if (TOON.on) { cel(q, who, anim, f, x, y, { walk, flip, variant, far, size, front: q === HDS.ui, cast: q === HDS.layer, float, now: performance.now() / 1000 }); return; }
  let c = sprite(who, anim, Math.min(f, POSES[anim].length - 1), face, variant); if (far && ART.on) c = small(c); x = Math.round(x); y = Math.round(y);
  if (HDS.on && q === HDS.layer && !float) HDS.cast(x, y);
  if (!flip) { q.drawImage(c, x - FW / 2, y - FOOT, FW, FH); return; }
  q.save(); q.translate(x + FW / 2, y - FOOT); q.scale(-1, 1); q.drawImage(c, 0, 0, FW, FH); q.restore();
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** 점묘 어둠: amount(x,y) 0..1 만큼 색을 한 단계씩 어둡게 */
export function shade(q, w, h, amount, tint = [13, 15, 26]) {
  const im = q.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = Math.max(0, Math.min(1, amount(x, y))), lv = Math.floor(a * 4 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 4 * 0.72, i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) d[i + k] = d[i + k] + (tint[k] - d[i + k]) * lv;
  }
  q.putImageData(im, 0, 0);
}
