// 로비의 단추, 아이콘, 라켓. 인물과 같은 굵기(화면 도트의 절반)로 그리고, 아이콘은 한 번 구워 두고 쓴다.
const LINE = '#1b1220', bank = new Map();
const mix = (a, b, k) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
/** n×n 점에 그린 뒤 둘레에 어두운 선을 두른다 */
function bake(id, n, draw) {
  let c = bank.get(id); if (c) return c; c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d', { willReadFrequently: true });
  draw((x, y, w, h, s) => { q.fillStyle = s; q.fillRect(x, y, w, h); }, (x, y, r, s, k = 1) => { q.fillStyle = s; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt((r + 0.4) ** 2 - j * j) * k); q.fillRect(x - w, y + j, w * 2 + 1, 1); } });
  const im = q.getImageData(0, 0, n, n), d = im.data, on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && d[(y * n + x) * 4 + 3] > 0, L = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) L.push([x, y]);
  q.fillStyle = LINE; for (const [x, y] of L) q.fillRect(x, y, 1, 1); bank.set(id, c); return c;
}
const put = (q, c, x, y, k = 1) => q.drawImage(c, Math.round((x - c.width * k / 4) * 2) / 2, Math.round((y - c.height * k / 4) * 2) / 2, c.width * k / 2, c.height * k / 2);
const ICONS = {
  ladder: (r, o) => { r(3, 6, 26, 3, '#a8641f'); r(3, 6, 3, 9, '#a8641f'); r(26, 6, 3, 9, '#a8641f'); r(5, 14, 5, 3, '#a8641f'); r(22, 14, 5, 3, '#a8641f'); r(8, 4, 16, 12, '#f2b632'); r(9, 16, 14, 2, '#e09a26'); r(11, 18, 10, 2, '#c77d20'); r(8, 4, 16, 2, '#ffe08a'); r(10, 6, 3, 10, '#ffe08a'); r(20, 6, 4, 10, '#d8902a'); r(15, 20, 3, 4, '#c77d20'); r(10, 24, 13, 4, '#7a4526'); r(10, 24, 13, 1, '#b06c3a'); r(15, 9, 3, 5, '#fff3c4'); },
  note: (r) => { r(6, 4, 20, 24, '#b8405f'); r(8, 4, 18, 22, '#e8708c'); r(8, 4, 18, 1, '#ffb3c1'); r(6, 4, 3, 24, '#8a2b49'); r(9, 26, 17, 2, '#f7ead0'); for (let i = 0; i < 5; i++) r(4, 7 + i * 4, 4, 1, '#d9dbe4'); r(12, 9, 11, 7, '#fff4dc'); r(14, 11, 7, 1, '#a9785a'); r(14, 13, 5, 1, '#a9785a'); r(20, 18, 3, 6, '#c9506f'); },
  shelf: (r) => { r(8, 5, 16, 23, '#2f6fd0'); r(3, 6, 6, 10, '#2f6fd0'); r(23, 6, 6, 10, '#2558ab'); r(3, 6, 5, 2, '#7fb4ff'); r(9, 7, 3, 20, '#5a97ec'); r(20, 8, 4, 20, '#2558ab'); r(3, 14, 6, 2, '#f7ead0'); r(23, 14, 6, 2, '#d6c5a6'); r(12, 5, 8, 2, '#f7ead0'); r(14, 7, 4, 2, '#f7ead0'); r(8, 18, 16, 3, '#f7ead0'); r(20, 18, 4, 3, '#d6c5a6'); },
  ledger: (r, o) => { r(4, 7, 24, 20, '#6b3d22'); r(4, 7, 24, 3, '#a8683a'); r(6, 5, 20, 3, '#f7ead0'); r(6, 11, 20, 14, '#8a5230'); r(4, 25, 24, 2, '#4a2918'); o(16, 17, 6, '#e09a26'); o(15, 16, 5, '#ffd65a'); r(12, 12, 3, 2, '#fff3c4'); r(15, 13, 2, 7, '#b8741c'); },
  lock: (r) => { r(11, 5, 10, 3, '#9aa3b8'); r(9, 7, 3, 9, '#9aa3b8'); r(20, 7, 3, 9, '#6f788e'); r(7, 14, 18, 13, '#7b849b'); r(7, 14, 18, 2, '#b4bccd'); r(22, 16, 3, 11, '#596278'); r(15, 18, 3, 5, '#1b1220'); },
  gear: (r, o) => { for (const [x, y, w, h] of [[14, 3, 5, 27], [3, 14, 27, 5], [7, 7, 5, 5], [21, 7, 5, 5], [7, 21, 5, 5], [21, 21, 5, 5]]) r(x, y, w, h, '#d9cbb0'); o(16, 16, 9, '#d9cbb0'); o(15, 15, 7, '#fff4dc'); o(16, 16, 4, '#5a3a2c'); },
  coin: (r, o) => { o(16, 16, 8, '#c77d20'); o(15, 15, 7, '#ffd65a'); o(16, 16, 5, '#f2b632'); r(10, 10, 4, 2, '#fff3c4'); r(10, 12, 2, 3, '#fff3c4'); r(15, 12, 2, 9, '#a8641f'); r(13, 14, 6, 1, '#a8641f'); },
  ball: (r, o) => { o(16, 16, 8, '#d1601c'); o(15, 15, 7, '#ff9a3c'); o(13, 13, 3, '#ffd08a'); r(11, 11, 3, 2, '#fff3dc'); r(13, 19, 2, 1, LINE); r(15, 18, 2, 1, LINE); r(17, 19, 2, 1, LINE); r(19, 18, 2, 1, LINE); },
};
export function icon(q, id, x, y, k = 1) { put(q, bake(id, 33, ICONS[id]), x, y, k); }
/** 라켓. 고무에 빛이 돌고 손잡이에 나뭇결이 있다. 못 건 자리는 벽에 남은 그림자처럼 어둡게 */
export function racket(q, x, y, [c, d], on, k = 1) {
  if (!on) { q.globalAlpha = 0.34; q.drawImage(bake('hole', 60, (r, o) => { o(30, 22, 14, '#1b1220'); r(26, 36, 9, 17, '#1b1220'); }), x - 15 * k, y - 11 * k, 30 * k, 30 * k); q.globalAlpha = 1; return; }
  const im = bake(`r${c}`, 60, (r, o) => { r(26, 34, 9, 18, '#a8683a'); r(27, 34, 3, 18, '#d99a5b'); r(33, 34, 2, 18, '#7a4526'); r(26, 38, 9, 1, '#7a4526'); r(24, 32, 13, 5, '#e8c08a'); r(24, 35, 13, 2, '#b88450'); o(30, 21, 14, mix(d, '#1b1220', 0.3)); o(30, 20, 13, c); o(27, 17, 8, mix(c, '#ffffff', 0.14)); o(25, 14, 4, mix(c, '#ffffff', 0.34)); r(22, 12, 3, 2, '#fff4dc'); });
  q.drawImage(im, x - 15 * k, y - 11 * k, 30 * k, 30 * k);
}
export const signed = (q, id, x, y, c, on) => { if (!on) { q.globalAlpha = 0.3; put(q, bake('nob', 20, (r, o) => o(10, 10, 6, '#1b1220')), x, y); q.globalAlpha = 1; return; } put(q, bake(`b${c}`, 20, (r, o) => { o(10, 10, 7, mix(c, '#3a1a30', 0.35)); o(9, 9, 6, c); o(7, 7, 2, mix(c, '#ffffff', 0.6)); r(7, 12, 2, 1, LINE); r(9, 11, 2, 1, LINE); r(11, 12, 2, 1, LINE); }), x, y); };
const F = (q, x, y, w, h, s, a = 1) => { q.globalAlpha = a; q.fillStyle = s; q.fillRect(x, y, w, h); q.globalAlpha = 1; };
const SKIN = { wood: ['#7d4a2c', '#5a3222', '#3a1f1a', '#d99a5b'], dark: ['#4a3029', '#35211f', '#231518', '#8a6244'], red: ['#e2503c', '#bb2f2f', '#7d1c2b', '#ffb36b'], paper: ['#fff4dc', '#f2dfba', '#d3b487', '#ffffff'] };
/** 나무 판 단추. 위는 밝은 모서리, 아래는 두께, 바깥은 어두운 선과 금빛 테 */
export function board(q, x, y, w, h, skin = 'wood', { down = false, depth = 3, gold = false, plain = false } = {}) {
  const [hi, mid, lo, edge] = SKIN[skin], y1 = y + (down ? depth - 1 : 0), z = down ? 1 : depth; F(q, x + 1, y + 2, w - 1, h + 0.5, '#0b0610', 0.4);
  F(q, x + 1, y1, w - 2, h - (y1 - y), LINE); F(q, x, y1 + 1, w, h - 2 - (y1 - y), LINE); const X = x + 1, Y = y1 + 1, W = w - 2, T = h - 2 - (y1 - y) - z;
  F(q, X, Y + T, W, z, mix(lo, LINE, 0.25)); F(q, X, Y, W, T, mid); F(q, X, Y, W, plain ? Math.min(3, T) : Math.round(T * 0.45), mix(mid, hi, 0.55)); F(q, X, Y, W, 0.5, edge); F(q, X, Y + 0.5, W, 0.5, hi); F(q, X, Y + T - 0.5, W, 0.5, lo); F(q, X, Y, 0.5, T, hi, 0.7); F(q, X + W - 0.5, Y, 0.5, T, lo);
  if (!plain && skin !== 'red') for (let i = 0; i < W / 14; i++) F(q, X + 4 + i * 14 + (i % 2) * 3, Y + 4 + (i * 5) % Math.max(1, T - 7), 7, 0.5, lo, 0.55);
  if (gold) { F(q, X + 1.5, Y + 1.5, W - 3, 0.5, '#ffd27a', 0.75); F(q, X + 1.5, Y + T - 2, W - 3, 0.5, '#ffd27a', 0.4); F(q, X + 1.5, Y + 1.5, 0.5, T - 3, '#ffd27a', 0.6); F(q, X + W - 2, Y + 1.5, 0.5, T - 3, '#ffd27a', 0.6); for (const a of [X + 3, X + W - 5]) for (const b of [Y + 3, Y + T - 5]) { F(q, a, b, 2, 2, '#ffd27a'); F(q, a + 1, b + 1, 1, 1, '#a8641f'); } }
}
