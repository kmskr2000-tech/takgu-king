// 입체 도트 방의 재질: 벽과 바닥을 화면보다 촘촘한 도트로 한 번 굽는다. 명암은 hd.js 의 등불이 넣는다
import { canvasOf, text } from './gfx.js?v=13';
import { rngOf } from './sim.js?v=13';

export const WALL_W = 512, WALL_H = 480; // 벽 1칸 = 방의 1. 아래 끝이 바닥
const FLOOR_W = 768, FLOOR_H = 960;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join()})`;
const kit = (w, h) => { const c = canvasOf(w, h), q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; const R = (x, y, a, b, s) => { q.fillStyle = Array.isArray(s) ? css(s) : s; q.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }; return { c, q, R }; };
/** 화면의 도트 자리(장면 원점 기준)를 벽 재질 자리로 */
const spot = (dw) => (x, y) => [x * dw + WALL_W / 2, WALL_H - 354 + (y + 80) * dw];
/** 손때: 색을 조금씩 흔든다 */
function grain(q, w, h, r, k) { const im = q.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * k; d[i] += n; d[i + 1] += n; d[i + 2] += n; } q.putImageData(im, 0, 0); }
/** 넓은 얼룩 */
function stains(q, w, h, r, n, dark, light) { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 14 + r() * 50; q.globalAlpha = 0.03 + r() * 0.05; q.fillStyle = r() < 0.6 ? dark : light; for (let j = -s; j < s; j += 2) { const a = Math.sqrt(s * s - j * j) * (0.8 + r() * 0.3); q.fillRect(Math.round(x - a), Math.round(y + j), Math.round(a * 2), 2); } } q.globalAlpha = 1; }

const PLANK = { hall: ['#7d4f38', '#8f5d41', '#6d432f', '#9a6748'], brick: ['#7d4f38', '#8f5d41', '#6d432f', '#9a6748'], room: ['#7d4f38', '#8f5d41', '#6d432f', '#9a6748'], gym: ['#b98652', '#c79560', '#aa7845', '#d0a06a'] };
export function floorTex(kind) {
  const { c, q, R } = kit(FLOOR_W, FLOOR_H), r = rngOf(31), S = 1.5;
  if (PLANK[kind]) { // 널마루: 안쪽으로 뻗은 널, 나뭇결과 옹이
    const cols = PLANK[kind].map(hex), w = kind === 'gym' ? 12 : 22;
    for (let i = 0, x = 0; x < FLOOR_W; i++, x += w) for (let y = -r() * 160; y < FLOOR_H;) {
      const len = 110 + r() * 130, base = mixc(cols[Math.floor(r() * 4)], cols[Math.floor(r() * 4)], r()); R(x, y, w, len, base);
      for (let g = 0; g < 5; g++) { const gx = x + 1 + Math.floor(r() * (w - 2)); R(gx, y + r() * len * 0.5, 1, len * (0.2 + r() * 0.5), mixc(base, [40, 20, 14], 0.10 + r() * 0.16)); }
      if (r() < 0.25) { const kx = x + 4 + r() * (w - 9), ky = y + 12 + r() * (len - 24); R(kx, ky - 2, 3, 6, mixc(base, [40, 20, 14], 0.4)); R(kx + 1, ky, 1, 2, mixc(base, [20, 8, 6], 0.7)); }
      R(x, y, 1, len, mixc(base, [255, 220, 170], 0.16)); R(x + w - 1, y, 1, len, mixc(base, [16, 8, 10], 0.72)); R(x, y + len - 1.5, w, 2, mixc(base, [16, 8, 10], 0.68)); R(x + 2, y + 3, 1, 1, [40, 26, 22]); R(x + w - 4, y + 3, 1, 1, [40, 26, 22]); y += len;
    }
    if (kind === 'gym') { q.globalAlpha = 0.75; R(FLOOR_W / 2 - 150, 0, 5, FLOOR_H, '#e9e4d6'); R(FLOOR_W / 2 + 146, 0, 5, FLOOR_H, '#e9e4d6'); R(0, 760, FLOOR_W, 7, '#c2453d'); q.globalAlpha = 1; }
  } else if (kind === 'arena') { R(0, 0, FLOOR_W, FLOOR_H, '#64283c'); for (let i = 0; i < 26000; i++) R(r() * FLOOR_W, r() * FLOOR_H, 1 + r() * 2, 1, r() < 0.5 ? '#702e45' : '#582233'); R(FLOOR_W / 2 - 176 * S / 1.5, 0, 6, FLOOR_H, '#e7d9dc'); R(FLOOR_W / 2 + 170, 0, 6, FLOOR_H, '#e7d9dc'); } else {
    for (let y = 0; y < FLOOR_H; y += 64) for (let x = 0; x < FLOOR_W; x += 64) { const b = mixc([38, 42, 62], [52, 57, 82], r()); R(x, y, 64, 64, b); R(x, y, 64, 1, mixc(b, [150, 160, 200], 0.35)); R(x, y, 1, 64, mixc(b, [150, 160, 200], 0.25)); R(x + 63, y, 1, 64, [14, 15, 26]); R(x, y + 63, 64, 1, [14, 15, 26]); } R(FLOOR_W / 2 - 172, 0, 5, FLOOR_H, '#d9a93f'); R(FLOOR_W / 2 + 168, 0, 5, FLOOR_H, '#d9a93f');
  }
  stains(q, FLOOR_W, FLOOR_H, r, 40, '#20100c', '#ffd9a8'); grain(q, FLOOR_W, FLOOR_H, r, kind === 'world' ? 5 : 12); return c;
}

function bricks({ q, R }, r) {
  R(0, 0, WALL_W, WALL_H, '#3d2a28'); const bw = 45, bh = 19, C = ['#94573f', '#8a4e3a', '#a0644a', '#7d4635', '#885548', '#ab7050'].map(hex);
  for (let j = 0, y = WALL_H - bh; y > -bh; y -= bh, j++) for (let x = -bw * (j % 2 ? 0.5 : 0) - 12; x < WALL_W; x += bw) {
    const b = mixc(C[Math.floor(r() * 6)], C[Math.floor(r() * 6)], r() * 0.8); R(x + 1, y + 1, bw - 3, bh - 3, b); R(x + 1, y + 1, bw - 3, 1, mixc(b, [255, 214, 170], 0.26)); R(x + 1, y + 2, 1, bh - 5, mixc(b, [255, 214, 170], 0.13)); R(x + 1, y + bh - 3, bw - 3, 1, mixc(b, [30, 12, 16], 0.42)); R(x + bw - 3, y + 2, 1, bh - 4, mixc(b, [30, 12, 16], 0.32));
    for (let i = 0; i < 7; i++) R(x + 2 + r() * (bw - 7), y + 3 + r() * (bh - 8), 1 + r() * 3, 1, mixc(b, r() < 0.6 ? [40, 18, 18] : [230, 180, 140], 0.12 + r() * 0.16)); if (r() < 0.12) { R(x + 1, y + 1, 3, 2, '#3d2a28'); } if (r() < 0.1) { R(x + bw - 6, y + bh - 5, 4, 2, '#3d2a28'); }
  }
  stains(q, WALL_W, WALL_H, r, 34, '#180a0c', '#e8b088');
}
/** 상자: 밑에 그림자를 깔고 위에 밝은 선을 준다 */
function slab(k, x, y, w, h, base, { sh = 5, line = 0.3 } = {}) { const b = hex(base); k.q.globalAlpha = 0.34; k.R(x + 2, y + 3, w, h + sh - 2, '#05060c'); k.q.globalAlpha = 1; k.R(x, y, w, h, mixc(b, [12, 10, 20], 0.55)); k.R(x + 1, y + 1, w - 2, h - 2, b); k.R(x + 1, y + 1, w - 2, 1, mixc(b, [255, 240, 210], line)); k.R(x + 1, y + h - 2, w - 2, 1, mixc(b, [12, 10, 20], 0.35)); }
function cloth(k, s, cx, y, w, h, base, ink) { const b = hex(base), x = Math.round(cx - w / 2); k.q.globalAlpha = 0.35; k.R(x + 3, y + 5, w, h, '#05060c'); k.q.globalAlpha = 1; for (let i = 0; i < w; i++) { const f = Math.sin(i * 0.11) * 0.09 + Math.sin(i * 0.043 + 1) * 0.08, d = Math.round(Math.sin((i / w) * Math.PI) * 3); k.R(x + i, y + d, 1, h, mixc(b, f > 0 ? [255, 210, 170] : [20, 6, 20], Math.abs(f) * 1.5)); k.R(x + i, y + d + 2, 1, 1, mixc(b, [255, 214, 140], 0.55)); k.R(x + i, y + d + h - 3, 1, 1, mixc(b, [255, 214, 140], 0.55)); } text(k.q, s, cx, y + Math.round(h / 2) - 8, { font: 'b', k: 2, align: 0.5, color: ink }); for (const e of [x + 3, x + w - 5]) k.R(e, y - 90, 1, 91, '#1a1820'); }
function folk(k, y0, rows, r, cols, x0 = 0, x1 = WALL_W) {
  for (let j = 0; j < rows; j++) for (let x = x0 - 8 + (j % 2) * 8; x < x1; x += 16) { const c = hex(cols[Math.floor(r() * cols.length)]), y = y0 + j * 19 + Math.floor(r() * 4), hue = mixc([112, 78, 70], [168, 122, 98], r()), dim = 0.45 - j * 0.1, D = [8, 8, 18], X = x + Math.floor(r() * 3);
    k.R(X, y + 10, 14, 14, mixc(c, D, dim)); k.R(X + 1, y + 10, 12, 1, mixc(c, [255, 230, 220], 0.2)); k.R(X + 3, y, 8, 10, mixc(hue, D, dim)); k.R(X + 2, y - 1, 10, 4, mixc([[36, 26, 34], [70, 44, 34], [24, 24, 38]][Math.floor(r() * 3)], D, dim * 0.6)); k.R(X + 3, y - 2, 8, 1, mixc([90, 80, 100], D, dim)); if (r() < 0.14) { k.R(X + 12, y - 4, 2, 12, mixc(hue, D, dim)); k.R(X + 11, y - 8, 5, 5, r() < 0.5 ? '#ffe9b0' : '#9fd0ff'); } }
}
function panels(k, y0, w, base, r) { const b = hex(base); for (let x = -6; x < WALL_W; x += w) { const c = mixc(b, [20, 12, 24], r() * 0.18); k.R(x, y0, w, WALL_H - y0, c); for (let g = 0; g < 5; g++) k.R(x + 2 + r() * (w - 5), y0 + 4 + r() * 20, 1, 20 + r() * 60, mixc(c, [10, 6, 14], 0.16)); k.R(x, y0, 1, WALL_H - y0, mixc(c, [255, 230, 190], 0.16)); k.R(x + w - 1, y0, 1, WALL_H - y0, mixc(c, [6, 6, 14], 0.6)); } k.R(0, y0 - 5, WALL_W, 6, mixc(b, [255, 230, 190], 0.16)); k.R(0, y0 - 5, WALL_W, 1, mixc(b, [255, 236, 205], 0.5)); k.R(0, y0 + 1, WALL_W, 2, mixc(b, [6, 6, 14], 0.6)); k.R(0, WALL_H - 11, WALL_W, 11, mixc(b, [12, 8, 14], 0.45)); k.R(0, WALL_H - 11, WALL_W, 1, mixc(b, [255, 230, 190], 0.3)); }

export function wallTex(kind) {
  const k = kit(WALL_W, WALL_H), { q, R, c } = k, r = rngOf(77), at = spot(1.924);
  if (kind === 'brick' || kind === 'room') { bricks(k, r); grain(q, WALL_W, WALL_H, r, 12); return c; }
  if (kind === 'hall') {
    R(0, 0, WALL_W, WALL_H, '#5f8378'); stains(q, WALL_W, WALL_H, r, 70, '#1c3a38', '#a9c9b4'); for (let i = 0; i < 26; i++) { const x = r() * WALL_W, y = r() * 380; let X = x; for (let j = 0; j < 8 + r() * 20; j++) { X += Math.floor(r() * 3) - 1; R(X, y + j, 1, 1, '#4a6b62'); } }
    panels(k, WALL_H - 74, 24, '#5a3f38', r); let [x, y] = at(-88, 26);
    slab(k, x - 3, y - 3, 70, 78, '#6b4a3c'); R(x, y, 64, 70, '#0d1330'); for (let j = 0; j < 46; j++) R(x, y + j, 64, 1, mixc([12, 18, 46], [48, 56, 104], j / 46)); for (let i = 0; i < 20; i++) R(x + r() * 62, y + r() * 32, 1, 1, '#c8d4ff'); // 창밖: 달과 동네 불빛
    for (let j = -7; j <= 7; j++) { const w = Math.round(Math.sqrt(52 - j * j)); if (w > 0) R(x + 44 - w, y + 15 + j, w * 2, 1, j < 2 ? '#fff6d8' : '#f3dfae'); } for (const [a, b, w] of [[0, 42, 13], [12, 34, 12], [23, 46, 11], [33, 38, 14], [46, 30, 9], [54, 44, 10]]) { R(x + a, y + b, w, 70 - b, '#0a0d1f'); for (let j = b + 3; j < 67; j += 5) for (let i = 2; i < w - 2; i += 4) if (r() < 0.45) R(x + a + i, y + j, 2, 2, r() < 0.7 ? '#ffcf70' : '#ff9d5c'); }
    R(x + 31, y, 3, 70, '#6b4a3c'); R(x, y + 34, 64, 3, '#6b4a3c'); R(x + 31, y, 1, 70, '#8d6750'); R(x, y + 34, 64, 1, '#8d6750'); slab(k, x - 7, y + 73, 78, 6, '#7a5646');
    [x, y] = at(0, 33); cloth(k, '새마을 탁구장', WALL_W / 2, y, 178, 34, '#a8322f', '#ffe9c0');
    [x, y] = at(60, 28); slab(k, x, y, 38, 50, '#e6dcc4'); R(x + 1, y + 1, 36, 13, '#a8322f'); text(q, '25', x + 19, y + 17, { font: 'b', k: 2, align: 0.5, color: '#2a2230' }); for (let i = 0; i < 14; i++) R(x + 5 + (i % 7) * 4, y + 39 + Math.floor(i / 7) * 4, 2, 2, i === 9 ? '#a8322f' : '#a39a86');
    [x, y] = at(54, 73); slab(k, x, y, 72, 5, '#8a5f42'); R(x + 6, y + 5, 3, 6, '#4b3226'); R(x + 62, y + 5, 3, 6, '#4b3226'); for (const [a, s] of [[6, 1], [24, 0.8]]) { R(x + a, y - 19 * s, 14 * s, 9 * s, '#e0a83a'); R(x + a - 3, y - 18 * s, 3, 5, '#b9822a'); R(x + a + 14 * s, y - 18 * s, 3, 5, '#b9822a'); R(x + a + 2, y - 18 * s, 2, 6 * s, '#ffe9a8'); R(x + a + 5 * s, y - 10 * s, 4, 6 * s, '#b9822a'); R(x + a + 2, y - 4, 10 * s, 4, '#4b3226'); } for (const a of [42, 55]) { R(x + a, y - 13, 9, 13, '#ece4d2'); R(x + a, y - 7, 9, 4, '#b0403a'); R(x + a, y - 13, 9, 2, '#fff8e8'); R(x + a + 8, y - 12, 1, 12, '#9b9384'); }
    [x, y] = at(-92, 88); q.globalAlpha = 0.4; R(x + 3, y + 8, 80, 22, '#05060c'); q.globalAlpha = 1; slab(k, x, y, 82, 6, '#9a6a48'); slab(k, x, y + 9, 82, 4, '#7a5238'); for (const e of [6, 70]) R(x + e, y + 6, 5, 25, '#33241f'); R(x + 46, y - 4, 20, 15, '#e8e2d4'); R(x + 46, y + 5, 20, 3, '#4f7fb5'); R(x + 47, y - 4, 18, 1, '#ffffff');
  } else if (kind === 'gym') {
    R(0, 0, WALL_W, WALL_H, '#a08064'); for (let y = 0; y < WALL_H - 60; y += 26) { R(0, y, WALL_W, 1, '#6d5444'); R(0, y + 1, WALL_W, 1, '#bd9c7c'); } stains(q, WALL_W, WALL_H, r, 60, '#3a2620', '#e2c39c'); panels(k, WALL_H - 66, 30, '#3f4a63', r); let [x, y] = at(0, 33); cloth(k, '구민 체육관', WALL_W / 2, y, 150, 34, '#2f4f94', '#f4ecd8');
    for (const e of [-150, -100, 100, 150]) { const X = WALL_W / 2 + e - 18; slab(k, X, WALL_H - 330, 36, 60, '#5b6d86'); R(X + 3, WALL_H - 327, 30, 54, '#a9c4dc'); R(X + 17, WALL_H - 327, 2, 54, '#5b6d86'); }
    [x, y] = at(56, 26); slab(k, x, y, 60, 42, '#ece6d8'); R(x + 17, y + 13, 26, 20, '#c23e34'); R(x + 20, y + 16, 20, 14, '#ece6d8'); R(x + 15, y + 37, 30, 4, '#e0742c'); for (let j = 0; j < 14; j++) for (let i = 0; i < 26 - j; i += 4) R(x + 17 + j / 2 + i + (j % 2) * 2, y + 41 + j, 1, 1, '#f2eee4');
    [x, y] = at(-86, 36); for (let j = 0; j < 64; j++) { const w = 10 + j * 0.22, b = j > 50 ? '#4b2f26' : '#7a4a34'; R(x + 26 - w, y + j, w * 2, 1, b); R(x + 26 - w, y + j, 2, 1, '#a56c4b'); if (j > 7 && j < 48) R(x + 26 - w + 6, y + j, w * 2 - 12, 1, '#e9dcbc'); } for (let j = 0; j < 44; j++) R(x + 26 + (44 - j) * 0.32, y + 6 + j, 2, 1, '#2a1c1c'); R(x + 33, y + 18, 9, 7, '#e0a83a');
    [x, y] = at(-94, 90); slab(k, x, y, 66, 5, '#8a5f42'); for (const e of [6, 54]) R(x + e, y + 5, 4, 22, '#2b2430'); [x, y] = at(54, 76); slab(k, x, y, 66, 5, '#8a5f42'); for (const a of [8, 24, 40]) { R(x + a, y - 11, 10, 11, '#ece4d2'); R(x + a, y - 11, 10, 3, '#5a3b2c'); R(x + a + 10, y - 8, 3, 5, '#ece4d2'); }
  } else { const W = kind === 'world';
    R(0, 0, WALL_W, WALL_H, W ? '#11131f' : '#1d1733'); for (let j = 0; j < WALL_H; j += 2) R(0, j, WALL_W, 2, mixc(W ? [16, 18, 32] : [30, 22, 56], W ? [30, 34, 58] : [66, 40, 96], j / WALL_H)); const y0 = WALL_H - 168; folk(k, y0, 6, r, W ? ['#3a4470', '#2e3658', '#54496a', '#6a5a3c'] : ['#7a4cc0', '#3b67c4', '#b44d86', '#5a6796', '#c98a3c']);
    panels(k, WALL_H - 52, 64, W ? '#171a2c' : '#3a1f4e', r); for (let x = 10; x < WALL_W; x += 128) { R(x, WALL_H - 44, 108, 26, W ? '#0c0e18' : '#241238'); text(q, W ? '세계 결승' : '전국 대회', x + 54, WALL_H - 40, { font: 'b', align: 0.5, color: W ? '#e8b84a' : '#e58ad0' }); }
    if (W) { const [, y] = at(0, 30); cloth(k, '세계 결승', WALL_W / 2, y, 140, 34, '#15182a', '#f0c75a'); } else for (const e of [-76, 76]) { const [x, y] = at(e, 24); slab(k, x - 34, y, 68, 48, '#1a1c34'); R(x - 31, y + 3, 62, 42, '#101a3c'); for (let i = 0; i < 8; i++) { const h = [12, 24, 17, 30, 9, 21, 34, 15][i]; R(x - 27 + i * 7, y + 41 - h, 5, h, i === 6 ? '#ff6fb0' : '#5aa2ff'); } }
    for (let i = 0; i < 9; i++) { const x = 24 + i * 58; R(x - 5, 246, 10, 7, '#07080f'); R(x - 4, 252, 8, 3, W ? '#fff2cc' : '#f2c8ff'); }
  }
  grain(q, WALL_W, WALL_H, r, 9); return c;
}
