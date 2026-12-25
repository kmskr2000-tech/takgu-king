// 캔버스 위의 도트 도구: 글자, 판, 스프라이트 굽기
import { FONT } from './font.js?v=12';
import { PAL, POSES, FW, FH, FOOT, figure } from './sprites.js?v=12';

export const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const col = (k) => PAL[k] ?? k;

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
export const textW = (s, font = 'r', k = 1) => [...s].reduce((a, ch) => a + (ch === ' ' ? 4 : FONT[font][ch]?.[0] ?? 6), 0) * k;
/** 정수 좌표에만 찍는다. align: 0 왼쪽, 0.5 가운데, 1 오른쪽 */
export function text(q, s, x, y, { color = 'c', font = 'r', align = 0, line = null, k = 1 } = {}) {
  x = Math.round(x - textW(s, font, k) * align); y = Math.round(y);
  const run = (dx, dy, c) => { let px = x; for (const ch of s) { if (ch === ' ') { px += 4 * k; continue; } const g = glyph(ch, font, c); if (!g) { px += 6 * k; continue; } q.drawImage(g.c, px + g.x * k + dx, y + g.top * k + dy, g.c.width * k, g.c.height * k); px += g.adv * k; } };
  if (line) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) run(a * Math.min(k, 2), b * Math.min(k, 2), line);
  run(0, 0, color);
}
export const rect = (q, x, y, w, h, c) => { q.fillStyle = col(c); q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** 각진 판: 어두운 테두리, 위는 밝은 선, 아래는 두께 */
export function panel(q, x, y, w, h, { fill = 'N', hi = 'g', lo = 'n', edge = 'k', depth = 2 } = {}) {
  rect(q, x + 1, y, w - 2, h, edge); rect(q, x, y + 1, w, h - 2, edge);
  rect(q, x + 1, y + 1, w - 2, h - 2, lo); rect(q, x + 1, y + 1, w - 2, h - 2 - depth, fill); rect(q, x + 1, y + 1, w - 2, 1, hi);
}

const bank = new Map();
/** who/자세/프레임 → 캔버스. variant: null | 'ink'(실루엣) | 'white' */
export function sprite(who, anim, f, face = null, variant = null) {
  const key = `${who}|${anim}|${f}|${face}|${variant}`; let c = bank.get(key);
  if (c) return c;
  const g = figure(who, POSES[anim][f], face); c = canvasOf(FW, FH); const q = c.getContext('2d');
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const p = g.get(x, y); if (p === '.') continue; q.fillStyle = variant === 'ink' ? PAL.k : variant === 'white' ? PAL.c : PAL[p]; q.fillRect(x, y, 1, 1); }
  bank.set(key, c); return c;
}
export function drawFigure(q, who, anim, f, x, y, { flip = false, face = null, variant = null } = {}) {
  const c = sprite(who, anim, Math.min(f, POSES[anim].length - 1), face, variant); x = Math.round(x); y = Math.round(y);
  if (!flip) { q.drawImage(c, x - FW / 2, y - FOOT); return; }
  q.save(); q.translate(x + FW / 2, y - FOOT); q.scale(-1, 1); q.drawImage(c, 0, 0); q.restore();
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
