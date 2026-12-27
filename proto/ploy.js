// 상대의 한 수와 야외 날씨를 그린다. 규칙은 sim.js 의 MOVE 와 SKY, 글은 foes.js 의 PLOY 와 AIR. docs/career-design.md 21절
// X: { q, m, ox, oy, W, H, now, project, rect, text, textW, board, stroke, flat } 를 화면마다 넘겨받는다. 좌표는 모두 칸이다
const INK = '#3a2540', CREAM = '#f3ead6', SEA = '#647598', WET = '#6f93c4', RED = '#d8434a', SUN = '#e9bf62', MAUVE = '#9d6680';
const poly = (q, p, c) => { q.fillStyle = c; q.beginPath(); for (const [x, y] of p) q.lineTo(x, y); q.closePath(); q.fill(); };
const disc = (q, x, y, r, c) => { q.fillStyle = c; for (let j = -r; j < r; j += 0.5) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (j + 0.25) ** 2)) * 2) / 2; q.fillRect(x - w, y + j, w * 2, 0.5); } };
const half = (v) => Math.round(v * 2) / 2;
/** 칸의 좌우 자리 [왼쪽, 오른쪽] */
const LANE = [[1, 33.3], [33.3, 66.7], [66.7, 99]];
const lane = (X, i, y0, y1) => { const [a, b] = LANE[i], P = (x, y) => { const p = X.project(x, y); return [X.ox + p[0], X.oy + p[1]]; }; return [P(a, y0), P(b, y0), P(b, y1), P(a, y1)]; };
const oppX = (X) => X.ox + X.project(X.m.oppX, 1.08)[0];
/** 지금 바람 표시로 쓸 글과 화살 수 */
export const FORCE = ['', '약하게', '세게'];

/** 상대보다 뒤: 하늘의 해, 열린 지붕, 바람 줄기 */
export function behind(X, opened = 9) {
  const { q, m, ox, oy, W, now } = X, w = m.sky; if (m.R.sky === 'roof' && m.open) {
    const k = Math.min(1, opened / 1.1), e = 1 - (1 - k) ** 3, y1 = oy + 67, x0 = ox - (W / 2 + 12) * e, x1 = ox + (W / 2 + 12) * e; q.save(); q.beginPath(); q.rect(x0, 0, x1 - x0, y1); q.clip();
    q.fillStyle = '#cfc6d8'; q.fillRect(0, 0, W, y1); q.fillStyle = '#e6cfc8'; q.fillRect(0, y1 - 22, W, 22); for (const [x, y, s] of [[-66, 40, 26], [12, 47, 34], [58, 38, 22]]) { const cx = half(ox + x + Math.sin(now * 0.2 + x) * 3); q.fillStyle = CREAM; q.fillRect(cx - s / 2, oy + y, s, 3); q.fillRect(cx - s / 4, oy + y - 2, s / 2, 2); }
    q.restore(); q.fillStyle = INK; q.fillRect(x0, y1, x1 - x0, 1); for (const x of [x0, x1]) { q.fillStyle = INK; q.fillRect(half(x) - 2, 0, 4, y1); q.fillStyle = MAUVE; q.fillRect(half(x) - 1, 0, 2, y1); }
  }
  if (!w) return;
  if (w.side === 'me') { const x = ox + 46, y = oy + 48, r = 9 + Math.sin(now * 3) * 0.5; q.globalAlpha = 0.2; poly(q, [[x - 8, y], [x + 8, y], [ox + 34, oy + 236], [ox - 62, oy + 236]], '#fff3cf'); q.globalAlpha = 0.35; disc(q, x, y, r + 5, '#fbeccb'); q.globalAlpha = 1; disc(q, x, y, r, INK); disc(q, x, y, r - 1, '#fff6dc'); }
  if (w.dir) { const v = 40 + w.force * 45; q.fillStyle = CREAM; for (let i = 0; i < 5 + w.force * 3; i++) { const L = 8 + (i * 7) % 11 + w.force * 5, t = (now * v * (0.8 + (i % 3) * 0.2) + i * 71) % (W + 60), x = half(w.dir > 0 ? t - 30 : W + 30 - t), y = half(oy + 62 + (i * 37) % 150 + Math.sin(now * 2 + i) * 2); q.globalAlpha = 0.65; q.fillRect(x - L / 2, y, L, 0.5); if (i % 2) q.fillRect(x - L / 4, y - 1.5, L / 2, 0.5); } q.globalAlpha = 1; }
}
/** 탁구대 위: 젖은 칸과 다음에 젖을 칸, 모서리로 올 공 */
export function onTable(X) {
  const { q, m, ox, oy, now } = X, w = m.sky;
  if (w?.kind === 'rain') {
    for (const i of w.wet) { q.globalAlpha = 0.62; poly(q, lane(X, i, 0.985, 0.015), WET); q.globalAlpha = 1; for (let j = 0; j < 7; j++) { const [a, b] = LANE[i], y = ((j * 0.37 + 0.08) % 0.94) + 0.03, p = X.project(a + 5 + (j * 9.7) % (b - a - 10), y), s = half(4 * p[2]); q.fillStyle = '#c9dcf0'; q.fillRect(half(ox + p[0]) - s / 2, half(oy + p[1]), s, 0.5); } }
    if (w.next != null) for (let j = 0; j < 5; j++) { const [a, b] = LANE[w.next], t = (now * 1.3 + j * 0.2) % 1, p = X.project(a + 5 + (j * 11.3) % (b - a - 10), ((j * 0.41 + 0.1) % 0.9) + 0.04), r = half(1 + t * 6 * p[2]), x = half(ox + p[0]), y = half(oy + p[1]); q.globalAlpha = 1 - t * 0.7; q.fillStyle = '#a9c6e6'; q.fillRect(x - r, y, r * 2, 0.5); q.fillRect(x - r * 0.6, y - r * 0.4, r * 1.2, 0.5); q.fillRect(x - r * 0.6, y + r * 0.4, r * 1.2, 0.5); q.globalAlpha = 1; }
  }
}
/** 모서리의 반짝임. 공이 올 자리에 미리 뜬다 */
export function corner(X) {
  const { q, m, ox, oy, now } = X, at = m.next?.move === 'edge' && m.ball?.from === 'me' ? m.next.x : m.ball?.move === 'edge' && m.ball.from === 'opp' && !m.ball.bounced ? m.ball.x1 : null; if (at == null || m.phase === 'point') return;
  const p = X.project(at < 50 ? 0 : 100, 0.03), x = half(ox + p[0]), y = half(oy + p[1]), s = 6 + (Math.floor(now * 9) % 2) * 3; for (const [c, e] of [[INK, 1], ['#fff6dc', 0]]) { q.fillStyle = c; q.fillRect(x - s - e, y - 0.5 - e, s * 2 + e * 2, 1 + e * 2); q.fillRect(x - 0.5 - e, y - s - e, 1 + e * 2, s * 2 + e * 2); q.fillRect(x - 2 - e, y - 2 - e, 4 + e * 2, 4 + e * 2); }
}
/** 상대 옆의 전조. 한 수마다 하나. 머리 위는 흔들림 띠와 상대의 노트가 쓰므로 왼쪽 어깨 옆에 둔다. 숨 세기는 상대의 노트가 위에 하나 더 있어 띠가 내려오니 더 낮춘다 */
export function head(X) {
  const { q, m, oy, now, rect } = X, R = m.R, id = R.move; if (!id || m.over || m.chance) return; const x = half(Math.max(20, oppX(X) - 36)), y = oy + (id === 'breath' ? 101 : 92), blink = Math.floor(now * 9) % 2, live = m.phase !== 'point' && m.phase !== 'myServe';
  if (id === 'third') { const hot = m.next?.move === 'third' && live, n = hot ? 3 : live ? Math.min(3, m.oppN) : 0; rect(q, x - 14, y - 4, 28, 10, INK); rect(q, x - 13, y - 3, 26, 8, hot && blink ? RED : '#4a3552'); for (let i = 0; i < 3; i++) disc(q, x - 8 + i * 8, y + 1, 2.5, i < n ? (hot ? '#fff6dc' : SUN) : '#7d6b80'); }
  if (id === 'breath') { const L = m.same, two = L.length > 1 && L[0] === L[1]; for (let i = 0; i < 2; i++) { const a = x - 13 + i * 13; rect(q, a, y - 5, 13, 13, INK); rect(q, a + 1, y - 4, 11, 11, two ? (blink ? RED : '#b03545') : L[i] ? '#6e5490' : '#4a3552'); if (L[i]) X.stroke({ drive: 'up', cut: 'down', wall: 'dot' }[L[i]], a + 6.5, y + 1.5, CREAM); } }
  if (id === 'flip') { rect(q, x - 13, y - 7, 26, 17, INK); rect(q, x - 12, y - 6, 24, 15, '#5b8a6b'); for (const e of [-1, 1]) { const v = y + (e < 0 ? -2.5 : 4.5); rect(q, x - 7, v - 0.5, 14, 1.5, CREAM); for (let i = 0; i < 4; i++) rect(q, x + e * (9 - i) - (e > 0 ? 1 : 0), v - i * 0.75, 1, i * 1.5 + 1, CREAM); } }
  if (id === 'slide' && (m.slide > 0 || m.next?.move === 'slide')) for (let i = 0; i < 3; i++) { const on = i < m.slide, a = x - 15 + i * 10.5, tap = m.slide === 3 && i < m.taps; rect(q, a, y - 4 - (tap ? 2 : 0), 9, 9, INK); rect(q, a + 1, y - 3 - (tap ? 2 : 0), 7, 7, on ? (tap || m.slide < 3 ? RED : SUN) : '#7d6b80'); }
}
/** 네트 옆 기둥의 바람 표시. 바뀌기 한 점 전에는 세차게 떨린다 */
export function flag(X) {
  const { q, m, ox, oy, now } = X, w = m.sky; if (!w?.dir) return; const p = X.project(100, 0.5), x = half(ox + p[0] + 5), y = half(oy + p[1]), wild = w.next ? 14 : 6; q.fillStyle = INK; q.fillRect(x - 1, y - 27, 2, 29); q.fillStyle = CREAM; q.fillRect(x - 0.5, y - 26.5, 1, 28);
  const L = 9 + w.force * 5; for (let i = 0; i < L; i++) { const s = Math.sin(now * wild - i * 0.5) * (i / L) * (w.force > 1 ? 1.5 : 2.5) + (w.force > 1 ? 0 : i * 0.28), h = 8 - i * 0.35, X0 = w.dir > 0 ? x + 1 + i : x - 2 - i; q.fillStyle = INK; q.fillRect(X0, half(y - 26 + s) - 0.5, 1, half(h) + 1); q.fillStyle = i % 6 < 3 ? '#e08a52' : CREAM; q.fillRect(X0, half(y - 26 + s), 1, half(h)); }
}
/** 인물 앞으로 떨어지는 비 */
export function inFront(X) {
  const { q, m, W, H, oy, now } = X; if (m.sky?.kind !== 'rain') return; q.fillStyle = '#dbe7f3'; for (let i = 0; i < 60; i++) { const t = (now * (1.5 + (i % 4) * 0.2) + i * 0.137) % 1, x = half((i * 53.7) % (W + 24) - t * 8), y = half(oy + 40 + t * (H - oy - 30)); q.globalAlpha = i % 3 ? 0.4 : 0.7; q.fillRect(x, y, i % 3 ? 0.5 : 1, i % 3 ? 6 : 10); } q.globalAlpha = 1;
}
/** 점수판 밑 왼쪽의 날씨 칸. 지금 것과, 한 점 전부터는 다음 것 */
export function chip(X, x, y) {
  const { q, m, now, text, textW, board } = X, w = m.sky; if (!w) return; const blink = Math.floor(now * 5) % 2, arrows = (a, dir, n, c) => { for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { q.fillStyle = c; q.fillRect(a + k * 6 + (dir > 0 ? i : 4 - i), y + 4 + i, 1.5, 7 - i * 2); } };
  if (w.dir) { const s = '바람', tw = textW(s, 's'), W_ = tw + 30; board(q, x, y, W_, 15, 'dark', { depth: 1, plain: true }); text(q, s, x + 6, y + 3, { font: 's' }); arrows(x + tw + 10, w.dir, w.force, '#e9bf62'); y += 17; if (w.next) { const t = '다음', v = textW(t, 's'); board(q, x, y, v + 30, 15, 'dark', { depth: 1, plain: true }); text(q, t, x + 6, y + 3, { font: 's', color: 'l' }); if (blink) arrows(x + v + 10, w.next.dir, w.next.force, '#9d6680'); y += 17; } }
  if (w.kind === 'rain') { board(q, x, y, 50, 15, 'dark', { depth: 1, plain: true }); text(q, '비', x + 6, y + 3, { font: 's' }); for (let i = 0; i < 3; i++) { q.fillStyle = w.wet.includes(i) || (w.next === i && blink) ? '#8fb6e6' : '#6d6480'; q.fillRect(x + 18 + i * 9, y + 4, 8, 7); } y += 17; }
  if (w.side) { const s = w.side === 'me' ? '내가 눈부시다' : '상대가 눈부시다'; board(q, x, y, textW(s, 's') + 12, 15, 'dark', { depth: 1, plain: true }); text(q, s, x + 6, y + 3, { font: 's', color: w.side === 'me' ? 'O' : 'M' }); if (w.kind === 'sun' && w.next && blink) text(q, '다음 점에 자리 교대', x + 6, y + 20, { font: 's', line: 'k' }); }
}
/** 해에 가려 안 보이는 동안인가. 그림자는 그대로 보인다. k: 공이 날아온 정도 */
export const hidden = (b, k) => !!b?.glare && k > 0.14 && k < 0.6;
/** 공이 사라진 자리의 눈부심 */
export function dazzle(X, x, y) { const { q, now } = X; q.globalAlpha = 0.5; disc(q, half(x), half(y), 5 + (Math.floor(now * 12) % 2), '#fff6dc'); q.globalAlpha = 1; }
