// 목표를 보여 주는 그림: 주인공이 수첩에 그리는 다섯 층, 로비 위 띠의 얼굴과 지구. docs/career-design.md 23절
const INK = '#3a2540', SEA = '#5b80b8', LAND = '#7fa088', RED = '#d8434a', PENCIL = '#574274';
const ME = ['a.......a', '.k.....k.', '..kkkkk..', '.kgggggk.', 'krrrrrrrk', 'kgkkgkkgk', 'kgkkgkkgk', '.kgggggk.', '..kgggk..', '...kkk...'], INKS = { k: INK, g: LAND, r: RED, a: '#e08a52' };
/** 지구. x, y: 한가운데, r: 반지름 */
export function globe(q, x, y, r) {
  const dot = (X, Y, c) => { q.fillStyle = c; q.fillRect(x + X, y + Y, 0.5, 0.5); };
  for (let Y = -r - 0.5; Y < r + 0.5; Y += 0.5) for (let X = -r - 0.5; X < r + 0.5; X += 0.5) { const d = Math.hypot(X + 0.25, Y + 0.25); if (d > r + 0.5) continue; if (d > r) { dot(X, Y, INK); continue; }
    const u = X / r, v = Y / r, land = ((u + 0.42) / 0.36) ** 2 + ((v + 0.3) / 0.42) ** 2 < 1 || ((u - 0.38) / 0.4) ** 2 + ((v - 0.28) / 0.34) ** 2 < 1 || ((u - 0.3) / 0.22) ** 2 + ((v + 0.62) / 0.16) ** 2 < 1, dark = u + v > 0.85; dot(X, Y, land ? (dark ? '#46705a' : LAND) : dark ? '#47659a' : u + v < -0.95 ? '#8fb0d8' : SEA); }
}
/** 더듬이 달린 작은 얼굴. x: 가운데, y: 턱 끝 */
export function face(q, x, y, s = 1) { const X = Math.round((x - 4.5 * s) * 2) / 2; ME.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') { q.fillStyle = INKS[c]; q.fillRect(X + i * s, y + (j - 10) * s, s, s); } })); }

const FLOOR = [['구', '구청장배'], ['시', '시장기'], ['전국', '전국 선수권'], ['아시아', '아시아 선수권'], ['세계', '세계 챔피언']];
export const LADDER = 6.4, DRAWN = 4.4; // 다 보는 시간, 그리기가 끝나는 때(초)
/** 수첩에 다섯 층을 그린다. 끝나면 줄 다섯이 화면 위의 띠 자리로 올라간다. slot(i): 띠의 i 번째 칸 [x, y, 폭] */
export function ladder({ q, W, H, text, me = true }, t, slot) {
  const fly = Math.max(0, Math.min(1, (t - DRAWN - 0.7) / 0.7)), e = fly * fly * (3 - 2 * fly), k = Math.min(1, t / 0.25), ox = W / 2, w = Math.min(W - 24, 168), h = 222, x = Math.round(ox - w / 2), y = Math.round(H / 2 - h / 2 + 6 + (1 - k) * 18), R = (a, b, c, d, f) => { q.fillStyle = f; q.fillRect(a, b, c, d); };
  R(0, 0, W, H, '#cfc7d6'); q.globalAlpha = 1 - e; R(x + 3, y + 4, w, h, '#a99db5'); R(x, y, w, h, INK); R(x + 0.5, y + 0.5, w - 1, h - 1, '#f3ead6'); for (let j = 14; j < h - 6; j += 12) R(x + 14, y + j, w - 20, 0.5, '#ddd2c4'); for (let j = 0; j < h - 12; j += 9) { R(x + 4, y + 7 + j, 4, 4, '#cfc7d6'); R(x + 4, y + 7 + j, 4, 0.5, INK); }
  FLOOR.forEach(([n, cup], i) => {
    const at = 0.5 + i * 0.62, p = Math.max(0, Math.min(1, (t - at) / 0.35)), Y = y + h - 50 - i * 31, X = x + 20 + i * 8, L = w - 58, [sx, sy, sw] = slot(i); if (!p) return; q.globalAlpha = 1; R(X + (sx - X) * e, Y + (sy - Y) * e, (L * p) + (sw - L) * e, 2.5, i === 4 ? RED : PENCIL); q.globalAlpha = 1 - e;
    if (i) for (const v of [1, L - 13]) R(X + v, Y + 2.5, 1.5, 28.5 * p, PENCIL); if (p === 1) { text(q, n, X + 14, Y - 12, { font: 'b', color: i === 4 ? RED : INK }); text(q, cup, X + L - 9, Y - 11.5, { font: 's', align: 1, color: i === 4 ? RED : '#8f7c97' }); }
  });
  q.globalAlpha = 1 - e; if (t > 0.4) { if (me) face(q, x + 24, y + h - 16, 2); text(q, '나', x + (me ? 36 : 20), y + h - 28, { font: 'b', color: INK }); }
  if (t > DRAWN - 0.7) { globe(q, x + w - 24, y + 21, 12); text(q, '꺾으면 내 것', x + w - 41, y + 16, { font: 'b', align: 1, color: RED }); } q.globalAlpha = 1;
}
