// 새마을 탁구장: 원근 투영과 배경(한 번만 굽는다)
import { canvasOf, rect, text, shade, col } from './gfx.js?v=3';
import { rngOf } from './sim.js?v=3';

export const K = 0.535, HORIZON = -80, SPAN = 310, NEAR = 66;
/** 탁자 좌표(x 0..100, y 0 앞 .. 1 뒤, z 위로 px) → 화면. ox, oy 는 장면 원점 */
export function project(x, y, z = 0) { const f = 1 / (1 + K * y); return [(x - 50) / 50 * NEAR * f, HORIZON + SPAN * f - z * f, f]; }

function quad(q, ox, oy, x0, y0, x1, y1, c) {
  const a = project(0, y0)[1], b = project(0, y1)[1];
  for (let sy = Math.round(Math.min(a, b)); sy < Math.round(Math.max(a, b)); sy++) {
    const f = (sy + 0.5 - HORIZON) / SPAN, l = Math.round(ox + (x0 - 50) / 50 * NEAR * f), r = Math.round(ox + (x1 - 50) / 50 * NEAR * f);
    rect(q, l, oy + sy, r - l, 1, c);
  }
}

export function bakeHall(W, H, ox, oy, { wall = false, table = true } = {}) {
  const c = canvasOf(W, H), q = c.getContext('2d', { willReadFrequently: true }), r = rngOf(77);
  const floor = oy + 104, top = 0;
  // 벽: 위는 바랜 민트, 아래는 짙은 판자
  rect(q, 0, top, W, floor, 'm');
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * (floor - 34), w = 3 + r() * 14; rect(q, x, y, w, 1 + (r() < 0.3 ? 1 : 0), r() < 0.75 ? '#2a7f61' : '#379673'); }
  rect(q, 0, floor - 34, W, 34, 'T'); rect(q, 0, floor - 35, W, 1, 'M'); rect(q, 0, floor - 33, W, 1, 't');
  for (let x = (ox % 14) - 14; x < W; x += 14) { rect(q, x, floor - 32, 1, 28, 't'); rect(q, x + 1, floor - 32, 1, 28, '#2a6a58'); }
  rect(q, 0, floor - 4, W, 4, 'b'); rect(q, 0, floor - 4, W, 1, 'B');
  // 마루: 소실점으로 모이는 널
  for (let y = floor; y < H; y++) {
    const f = (y - oy - HORIZON) / SPAN;
    for (let x = 0; x < W; x++) {
      const u = (x - ox) / f + 600, n = Math.floor(u / 15), e = u - n * 15;
      const row = Math.floor((1 / f) * 9 + (n * 37 % 11) / 11 * 3), seam = Math.floor((SPAN / (y + 1 - oy - HORIZON)) * 9 + (n * 37 % 11) / 11 * 3) !== row;
      const v = (n * 7 + row * 13) % 5;
      q.fillStyle = col(e < 1 / f || seam ? '#5f3a2f' : v === 0 ? '#87533b' : v === 1 ? '#714431' : 'B'); q.fillRect(x, y, 1, 1);
    }
  }
  const at = (x, y) => [Math.round(ox + x), Math.round(oy + y)];
  if (!wall) {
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
  quad(q, ox, oy, -2.6, 0, 102.6, 1.03, 'k'); quad(q, ox, oy, -1, 0, 101, 1.012, 'c'); quad(q, ox, oy, 1.2, 0.012, 98.8, 1, 'T');
  // 탁자 위 빛
  for (let sy = Math.ceil(fy) + 1; sy < n - 2; sy++) { const f = (sy - HORIZON) / SPAN, w = NEAR * f; for (let x = -w + 4; x < w - 4; x++) { const k = 1 - Math.hypot(x / w, (sy - 172) / 62); const px = Math.round(ox + x), b = ((px & 1) * 2 + ((px ^ sy) & 1)) / 4; if (k * 1.8 > b + 0.2) rect(q, px, oy + sy, 1, 1, k > 0.62 && (px + sy) % 2 === 0 ? '#2b7a63' : '#25695a'); } }
  quad(q, ox, oy, 49.4, 0.012, 50.6, 1, 'M');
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
