// 새마을 탁구장: 원근 투영과 배경(한 번만 굽는다)
import { canvasOf, rect, text, shade, col } from './gfx.js?v=24';
import { rngOf } from './sim.js?v=24';

export const K = 0.535, HORIZON = -80, SPAN = 310;
export let NEAR = 66; // 탁구대 앞 모서리의 반 폭
export const setNear = (v) => { NEAR = v; };
/** 탁자 좌표(x 0..100, y 0 앞 .. 1 뒤, z 위로 px) → 화면. ox, oy 는 장면 원점 */
export function project(x, y, z = 0) { const f = 1 / (1 + K * y); return [(x - 50) / 50 * NEAR * f, HORIZON + SPAN * f - z * f, f]; }

function quad(q, ox, oy, x0, y0, x1, y1, c) {
  const a = project(0, y0)[1], b = project(0, y1)[1];
  for (let sy = Math.round(Math.min(a, b)); sy < Math.round(Math.max(a, b)); sy++) {
    const f = (sy + 0.5 - HORIZON) / SPAN, l = Math.round(ox + (x0 - 50) / 50 * NEAR * f), r = Math.round(ox + (x1 - 50) / 50 * NEAR * f);
    rect(q, l, oy + sy, r - l, 1, c);
  }
}

// 경기장: 벽 바탕·얼룩 둘, 판자·판자 밝은 선·판자 어두운 선·골, 탁자, 탁자 빛 둘
const THEME = {
  hall: { wall: ['m', '#2a7f61', '#379673'], wood: ['T', 'M', 't', '#2a6a58'], floor: ['#5f3a2f', '#87533b', '#714431', 'B'], table: ['T', '#2b7a63', '#25695a', 'M'] },
  gym: { wall: ['#8a6a52', '#7d5f49', '#977760'], wood: ['#4a3340', '#c99a6a', '#33232e', '#5b4150'], floor: ['#6a4a2c', '#b07c46', '#96683a', '#a37340'], table: ['U', '#3463b8', '#2c55a3', 'v'] },
  arena: { wall: ['#2a2547', '#241f3e', '#322c55'], wood: ['#3c1f46', 'q', '#26122e', '#512c5e'], floor: ['#3b1d2b', '#6e3147', '#5c293c', '#652d41'], table: ['#23304f', '#34487a', '#2c3d66', 'q'] },
  world: { wall: ['#11131f', '#0d0f1a', '#171a2a'], wood: ['#1b1f33', 'y', 'k', '#262c47'], floor: ['#141626', '#2b2f4c', '#20243c', '#262a45'], table: ['#14161f', '#31364d', '#23273a', 'y'] },
};
/** 관중석: 어두운 머리와 어깨를 줄마다 어긋나게 */
function crowd(q, W, y0, rows, r, cols) {
  for (let j = 0; j < rows; j++) { rect(q, 0, y0 + j * 11 + 8, W, 3, 'k'); for (let x = -6 + (j % 2) * 5; x < W; x += 10) { const c = cols[Math.floor(r() * cols.length)], d = Math.floor(r() * 2), y = y0 + j * 11 + d; rect(q, x + 2, y, 5, 5, 'k'); rect(q, x + 3, y + 1, 3, 3, '#5a4650'); rect(q, x + 3, y, 3, 1, '#241c2c'); rect(q, x, y + 5, 9, 5, c); } }
}

export function bakeHall(W, H, ox, oy, { wall = false, table = true, theme = 'hall' } = {}) {
  const Z = THEME[theme];
  const c = canvasOf(W, H), q = c.getContext('2d', { willReadFrequently: true }), r = rngOf(77);
  const floor = oy + 104, top = 0;
  // 벽: 위는 바랜 민트, 아래는 짙은 판자
  rect(q, 0, top, W, floor, Z.wall[0]);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * (floor - 34), w = 3 + r() * 14; rect(q, x, y, w, 1 + (r() < 0.3 ? 1 : 0), r() < 0.75 ? Z.wall[1] : Z.wall[2]); }
  rect(q, 0, floor - 34, W, 34, Z.wood[0]); rect(q, 0, floor - 35, W, 1, Z.wood[1]); rect(q, 0, floor - 33, W, 1, Z.wood[2]);
  for (let x = (ox % 14) - 14; x < W; x += 14) { rect(q, x, floor - 32, 1, 28, Z.wood[2]); rect(q, x + 1, floor - 32, 1, 28, Z.wood[3]); }
  rect(q, 0, floor - 4, W, 4, 'b'); rect(q, 0, floor - 4, W, 1, 'B');
  // 마루: 소실점으로 모이는 널
  for (let y = floor; y < H; y++) {
    const f = (y - oy - HORIZON) / SPAN;
    for (let x = 0; x < W; x++) {
      const u = (x - ox) / f + 600, n = Math.floor(u / 15), e = u - n * 15;
      const row = Math.floor((1 / f) * 9 + (n * 37 % 11) / 11 * 3), seam = Math.floor((SPAN / (y + 1 - oy - HORIZON)) * 9 + (n * 37 % 11) / 11 * 3) !== row;
      const v = (n * 7 + row * 13) % 5;
      q.fillStyle = col(e < 1 / f || seam ? Z.floor[0] : v === 0 ? Z.floor[1] : v === 1 ? Z.floor[2] : Z.floor[3]); q.fillRect(x, y, 1, 1);
    }
  }
  const at = (x, y) => [Math.round(ox + x), Math.round(oy + y)];
  const banner = (s, y, w, [dark, mid, hi], c) => { const x = Math.round(ox - w / 2); rect(q, x - 1, y - 1, w + 2, 19, 'k'); rect(q, x, y, w, 17, dark); rect(q, x, y, w, 14, mid); rect(q, x, y, w, 1, hi); text(q, s, ox, y + 2, { font: 'b', align: 0.5, color: c }); };
  if (theme === 'gym') {
    if (oy >= 12) banner('구민 체육관', oy + 34, 92, ['U', 'u', 'v'], 'c');
    // 커다란 메트로놈과 커피
    let [x, y] = at(-86, 34); for (let j = 0; j < 34; j++) { const w = 6 + Math.floor(j / 4); rect(q, x + 14 - w - 1, y + j, w * 2 + 3, 1, 'k'); rect(q, x + 14 - w, y + j, w * 2 + 1, 1, j > 26 ? 'b' : 'B'); if (j > 3 && j < 26) rect(q, x + 14 - w + 3, y + j, w * 2 - 5, 1, 'c'); }
    for (let j = 0; j < 24; j++) rect(q, x + 14 + Math.round((24 - j) * 0.35), y + 3 + j, 1, 1, 'k'); rect(q, x + 18, y + 10, 5, 4, 'k'); rect(q, x + 19, y + 11, 3, 2, 'y');
    [x, y] = at(56, 66); rect(q, x - 1, y, 34, 3, 'k'); rect(q, x, y, 32, 2, 'o'); for (const e of [4, 16]) { rect(q, x + e, y - 8, 8, 8, 'k'); rect(q, x + e + 1, y - 7, 6, 6, 'w'); rect(q, x + e + 1, y - 7, 6, 2, 'b'); rect(q, x + e + 8, y - 6, 2, 3, 'w'); rect(q, x + e + 3, y - 12, 1, 3, 'l'); }
    // 농구 골대
    [x, y] = at(58, 30); rect(q, x - 1, y - 1, 28, 20, 'k'); rect(q, x, y, 26, 18, 'w'); rect(q, x + 8, y + 6, 10, 8, 'r'); rect(q, x + 9, y + 7, 8, 6, 'w'); rect(q, x + 7, y + 16, 12, 2, 'O');
  } else if (theme === 'arena') {
    crowd(q, W, oy + 50, 2, r, ['#4a2c78', '#24478f', '#7b3a5e', '#3f4a6b']);
    for (const e of [-70, 70]) { const [x, y] = at(e, 24); rect(q, x - 13, y - 1, 26, 22, 'k'); rect(q, x - 12, y, 24, 20, 'n'); for (let i = 0; i < 5; i++) rect(q, x - 10 + i * 4, y + 17 - [6, 11, 8, 14, 4][i], 3, [6, 11, 8, 14, 4][i], i === 3 ? 'q' : 'v'); }
  } else if (theme === 'world') {
    crowd(q, W, oy + 50, 2, r, ['#1f2338', '#262b45', '#1a1d30']);
    if (oy >= 12) banner('세계 결승', oy + 31, 80, ['b', 'k', 'y'], 'y');
    for (const e of [-40, 0, 40]) for (let y = 0; y < oy + 104; y++) { const w = 2 + (y / (oy + 104)) * 12; for (let x = -w; x < w; x++) if (((Math.round(ox + e + x) + y * 2) & 3) === 0) rect(q, ox + e + x, y, 1, 1, '#3a4060'); }
  } else if (!wall) {
    // 간판 천
    let [x, y] = at(-46, 34);
    if (oy >= 12) { rect(q, x - 1, y - 1, 94, 19, 'k'); rect(q, x, y, 92, 17, 'R'); rect(q, x, y, 92, 14, 'r'); rect(q, x, y, 92, 1, 'O');
    text(q, '새마을 탁구장', x + 46, y + 2, { font: 'b', align: 0.5, color: 'c' });
    rect(q, x + 6, y - 6, 1, 5, 'k'); rect(q, x + 85, y - 6, 1, 5, 'k'); }
    // 창문: 밤과 달
    [x, y] = at(-88, 30); rect(q, x - 1, y - 1, 32, 36, 'k'); rect(q, x, y, 30, 34, 'l'); rect(q, x + 2, y + 2, 26, 30, 'n'); rect(q, x + 2, y + 20, 26, 12, 'N');
    for (const [a, b, h] of [[2, 22, 10], [8, 18, 14], [15, 24, 8], [21, 20, 12]]) { rect(q, x + a, y + b, 6, h, 'k'); rect(q, x + a + 2, y + b + 3, 1, 1, 'y'); rect(q, x + a + 4, y + b + 6, 1, 1, 'y'); }
    rect(q, x + 18, y + 6, 5, 5, 'c'); rect(q, x + 17, y + 7, 7, 3, 'c'); rect(q, x + 14, y + 2, 2, 30, 'l'); rect(q, x + 2, y + 16, 26, 1, 'l');
    // 달력, 시계
    [x, y] = at(60, 32); rect(q, x - 1, y - 1, 19, 25, 'k'); rect(q, x, y, 17, 23, 'c'); rect(q, x, y, 17, 6, 'r'); text(q, '25', x + 8, y + 9, { font: 's', align: 0.5, color: 'k' });
    for (let i = 0; i < 4; i++) rect(q, x + 2 + i * 4, y + 19, 2, 1, 'l');
    // 선반: 트로피와 믹스커피
    [x, y] = at(56, 74); rect(q, x - 1, y, 34, 3, 'k'); rect(q, x, y, 32, 2, 'o');
    rect(q, x + 3, y - 9, 7, 5, 'y'); rect(q, x + 2, y - 8, 9, 2, 'O'); rect(q, x + 5, y - 4, 3, 2, 'y'); rect(q, x + 4, y - 2, 5, 2, 'b'); rect(q, x + 4, y - 8, 1, 3, 'c');
    rect(q, x + 15, y - 6, 5, 6, 'w'); rect(q, x + 15, y - 3, 5, 2, 'r'); rect(q, x + 22, y - 6, 5, 6, 'w'); rect(q, x + 22, y - 3, 5, 2, 'r'); rect(q, x + 16, y - 9, 1, 2, 'l'); rect(q, x + 24, y - 10, 1, 3, 'l');
    // 긴 의자와 수건
    [x, y] = at(-90, 90); rect(q, x, y, 40, 4, 'k'); rect(q, x, y, 39, 3, 'o'); rect(q, x + 4, y + 4, 2, 10, 'k'); rect(q, x + 33, y + 4, 2, 10, 'k'); rect(q, x + 22, y - 1, 9, 7, 'k'); rect(q, x + 23, y, 7, 5, 'w'); rect(q, x + 23, y + 3, 7, 1, 'u');
  }
  // 천장 형광등
  for (const lx of [-34, 34]) { const [x, y] = at(lx - 15, 12); rect(q, x + 4, 0, 1, y, 'k'); rect(q, x + 25, 0, 1, y, 'k'); rect(q, x - 1, y - 1, 32, 5, 'k'); rect(q, x, y - 1, 30, 2, 'l'); rect(q, x, y + 1, 30, 2, '#ffffff'); }
  // 탁자
  if (table) {
  const legs = (y, h) => { for (const px of [6, 94]) { const [a, b, f] = project(px, y); rect(q, ox + a - 3, oy + b, 6 * f + 1, h, 'k'); rect(q, ox + a - 2, oy + b, 3, h - 1, 'g'); } };
  // 그림자
  for (let sy = 205; sy < 262; sy++) { const w = 74 - Math.abs(sy - 236) * 0.35; for (let x = -w; x < w; x++) if ((sy + Math.round(x + ox)) % 2 === 0 || Math.abs(sy - 238) < 14) rect(q, ox + x, oy + sy, 1, 1, '#4a2f2a'); }
  legs(0.04, 44); 
  const n = project(0, 0)[1], fy = project(0, 1)[1];
  quad(q, ox, oy, -2.6, 0, 102.6, 1.03, 'k'); quad(q, ox, oy, -1, 0, 101, 1.012, 'c'); quad(q, ox, oy, 1.2, 0.012, 98.8, 1, Z.table[0]);
  // 탁자 위 빛
  for (let sy = Math.ceil(fy) + 1; sy < n - 2; sy++) { const f = (sy - HORIZON) / SPAN, w = NEAR * f; for (let x = -w + 4; x < w - 4; x++) { const k = 1 - Math.hypot(x / w, (sy - 172) / 62); const px = Math.round(ox + x), b = ((px & 1) * 2 + ((px ^ sy) & 1)) / 4; if (k * 1.8 > b + 0.2) rect(q, px, oy + sy, 1, 1, k > 0.62 && (px + sy) % 2 === 0 ? Z.table[1] : Z.table[2]); } }
  quad(q, ox, oy, 49.4, 0.012, 50.6, 1, Z.table[3]);
  const hw = NEAR * 1.02; rect(q, ox - hw - 2, oy + n, hw * 2 + 4, 6, 'k'); rect(q, ox - hw, oy + n, hw * 2, 4, 't'); rect(q, ox - hw, oy + n, hw * 2, 1, 'c');
  }
  if (wall) {
    // 접어 올린 탁자 반쪽 대신, 십 년을 친 벽
    const y0 = 0, y1 = oy + 122; rect(q, 0, y0, W, y1 - y0, '#c9b79a');
    const h = 11; for (let j = 0, y = y1 - h; y > -h; y -= h, j++) for (let x = (ox % 26) - 26 - (j % 2) * 13; x < W; x += 26) { const v = r(); rect(q, x, y, 25, h - 1, v < 0.2 ? '#a5684a' : v < 0.45 ? '#96593f' : v < 0.8 ? '#8a5039' : '#7a4a35'); rect(q, x, y, 25, 1, v < 0.45 ? '#b9795a' : '#a0634a'); rect(q, x, y + h - 2, 25, 1, '#6a3d2e'); }
    for (let j = 0, y = y1 - h; y > -h; y -= h, j++) { rect(q, 0, y + h - 1, W, 1, '#4e332b'); for (let x = (ox % 26) - 26 - (j % 2) * 13; x < W; x += 26) rect(q, x + 25, y, 1, h, '#4e332b'); }
    rect(q, 0, y1 - 1, W, 2, 'k');
    if (table) for (const lx of [-34, 34]) { const [x, y] = at(lx - 15, 12); rect(q, x - 1, y - 1, 32, 5, 'k'); rect(q, x, y - 1, 30, 2, 'l'); rect(q, x, y + 1, 30, 2, '#ffffff'); }
  }
  shade(q, W, H, (x, y) => { const d = Math.hypot((x - ox) / 104, (y - oy - 160) / 176); const lamp = Math.max(0, 1 - Math.hypot((Math.abs(x - ox) - 34) / 46, (y - oy - 14) / 44)); return (d - 0.55) * 1.1 - lamp * 0.9 + (y < oy + 104 ? 0.12 : 0); });
  return c;
}

export function drawNet(q, ox, oy, sway = 0) {
  const [, y, f] = project(0, 0.5), w = Math.round(NEAR * f) + 7, b = Math.round(oy + y), h = 13;
  for (let x = -w; x <= w; x++) { const s = sway ? Math.round(Math.sin(x * 0.25 + sway * 30) * sway * 2) : 0; for (let j = 0; j < h; j++) if ((x + 99) % 3 === 0 || j % 3 === 0) rect(q, ox + x, b - h + j + s, 1, 1, '#16202b'); rect(q, ox + x, b - h - 1 + s, 1, 2, 'c'); }
  for (const s of [-1, 1]) { rect(q, ox + s * w - 1, b - h - 3, 3, h + 7, 'k'); rect(q, ox + s * w, b - h - 2, 1, h + 5, 'G'); }
}
