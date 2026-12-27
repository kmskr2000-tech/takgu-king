// 만화 칸: 이야기가 꺾이는 일곱 곳과 결말 넷에서 세로 한 쪽이 열린다. 누를 때마다 한 칸씩, 한 칸에 글은 한 줄.
// 따로 그린 삽화는 쓰지 않는다. 인물은 경기의 동작표를 크게 쓰고 배경은 색 면으로 그린다. docs/career-design.md 16절
const INK = '#3a2540', CREAM = '#f3ead6', PAPER = '#e2dfdb', NIGHT = '#383b59', SKY = '#454a6d', SUN = '#f4d38e', SAGE = '#7fa088', LAV = '#b4a7bd', WALL = '#d8bfb0', FLOOR = '#d5d0cf', ROSE = '#9d6680';
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, h2 = (v) => Math.round(v * 2) / 2;
/** 앞사람과 색만 다른 외계 정찰병 */
export const ROOKIE = 'minku:green:gold:';
/** 칸 안의 그리기 도구. 자리는 칸 왼쪽 위가 0, 폭 w, 높이 h */
function kit(X, q, w, h, t) {
  const F = (x, y, a, b, c) => { q.fillStyle = c; q.fillRect(h2(x), h2(y), h2(a), h2(b)); };
  const P = (p, c) => { q.fillStyle = c; q.beginPath(); p.forEach(([x, y]) => q.lineTo(h2(x), h2(y))); q.closePath(); q.fill(); };
  const O = (x, y, r, c, k = 1) => { for (let j = -r; j <= r; j += 0.5) { const a = Math.sqrt(Math.max(0, r * r - j * j)); F(x - a, y + j * k, a * 2, 0.5, c); } };
  const K = { F, P, O, w, h, t, q,
    fig: (who, anim, f, x, y, size, flip = false) => X.figure(q, who === 'minku' ? X.hero() : who, anim, f, h2(x * w), h2(y * h), size, flip),
    ball: (x, y, r = 2.5) => { O(x, y, r + 0.5, INK); O(x, y, r, '#e08a52'); F(x - r * 0.4, y - r * 0.5, 1, 1, CREAM); },
    /** 머리 위의 더듬이 한 쌍. x: 가운데, y: 머리끝 */
    horns: (x, y, s) => { for (const e of [-1, 1]) { for (let i = 0; i <= 10; i++) { const k = i / 10; F(x + e * s * (0.35 + k * 0.4 + k * k * 0.2) - 1, y - k * s * 0.9, 2, 1.5, INK); } O(x + e * s * 0.95, y - s * 0.95, s * 0.17 + 0.5, INK); O(x + e * s * 0.95, y - s * 0.95, s * 0.17, '#e093a8'); } },
    stars: (seed = 5, n = 26) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const s = r() < 0.2 ? 1 : 0.5; F(r() * w, r() * h * 0.8, s, s, r() < 0.3 ? SUN : CREAM); } },
    /** 동네 지붕들 */
    town: (y, c = INK, seed = 3) => { const r = rnd(seed); for (let x = -4; x < w; x += 13 + r() * 10) { const a = 12 + r() * 12, b = 8 + r() * 18; F(x, y - b, a, b + h, c); if (r() < 0.5) P([[x - 2, y - b], [x + a / 2, y - b - 6], [x + a + 2, y - b]], c); if (r() < 0.6) F(x + a * 0.4, y - b + 4, 2.5, 3, SUN); } },
    /** 탁구장 벽. dents: 공 자국 */
    wall: (y, dents = 0) => { F(0, 0, w, h, WALL); for (let j = 0, Y = y - 8; Y > -8; Y -= 8, j++) for (let x = -20 + j % 2 * 9; x < w; x += 18) F(x, Y + 7.5, 17, 0.5, '#c4aaa0'); F(0, y, w, h, FLOOR); F(0, y - 0.5, w, 0.5, INK); const r = rnd(11); for (let i = 0; i < dents; i++) O(w * 0.74 + (r() - 0.5) * 40, y - 42 + (r() - 0.5) * 34, 1.5, '#b39486'); },
    hall: (y) => { F(0, 0, w, h, LAV); F(0, y, w, h, FLOOR); F(0, y - 0.5, w, 0.5, INK); F(0, y - 10, w, 9.5, SAGE); for (let i = 0, x = -4; x < w; x += 12, i++) P([[x, 3], [x + 10, 3], [x + 5, 11]], [CREAM, ROSE, SAGE, '#f2b189'][i % 4]); },
    arena: (y) => { F(0, 0, w, h, '#4c334d'); const r = rnd(8); for (let j = 6; j < y - 6; j += 7) for (let x = j % 2 * 3; x < w; x += 6) O(x + 2, j, 1.5, ['#9d6680', '#7c4c69', '#647598', '#f2b189'][Math.floor(r() * 4)]); F(0, y, w, h, '#cdc5d3'); F(0, y - 0.5, w, 0.5, INK); },
    ship: (x, y, k = 1, a = 0) => { q.save(); q.translate(h2(x), h2(y)); q.rotate(a); O(0, -3 * k, 8 * k + 0.5, INK); O(0, -3 * k, 8 * k, '#5b80b8'); O(-2 * k, -6 * k, 2.5 * k, CREAM); P([[-20 * k, 0], [-11 * k, -5 * k], [11 * k, -5 * k], [20 * k, 0], [11 * k, 5 * k], [-11 * k, 5 * k]], INK); P([[-18.5 * k, 0], [-10.5 * k, -4 * k], [10.5 * k, -4 * k], [18.5 * k, 0], [10.5 * k, 4 * k], [-10.5 * k, 4 * k]], '#a596bd'); for (const i of [-1, 0, 1]) O(i * 9 * k, 0, 1.5 * k, SUN); q.restore(); },
    rays: (x, y, c = CREAM, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; P([[x, y], [x + Math.cos(a) * 300, y + Math.sin(a) * 300], [x + Math.cos(a + 0.2) * 300, y + Math.sin(a + 0.2) * 300]], c); } },
    sheet: (x, y, a = 12, b = 16) => { F(x - 0.5, y - 0.5, a + 1, b + 1, INK); F(x, y, a, b, CREAM); for (let i = 3; i < b - 3; i += 3) F(x + 2, y + i, a - 4 - i % 2 * 2, 0.5, ROSE); },
    racket: (x, y, c, k) => X.racket(q, x, y, c, k), fade: (c, a) => { q.globalAlpha = a; F(0, 0, w, h, c); q.globalAlpha = 1; } };
  return K;
}
/** 만화마다 칸 목록. h: 높이 비율, half: 앞 칸과 나란히, cap: 적는 글, say: [말하는 사람, 말], draw: 그림 */
export const PAGES = {
  crash: [
    { h: 1.15, cap: '지구 1년차. 불시착.', draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.stars(5, 40); const x = K.w * 0.6, y = K.h * 0.42; for (let i = 0; i < 9; i++) K.O(x + 16 + i * 9, y - 8 - i * 6, 5 - i * 0.4, i < 3 ? '#e08a52' : '#74738a'); K.ship(x, y, 1.1, -0.5); K.town(K.h * 0.94); } },
    { h: 1, half: 0, cap: '벽 뒤에 박혔다.', draw: (K) => { K.wall(K.h * 0.82); K.O(K.w * 0.5, K.h * 0.42, 20, INK); K.O(K.w * 0.5, K.h * 0.42, 18.5, NIGHT); K.ship(K.w * 0.5, K.h * 0.46, 0.85, -0.3); } },
    { h: 1, half: 1, cap: '교신 수단: 공.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.42, CREAM, 10); K.ball(K.w * 0.5, K.h * 0.42, 9); } }],
  meet: [
    { h: 1.15, cap: '그날 밤. 탁구장 주인, 오순자.', say: ['sunja', '벽값은 있냐.'], at: 0.68, draw: (K) => { K.wall(K.h * 0.82); K.O(K.w * 0.24, K.h * 0.5, 15, INK); K.O(K.w * 0.24, K.h * 0.5, 13.5, NIGHT); K.O(K.w * 0.27, K.h * 0.47, 1, SUN); K.P([[K.w * 0.68, -2], [K.w * 0.42, K.h], [K.w * 0.98, K.h]], 'rgba(244,211,142,.4)'); K.fig('sunja', 'idle', 0, 0.68, 0.98, Math.min(48, K.h - 44)); } },
    { h: 0.95, half: 0, cap: '없다니까 밥을 줬다.', draw: (K) => { K.F(0, 0, K.w, K.h, '#c69a6e'); K.F(0, K.h * 0.76, K.w, K.h, '#7d5a52'); const x = K.w * 0.5, y = K.h * 0.6; K.O(x, y - 4, 17, INK, 0.7); K.O(x, y - 4, 16, CREAM, 0.7); for (let i = 0; i < 9; i++) K.F(x - 11 + i * 2.6, y - 11 + i * 7 % 6, 1.5, 1, '#d8cdbd'); K.P([[x - 21, y - 2], [x + 21, y - 2], [x + 12, y + 15], [x - 12, y + 15]], INK); K.P([[x - 20, y - 1.5], [x + 20, y - 1.5], [x + 11.5, y + 14], [x - 11.5, y + 14]], '#5b80b8'); K.F(x - 18, y + 2, 36, 1.5, CREAM); for (const i of [-8, 0, 8]) for (let j = 0; j < 9; j++) K.F(x + i + Math.sin(j * 0.9 + i) * 1.5, y - 19 - j * 1.5, 1, 1.5, CREAM); } },
    { h: 0.95, half: 1, cap: '머리띠도 줬다.', draw: (K) => { K.F(0, 0, K.w, K.h, LAV); K.rays(K.w * 0.5, K.h * 0.6, '#c6bbcf', 12); K.fig('minku', 'sign', 0, 0.5, (K.h * 1.7 + 20) / K.h, K.h * 1.7); } },
    { h: 1.05, cap: '벽값 대신 청소. 아침 일곱 시.', draw: (K) => { K.hall(K.h * 0.76); K.fig('minku', 'idle', 0, 0.3, 0.98, Math.min(54, K.h - 24)); K.fig('sunja', 'sign', 0, 0.72, 0.98, Math.min(46, K.h - 28)); const x = K.w * 0.47, y = K.h * 0.97; for (let i = 0; i < 34; i++) K.F(x - i * 0.12, y - 6 - i, 1.5, 1, '#7d5a52'); K.P([[x - 4, y - 7], [x + 5, y - 7], [x + 9, y], [x - 8, y]], INK); K.P([[x - 3.5, y - 6.5], [x + 4.5, y - 6.5], [x + 8, y - 0.5], [x - 7, y - 0.5]], '#e9bf62'); } },
    { h: 1.2, cap: '벽에 치면 신호가 간다. 십 년째 답이 없다.', draw: (K) => { K.wall(K.h * 0.8, 40); K.fig('minku', 'wall', 0, 0.3, 0.97, Math.min(62, K.h - 26)); K.ball(K.w * 0.6, K.h * 0.46); } }],
  peg: [
    { h: 1, cap: '삼십 년 전. 오순자, 첫 우승.', draw: (K) => { K.arena(K.h * 0.78); K.fig('sunja', 'fist', 1, 0.5, 0.97, 78); K.fade('#c69a6e', 0.38); } },
    { h: 1.05, cap: '이십 년 전에도, 벽에 치는 애가 있었다.', draw: (K) => { K.wall(K.h * 0.8, 14); K.fig('xeno', 'wall', 0, 0.4, 0.97, 62, true); K.ball(K.w * 0.66, K.h * 0.4); K.fig('sunja', 'idle', 0, 0.12, 0.99, 56, true); K.fade('#7d5a52', 0.42); } },
    { h: 1.2, say: ['sunja', '그 애가 쟤다.'], at: 0.3, draw: (K) => { K.hall(K.h * 0.72); K.racket(K.w * 0.7, K.h * 0.34, ['p', 'P'], 1.8); K.fig('sunja', 'sign', 0, 0.28, 1.35, 112); } }],
  pledge: [
    { h: 1.2, cap: '약속: 전국에서 다시.', draw: (K) => { K.F(0, 0, K.w, K.h, '#f2b189'); K.rays(K.w * 0.5, K.h * 0.45, SUN, 12); K.fig('minku', 'ready', 0, 0.28, 1.12, 104); K.fig('haneul', 'ready', 0, 0.73, 1.12, 96, true); } },
    { h: 1, cap: '기한 있음. 지우지 않음.', draw: (K) => { K.wall(K.h * 0.8, 50); K.fig('minku', 'idle', 0, 0.36, 0.98, 72); K.ball(K.w * 0.7, K.h * 0.9); K.fade('#454a6d', 0.42); } }],
  answer: [
    { h: 0.9, half: 0, cap: '3,651일째.', draw: (K) => { K.wall(K.h * 0.82, 60); K.ball(K.w * 0.5, K.h * 0.4); } },
    { h: 0.9, half: 1, cap: '톡.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.45, CREAM, 12); K.O(K.w * 0.5, K.h * 0.45, 9, ROSE); K.O(K.w * 0.5, K.h * 0.45, 6, SUN); } },
    { h: 1.3, say: ['minku', '…답이 왔다.'], draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.rays(K.w * 0.5, K.h * 0.5, SKY, 14); K.fig('minku', 'sign', 0, 0.5, 1.46, 190); } }],
  antenna: [
    { h: 1, cap: '세계 챔피언이 머리를 쓸어 넘겼다.', draw: (K) => { K.arena(K.h * 0.76); K.fig('xeno', 'sign', 0, 0.5, 1.02, 80, true); } },
    { h: 1.35, say: ['xeno', '저도요.'], draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.stars(9, 30); K.horns(K.w * 0.52, K.h * 1.66 - 184, 17); K.fig('xeno', 'sign', 0, 0.5, 1.66, 190, true); } },
    { h: 0.95, cap: '정찰병, 둘.', draw: (K) => { K.F(0, 0, K.w, K.h, '#a596bd'); K.fig('minku', 'idle', 0, 0.34, 0.97, 70); K.horns(K.w * 0.66, K.h * 0.97 - 67, 7); K.fig('xeno', 'idle', 0, 0.66, 0.97, 69, true); } }],
  reports: [
    { h: 1.2, cap: '240통. 이십 년 치.', draw: (K) => { K.F(0, 0, K.w, K.h, SKY); const r = rnd(4); for (let i = 0; i < 70; i++) K.sheet(r() * (K.w + 10) - 10, K.h - 14 - r() * r() * K.h * 0.95, 12, 16); K.fig('minku', 'idle', 0, 0.5, 0.92, 66); } },
    { h: 1, cap: '전부 같은 말. 조사 연장 요청.', draw: (K) => { K.wall(K.h * 0.8, 30); K.fig('xeno', 'back', 0, 0.36, 0.97, 70, true); K.ball(K.w * 0.64, K.h * 0.46); K.fade('#454a6d', 0.4); } }],
  lock: [
    { h: 1.15, half: 0, say: ['minku', '…벗습니다.'], draw: (K) => { K.F(0, 0, K.w, K.h, '#5b80b8'); K.fig('minku', 'sign', 0, 0.5, 1.36, 170); } },
    { h: 1.15, half: 1, say: ['xeno', '저도.'], draw: (K) => { K.F(0, 0, K.w, K.h, ROSE); K.horns(K.w * 0.53, K.h * 1.34 - 155, 14); K.fig('xeno', 'sign', 0, 0.5, 1.34, 160, true); } },
    { h: 1.25, cap: '지구를 걸고, 5점 먼저.', draw: (K) => { K.arena(K.h * 0.62); K.fig('minku', 'ready', 0, 0.2, 0.95, 74); K.horns(K.w * 0.8, K.h * 0.95 - 66, 7); K.fig('xeno', 'ready', 0, 0.8, 0.95, 72, true); K.ball(K.w * 0.5, K.h * 0.34, 3); } }],
  e_open: [
    { h: 1.1, cap: '본국 함대 도착. 정시.', draw: (K) => { K.F(0, 0, K.w, K.h, '#f2b189'); for (const [x, y, k] of [[0.5, 0.36, 1.5], [0.18, 0.22, 0.7], [0.83, 0.2, 0.8], [0.3, 0.6, 0.5], [0.74, 0.58, 0.5]]) K.ship(K.w * x, K.h * y, k); K.town(K.h * 0.96); } },
    { h: 1.2, say: ['sunja', '회비는 내고 접수해라.'], at: 0.42, draw: (K) => { K.hall(K.h * 0.74); K.fig('sunja', 'sign', 0, 0.42, 1.3, 116); } },
    { h: 1.05, cap: '접수 대기, 312명.', draw: (K) => { K.hall(K.h * 0.74); ['minku:purple::', 'minku:pink::', ROOKIE, 'minku:orange::', 'minku:blue::'].forEach((k, i) => K.fig(k, 'idle', i % 2, 0.1 + i * 0.2, 0.97, 62, true)); } }],
  e_heir: [
    { h: 1.1, say: ['xeno', '…이제 좀 쉬어도 되겠네요.'], at: 0.6, draw: (K) => { K.hall(K.h * 0.76); K.fig('xeno', 'sign', 0, 0.6, 1.1, 88, true); } },
    { h: 1.15, cap: '지구의 자물쇠가 바뀌었다.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.5, CREAM, 14); K.fig('minku', 'fist', 1, 0.5, 1, 90); } },
    { h: 1, say: ['sunja', '내일도 일곱 시다.'], at: 0.24, draw: (K) => { K.wall(K.h * 0.8, 70); K.fig('minku', 'back', 0, 0.66, 0.97, 70, true); K.fig('sunja', 'idle', 0, 0.2, 0.98, 60, true); } }],
  e_fun: [
    { h: 0.9, half: 0, cap: '거짓 보고. 처음이다.', draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.sheet(K.w * 0.5 - 21, K.h * 0.16, 42, 52); } },
    { h: 0.9, half: 1, say: ['xeno', '…다시요.'], draw: (K) => { K.F(0, 0, K.w, K.h, LAV); K.horns(K.w * 0.5, K.h * 1.9 - 148, 12); K.fig('xeno', 'sign', 0, 0.5, 1.9, 150, true); } },
    { h: 1.05, cap: '벽에 치면, 이제 벽이 받아친다.', draw: (K) => { K.wall(K.h * 0.8, 80); K.fig('minku', 'drive', 0, 0.3, 0.97, 76); K.ball(K.w * 0.6, K.h * 0.4); K.O(K.w * 0.78, K.h * 0.4, 5, SUN); } },
    { h: 1.05, say: ['sunja', '일곱 시다. 늦지 마.'], at: 0.24, draw: (K) => { K.hall(K.h * 0.74); ['haneul', 'docheol', 'yuna'].forEach((k, i) => K.fig(k, 'idle', 0, 0.5 + i * 0.19, 0.9, 58, true)); K.fig('sunja', 'sign', 0, 0.22, 1.2, 92); } }],
  e_more: [
    { h: 1.15, cap: '본국. 첫 랠리, 세 번.', draw: (K) => { K.F(0, 0, K.w, K.h, '#574274'); K.stars(7, 40); K.O(K.w * 0.8, K.h * 0.24, 12, SAGE); K.F(0, K.h * 0.8, K.w, K.h, ROSE); K.fig('minku:purple::', 'wall', 0, 0.2, 0.96, 62); K.fig('minku:orange::', 'ready', 0, 0.8, 0.96, 62, true); K.F(K.w * 0.36, K.h * 0.7, K.w * 0.28, 3, CREAM); K.F(K.w * 0.36, K.h * 0.7 + 3, K.w * 0.28, 1, INK); K.F(K.w * 0.5, K.h * 0.7 - 6, 1, 6, INK); for (const e of [0.4, 0.59]) K.F(K.w * e, K.h * 0.7 + 4, 2, K.h * 0.2, INK); K.ball(K.w * 0.52, K.h * 0.36); } },
    { h: 1, say: [ROOKIE, '저도 벽이랑 쳤습니다.'], at: 0.62, draw: (K) => { K.wall(K.h * 0.8, 10); K.fig(ROOKIE, 'sign', 0, 0.62, 1.25, 100, true); } },
    { h: 1.05, cap: '정복은 다음 안건으로.', draw: (K) => { K.hall(K.h * 0.74); K.fig('minku', 'idle', 0, 0.22, 0.97, 70); K.fig('sunja', 'idle', 1, 0.52, 0.97, 60, true); K.fig('xeno', 'idle', 0, 0.8, 0.97, 69, true); } }],
};
const OPEN = 0.22, STAY = 2.6;
/** 지금 몇 칸까지 열렸나 */
export const count = (id, t) => Math.min(PAGES[id].length, 1 + Math.floor(t / STAY));
export const length = (id) => PAGES[id].length * STAY + 0.8;
/** 누르면 갈 시각: 다음 칸이 열리는 때, 다 열렸으면 끝 */
export const tapTo = (id, t) => (count(id, t) < PAGES[id].length ? count(id, t) * STAY : Infinity);
/** 한 쪽을 그린다. X: { q, W, H, text, textW, figure, hero, racket, balloon, name } */
export function draw(X, id, t) {
  const { q, W, H, text, textW } = X, L = PAGES[id], M = 7, G = 5, w = Math.min(W - M * 2, 210), x0 = (W - w) / 2, sum = L.reduce((a, p) => a + (p.half === 1 ? 0 : p.h), 0), rows = L.filter((p) => p.half !== 1).length, H0 = Math.min(H - 34, 400), y0 = (H - 14 - H0) / 2 + 4, u = (H0 - G * (rows - 1)) / sum, n = count(id, t); let y = y0;
  q.fillStyle = CREAM; q.fillRect(-40, -40, W + 80, H + 80);
  L.forEach((p, i) => {
    const h = h2(p.h * u), hw = h2((w - G) / 2), half = p.half != null, X0 = h2(x0 + (p.half === 1 ? hw + G : 0)), a = half ? hw : w; if (i < n) {
      const k = Math.min(1, (t - i * STAY) / OPEN), dy = (1 - k) * 5; q.save(); q.globalAlpha = k; q.fillStyle = INK; q.fillRect(X0 - 1, h2(y + dy) - 1, a + 2, h + 2); q.beginPath(); q.rect(X0, h2(y + dy), a, h); q.clip(); q.translate(X0, h2(y + dy)); q.globalAlpha = 1; p.draw(kit(X, q, a, h, t));
      if (p.cap) { const f = 's', L2 = textW(p.cap, f) > a - 14 ? p.cap.split(/(?<=[.,]) /) : [p.cap], bw = Math.max(...L2.map((s) => textW(s, f))) + 10, bh = L2.length * 11 + 5; q.fillStyle = INK; q.fillRect(3.5, 3.5, bw + 1, bh + 1); q.fillStyle = CREAM; q.fillRect(4, 4, bw, bh); L2.forEach((s, j) => text(q, s, 9, 6.5 + j * 11, { font: f, color: INK })); }
      q.restore(); if (p.say && k >= 1) { const bw = textW(p.say[1], 'b') + 14, cx = Math.max(X0 + bw / 2 + 3, Math.min(X0 + a - bw / 2 - 3, X0 + a * (p.at ?? 0.5))); X.balloon(p.say[1], cx, y + 32); }
    }
    if (p.half !== 0) y += h + G;
  });
  if (n === L.length && t > (n - 1) * STAY + 0.8 && Math.floor(t * 2) % 2) for (let i = 0; i < 8; i++) { q.fillStyle = ROSE; q.fillRect(W / 2 - 4 + i / 2, H - 12 + i / 2, 8 - i, 0.5); }
}
