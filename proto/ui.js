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
  plus: (r, o) => { o(16, 17, 10, '#8a4a14'); o(16, 16, 10, '#f0a52c'); o(15, 15, 8, '#ffd65a'); r(14, 9, 5, 15, '#fffbe6'); r(9, 14, 15, 5, '#fffbe6'); r(14, 23, 5, 1, '#c77d20'); r(9, 18, 5, 1, '#c77d20'); r(19, 18, 5, 1, '#c77d20'); },
  bat: (r, o) => { r(14, 20, 5, 10, '#a8683a'); r(14, 20, 2, 10, '#d99a5b'); r(13, 19, 7, 3, '#e8c08a'); o(16, 12, 9, '#8e2430'); o(16, 11, 8, '#e2503c'); o(14, 9, 4, '#f47a5c'); r(11, 6, 3, 2, '#ffe3c4'); },
  ladder: (r, o) => { r(3, 6, 26, 3, '#a8641f'); r(3, 6, 3, 9, '#a8641f'); r(26, 6, 3, 9, '#a8641f'); r(5, 14, 5, 3, '#a8641f'); r(22, 14, 5, 3, '#a8641f'); r(8, 4, 16, 12, '#f2b632'); r(9, 16, 14, 2, '#e09a26'); r(11, 18, 10, 2, '#c77d20'); r(8, 4, 16, 2, '#ffe08a'); r(10, 6, 3, 10, '#ffe08a'); r(20, 6, 4, 10, '#d8902a'); r(15, 20, 3, 4, '#c77d20'); r(10, 24, 13, 4, '#7a4526'); r(10, 24, 13, 1, '#b06c3a'); r(15, 9, 3, 5, '#fff3c4'); },
  note: (r) => { r(6, 4, 20, 24, '#b8405f'); r(8, 4, 18, 22, '#e8708c'); r(8, 4, 18, 1, '#ffb3c1'); r(6, 4, 3, 24, '#8a2b49'); r(9, 26, 17, 2, '#f7ead0'); for (let i = 0; i < 5; i++) r(4, 7 + i * 4, 4, 1, '#d9dbe4'); r(12, 9, 11, 7, '#fff4dc'); r(14, 11, 7, 1, '#a9785a'); r(14, 13, 5, 1, '#a9785a'); r(20, 18, 3, 6, '#c9506f'); },
  shelf: (r) => { r(8, 5, 16, 23, '#2f6fd0'); r(3, 6, 6, 10, '#2f6fd0'); r(23, 6, 6, 10, '#2558ab'); r(3, 6, 5, 2, '#7fb4ff'); r(9, 7, 3, 20, '#5a97ec'); r(20, 8, 4, 20, '#2558ab'); r(3, 14, 6, 2, '#f7ead0'); r(23, 14, 6, 2, '#d6c5a6'); r(12, 5, 8, 2, '#f7ead0'); r(14, 7, 4, 2, '#f7ead0'); r(8, 18, 16, 3, '#f7ead0'); r(20, 18, 4, 3, '#d6c5a6'); },
  ledger: (r, o) => { r(4, 7, 24, 20, '#6b3d22'); r(4, 7, 24, 3, '#a8683a'); r(6, 5, 20, 3, '#f7ead0'); r(6, 11, 20, 14, '#8a5230'); r(4, 25, 24, 2, '#4a2918'); o(16, 17, 6, '#e09a26'); o(15, 16, 5, '#ffd65a'); r(12, 12, 3, 2, '#fff3c4'); r(15, 13, 2, 7, '#b8741c'); },
  lock: (r) => { r(11, 5, 10, 3, '#9aa3b8'); r(9, 7, 3, 9, '#9aa3b8'); r(20, 7, 3, 9, '#6f788e'); r(7, 14, 18, 13, '#7b849b'); r(7, 14, 18, 2, '#b4bccd'); r(22, 16, 3, 11, '#596278'); r(15, 18, 3, 5, '#1b1220'); },
  gear: (r, o) => { for (const [x, y, w, h] of [[14, 3, 5, 27], [3, 14, 27, 5], [7, 7, 5, 5], [21, 7, 5, 5], [7, 21, 5, 5], [21, 21, 5, 5]]) r(x, y, w, h, '#d9cbb0'); o(16, 16, 9, '#d9cbb0'); o(15, 15, 7, '#fff4dc'); o(16, 16, 4, '#5a3a2c'); },
  coin: (r, o) => { o(16, 16, 8, '#c77d20'); o(15, 15, 7, '#ffd65a'); o(16, 16, 5, '#f2b632'); r(10, 10, 4, 2, '#fff3c4'); r(10, 12, 2, 3, '#fff3c4'); r(14, 12, 5, 1, '#a8641f'); r(13, 13, 2, 7, '#a8641f'); r(18, 13, 2, 7, '#fff3c4'); r(14, 20, 5, 1, '#fff3c4'); },
  ball: (r, o) => { o(16, 16, 8, '#d1601c'); o(15, 15, 7, '#ff9a3c'); o(13, 13, 3, '#ffd08a'); r(11, 11, 3, 2, '#fff3dc'); r(12, 20, 3, 1, LINE); r(15, 18, 1, 2, LINE); r(16, 17, 1, 3, LINE); r(17, 19, 5, 1, LINE); },
};
export function icon(q, id, x, y, k = 1) { put(q, bake(id, 33, ICONS[id]), x, y, k); }
/** 라켓. 고무에 빛이 돌고 손잡이에 나뭇결이 있다. 못 건 자리는 벽에 남은 그림자처럼 어둡게 */
export function racket(q, x, y, [c, d], on, k = 1) {
  if (!on) { q.globalAlpha = 0.34; q.drawImage(bake('hole', 60, (r, o) => { o(30, 22, 14, '#1b1220'); r(26, 36, 9, 17, '#1b1220'); }), x - 15 * k, y - 11 * k, 30 * k, 30 * k); q.globalAlpha = 1; return; }
  const im = bake(`r${c}`, 60, (r, o) => { r(26, 34, 9, 18, '#a8683a'); r(27, 34, 3, 18, '#d99a5b'); r(33, 34, 2, 18, '#7a4526'); r(26, 38, 9, 1, '#7a4526'); r(24, 32, 13, 5, '#e8c08a'); r(24, 35, 13, 2, '#b88450'); o(30, 21, 14, mix(d, '#1b1220', 0.3)); o(30, 20, 13, c); o(27, 17, 8, mix(c, '#ffffff', 0.14)); o(25, 14, 4, mix(c, '#ffffff', 0.34)); r(22, 12, 3, 2, '#fff4dc'); });
  q.drawImage(im, x - 15 * k, y - 11 * k, 30 * k, 30 * k);
}
export const signed = (q, id, x, y, c, on) => { if (!on) { q.globalAlpha = 0.3; put(q, bake('nob', 20, (r, o) => o(10, 10, 6, '#1b1220')), x, y); q.globalAlpha = 1; return; } put(q, bake(`b${c}`, 20, (r, o) => { o(10, 10, 7, mix(c, '#3a1a30', 0.35)); o(9, 9, 6, c); o(7, 7, 2, mix(c, '#ffffff', 0.6)); r(7, 13, 2, 1, LINE); r(9, 11, 1, 2, LINE); r(10, 12, 4, 1, LINE); }), x, y); };
const F = (q, x, y, w, h, s, a = 1) => { q.globalAlpha = a; q.fillStyle = s; q.fillRect(x, y, w, h); q.globalAlpha = 1; };
const SKIN = { wood: ['#7d4a2c', '#5a3222', '#3a1f1a', '#d99a5b'], dark: ['#3d466c', '#262c4b', '#161a31', '#8f9ccb'], red: ['#e2503c', '#bb2f2f', '#7d1c2b', '#ffb36b'], paper: ['#f1dfba', '#dfc595', '#b8935f', '#fff1cf'] };
const slabs = new Map();
/** 명판: 어두운 둘레, 테(놋쇠·나무), 안쪽 판, 아래 두께. 크기마다 한 번만 굽는다 */
function slab(w, h, skin, z, gold, plain, quiet) {
  const id = `${w}|${h}|${skin}|${z}|${gold}|${plain}|${quiet}`; let c = slabs.get(id); if (c) return c; if (slabs.size > 160) slabs.clear();
  const P = w * 2, Q = h * 2; c = document.createElement('canvas'); c.width = P; c.height = Q; const q = c.getContext('2d'), R = (x, y, a, b, s) => { q.fillStyle = s; q.fillRect(x, y, a, b); };
  const cut = plain ? 1 : 3, box = (x, y, a, b, s, k = cut) => { for (let i = 0; i < k; i++) { R(x + k - i, y + i, a - (k - i) * 2, 1, s); R(x + k - i, y + b - 1 - i, a - (k - i) * 2, 1, s); } R(x, y + k, a, b - k * 2, s); };
  const [hi, mid, lo, edge] = SKIN[skin], D = z * 2, T = Q - D; box(0, 0, P, Q, LINE); box(1, 3, P - 2, Q - 4, mix(lo, LINE, 0.45)); R(4, Q - 3, P - 8, 1, mix(lo, LINE, 0.1)); box(1, 1, P - 2, T - 2, LINE);
  const fill = (x, y, a, b, stops) => { const n = stops.length - 1; for (let j = 0; j < b; j++) { const t = j / Math.max(1, b - 1) * n, i = Math.min(n - 1, t | 0), f = t - i; R(x, y + j, a, 1, stops[f < 0.62 ? i : i + 1]); if (f >= 0.45 && f < 0.62 || f >= 0.62 && f < 0.8) { q.fillStyle = stops[f < 0.62 ? i + 1 : i]; for (let k = (j & 1) + (f < 0.53 || f > 0.71 ? (j & 2) : 0); k < a; k += f < 0.53 || f > 0.71 ? 4 : 2) q.fillRect(x + k, y + j, 1, 1); } } };
  if (gold) { // 놋쇠 테를 두른 칠보
    box(2, 2, P - 4, T - 4, '#d9982f'); R(5, 2, P - 10, 1, '#fff6cc'); R(4, 3, P - 8, 1, '#f6c85a'); R(2, 5, 1, T - 10, '#f6c85a'); R(3, 4, 1, T - 9, '#e6aa40'); R(P - 3, 5, 1, T - 10, '#8a5216'); R(P - 4, 4, 1, T - 9, '#a8681e'); R(4, T - 4, P - 8, 1, '#a8681e'); R(5, T - 3, P - 10, 1, '#74400f');
    box(6, 6, P - 12, T - 12, LINE, 2); const x = 7, y = 7, a = P - 14, b = T - 14; fill(x, y, a, b, [mix(hi, '#ffffff', 0.1), hi, mid, mix(mid, lo, 0.5)]); R(x + 1, y, a - 2, 1, '#ff9c84'); R(x, y + b - 1, a, 1, lo); R(x + 3, y + 3, Math.min(26, a / 4), 2, '#ffb9a2'); R(x + 5 + Math.min(26, a / 4), y + 3, 4, 2, '#ffb9a2'); R(x + 3, y + 6, 6, 1, '#f58a72');
    for (const X of [9, P - 14]) for (const Y of [9, T - 14]) { R(X, Y, 5, 5, mix(lo, LINE, 0.3)); R(X, Y, 4, 4, '#c98a2c'); R(X, Y, 3, 2, '#ffe08a'); R(X + 3, Y + 3, 1, 1, '#74400f'); }
  } else if (skin === 'paper') { // 가죽 테에 끼운 종이
    box(2, 2, P - 4, T - 4, '#7a4526'); R(5, 2, P - 10, 1, '#c98a58'); R(2, 5, 1, T - 10, '#a8683a'); R(P - 3, 5, 1, T - 10, '#4a2918'); R(5, T - 3, P - 10, 1, '#4a2918'); box(5, 5, P - 10, T - 10, '#3a1f1a', 1); fill(6, 6, P - 12, T - 12, ['#eddab2', '#e4cda0', '#d6b98a']); R(6, 6, P - 12, 1, '#b8935f'); R(6, 7, 1, T - 14, '#cdaf7e');
    for (const [X, Y, a, b] of [[2, 2, 1, 1], [P - 3, 2, -1, 1], [2, T - 3, 1, -1], [P - 3, T - 3, -1, -1]]) for (let i = 0; i < 9; i++) { q.fillStyle = i < 2 ? '#ffe08a' : i < 6 ? '#e0a53c' : '#a8681e'; for (let k = i < 3 ? 3 - i : 0; k < 9 - i; k++) q.fillRect(X + a * k, Y + b * i, 1, 1); }
  } else { const k = plain ? 0 : 3; box(2, 2, P - 4, T - 4, mid, Math.max(1, cut - 1)); if (k) { R(4, 2, P - 8, 1, edge); R(2, 4, 1, T - 8, hi); R(3, 3, P - 6, 1, hi); R(P - 3, 4, 1, T - 8, lo); R(4, T - 3, P - 8, 1, lo); box(5, 5, P - 10, T - 10, mix(lo, LINE, 0.35), 1); }
    const x = 2 + (k && 4), y = x, a = P - x * 2, b = T - y * 2; fill(x, y, a, b, skin === 'dark' ? [mix(mid, hi, 0.35), mid, mix(mid, lo, 0.4)] : [mix(mid, hi, 0.75), mix(mid, hi, 0.35), mid]); R(x, y, a, 1, plain ? mix(hi, edge, 0.4) : hi);
    if (skin === 'dark' && !plain) for (const [X, Y, a, b2] of [[2, 2, 1, 1], [P - 3, 2, -1, 1], [2, T - 3, 1, -1], [P - 3, T - 3, -1, -1]]) for (let i = 0; i < 7; i++) { q.fillStyle = i < 2 ? '#ffe08a' : i < 5 ? '#e0a53c' : '#a8681e'; for (let k = i < 3 ? 3 - i : 0; k < 7 - i; k++) q.fillRect(X + a * k, Y + b2 * i, 1, 1); } // 놋쇠 귀퉁이
    if (skin === 'wood' && !quiet) { const m = b > 64 ? 2 : 1; for (let j = 0; j < m; j++) { const y0 = y + Math.round(b * j / m); if (j) { R(x, y0, a, 1, lo); R(x, y0 + 1, a, 1, hi); } for (let i = 0; i * 34 < a; i++) { const X = x + 6 + i * 34 + (j * 17 + i * i * 5) % 13, Y = y0 + 5 + (i * 7 + j * 5) % Math.max(1, b / m - 9 | 0), L = Math.min(18, x + a - X - 3); if (L > 3) { R(X, Y, L, 1, mix(mid, lo, 0.4)); R(X + 3, Y + 1, Math.max(0, L - 8), 1, mix(mid, hi, 0.5)); } } } for (const X of [9, P - 12]) for (const Y of [9, T - 12]) { R(X, Y, 3, 3, lo); R(X, Y, 2, 2, '#e8c08a'); } } }
  slabs.set(id, c); return c;
}
/** 단추와 판. gold: 놋쇠 테의 으뜸 단추, plain: 얇은 판 */
export function board(q, x, y, w, h, skin = 'wood', { down = false, depth = 3, gold = false, plain = false, quiet = false } = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const d = down ? Math.max(0, depth - 1) : 0, z = down ? 1 : depth; if (!plain) F(q, x + 1, y + 2, w - 1, h + 0.5, '#0b0610', 0.4); q.drawImage(slab(w, h - d, skin, z, gold && h > 20, plain, quiet), x, y + d, w, h - d);
}
/** 탁구대. 뒤가 좁은 사다리꼴을 점 단위로 굽는다. x: 가운데, y: 뒤 모서리 */
export function table(q, x, y, crown) {
  q.globalAlpha = 0.2; q.fillStyle = '#0b0610'; for (let i = 0; i < 3; i++) q.fillRect(x - 30 + i * 2, y + 47 + i, 60 - i * 4, 7 - i * 2); q.globalAlpha = 1;
  const C = 70, im = bake(`table${crown ? 1 : 0}`, 140, (r) => {
    const leg = (X, w, h) => { r(X, 62, w, h, '#4a5578'); r(X, 62, 2, h, '#8b98bd'); r(X + w - 2, 62, 2, h, '#2b3350'); r(X - 1, 60 + h, w + 2, 3, '#1f2438'); }; leg(C - 46, 6, 30); leg(C + 40, 6, 30); r(C - 44, 80, 88, 2, '#39425f'); leg(C - 62, 7, 44); leg(C + 55, 7, 44);
    for (let j = 0; j < 56; j++) { const w = 50 + Math.round(j * 16 / 55); r(C - w, j + 2, w * 2 + 1, 1, mix('#3fa28c', '#256b62', j / 55)); r(C - w, j + 2, 2, 1, '#eaf5e6'); r(C + w - 1, j + 2, 2, 1, '#eaf5e6'); r(C, j + 2, 1, 1, '#bfe6d2'); if (j > 3 && j < 12 && j % 2) r(C - w + 12 + j * 2, j + 2, 22, 1, '#56b8a0'); }
    r(C - 49, 2, 99, 1, '#eaf5e6'); r(C - 66, 56, 133, 2, '#ffffff'); r(C - 66, 58, 133, 4, '#17484a'); r(C - 66, 62, 133, 1, '#0e2c33');
    r(C - 61, 13, 3, 17, '#39425f'); r(C + 58, 13, 3, 17, '#39425f'); r(C - 58, 14, 116, 14, '#2b5f63'); for (let i = 0; i < 58; i++) r(C - 58 + i * 2, 14, 1, 14, '#1d3d4a'); for (let j = 0; j < 5; j++) r(C - 58, 16 + j * 3, 116, 1, '#1d3d4a'); r(C - 60, 12, 121, 2, '#ffffff'); r(C - 60, 14, 121, 1, '#b9c7cf'); r(C - 1, 14, 3, 14, '#dfe9ea');
    if (crown) { const c = '#ffd65a', d = '#c98a25', h = '#fff3c4'; for (const [a, b, w, t, s] of [[-13, 7, 27, 4, d], [-13, 5, 27, 3, c], [-11, 2, 23, 3, c], [-14, -3, 3, 9, c], [12, -3, 3, 9, c], [-2, -6, 5, 11, c], [-9, 0, 4, 5, c], [6, 0, 4, 5, c], [-15, -5, 4, 3, h], [12, -5, 4, 3, h], [-2, -8, 5, 3, h], [-6, 6, 3, 2, '#e2503c'], [4, 6, 3, 2, '#5aa9f0'], [-1, 6, 3, 2, '#e2503c']]) r(C + a, 42 + b - 2, w, t, s); }
  });
  q.drawImage(im, Math.round(x) - 35, y - 1, 70, 70);
}
/** 벽 앞에서 튀는 공 */
export const pingpong = (q, x, y, R = 4, c = '#ff9a3c') => put(q, bake(`pp${R}${c}`, 18, (r, o) => { o(9, 9, R, mix(c, '#5a1a20', 0.42)); o(8, 8, R - 1, c); o(7, 7, Math.max(1, R - 3), mix(c, '#ffffff', 0.45)); r(7, 6, 2, 1, '#ffffff'); }), x, y);
/** 인물 뒤의 무대: 어두운 벽, 위에서 떨어지는 빛 세 단, 마룻바닥 */
export function backdrop(q, x, y, w, h, c) {
  const fy = y + h - 20, cx = x + w / 2; F(q, x, y, w, h, mix(c, '#1b1220', 0.5)); for (let i = 0; i < w / 14; i++) F(q, x + i * 14, y, 0.5, h, '#1b1220', 0.35);
  [[62, 0.28], [46, 0.3], [30, 0.34]].forEach(([r, a]) => { q.fillStyle = mix(c, '#ffe9b8', 0.35); q.globalAlpha = a; for (let j = 0; j < h; j += 2) { const k = 10 + (r - 10) * j / h; q.fillRect(Math.round(cx - k), y + j, Math.round(k * 2), 2); } q.globalAlpha = 1; });
  F(q, x, fy, w, h, mix('#7d4a2c', '#1b1220', 0.25)); F(q, x, fy, w, 1, '#1b1220'); F(q, x, fy + 1, w, 0.5, '#d99a5b', 0.6); for (let i = -6; i <= 6; i++) for (let j = 0; j < 20; j += 0.5) F(q, Math.round((cx + i * (15 + j * 0.5)) * 2) / 2, fy + 1 + j, 0.5, 0.5, '#1b1220', 0.5);
}
/** 기술 노트의 작은 그림: 옆에서 본 탁구대와 공이 가는 길. 42×38 */
export function howto(q, x, y, id, on = true) {
  const key = `how${id}${on}`; let c = bank.get(key); if (!c) {
    c = document.createElement('canvas'); c.width = 84; c.height = 76; const g = c.getContext('2d'), r = (a, b, w, h, s) => { g.fillStyle = s; g.fillRect(a, b, w, h); }, I = '#5a3a2c';
    r(1, 0, 82, 76, I); r(0, 1, 84, 74, I); r(2, 2, 80, 72, '#262c4b'); r(2, 2, 80, 1, '#3d466c');
    if (!on) { r(38, 24, 10, 4, I); r(46, 28, 4, 10, I); r(40, 36, 8, 4, I); r(40, 38, 4, 8, I); r(40, 50, 4, 4, I); } else {
      const path = (f, s) => { for (let i = 0; i <= 26; i++) { const [a, b] = f(i / 26); if (i % 3 !== 2) r(Math.round(a) - 1, Math.round(b) - 1, 3, 3, s); } }, ball = (a, b, s, hi) => { r(a - 2, b - 3, 5, 7, I); r(a - 3, b - 2, 7, 5, I); r(a - 2, b - 2, 5, 5, s); r(a - 1, b - 2, 2, 2, hi); }, head = (a, b, up, s) => { for (let i = 0; i < 5; i++) r(a - i, b + (up ? i : -i), i * 2 + 1, 1, s); };
      const side = () => { r(8, 56, 68, 3, '#2f8a6a'); r(8, 56, 68, 1, '#8fd9b6'); r(8, 59, 68, 1, I); r(14, 60, 3, 9, I); r(67, 60, 3, 9, I); r(41, 46, 2, 10, I); };
      if (id === 'cut') { side(); path((t) => [70 - 58 * t, 40 - Math.sin(t * 2.6) * 14 + t * 14], '#c79bff'); ball(18, 50, '#b98be0', '#ffffff'); r(71, 12, 5, 16, '#ff6a52'); head(73, 33, false, '#ff6a52'); }
      if (id === 'drive') { side(); path((t) => [70 - 56 * t, 46 - Math.sin(t * 3.1) * 30], '#5aa9f0'); ball(17, 44, '#5aa9f0', '#ffffff'); head(73, 12, true, '#ff6a52'); r(71, 17, 5, 16, '#ff6a52'); }
      if (id === 'jab') { r(33, 10, 18, 14, I); r(35, 12, 14, 10, '#f2c9a0'); r(33, 8, 18, 6, '#2a2d3d'); r(28, 24, 28, 26, I); r(30, 26, 24, 22, '#e23d3d'); r(41, 26, 2, 22, '#ffb0a0'); for (const [a, s] of [[11, '#a8322f'], [7, '#fff4dc'], [3, '#a8322f']]) for (let j = -a; j <= a; j++) { const w = Math.round(Math.sqrt(a * a - j * j)); r(42 - w, 38 + j, w * 2, 1, s); } path((t) => [42, 72 - 20 * t], '#5aa9f0'); }
      if (id === 'read') { for (let j = 0; j < 46; j++) { const w = 18 + j * 0.36; r(Math.round(42 - w), 14 + j, Math.round(w * 2), 1, '#2f8a6a'); r(Math.round(42 - w), 14 + j, 1, 1, '#eaf5e6'); r(Math.round(42 + w), 14 + j, 1, 1, '#eaf5e6'); r(42, 14 + j, 1, 1, '#8fd9b6'); } r(16, 34, 52, 2, '#fff4dc'); for (let j = 0; j < 16; j++) for (let i = 0; i < 18; i++) if (!((i + j) & 3) || !j || j === 15 || !i || i === 17) r(48 + i, 41 + j, 1, 1, '#ffd23f'); path((t) => [36 + 20 * t, 18 + 30 * t], '#fff4dc'); ball(57, 49, '#ff9a3c', '#ffffff'); }
    }
    bank.set(key, c);
  }
  q.drawImage(c, Math.round(x), Math.round(y), 42, 38);
}
