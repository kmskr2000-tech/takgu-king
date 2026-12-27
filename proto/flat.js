// 납작한 도트 화면(?full). 색 몇 가지, 짙은 자두색 테두리, 그늘 없는 면. 화면을 가로 360점쯤으로 그려 점째 키운다. docs/flat-design.md
// toon.js 의 그리기 도구와 이름과 쓰는 법이 같다. toon.js 가 납작한 화면일 때 이쪽으로 넘긴다. 좌표 한 칸은 점 두 개다.
import { PATHS } from './cel/icons.js?v=39';
import { AT } from './flat/set.js?v=39';
export const PAL = { plum: '#3a2540', black: '#241a2e', gray: '#8d8c9c', gray2: '#74738a', navy: '#454a6d', navy2: '#383b59', cream: '#f3ead6', cream2: '#d8cdbd', skin: '#f6c9a6', skin2: '#dc9f86', red: '#d8434a', red2: '#a8364a', peach: '#f2b189', mauve: '#9d6680', mauve2: '#7c4c69', lav: '#a596bd', purple: '#6e5490', purple2: '#574274', slate: '#647598', slate2: '#4f5d7e', sage: '#7fa088', green: '#5b8a6b', green2: '#46705a', brown: '#7d5a52', brown2: '#5f4348', tan: '#c69a6e', yellow: '#e9bf62', yellow2: '#c79547', orange: '#e08a52', orange2: '#b86a48', blue: '#5b80b8', blue2: '#47659a', pink: '#e093a8' };
export const INK = PAL.plum, NAVY = '#5a678a', TEAL = PAL.green, SUN = '#f4d38e', CORAL = '#a8506a', PAPER = '#e2dfdb', CREAM = PAL.cream, MAUVE = PAL.mauve;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const h2 = (v) => Math.round(v * 2) / 2; // 점에 맞춘다
const F = (q, x, y, w, h, c) => { q.fillStyle = c; const X = h2(x), Y = h2(y); q.fillRect(X, Y, Math.max(0.5, h2(x + w) - X), Math.max(0.5, h2(y + h) - Y)); };

// ── 도형. 가장자리를 흐리지 않고 점으로만 채운다 ──────
/** 여러 점을 이은 면 */
export function poly(q, p, c) {
  q.fillStyle = c; let a = 1e9, b = -1e9; for (const [, y] of p) { a = Math.min(a, y); b = Math.max(b, y); }
  for (let j = Math.ceil(a * 2 - 0.5), e = b * 2 - 0.5; j < e; j++) { const y = (j + 0.5) / 2, X = []; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; if (y0 <= y !== y1 <= y) X.push(x0 + (y - y0) / (y1 - y0) * (x1 - x0)); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const l = h2(X[i]), r = h2(X[i + 1]); if (r > l) q.fillRect(l, j / 2, r - l, 0.5); } }
}
/** 테두리를 두른 면 */
function lined(q, p, c, w = 0.5) { for (const [a, b] of [[-w, 0], [w, 0], [0, -w], [0, w]]) poly(q, p.map(([x, y]) => [x + a, y + b]), INK); poly(q, p, c); }
export function oval(q, x, y, rx, ry, c) { q.fillStyle = c; x = h2(x); y = h2(y); for (let j = -Math.round(ry * 2); j < Math.round(ry * 2); j++) { const t = (j + 0.5) / 2 / ry, w = h2(rx * Math.sqrt(Math.max(0, 1 - t * t))); if (w) q.fillRect(x - w, y + j / 2, w * 2, 0.5); } }
/** 지금까지 깐 판. 글자와 아이콘은 제가 놓인 판의 색을 보고 읽히는 색으로 바꾼다. base: 판이 없는 자리의 바탕(메뉴의 종이). 없으면 그대로 둔다 */
export const SURF = { list: [], base: null };
export const lay = (x, y, w, h, c) => { SURF.list.push([x, y, x + w, y + h, c]); };
const lum = (c) => { const f = (i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }; return 0.2126 * f(1) + 0.7152 * f(3) + 0.0722 * f(5); }, reads = new Map();
export function onSurf(c, x, y) {
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c; let bg = SURF.base; for (let i = SURF.list.length - 1; i >= 0; i--) { const s = SURF.list[i]; if (x >= s[0] && x <= s[2] && y >= s[1] && y <= s[3]) { bg = s[4]; break; } } if (!bg || bg[0] !== '#') return c;
  const id = c + bg; let o = reads.get(id); if (o) return o; const B = lum(bg), to = B > 0.3 ? INK : '#fffaf0', con = (v) => { const L = lum(v); return (Math.max(L, B) + 0.05) / (Math.min(L, B) + 0.05); }, p = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), A = p(c), T = p(to); o = c; for (let k = 0.15; con(o) < 5.5 && k <= 1; k += 0.05) o = `#${A.map((v, i) => Math.round(v + (T[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; if (c === CREAM && o !== c) o = to; reads.set(id, o); return o;
}
/** 모서리를 계단으로 깎은 판. n: 깎는 점 수 */
export function plate(q, x, y, w, h, c, { line = INK, n = 3, t = 1 } = {}) {
  x = h2(x); y = h2(y); w = h2(w); h = h2(h); if (h > 6) lay(x, y, w, h, c); const fill = (x, y, w, h, n, c) => { q.fillStyle = c; for (let i = 0; i < n; i++) { const d = (n - i) / 2; q.fillRect(x + d, y + i / 2, w - d * 2, 0.5); q.fillRect(x + d, y + h - (i + 1) / 2, w - d * 2, 0.5); } q.fillRect(x, y + n / 2, w, h - n); };
  if (!line) { fill(x, y, w, h, n, c); return; } fill(x, y, w, h, n, line); fill(x + t / 2, y + t / 2, w - t, h - t, Math.max(0, n - (t > 1 ? 1 : 0)), c);
}
export const round = (q, x, y, w, h) => { q.beginPath(); q.rect(h2(x), h2(y), h2(w), h2(h)); };
export const slant = (q, x, y, w, h, c) => { if (w <= 0) return; plate(q, x, y, w, h, c, { line: h > 9 ? INK : null, n: h > 9 ? 2 : 0 }); };
const SKIN = { wood: CREAM, plank: CREAM, dark: CREAM, card: CREAM, red: MAUVE, paper: CREAM };
export function board(q, x, y, w, h, skin, { down = false } = {}) { if (down) y += 0.5; plate(q, x, y, w, h, down ? PAL.cream2 : SKIN[skin], { n: h > 20 ? 4 : 2 }); }
export function button(q, x, y, w, h, main, down) {
  const c = main ? MAUVE : NAVY, d = main ? PAL.mauve2 : '#475271', l = main ? '#b9849b' : '#8391b0', n = h > 26 ? 8 : 4, t = h > 26 ? 2 : 1; plate(q, x, y, w, h, down ? d : c, { n, t }); if (down) return; F(q, x + n / 2, y + t / 2, w - n, 0.5, l); F(q, x + n / 2, y + h - t / 2 - 1.5, w - n, 1.5, d);
}
const icons = new Map(), TINTS = { coin: SUN };
/** 한 가지 색 아이콘. 선 그림을 점으로 굳혀 둔다 */
export function icon(q, id, x, y, k = 1, c = TINTS[id] ?? CREAM) {
  if (id === 'plus') { oval(q, x, y, 6 * k, 6 * k, INK); oval(q, x, y, 5 * k, 5 * k, SUN); F(q, x - 3 * k, y - 0.5, 6 * k, 1, INK); F(q, x - 0.5, y - 3 * k, 1, 6 * k, INK); return; }
  c = onSurf(c, x, y); if (id === 'coin') { oval(q, x, y, 5 * k, 5 * k, INK); oval(q, x, y, 4.5 * k, 4.5 * k, PAL.yellow); oval(q, x, y, 3 * k, 3 * k, SUN); F(q, x - 0.5, y - 1.5 * k, 1, 3 * k, PAL.yellow2); return; }
  const n = Math.max(6, Math.round(25 * k)), key = `${id}${n}${c}`; let g = icons.get(key);
  if (!g) { g = canvas(n, n); const p = g.getContext('2d'); p.scale(n / 512, n / 512); p.fillStyle = c; p.fill(new Path2D(PATHS[id] ?? PATHS.medal)); const im = p.getImageData(0, 0, n, n); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 105 ? 255 : 0; p.putImageData(im, 0, 0); icons.set(key, g); } q.drawImage(g, h2(x - n / 4), h2(y - n / 4), n / 2, n / 2);
}
const spare = new Map();
/** 자주 쓰는 그림은 한 번만 그려 둔다. w, h: 칸 */
function keep(id, w, h, draw) { let c = spare.get(id); if (!c) { c = canvas(Math.ceil(w * 2), Math.ceil(h * 2)); const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); draw(g); if (spare.size > 160) spare.clear(); spare.set(id, c); } return c; }
const put = (q, c, x, y) => q.drawImage(c, h2(x), h2(y), c.width / 2, c.height / 2);
export function racket(q, x, y, [c, d], on, k = 1) {
  const c_ = keep(`bat${c}${d}${on}${k}`, 20 * k, 26 * k, (g) => { const X = 10 * k, Y = 9 * k, hand = [[X - 2 * k, Y + 5 * k], [X + 2 * k, Y + 5 * k], [X + 2.4 * k, Y + 14.5 * k], [X - 2.4 * k, Y + 14.5 * k]];
    if (!on) { lined(g, hand, NAVY); oval(g, X, Y, 7.7 * k, 8.2 * k, INK); oval(g, X, Y, 7.1 * k, 7.6 * k, NAVY); g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 99, 99); return; }
    lined(g, hand, PAL.tan); F(g, X + 0.5 * k, Y + 8 * k, 1.5 * k, 6 * k, PAL.brown); oval(g, X, Y, 7.9 * k, 8.4 * k, INK); oval(g, X, Y, 7.3 * k, 7.8 * k, d); oval(g, X - 0.8 * k, Y - 0.8 * k, 6.4 * k, 6.9 * k, c); F(g, X - 3.5 * k, Y + 5.2 * k, 7 * k, 1.5 * k, CREAM); }); put(q, c_, x - 10 * k, y - 9 * k);
}
export function rug(q, x, y0, w0, y1, w1, C, stripe) {
  if (!C) return; C = C.map(mute); const at = (k) => [y0 + (y1 - y0) * k, w0 + (w1 - w0) * k], band = (a, b, i, c) => { const [A, W] = at(a), [B, V] = at(b); poly(q, [[x - W + i, A], [x + W - i, A], [x + V - i, B], [x - V + i, B]], c); };
  lined(q, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], C[1]); if (stripe) for (let i = 0; i < 6; i++) band(0.08 + i * 0.15, 0.15 + i * 0.15, 3, C[2]); else { band(0.08, 0.92, 4, C[0]); band(0.11, 0.89, 5.5, C[1]); }
}
export function reach(q, x, y, w, c) { x = h2(x); w = h2(w); lined(q, [[-w - 6, 2.5], [-w - 1, -2.5], [-w - 1, 1], [w + 1, 1], [w + 1, -2.5], [w + 6, 2.5], [w + 1, 7.5], [w + 1, 4], [-w - 1, 4], [-w - 1, 7.5]].map(([a, b]) => [x + a, y + b]), c, 1); }
export function lane(q, p, c, k) { q.globalAlpha = 0.34 + k * 0.12; poly(q, p, c); q.globalAlpha = 1; }
export function spark(q, x, y, s, c) { const r = s > 1.7 ? 1.5 : s > 1 ? 1 : 0.5; F(q, x - r, y - r / 2, r * 2, r, c); F(q, x - r / 2, y - r, r, r * 2, c); }
export function wave(q, x, y, r, a) { q.globalAlpha = a > 0.3 ? 1 : 0.5; q.fillStyle = CREAM; const n = Math.max(8, Math.round(r * 3)); for (let i = 0; i < n; i++) { if (a < 0.6 && i % 3 === 0) continue; const t = i / n * 6.283; q.fillRect(h2(x + Math.cos(t) * r), h2(y + Math.sin(t) * r * 0.4), 1, 0.5); } q.globalAlpha = 1; }
export function bubble(q, X, Y, w, h, x, y) { plate(q, X, Y, w, h, CREAM, { n: 4 }); poly(q, [[x - 5, Y + h - 1], [x + 5.5, Y + h - 1], [x, y + 0.5]], INK); poly(q, [[x - 4, Y + h - 1.5], [x + 4.5, Y + h - 1.5], [x, y - 0.5]], CREAM); }
export function thumb(q, x, y, press) { if (press) { oval(q, x, y - 4, 11.5, 11.5, SUN); oval(q, x, y - 4, 10, 10, NAVY); } const c = (d, k) => { oval(q, x, y - 4, 6 + d, 6 + d, k); F(q, x - 6 - d, y - 4, 12 + d * 2, 19, k); }; c(1, INK); c(0, PAL.skin); oval(q, x, y - 5, 3.5, 4, CREAM); }
export const smudge = (q, x, y, s) => oval(q, x, y, s * 0.8, s * 0.8, '#c4aaa0');
export const tri = (q, x, y, r, up, c) => poly(q, [[x, y + (up ? -r : r)], [x + r * 1.15, y + (up ? r * 0.8 : -r * 0.8)], [x - r * 1.15, y + (up ? r * 0.8 : -r * 0.8)]], mute(c));
export function ball(q, x, y, r, c = PAL.orange) { c = mute(c); r = Math.max(1, h2(r)); oval(q, x, y, r + 0.5, r + 0.5, INK); oval(q, x, y, r, r, c); if (r >= 1.5) F(q, x - r * 0.5, y - r * 0.6, r > 2.5 ? 1.5 : 1, r > 2.5 ? 1 : 0.5, CREAM); }
export function wearBall(q, x, y, r, c, on) { if (on) { ball(q, x, y, r, c); return; } q.globalAlpha = 0.4; oval(q, x, y, r, r, PAL.gray); q.globalAlpha = 1; icon(q, 'lock', x, y, 0.55, CREAM); }
export function howto(q, x, y, id, on) {
  plate(q, x, y, 42, 38, on ? '#d9d3e0' : NAVY, { n: 3 }); if (!on) { icon(q, 'lock', x + 21, y + 19, 1, '#8c98b6'); return; }
  const dots = (f, c) => { for (let i = 0; i <= 12; i++) { const [a, b] = f(i / 12); F(q, a, b, 1, 1, c); } }; F(q, x + 4, y + 27, 34, 0.5, CREAM); F(q, x + 4, y + 27.5, 34, 2.5, PAL.sage); F(q, x + 4, y + 30, 34, 0.5, INK); F(q, x + 20.5, y + 23, 1, 4.5, INK); F(q, x + 7, y + 30.5, 1.5, 4, PAL.mauve2); F(q, x + 33, y + 30.5, 1.5, 4, PAL.mauve2);
  if (id === 'cut') { dots((k) => [x + 6 + k * 26, y + 20 - Math.sin(k * Math.PI) * 9 + k * 5], PAL.purple); ball(q, x + 33, y + 24, 2, PAL.purple); } else if (id === 'drive') { dots((k) => [x + 6 + k * 26, y + 24 - Math.sin(k * Math.PI) * 15], PAL.blue); ball(q, x + 33, y + 23, 2, PAL.blue); } else if (id === 'jab') { dots((k) => [x + 21 + Math.sin(k * 3) * 1.5, y + 25 - k * 14], PAL.red); ball(q, x + 21, y + 9, 2.5, PAL.red); } else { dots((k) => [x + 21 - k * 13, y + 25 - k * 14], PAL.gray); dots((k) => [x + 21 + k * 13, y + 25 - k * 14], PAL.orange); ball(q, x + 34, y + 10, 2, PAL.orange); }
  if (id === 'cut' || id === 'drive') { const u = id === 'drive'; tri(q, x + 36.5, u ? y + 7 : y + 11, 2.5, u, PAL.mauve); F(q, x + 36, u ? y + 8 : y + 5, 1, 6, PAL.mauve); }
}
export function swatch(q, x, y, kind, id, C) {
  if (kind === 'table') { table(q, x + 15, y + 5, 9, y + 14, 13, 7, id); return; } if (kind === 'rug') { if (!C) { plate(q, x + 2, y + 4, 26, 17, CREAM, { n: 1 }); poly(q, [[x + 12, y + 5], [x + 14, y + 5], [x + 9, y + 20], [x + 6, y + 20]], PAL.red); return; } rug(q, x + 15, y + 5, 10, y + 21, 13, C, id === 'stripe'); return; }
  poly(q, [[x + 11, y + 10], [x + 19, y + 10], [x + 26, y + 23], [x + 4, y + 23]], LAMP[id][0]); F(q, x + 14.5, y, 1, 4, INK); lined(q, [[x + 12, y + 3], [x + 18, y + 3], [x + 21, y + 10], [x + 9, y + 10]], PAL.mauve);
}
export const LAMP = { bulb: ['#f0cf8c'], white: ['#dfe7ee', '#eef3f8'], dusk: ['#e09a72', '#f3cdb4'], moon: ['#9aa6cf', '#a9b2d8'], neon: ['#d58cb8', '#dab6dd'] };
export function lamp(q, id, w, h) { const [, m] = LAMP[id] ?? []; if (m) { q.globalCompositeOperation = 'multiply'; q.fillStyle = m; q.fillRect(-20, -20, w + 40, h + 40); q.globalCompositeOperation = 'source-over'; } }

// ── 색 모으기 ────────────────────────────────────────
const KEYS = Object.keys(PAL), RGB = KEYS.map((k) => [1, 3, 5].map((i) => parseInt(PAL[k].slice(i, i + 2), 16)));
const lab = (r, g, b) => { const f = (c) => ((c /= 255) > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92), h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); r = f(r); g = f(g); b = f(b); const x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = h(0.2126 * r + 0.7152 * g + 0.0722 * b), z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const LABS = RGB.map((c) => lab(...c)), GREY = ['plum', 'black', 'gray', 'gray2', 'navy', 'navy2', 'cream', 'cream2', 'slate2'].map((k) => KEYS.indexOf(k));
let table15 = null;
/** 15비트 색 → 팔레트 번호. 처음 한 번만 만든다. 색기가 없는 점은 무채색끼리만 고른다 */
/** 살빛은 살색 안에서만 고른다. 얼굴에 갈색 얼룩이 지지 않게 */
const FLESH = ['skin', 'skin2', 'peach'].map((k) => KEYS.indexOf(k));
const EYES = ['plum', 'black', 'navy', 'navy2', 'slate', 'slate2', 'blue', 'blue2'].map((k) => KEYS.indexOf(k));
function lut() { if (table15) return table15; table15 = new Uint8Array(32768); for (let i = 0; i < 32768; i++) { const [l, a, b] = lab((i >> 10) * 8.226, ((i >> 5) & 31) * 8.226, (i & 31) * 8.226), grey = a * a + b * b < 130, R = (i >> 10) * 8.226, G = ((i >> 5) & 31) * 8.226, B = (i & 31) * 8.226, flesh = R > 165 && G / R > 0.6 && G / R < 0.79 && B / G > 0.55 && B / G < 0.88; let m = 1e9; for (const k of flesh ? FLESH : grey ? GREY : LABS.keys()) { const c = LABS[k], d = (l - c[0]) ** 2 * 0.64 + ((a - c[1]) ** 2 + (b - c[2]) ** 2) * 1.56; if (d < m) { m = d; table15[i] = k; } } } return table15; }
const muted = new Map();
/** 어떤 색이든 이 화면의 색으로 */
export function mute(c) { if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c; let m = muted.get(c); if (!m) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); m = r > 235 && g > 235 && b > 225 ? CREAM : Object.values(PAL).includes(c) || [NAVY, SUN, CORAL, PAPER, '#c3a0e6', '#9cc4f2', '#c8505f'].includes(c) ? c : PAL[KEYS[lut()[(r >> 3) << 10 | (g >> 3) << 5 | b >> 3]]]; muted.set(c, m); } return m; }
/** 옷의 얼룩을 없앤다: 비슷한 색 속에 섬처럼 뜬 작은 조각을 둘레 색으로 채운다. 눈, 입처럼 둘레와 많이 다른 것은 둔다 */
function calm(o, w, h, s) {
  for (const cap of [4, 10, Math.round(14 + 60 * s)]) { const seen = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { if (seen[i] || o[i] < 0) continue; const k = o[i], isle = [i], near = new Map(); seen[i] = 1; for (let j = 0; j < isle.length; j++) { const p = isle[j], x = p % w; for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) { if (n < 0 || n >= w * h || o[n] < 0) continue; if (o[n] === k) { if (!seen[n]) { seen[n] = 1; isle.push(n); } } else near.set(o[n], (near.get(o[n]) ?? 0) + 1); } }
    if (isle.length > cap || !near.size || k < 2) continue; let m = -1, best = 0; for (const [c, n] of near) { const d = (LABS[c][0] - LABS[k][0]) ** 2 * 0.64 + (LABS[c][1] - LABS[k][1]) ** 2 + (LABS[c][2] - LABS[k][2]) ** 2; if (d < (isle.length <= 2 ? 900 : 620) && n > best) { best = n; m = c; } } if (m >= 0) for (const p of isle) o[p] = m; } }
}
/** 매끈한 그림을 납작한 도트로: 칸마다 가장 넓은 색 하나를 고르고 둘레에 테두리를 두른다. s: 원본 화소 → 점 */
export function flatten(src, sx, sy, sw, sh, s, line = true) {
  if (s > 0.9) { const b = canvas(sw * 2, sh * 2), g = b.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, sx, sy, sw, sh, 0, 0, sw * 2, sh * 2); return flatten(b, 0, 0, sw * 2, sh * 2, s / 2, line); } // 그림보다 크게 쓸 때
  const w = Math.max(1, Math.round(sw * s)), h = Math.max(1, Math.round(sh * s)), t = canvas(sw, sh), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); const d = g.getImageData(0, 0, sw, sh).data, T = lut(), N = KEYS.length, sum = new Float32Array(w * h * N), all = new Uint16Array(w * h), tot = new Uint16Array(w * h);
  const dark = s < 0.55 ? 1.2 : 0.85; // 작은 얼굴의 눈이 사라지지 않게
  for (let y = 0; y < sh; y++) { const Y = Math.min(h - 1, Math.floor(y * s)) * w; for (let x = 0; x < sw; x++) { const c = Y + Math.min(w - 1, Math.floor(x * s)), i = (y * sw + x) * 4; tot[c]++; if (d[i + 3] < 110) continue; all[c]++; const k = T[(d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3]; sum[c * N + k] += k < 2 ? dark : 1; } }
  const o = new Int8Array(w * h).fill(-1); for (let c = 0; c < w * h; c++) if (all[c] * 2 > tot[c]) { let m = 0; for (let k = 0; k < N; k++) if (sum[c * N + k] > m) { m = sum[c * N + k]; o[c] = k; } if (s < 0.55 && o[c] >= 2) { const f = FLESH.reduce((a, k) => a + sum[c * N + k], 0), e = EYES.reduce((a, k) => a + sum[c * N + k], 0); if (f > tot[c] * 0.2 && e > tot[c] * 0.24) o[c] = 1; } }
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : o[y * w + x]); for (let r = 0; r < 2; r++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y); if (c < 0) continue; const n = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]; if (n.includes(c)) continue; const m = n.filter((v) => v >= 0).sort((a, b) => n.filter((v) => v === b).length - n.filter((v) => v === a).length)[0]; if (m != null) o[y * w + x] = m; }
  calm(o, w, h, s);
  const c = canvas(w + 2, h + 2), p = c.getContext('2d'), im = p.createImageData(w + 2, h + 2); for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) { let k = at(x, y); if (k < 0) { if (!line || (at(x - 1, y) < 0 && at(x + 1, y) < 0 && at(x, y - 1) < 0 && at(x, y + 1) < 0)) continue; k = 0; } const i = ((y + 1) * (w + 2) + x + 1) * 4; im.data.set(RGB[k], i); im.data[i + 3] = 255; } p.putImageData(im, 0, 0); return c;
}

// ── 인물과 소품 ─────────────────────────────────────
const cells = new Map(), CW = 360, CH = 340, FOOT = 326;
function sprite(id, src, s, variant) { const key = `${id}|${s.toFixed(3)}`; let c = cells.get(key); if (c) return c; c = flatten(src(), 0, 0, CW, CH, s); { const d = c.getContext('2d').getImageData(0, Math.max(0, Math.round(FOOT * s) - Math.round(26 * s)), c.width, Math.round(26 * s)).data; let a = c.width, b = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % c.width; a = Math.min(a, x); b = Math.max(b, x); } c.mid = b > a ? (a + b) / 2 - c.width / 2 : 0; c.half = Math.max(8, (b - a) / 2); }
  if (variant) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = variant === 'ink' ? INK : CREAM; g.fillRect(0, 0, c.width, c.height); } if (cells.size > 260) cells.delete(cells.keys().next().value); cells.set(key, c); return c; }
// 옆걸음: 몸을 한 장씩 갈아 끼우지 않고 다리만 움직인다. 칸마다 [허리 줄, 두 다리가 갈라지는 자리, 라켓이 허리 아래로 내려오면 그 왼쪽과 아래](원본 화소)
export const HIPS = { 1: [206, 148], 2: [210, 144, 222, 250], 3: [196, 152], 4: [198, 184], 5: [240, 136] }, WALK = 8;
/** 다른 사람들은 준비 자세(1번 칸)로 걷는다 */
export const CREW = { sunja: [232, 165], haneul: [226, 170], docheol: [204, 180], yuna: [212, 173], xeno: [190, 165], jo: [192, 180], lee: [198, 158], byeol: [244, 175], malja: [240, 172], han: [205, 172], jihun: [222, 165], gyesan: [216, 180], eunha: [200, 175], bae: [262, 182], yuseong: [202, 165] };
/** 한 걸음을 8 토막으로. 앞의 넷은 뒷발이 들려 모이고, 뒤의 넷은 앞발이 들려 벌어진다. 바닥에 닿은 발은 몸이 가는 만큼 뒤로 밀린다. step: 0~7, right: 오른쪽으로 간다 */
function gait(c, key, at, s, step, right) {
  const id = `${key}|${s.toFixed(3)}|w${step}${right}`; let o = cells.get(id); if (o) return o; const [hip, mid, bx, by] = at, w = c.width, H = c.height, foot = Math.round(FOOT * s) + 1, top = Math.round(hip * s) + 1, cut = Math.round(mid * s) + 1, shoe = Math.round(34 * s), a = step / WALK * 2, shut = a < 1 ? a : 2 - a, up = Math.round(Math.sin((a % 1) * Math.PI) * 26 * s), rise = Math.round(shut * 5 * s), near = shut * 46 * s;
  o = canvas(w, H); const q = o.getContext('2d'); q.imageSmoothingEnabled = false; const X = Math.round((bx ?? 999) * s), Y = Math.round((by ?? 0) * s) - top; let from = c;
  if (bx) { from = canvas(w, H); const g = from.getContext('2d'); g.drawImage(c, 0, 0); g.clearRect(X, top, w - X, Y); } // 라켓은 윗몸을 따라간다
  const leg = (left) => { const x0 = left ? 0 : cut, lw = left ? cut : w - cut, lift = (a < 1) === (left === right) ? up : 0, y0 = top - rise, end = foot - lift - shoe, src = foot - shoe - top; for (let y = y0; y < end; y++) { const t = (y - y0) / (end - y0), dx = Math.round(near * t) * (left ? 1 : -1); q.drawImage(from, x0, top + Math.floor(t * src), lw, 1, x0 + dx, y, lw, 1); } q.drawImage(from, x0, foot - shoe, lw, H - foot + shoe, x0 + Math.round(near) * (left ? 1 : -1), end, lw, H - foot + shoe); };
  leg(!right); leg(right); q.drawImage(c, 0, 0, w, top, 0, -rise, w, top); if (bx) q.drawImage(c, X, top, w - X, Y, X, top - rise, w - X, Y); if (cells.size > 260) cells.delete(cells.keys().next().value); cells.set(id, o); return o;
}
/** x, y 는 발 가운데. s: 원본 화소 → 점. bob: 숨 쉬는 박자, 윗몸만 한 점 내려간다 */
export function figure(q, id, src, x, y, s, { mirror = false, variant = null, cast = false, bob = false, lift = 0, h = 60, walk = null } = {}) {
  const base = sprite(id, src, s, variant), c = walk?.at ? gait(base, id, walk.at, s, walk.step, walk.right !== mirror) : base, w = c.width, H = c.height, foot = Math.round(FOOT * s) + 1; if (cast) { const X = x + base.mid / 2 * (mirror ? -1 : 1), r = base.half / 2; oval(q, X + 5, y, r + 7, h * 0.05, shade(0.14)); oval(q, X, y - 0.5, r + 1, h * 0.036, shade(0.26)); }
  q.save(); q.translate(h2(x), h2(y) - lift); if (mirror) q.scale(-1, 1); const X = -Math.round(w / 2) / 2, Y = -foot / 2; if (!bob) q.drawImage(c, X, Y, w / 2, H / 2); else { const k = Math.round(foot * 0.62); q.drawImage(c, 0, k, w, H - k, X, Y + k / 2, w / 2, (H - k) / 2); q.drawImage(c, 0, 0, w, k, X, Y + 0.5, w / 2, k / 2); } q.restore();
}
export function bust(q, id, src, x, y, w, h, c, { z, top, ink, bob }) {
  c = mute(c); plate(q, x, y, w, h, c === CREAM ? PAL.lav : c, { n: 3 }); const s = z * 2, b = sprite(id, src, s, ink ? 'ink' : null), X = h2(x + w / 2) - Math.round(b.width / 2) / 2, Y = h2(y + h * 0.08) - Math.round(top * s) / 2 + (bob ? 0.5 : 0); q.save(); q.beginPath(); q.rect(h2(x) + 0.5, h2(y) + 0.5, h2(w) - 1, h2(h) - 1); q.clip(); q.drawImage(b, X, Y, b.width / 2, b.height / 2); q.restore();
}
/** 소품과 아이들: 그림 한 토막을 그 크기의 도트로 */
export function bit(q, id, img, sx, sy, w, h, s, x, y, flip) { const key = `${id}|${s.toFixed(3)}`; let c = cells.get(key); if (!c) { c = flatten(img, sx, sy, w, h, s); cells.set(key, c); } q.save(); q.translate(h2(x), h2(y)); if (flip) q.scale(-1, 1); q.drawImage(c, -Math.round(c.width / 2) / 2, -c.height / 2 + 0.5, c.width / 2, c.height / 2); q.restore(); }

// ── 탁구대와 방 ─────────────────────────────────────
const TOP = { green: ['#839a90', '#5f7a72'], blue: ['#7284ab', '#55648a'], wine: ['#a8647c', '#7c4c69'], black: ['#5d5870', '#443f57'], pink: ['#dba6ae', '#b57f8c'] };
export function table(q, x, y0, w0, y1, w1, leg, tone = 'blue') {
  const [a, d] = TOP[tone] ?? TOP.blue, u = w1 / 60, t = Math.max(1.5, h2(w1 * 0.06)); x = h2(x); y0 = h2(y0); y1 = h2(y1); w0 = h2(w0); w1 = h2(w1);
  poly(q, [[x - w1 * 0.8, y1 + t], [x + w1 * 0.8, y1 + t], [x + w1 * 0.94, y1 + leg], [x - w1 * 0.94, y1 + leg]], shade(0.2)); poly(q, [[x - w1 * 0.62, y1 + t], [x + w1 * 0.8, y1 + t], [x + w1 * 1.2, y1 + leg], [x - w1 * 0.5, y1 + leg]], shade(0.16));
  for (const s of [-1, 1]) { const X = x + s * w1 * 0.74, W = Math.max(1.5, h2(4.6 * u)); F(q, X - W / 2 - 0.5, y1, W + 1, leg + 0.5, INK); F(q, X - W / 2, y1, W, leg, PAL.mauve2); }
  F(q, x - w1 - 0.5, y1 - 0.5, w1 * 2 + 1, t + 1, INK); F(q, x - w1, y1, w1 * 2, t, d); lined(q, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], a);
  if (u > 0.6) { const at = (i, k) => [x + i * (w0 + (w1 - w0) * k), y0 + (y1 - y0) * k]; poly(q, [at(-1, 0), at(-0.35, 0), at(-1, 0.52)], light(0.16)); poly(q, [at(-0.2, 0), at(0.02, 0), at(-1, 0.86), at(-1, 0.66)], light(0.16)); poly(q, [at(-1, 0.9), at(1, 0.9), at(1, 1), at(-1, 1)], shade(0.08)); }
  const W = (i, y, e) => { const k = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * k; return [x + i * w + e, y]; }, e = Math.max(0.5, h2(1.4 * u)); F(q, x - w0, y0, w0 * 2, 0.5, CREAM); F(q, x - w1, y1 - e, w1 * 2, e, CREAM); for (const s of [-1, 1]) poly(q, [W(s, y0, 0), W(s, y1, 0), W(s, y1, -s * (e + 0.5)), W(s, y0, -s * Math.max(0.5, e - 0.5))], CREAM); F(q, x - 0.5 * (u > 0.6 ? 1 : 0.5), y0, u > 0.6 ? 1 : 0.5, y1 - y0, CREAM);
}
export function net(q, x, y, w, h, sway = 0) {
  w = h2(w); h = h2(h); const c = keep(`net${w}${h}`, w * 2 + 6, h + 5, (g) => { g.globalAlpha = 0.8; for (let i = 0; i < w * 2; i += 2) F(g, 3 + i, 2, 0.5, h, CREAM); for (let j = 0; j < h; j += 2) F(g, 3, 2 + j, w * 2, 0.5, CREAM); g.globalAlpha = 1; F(g, 3, 1, w * 2, 0.5, INK); F(g, 3, 1.5, w * 2, h > 9 ? 1.5 : 1, CREAM); F(g, 3, 2 + h, w * 2, 0.5, INK); for (const X of [0.5, w * 2 + 3]) { F(g, X, 0, 2.5, h + 4, INK); F(g, X + 0.5, 0.5, 1.5, h + 3, PAL.mauve2); } });
  if (h > 9) F(q, x - w + 1, y + 1, w * 2 - 2, 3, shade(0.2)); put(q, c, x - w - 3, y - h - 2 + (sway && Math.sin(sway * 30) > 0.3 ? 0.5 : 0));
}
let SET = null; export const setImage = (i) => { SET = i; };
let OUTS = null; export const setOut = (i) => { OUTS = i; };
/** 야외 경기장: out.png 의 [시작 줄, 그 위로 이어 칠할 하늘빛]. 한 장이 256x143 이다. tools/pack_out.py */
const OUT = { shore: [0, '#b5a7bd'], alley: [143, '#7fa088'], beach: [286, '#f2b189'] };
/** 뽑아 둔 배경 조각. x, y: 왼쪽 위 */
export const piece = (q, n, x, y) => { const [a, b, w, h] = AT[n]; q.drawImage(SET, a, b, w, h, h2(x), h2(y), w / 2, h / 2); };
/** 소품. x: 가운데, y: 바닥. k: 자리에 맞춘 배율, 점 크기를 지키려고 크게 다를 때만 쓴다 */
export function goods(q, n, x, y, k = 1) { const [a, b, w, h] = AT['p_' + n]; q.imageSmoothingEnabled = false; if (k > 0.8 && k < 1.2) k = 1; q.drawImage(SET, a, b, w, h, h2(x - w * k / 4), h2(y - h * k / 2), h2(w * k / 2), h2(h * k / 2)); }
export const pieceOf = (n) => SET && [SET, ...AT[n]];
export const pieceSize = (n) => [AT[n][2] / 2, AT[n][3] / 2];
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const LINES = { hall: 109, gym: 109, arena: 109, world: 109, shore: 109, alley: 109, beach: 109, brick: 118, room: 142 };
// ── 빛과 그림자. 흐리지 않고 면으로만: 어두운 면은 자두색을, 밝은 면은 저녁빛을 옅게 덮는다 ──
const shade = (a) => `rgba(58,37,64,${a})`, light = (a) => `rgba(255,236,190,${a})`;
/** 벽 위쪽의 그늘. 세 단으로 끊는다 */
const ceiling = (q, W, h) => { F(q, 0, 0, W, h * 0.62, shade(0.1)); F(q, 0, 0, W, h * 0.36, shade(0.1)); F(q, 0, 0, W, h * 0.16, shade(0.12)); };
/** 바닥의 가운데에서 y 줄까지의 반 폭. 탁구대와 같은 원근 */
const deep = (w, y) => w * (y + 80) / 310;
/** 창으로 든 빛: 벽에서 바닥까지 비스듬한 두 줄기와 바닥에 누운 창 자국 */
function sunbeam(q, { ox, oy, H }, y0) {
  for (const [x, w] of [[-84, 15], [-60, 9]]) poly(q, [[ox + x, -4], [ox + x + w, -4], [ox + x + w + 96, y0 + 74], [ox + x + 82, y0 + 74]], light(0.13));
  for (const [x, w] of [[-14, 19], [9, 19], [32, 19]]) for (const [a, b] of [[0, 15], [17, 34]]) { const X = (y) => ox + deep(x, oy + y - oy) * 1.5 + (y - 150) * 0.5; poly(q, [[X(204 + a), oy + 262 + a], [X(204 + a) + w, oy + 262 + a], [X(204 + b) + w + 1, oy + 262 + b], [X(204 + b) + 1, oy + 262 + b]], light(0.3)); }
}
/** 마루와 그 위에 깐 매트. 곧은 바닥 한 장이던 자리를 큰 무늬 하나로 나눈다 */
function court(q, { W, H, ox, oy }, Y, [wood, seam, mat, edge]) {
  F(q, 0, Y, W, H - Y, wood); const v = -80, r = rnd(31); for (let i = -14; i <= 14; i++) { const at = (y) => ox + i * 17 * (y - oy - v) / 310; poly(q, [[at(Y), Y], [at(Y) + 0.5, Y], [at(H) + 0.5, H], [at(H), H]], seam); for (let k = 0; k < 3; k++) { const y = Y + (r() ** 1.4) * (H - Y); F(q, at(y), y, 17 * (y - oy - v) / 310, 0.5, seam); } }
  const y0 = Y + 5, w = (y) => deep(86, y - oy), quad = (i, a, b, c) => poly(q, [[ox - w(a) + i, a], [ox + w(a) - i, a], [ox + w(b) - i, b], [ox - w(b) + i, b]], c); quad(-1.5, y0 + 1, H, shade(0.16)); quad(0, y0, H, mat); quad(3, y0 + 1.5, H, CREAM); quad(4, y0 + 2.5, H, mat); quad(4, y0 + 2.5, y0 + 26, edge);
  F(q, 0, Y, W, 4, shade(0.16)); F(q, 0, H - 26, W, 26, shade(0.07)); F(q, 0, H - 12, W, 12, shade(0.08));
}
/** 바닥에 놓인 물건과 그 그림자 */
function stand(q, n, x, y, k = 1) { const w = AT['p_' + n][2] * k / 4; poly(q, [[x - w, y - 1.5], [x + w, y - 3], [x + w * 2.1, y - 1], [x + w * 1.7, y + 1.5], [x - w * 0.8, y + 1]], shade(0.22)); goods(q, n, x, y, k); }
/** 빛줄기 속에 떠다니는 먼지 */
export function motes(q, now, { W, ox, oy }) { for (let i = 0; i < 9; i++) { const t = now * (0.045 + i % 3 * 0.012) + i * 0.37, k = t % 1, x = ox - 78 + i * 13 + Math.sin(now * 0.6 + i * 2) * 4 + k * 20, y = oy + 8 + ((i * 37) % 60) + k * 34; q.globalAlpha = Math.sin(k * Math.PI) * 0.8 > 0.4 ? 0.8 : 0.4; F(q, x, y, i % 4 ? 0.5 : 1, i % 4 ? 0.5 : 1, CREAM); } q.globalAlpha = 1; }
const FLOORS = { hall: ['#cdb49c', '#b99e8b', '#b98a86', '#a97b7c'], gym: ['#cdb49c', '#b99e8b', '#b98a86', '#a97b7c'], brick: ['#c9ae97', '#b59986', '#8e93b3', '#7e84a6'], arena: ['#c3bcc4', '#aea6b3', '#8f93b4', '#7f83a6'], world: ['#a99db3', '#9489a1', '#8c6c8f', '#7a5c7f'], shore: ['#b9b3bd', '#a49dab', '#7f9a8c', '#728c7f'], alley: ['#a8a3b4', '#918ca0', '#8a7f9c', '#7b718d'], beach: ['#ecd3ae', '#dcbf98', '#c98f7d', '#b97f70'] };
/** 야외 바닥: 비 고인 골목, 해가 누운 모래, 제주의 돌바닥 */
function wayside(q, kind, { W, H, ox, oy }, Y) {
  const r = rnd(53); if (kind === 'beach') { for (let i = 0; i < 40; i++) F(q, r() * W, Y + 6 + r() ** 1.3 * (H - Y), 2 + r() * 5, 0.5, i % 3 ? '#d9b88f' : '#f8e6c8'); return; }
  if (kind === 'shore') { for (let i = 0; i < 26; i++) F(q, r() * W, Y + 6 + r() ** 1.3 * (H - Y), 3 + r() * 6, 0.5, '#8f8898'); return; }
  F(q, 0, Y, W, H - Y, 'rgba(76,92,134,.2)'); for (const [x, y, a] of [[-84, 34, 15], [70, 58, 19], [-88, 112, 22], [82, 138, 16], [-20, 182, 26]]) { oval(q, ox + x, Y + y, a, a * 0.24, '#7b89ad'); oval(q, ox + x - a * 0.14, Y + y - a * 0.05, a * 0.66, a * 0.12, '#a9b8d2'); }
}
export function bakeRoom(q, kind, { W, H, ox, oy }, table_) {
  const Y = oy + LINES[kind], wall = { hall: '#b4a7bd', gym: '#b4a7bd', arena: '#8b97b3', world: '#6f5f86', brick: '#d8bfb0', room: '#e4dbcb' }[kind], floor = { arena: '#d5d0cf', world: '#cdc5d3' }[kind] ?? '#d5d0cf', r = rnd(77);
  F(q, 0, 0, W, Y, wall); if (FLOORS[kind]) court(q, { W, H, ox, oy }, Y, FLOORS[kind]); else F(q, 0, Y, W, H - Y, floor); F(q, 0, Y - 0.5, W, 0.5, INK);
  if (kind === 'brick') { for (let j = 0, y = Y - 8; y > -8; y -= 8, j++) for (let x = -20 + (j % 2) * 9; x < W; x += 18) { const k = r(); F(q, x, y + 1, 17, 6.5, k < 0.2 ? '#cfb0a1' : k < 0.34 ? '#e2ccbe' : '#dbc3b5'); F(q, x, y + 7, 17, 0.5, '#bb9c92'); F(q, x + 16.5, y + 1, 0.5, 6.5, '#c6a99d'); } F(q, 0, Y - 12, W, 0.5, INK); F(q, 0, Y - 11.5, W, 11, PAL.sage); F(q, 0, Y - 11.5, W, 1.5, '#9bb8a2'); F(q, 0, Y - 3, W, 2.5, PAL.green); for (const [n, x] of [['post1', ox - 70], ['post2', ox + 48]]) { const [w, h] = pieceSize(n); F(q, x + 2.5, oy + 46.5, w, h, shade(0.24)); piece(q, n, x, oy + 44); } }
  else if (kind === 'room') { const [a, b, w, h] = AT.room, up = 107, x = ox - w / 2; F(q, 0, 0, W, Y - up + 1, CREAM); F(q, 0, Y, W, H - Y, '#e0cdbe'); q.imageSmoothingEnabled = false; q.drawImage(SET, a, b, w, h, h2(x), Y - up, w, h);
    ceiling(q, W, Y - 20); F(q, 0, Y, W, 4, shade(0.16)); F(q, 0, H - 70, W, 70, shade(0.06)); F(q, 0, H - 44, W, 44, shade(0.07)); poly(q, [[ox - 49, Y - 55], [ox - 39, Y - 55], [ox + 8, Y], [ox - 92, Y]], light(0.3)); poly(q, [[ox - 92, Y], [ox + 8, Y], [ox + 30, Y + 44], [ox - 112, Y + 44]], light(0.26)); for (const [i, w1] of [[6, 13], [22, 13]]) for (const [a1, b1] of [[56, 68], [70, 84]]) poly(q, [[ox + i + a1 * 0.5, Y + a1], [ox + i + w1 + a1 * 0.5, Y + a1], [ox + i + w1 + b1 * 0.5, Y + b1], [ox + i + b1 * 0.5, Y + b1]], light(0.4)); }
  else if (OUT[kind]) { const [row, sky] = OUT[kind], x = h2(ox - 128); F(q, 0, 0, W, Y - 142, sky); q.imageSmoothingEnabled = false; q.drawImage(OUTS, 0, row, 256, 143, x, Y - 143, 256, 143); }
  else { // 연습장, 체육관, 전국과 세계 경기장
    const [a, b, w, h] = AT[kind === 'gym' ? 'hall' : kind], x = ox - w / 2; F(q, 0, 0, W, Y - h + 1, { world: '#4c334d', arena: INK }[kind] ?? wall); q.imageSmoothingEnabled = false; for (const dx of [0, -w, w]) if (x + dx < W && x + dx + w > 0) q.drawImage(SET, a, b, w, h, h2(x + dx), Y - h, w, h);
  }
  if (OUT[kind]) wayside(q, kind, { W, H, ox, oy }, Y); else if (FLOORS[kind]) { const at = { W, H, ox, oy }; ceiling(q, W, Y); sunbeam(q, at, Y); if (kind === 'brick') { stand(q, 'chair', ox - 76, oy + 172); } else if (kind === 'hall' || kind === 'gym') { stand(q, 'plant', ox + 78, oy + 170); stand(q, 'chair', ox - 76, oy + 172); /* 공이 오가는 줄에는 두지 않는다 */ } }
  if (table_) table(q, ox, oy + 122, 39, oy + 230, 60, 36, table_);
}
/** 로비의 거리: 탁구장 건물, 보도, 길. g: 보도가 시작하는 줄 */
/** 짧은 화면에서는 2층을 줄이거나 뺀다. room: 건물이 설 수 있는 높이(칸) */
export const cutOf = (room) => { const over = Math.ceil((177 - room) * 2); return over <= 0 ? 0 : over <= 16 ? over : 136; };
export function street(q, { W, H, ox }, g, cut = 0) {
  const r = rnd(9), [a, b, w, h] = AT.shop, X = h2(ox - 60), end = 221, top = end - Math.max(cut, 0), lo = h - end, at = (row) => (row < top ? g + 1 - (lo + top) / 2 + row / 2 : g + 1 - lo / 2 + (Math.max(row, end) - end) / 2);
  // 하늘: 저녁으로 넘어가는 네 단, 낮은 해, 구름
  F(q, 0, 0, W, H, '#cfd2de'); F(q, 0, g - 178, W, H, '#dcd6dc'); F(q, 0, g - 118, W, H, '#ead9d2'); F(q, 0, g - 66, W, H, '#f2d9bd'); oval(q, ox - 74, g - 84, 19, 19, '#f5e2bf'); oval(q, ox - 74, g - 84, 14, 14, '#fbeccb');
  for (const [x, y, k] of [[-92, 158, 0.9], [58, 172, 1.25], [-70, 134, 0.8], [84, 112, 0.9]]) { const c = (dx, dy, a_, c_) => F(q, ox + x + dx * k, g - y + dy * k, a_ * k, 3 * k, c_); c(8, -3, 15, '#eee9e6'); c(0, 0, 34, '#eee9e6'); c(-7, 3, 46, '#e4dde0'); }
  // 먼 아파트, 가까운 지붕, 가로수
  const flat = (x, y, bw, c, d) => { F(q, ox + x, g - y, bw, y, c); F(q, ox + x + bw - 4, g - y, 4, y, d); F(q, ox + x + 5, g - y - 4, 7, 4, d); for (let j = 6; j < y - 8; j += 7) for (let i = 3; i < bw - 7; i += 5) F(q, ox + x + i, g - y + j, 2.5, 3, r() < 0.16 ? '#f4dca6' : d); };
  flat(-104, 116, 26, '#c8bfca', '#b6acbd'); flat(-74, 92, 22, '#cdc3cb', '#bcb1c0'); flat(62, 128, 25, '#c8bfca', '#b6acbd'); flat(86, 98, 28, '#cdc3cb', '#bcb1c0');
  const house = (x, y, bw, c, d) => { F(q, ox + x, g - y, bw, y, c); poly(q, [[ox + x - 3, g - y], [ox + x + 4, g - y - 9], [ox + x + bw - 4, g - y - 9], [ox + x + bw + 3, g - y]], d); F(q, ox + x + 5, g - y + 7, 6, 6, '#f0cf95'); F(q, ox + x + 7.5, g - y + 7, 0.5, 6, d); }; house(-106, 40, 28, '#b7a6b2', '#96809a'); house(74, 46, 36, '#b7a6b2', '#96809a');
  const tree = (x, y, k, c, d) => { F(q, ox + x - 1, g - y, 2, y, '#7f6a75'); for (const [i, j, R] of [[0, 0, 11], [-8, 5, 8], [8, 6, 8], [2, -7, 7]]) oval(q, ox + x + i * k, g - y + j * k, R * k, R * k * 0.9, d); for (const [i, j, R] of [[-2, -2, 8], [-9, 3, 5], [4, -8, 4]]) oval(q, ox + x + i * k, g - y + j * k, R * k, R * k * 0.8, c); }; tree(-68, 40, 0.9, '#a4b69f', '#8ba28e'); tree(94, 36, 1, '#a4b69f', '#8ba28e');
  // 전봇대와 전선
  const px = ox - 84, wire = (x0, y0, x1, y1, d) => { for (let i = 0; i <= 90; i++) { const k = i / 90; F(q, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * d, 1.5, 0.5, '#7d6b80'); } }; for (const [i, d] of [[0, 9], [6, 12], [12, 15]]) { wire(px, g - 152 + i, W + 6, g - 176 + i * 1.6, d); wire(-6, g - 150 + i, px, g - 152 + i, 2); } F(q, px - 1.5, g - 160, 3, 160, '#7d6b80'); F(q, px + 0.5, g - 160, 1, 160, '#66546c'); for (const y of [153, 146]) F(q, px - 9, g - y, 18, 1.5, '#66546c'); F(q, px + 2, g - 138, 5, 9, '#8d7b8e'); F(q, px + 5.5, g - 138, 1.5, 9, '#66546c');
  // 보도와 길
  F(q, 0, g, W, H - g, '#d3c6bd'); F(q, 0, g - 1.5, W, 0.5, INK); F(q, 0, g + 11, W, 1, INK); F(q, 0, g + 12, W, H - g, '#b9adb0'); F(q, 0, g + 12, W, 2, '#a2959d'); for (let x = ox % 22 - 22; x < W; x += 22) poly(q, [[x + 3, g], [x + 3.5, g], [x + 0.5, g + 11], [x, g + 11]], '#ab9b9b'); for (let i = 0; i < 46; i++) F(q, r() * W, g + 14 + Math.floor(r() * 12) * 2.5, 3 + Math.floor(r() * 4), 1, r() < 0.72 ? '#cbbfbd' : '#9d9099');
  // 건물이 오른쪽으로 던지는 그림자
  poly(q, [[X + 106, g], [X + 160, g], [X + 176, g + 11], [X + 104, g + 11]], shade(0.2)); poly(q, [[X + 104, g + 12], [X + 178, g + 12], [X + 190, g + 22], [X + 100, g + 22]], shade(0.16));
  q.drawImage(SET, a, b + end, w, lo, X, g + 1 - lo / 2, w / 2, lo / 2); q.drawImage(SET, a, b, w, top, X, g + 1 - (lo + top) / 2, w / 2, top / 2); // 1층, 그 위로 2층과 간판
  // 처마와 차양 밑의 그늘, 해를 등진 오른쪽 벽, 문 안쪽
  if (top > 70) F(q, X + 5, at(56), 104, 3.5, shade(0.2)); if (top > 90) poly(q, [[X + 88, at(56)], [X + 109, at(56)], [X + 109, at(top - 1)], [X + 72, at(top - 1)]], shade(0.1));
  F(q, X + 11, at(247), 92, 5, shade(0.26)); F(q, X + 11, at(257), 92, 6, shade(0.13)); F(q, X + 104, at(229), 5, 61, shade(0.14)); F(q, X + 5, at(229), 104, 1.5, shade(0.18));
  poly(q, [[X + 13, g - 9], [X + 101, g - 9], [X + 103, g], [X + 11, g]], light(0.5)); poly(q, [[X + 11, g + 1], [X + 103, g + 1], [X + 110, g + 11], [X + 4, g + 11]], light(0.5)); poly(q, [[X + 4, g + 14], [X + 110, g + 14], [X + 120, g + 27], [X - 6, g + 27]], light(0.26)); // 문에서 새는 불빛
  // 앞에 걸친 나뭇가지
  const leaf = (x, y, R) => { oval(q, W - x, g - y, R, R * 0.8, '#55735f'); oval(q, W - x - 1.5, g - y - 1.5, R * 0.66, R * 0.5, '#6f9079'); }; poly(q, [[W + 2, g - 128], [W + 2, g - 124], [W - 26, g - 113], [W - 25, g - 114.5]], '#5f4348'); for (const [x, y, R] of [[2, 134, 11], [13, 126, 8], [5, 119, 9], [20, 117, 7], [27, 112, 5], [11, 111, 5], [1, 108, 6]]) leaf(x, y, R);
}
export const DUSK = { night: '#8089b8', dusk: '#f0c3a4', half: '#d8d6e4', title: '#ffffff', off: '#8f93b5' };
