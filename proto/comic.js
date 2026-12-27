// 만화 칸: 이야기가 꺾이는 일곱 곳과 결말 넷에서 세로 한 쪽이 열린다. 누를 때마다 한 칸씩, 한 칸에 글은 한 줄.
// 따로 그린 삽화는 쓰지 않는다. 인물은 경기의 동작표를 크게 쓰고 배경은 색 면으로 그린다. docs/career-design.md 16절
import { prop } from './props.js?v=40';
import { globe } from './road.js?v=40';
const INK = '#3a2540', CREAM = '#f3ead6', PAPER = '#e2dfdb', NIGHT = '#383b59', SKY = '#454a6d', SUN = '#f4d38e', SAGE = '#7fa088', LAV = '#b4a7bd', WALL = '#d8bfb0', FLOOR = '#d5d0cf', ROSE = '#9d6680';
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, h2 = (v) => Math.round(v * 2) / 2;
/** 앞사람과 색만 다른 외계 정찰병 */
export const ROOKIE = 'minku:green:gold:';
/** 칸 안의 그리기 도구. 자리는 칸 왼쪽 위가 0, 폭 w, 높이 h */
function kit(X, q, w, h, t, talk) {
  const F = (x, y, a, b, c) => { q.fillStyle = c; q.fillRect(h2(x), h2(y), h2(a), h2(b)); };
  const P = (p, c) => { q.fillStyle = c; q.beginPath(); p.forEach(([x, y]) => q.lineTo(h2(x), h2(y))); q.closePath(); q.fill(); };
  const O = (x, y, r, c, k = 1) => { for (let j = -r; j <= r; j += 0.5) { const a = Math.sqrt(Math.max(0, r * r - j * j)); F(x - a, y + j * k, a * 2, 0.5, c); } };
  /** 발밑과 물건 밑의 그늘 */
  const S = (x, y, a, b, k = 0.24) => { q.globalAlpha = k; for (let j = -b; j <= b; j += 0.5) { const e = a * Math.sqrt(Math.max(0, 1 - (j / b) ** 2)); F(x - e, y + j, e * 2, 0.5, INK); } q.globalAlpha = 1; };
  /** 옅게 덮는 면. 그늘은 자두색, 빛은 저녁빛 */
  const V = (p, k, c = INK) => { q.globalAlpha = k; P(p, c); q.globalAlpha = 1; }, box = (x, y, a, b) => [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
  /** 마루. 안쪽 벽과 만나는 줄에 그늘이 진다 */
  const wood = (y, c = '#d0b49a', d = '#b99a83') => { F(0, y, w, h, c); for (let j = 0, Y = y + 5; Y < h; Y += 5 + j * 2, j++) { F(0, Y, w, 0.5, d); for (let x = (j % 2) * 26 - 14; x < w; x += 52) F(x, Y - 5 - j * 2 + 2, 0.5, 5 + j * 2 - 2, d); } V(box(0, y, w, 3), 0.16); F(0, y - 0.5, w, 0.5, INK); };
  /** 벽 위쪽의 그늘 두 단 */
  const top = (y) => { V(box(0, 0, w, y * 0.34), 0.1); V(box(0, 0, w, y * 0.16), 0.1); };
  /** 납작한 도트 화면이면 경기장 그림을 벽으로 쓴다 */
  const piece = (n, y, cut = 0) => { const b = X.back?.(n); if (!b) return false; const [img, x, Y, a, e] = b, l = h2((w - a) / 2), hi = e - cut; F(0, 0, w, y, n === 'world' ? '#4c334d' : LAV); q.imageSmoothingEnabled = false; q.drawImage(img, x, Y + cut, a, hi, l, h2(y - hi), a, hi); if (cut) q.drawImage(img, x, Y, a, cut, l, -3, a, cut); return true; };
  const K = { F, P, O, w, h, t, q,
    /** 가까이 잡은 얼굴은 짧은 화면에서 말풍선에 가리지 않게 내려 그린다 */
    fig: (who, anim, f, x, y, size, flip = false) => { if (talk && y > 1) y += Math.max(0, 33 - y * h + size) / h; if (y <= 1) S(x * w, y * h - 0.5, size * 0.3, size * 0.045, 0.26); X.figure(q, who === 'minku' ? X.hero() : who, anim, f, h2(x * w), h2(y * h), size, flip); },
    globe: (x, y, r) => globe(q, h2(x), h2(y), r),
    prop: (n, x, y, s, o) => prop(q, n, x * w, y * h, s, o), shade: S, veil: V,
    ball: (x, y, r = 2.5) => { O(x, y, r + 0.5, INK); O(x, y, r, '#b86a48'); O(x - r * 0.18, y - r * 0.2, r * 0.8, '#e08a52'); F(x - r * 0.5, y - r * 0.6, 1, 1, '#fff6e4'); },
    /** 머리 위의 더듬이 한 쌍. x: 가운데, y: 머리끝 */
    horns: (x, y, s) => { if (talk && s >= 12) y += Math.max(0, 35 - y); for (const e of [-1, 1]) { for (let i = 0; i <= 10; i++) { const k = i / 10; F(x + e * s * (0.35 + k * 0.4 + k * k * 0.2) - 1, y - k * s * 0.9, 2, 1.5, INK); } O(x + e * s * 0.95, y - s * 0.95, s * 0.17 + 0.5, INK); O(x + e * s * 0.95, y - s * 0.95, s * 0.17, '#e093a8'); } },
    stars: (seed = 5, n = 26) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const s = r() < 0.2 ? 1 : 0.5; F(r() * w, r() * h * 0.8, s, s, r() < 0.3 ? SUN : CREAM); } },
    /** 동네 지붕들 */
    town: (y, c = INK, seed = 3, far = null) => { const r = rnd(seed); if (far) { const g = rnd(seed + 8); for (let x = -8; x < w; x += 17 + g() * 8) { const b = 26 + g() * 20, a = 13 + g() * 7; F(x, y - b, a, b + h, far); for (let j = 4; j < b - 4; j += 5) for (let i = 2; i < a - 3; i += 4) if (g() < 0.22) F(x + i, y - b + j, 1.5, 2, '#c9a77e'); } }
      for (let x = -4; x < w; x += 13 + r() * 10) { const a = 12 + r() * 12, b = 8 + r() * 18, l = '#6b5273'; F(x, y - b, a, b + h, c); F(x, y - b, a, 0.5, l); if (r() < 0.5) { P([[x - 2, y - b], [x + a / 2, y - b - 6], [x + a + 2, y - b]], c); for (let i = 0; i <= 12; i++) F(x - 2 + (a / 2 + 2) * i / 12, y - b - 6 * i / 12, 1, 0.5, l); } else { F(x + a * 0.6, y - b - 4, 3, 4, c); F(x + a * 0.6, y - b - 4, 3, 0.5, l); } if (r() < 0.75) { F(x + a * 0.3, y - b + 4, 3, 3.5, SUN); F(x + a * 0.3 + 1.5, y - b + 4, 0.5, 3.5, c); if (r() < 0.5) F(x + a * 0.66, y - b + 9, 2.5, 3, '#c9a77e'); } }
      F(w * 0.18, y - 40, 1.5, 60, c); F(w * 0.18 - 5, y - 37, 11.5, 1, c); for (let i = 0; i <= w; i++) { const k = i / w; F(i, y - 37 + Math.sin(((k - 0.18) * 1.2 + 1) * Math.PI * (k < 0.18 ? 0 : 1)) * -7 * (k < 0.18 ? 0 : 1), 1, 0.5, c); } },
    /** 탁구장 벽. dents: 공 자국 */
    wall: (y, dents = 0) => { F(0, 0, w, h, '#c4a99d'); const g = rnd(77); for (let j = 0, Y = y - 8; Y > -8; Y -= 8, j++) for (let x = -20 + j % 2 * 9; x < w; x += 18) { const k = g(); F(x, Y + 0.5, 17, 7, k < 0.2 ? '#cfb0a1' : k < 0.34 ? '#e2ccbe' : '#dbc3b5'); F(x, Y + 0.5, 17, 0.5, '#e9d6ca'); } top(y); wood(y); F(0, y - 5, w, 4.5, '#a98a80'); F(0, y - 5, w, 0.5, INK); F(0, y - 4.5, w, 1, '#c4a99d');
      const r = rnd(11); for (let i = 0; i < dents; i++) { const x = w * 0.74 + (r() - 0.5) * 40, Y = y - 42 + (r() - 0.5) * 34; O(x + 0.5, Y + 0.5, 1.5, '#ecdcd0'); O(x, Y, 1.5, '#a98a80'); } },
    hall: (y, bare = false) => { if (piece('hall', y, y < 81 ? 17 : 0)) { if (bare) F(w / 2 - 14, y - 64, 28, 27, LAV); /* 제 시계를 따로 거는 칸 */ } else { F(0, 0, w, h, LAV); F(0, y - 10, w, 9.5, SAGE); F(0, y - 10, w, 1, '#9bb8a2'); for (let i = 0, x = -4; x < w; x += 12, i++) P([[x, 3], [x + 10, 3], [x + 5, 11]], [CREAM, ROSE, SAGE, '#f2b189'][i % 4]); } top(y); wood(y); V([[w * 0.62, 0], [w * 0.8, 0], [w * 0.5, h], [w * 0.2, h]], 0.13, '#ffecbe'); },
    arena: (y) => { if (!piece('world', y)) { F(0, 0, w, h, '#4c334d'); const r = rnd(8); for (let j = 6; j < y - 6; j += 7) for (let x = j % 2 * 3; x < w; x += 6) O(x + 2, j, 1.5, ['#9d6680', '#7c4c69', '#647598', '#f2b189'][Math.floor(r() * 4)]); } F(0, y, w, h, '#cdc5d3'); V(box(0, y, w, 4), 0.16); F(0, y - 0.5, w, 0.5, INK); for (const e of [0.22, 0.78]) V([[w * e - 6, 0], [w * e + 6, 0], [w * e + 44, h], [w * e - 44, h]], 0.12, '#ffecbe'); },
    ship: (x, y, k = 1, a = 0, n = 'ship') => prop(q, n, x, y, k * 0.5, { mid: true, turn: a }),
    rays: (x, y, c = CREAM, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; P([[x, y], [x + Math.cos(a) * 300, y + Math.sin(a) * 300], [x + Math.cos(a + 0.2) * 300, y + Math.sin(a + 0.2) * 300]], c); } },
    fade: (c, a) => { q.globalAlpha = a; F(0, 0, w, h, c); q.globalAlpha = 1; } };
  return K;
}
/** 만화마다 칸 목록. h: 높이 비율, half: 앞 칸과 나란히, cap: 적는 글, say: [말하는 사람, 말], draw: 그림 */
export const PAGES = {
  crash: [
    { h: 1.15, cap: '지구 1년차. 불시착.', draw: (K) => { const { w, h } = K; K.F(0, 0, w, h, '#2f3150'); K.F(0, h * 0.3, w, h, NIGHT); K.F(0, h * 0.55, w, h, SKY); K.F(0, h * 0.76, w, h, '#5b5578'); K.stars(5, 46); K.O(w * 0.16, h * 0.42, 11, '#d9cfc0'); K.O(w * 0.16 - 1.5, h * 0.42 - 1.5, 9, CREAM); K.O(w * 0.18, h * 0.44, 2, '#d9cfc0'); K.O(w * 0.13, h * 0.4, 1.5, '#d9cfc0'); for (const [x, y, a] of [[0.02, 0.6, 46], [0.62, 0.66, 60], [0.3, 0.7, 34]]) { K.F(w * x, h * y, a, 2.5, '#6a6688'); K.F(w * x + 7, h * y - 2.5, a * 0.5, 2.5, '#6a6688'); }
      const x = w * 0.56, y = h * 0.42; for (let i = 13; i >= 0; i--) { const X = x + 20 + i * 7, Y = y - 11 - i * 5.2, r = 4 + i * 0.35 + i % 3; K.O(X + 1, Y + 1, r, '#4f4d6c'); K.O(X, Y, r - 0.5, i % 2 ? '#74738a' : '#8d8c9c'); K.O(X - 1, Y - 1.5, r * 0.5, '#a5a3b3'); } for (const [r, c] of [[8, '#b8504a'], [6, '#e08a52'], [3.5, SUN]]) for (let i = 0; i < 4; i++) K.O(x + 15 + i * 4.5, y - 8 - i * 3.4, r * (1 - i * 0.2), c); K.ship(x, y, 1.25, 0.62); K.town(h * 0.95, INK, 3, '#4a4567'); } },
    { h: 1, half: 0, cap: '벽 뒤에 박혔다.', draw: (K) => { K.wall(K.h * 0.82); K.prop('hole', 0.5, 0.42, 1, { mid: true }); K.ship(K.w * 0.5, K.h * 0.46, 1.25, 0.3, 'wreck'); for (let i = 0; i < 6; i++) { const y = K.h * 0.34 - i * 6; K.O(K.w * 0.56 + Math.sin(i * 1.3) * 4, y, 4 - i * 0.45, i % 2 ? '#8d8c9c' : '#a5a3b3'); } K.prop('bricks', 0.5, 0.93, 0.75); } },
    { h: 1, half: 1, cap: '교신 수단: 공.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.42, CREAM, 10); K.shade(K.w * 0.5, K.h * 0.8, 15, 2.5, 0.22); K.prop('ball', 0.5, 0.42, 1, { mid: true }); } }],
  meet: [
    { h: 1.15, cap: '그날 밤. 탁구장 주인, 오순자.', say: ['sunja', '벽값은 있냐.'], at: 0.68, draw: (K) => { K.wall(K.h * 0.82); K.veil([[0, 0], [K.w, 0], [K.w, K.h], [0, K.h]], 0.2, NIGHT); K.prop('hole', 0.24, 0.53, 0.75, { mid: true }); K.prop('bricks', 0.25, 0.97, 0.5); K.veil([[K.w * 0.68, -2], [K.w * 0.42, K.h], [K.w * 0.98, K.h]], 0.45, SUN); K.fig('sunja', 'idle', 0, 0.68, 0.98, Math.min(48, K.h - 44)); } },
    { h: 0.95, half: 0, cap: '없다니까 밥을 줬다.', draw: (K) => { const { w, h } = K; K.F(0, 0, w, h, '#b98a63'); for (let y = 7, j = 0; y < h; y += 11, j++) { K.F(0, y, w, 0.5, '#96694c'); K.F(0, y + 0.5, w, 0.5, '#cda077'); K.F((j * 41 + 12) % w, y - 11, 0.5, 11, '#96694c'); } K.veil([[0, 0], [w * 0.5, 0], [w * 0.16, h], [0, h]], 0.12); K.veil([[w * 0.62, 0], [w, 0], [w, h * 0.5], [w * 0.4, h]], 0.14, '#ffecbe'); const s = Math.min(0.75, w * 0.96 / 124, (h - 24) / 72); K.shade(w * 0.5 + 2, h * 0.72, 46, 15, 0.3); K.prop('meal', 0.5, 0.96, s); for (const i of [5, 12, 19]) for (let j = 0; j < 7; j++) K.F(w * 0.5 + i + Math.sin(j * 0.9 + i) * 1.5, h * 0.96 - 58 * s - j * 1.5, 1, 1.5, '#f6e9d6'); } },
    { h: 0.95, half: 1, cap: '머리띠도 줬다.', draw: (K) => { K.F(0, 0, K.w, K.h, LAV); K.rays(K.w * 0.5, K.h * 0.6, '#c6bbcf', 12); K.fig('minku', 'sign', 0, 0.5, (K.h * 1.7 + 20) / K.h, K.h * 1.7); } },
    { h: 1.05, cap: '벽값 대신 청소. 아침 일곱 시.', draw: (K) => { K.hall(K.h * 0.76, true); K.fig('minku', 'idle', 0, 0.3, 0.98, Math.min(54, K.h - 24)); K.fig('sunja', 'sign', 0, 0.72, 0.98, Math.min(46, K.h - 28)); for (const [n, x] of [['broom', 0.46], ['bucket', 0.57], ['pan', 0.12]]) { K.shade(K.w * x + 1, K.h * 0.96, 10, 1.8); K.prop(n, x, 0.98, n === 'broom' ? 0.75 : 0.5); } K.prop('clock', 0.91, 0.27, 0.75, { mid: true }); } },
    { h: 1.2, cap: '벽에 치면 신호가 간다. 십 년째 답이 없다.', draw: (K) => { K.wall(K.h * 0.8); K.prop('patch', 0.76, 0.46, 1, { mid: true }); const r = rnd(11); for (let i = 0; i < 40; i++) { const x = K.w * 0.76 + (r() - 0.5) * 64, y = K.h * 0.46 + (r() - 0.5) * 52; K.O(x + 0.5, y + 0.5, 1.5, 'rgba(255,240,220,.5)'); K.O(x, y, 1.5, 'rgba(94,62,66,.55)'); } K.fig('minku', 'wall', 0, 0.3, 0.97, Math.min(62, K.h - 26)); K.ball(K.w * 0.6, K.h * 0.46); } }],
  champ: [
    { h: 1.35, say: ['sunja', '저 사람. 세계 챔피언.'], at: 0.3, draw: (K) => { const { w, h, q } = K; K.hall(h * 0.78, true); K.veil([[0, 0], [w, 0], [w, h], [0, h]], 0.34, NIGHT); const s = Math.min(1, (h - 34) / 88), x = w * 0.68, y = h * 0.97, a = x - 35 * s, b = y - 61 * s, c = 52 * s, d = 43 * s; K.veil([[a, b], [a + c, b], [a + c + 26, h], [a - 60, h]], 0.16, '#cfe6ff'); K.shade(x, y - 1, 44 * s, 3, 0.34); K.prop('tv', 0.68, 0.97, s);
      q.save(); q.beginPath(); q.rect(a, b, c, d); q.clip(); K.F(a, b, c, d, '#8fb0d8'); for (let i = 0; i < 7; i++) K.F(a + i * 9 * s, b + 5 + i % 2 * 3, 5, 12, i % 2 ? '#6f8fc0' : '#7c9ccb'); K.F(a, b + d * 0.72, c, d, '#47659a'); K.fig('xeno', 'fist', Math.floor(K.t * 2) % 2, (a + c / 2) / w, (b + d + 9) / h, 50 * s, true); for (let i = 0; i < d; i += 2) K.F(a, b + i, c, 0.5, 'rgba(30,30,70,.22)'); K.F(a, b + (K.t * 14) % (d + 12) - 6, c, 4, 'rgba(255,255,255,.12)'); q.restore(); K.fig('sunja', 'sign', 0, 0.2, 0.98, Math.min(58, h - 40)); } },
    { h: 1, cap: '아직 아무도 못 이겼다.', draw: (K) => { K.arena(K.h * 0.78); K.shade(K.w * 0.87, K.h * 0.96, 15, 2.4); K.prop('cup', 0.86, 0.97, 0.75); K.fig('xeno', 'fist', 1, 0.6, 0.98, Math.min(84, K.h - 14), true); } },
    { h: 1.15, cap: '저 사람만 꺾으면 지구는 내 것.', draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.rays(K.w * 0.72, K.h * 0.56, SKY, 14); K.stars(9, 24); K.globe(K.w * 0.72, K.h * 0.58, Math.min(32, K.h * 0.3)); K.fig('minku', 'sign', 0, 0.27, 1.26, K.h * 1.26 - 34); } }],
  peg: [
    { h: 1, cap: '삼십 년 전. 오순자, 첫 우승.', draw: (K) => { K.arena(K.h * 0.78); K.shade(K.w * 0.79, K.h * 0.96, 15, 2.4); K.prop('cup', 0.78, 0.97, 0.75); K.fig('sunja', 'fist', 1, 0.45, 0.97, 78); K.fade('#c69a6e', 0.38); } },
    { h: 1.05, cap: '이십 년 전에도, 벽에 치는 애가 있었다.', draw: (K) => { K.wall(K.h * 0.8, 14); K.fig('xeno', 'wall', 0, 0.4, 0.97, 62, true); K.ball(K.w * 0.66, K.h * 0.4); K.fig('sunja', 'idle', 0, 0.12, 0.99, 56, true); K.fade('#7d5a52', 0.42); } },
    { h: 1.2, say: ['sunja', '그 애가 쟤다.'], at: 0.3, draw: (K) => { K.hall(K.h * 0.72); K.veil([[K.w * 0.64, K.h * 0.2], [K.w * 0.86, K.h * 0.24], [K.w * 0.84, K.h * 0.8], [K.w * 0.7, K.h * 0.78]], 0.16); K.prop('relic', 0.73, 0.84, 1); K.fig('sunja', 'sign', 0, 0.28, 1.35, 112); } }],
  pledge: [
    { h: 1.2, cap: '약속: 전국에서 다시.', draw: (K) => { K.F(0, 0, K.w, K.h, '#f2b189'); K.rays(K.w * 0.5, K.h * 0.45, SUN, 12); K.fig('minku', 'ready', 0, 0.28, 1.12, 104); K.fig('haneul', 'ready', 0, 0.73, 1.12, 96, true); } },
    { h: 1, cap: '기한 있음. 지우지 않음.', draw: (K) => { K.wall(K.h * 0.8, 50); K.fig('minku', 'idle', 0, 0.36, 0.98, 72); K.shade(K.w * 0.7 + 2, K.h * 0.93, 9, 1.8); K.prop('ball', 0.7, 0.94, 0.5); K.fade('#454a6d', 0.42); } }],
  answer: [
    { h: 0.9, half: 0, cap: '3,651일째.', draw: (K) => { K.wall(K.h * 0.82, 60); K.ball(K.w * 0.5, K.h * 0.4); } },
    { h: 0.9, half: 1, cap: '톡.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.45, CREAM, 12); for (const [r, c] of [[26, ROSE], [25, SUN], [18, ROSE], [16.5, CREAM]]) K.O(K.w * 0.5, K.h * 0.45, r, c); K.prop('ball', 0.5, 0.45, 0.75, { mid: true }); } },
    { h: 1.3, say: ['minku', '…답이 왔다.'], draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.rays(K.w * 0.5, K.h * 0.5, SKY, 14); K.fig('minku', 'sign', 0, 0.5, 1.46, 190); } }],
  antenna: [
    { h: 1, cap: '세계 챔피언이 머리를 쓸어 넘겼다.', draw: (K) => { K.arena(K.h * 0.76); K.fig('xeno', 'sign', 0, 0.5, 1.02, 80, true); } },
    { h: 1.35, say: ['xeno', '저도요.'], draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.stars(9, 30); K.horns(K.w * 0.52, K.h * 1.66 - 184, 17); K.fig('xeno', 'sign', 0, 0.5, 1.66, 190, true); } },
    { h: 0.95, cap: '정찰병, 둘.', draw: (K) => { K.F(0, 0, K.w, K.h, '#a596bd'); K.fig('minku', 'idle', 0, 0.34, 0.97, 70); K.horns(K.w * 0.66, K.h * 0.97 - 67, 7); K.fig('xeno', 'idle', 0, 0.66, 0.97, 69, true); } }],
  reports: [
    { h: 1.2, cap: '240통. 이십 년 치.', draw: (K) => { K.F(0, 0, K.w, K.h, SKY); const r = rnd(4), { w, h } = K; K.F(0, h * 0.84, w, h, NIGHT); K.veil([[w * 0.42, 0], [w * 0.58, 0], [w * 0.9, h], [w * 0.1, h]], 0.14, SUN); for (let i = 0; i < 26; i++) { const y = r() * 0.72; prop(K.q, 'leaf', r() * w, h * (0.06 + y), 0.5, { mid: true, turn: (r() - 0.5) * 1.6 }); } for (const [x, y] of [[0.07, 0.8], [0.93, 0.8], [0.2, 0.86], [0.8, 0.86]]) for (let j = 0; j < (x < 0.1 || x > 0.9 ? 3 : 2); j++) K.prop('stack', x + (j % 2 ? 0.012 : 0), y - j * 0.135, 0.75); K.fig('minku', 'idle', 0, 0.5, 0.93, 66); for (const [x, y] of [[0.05, 0.99], [0.32, 1], [0.66, 1], [0.95, 0.99]]) K.prop('stack', x, y, 0.75); for (const [x, a] of [[0.42, 1.3], [0.55, -1.2]]) prop(K.q, 'leaf', w * x, h * 0.96, 0.5, { mid: true, turn: a }); } },
    { h: 1, cap: '전부 같은 말. 조사 연장 요청.', draw: (K) => { K.wall(K.h * 0.8, 30); K.fig('xeno', 'back', 0, 0.36, 0.97, 70, true); K.ball(K.w * 0.64, K.h * 0.46); K.fade('#454a6d', 0.4); } }],
  lock: [
    { h: 1.15, half: 0, say: ['minku', '…벗습니다.'], draw: (K) => { K.F(0, 0, K.w, K.h, '#5b80b8'); K.fig('minku', 'sign', 0, 0.5, 1.36, 170); } },
    { h: 1.15, half: 1, say: ['xeno', '저도.'], draw: (K) => { K.F(0, 0, K.w, K.h, ROSE); K.horns(K.w * 0.53, K.h * 1.34 - 155, 14); K.fig('xeno', 'sign', 0, 0.5, 1.34, 160, true); } },
    { h: 1.25, cap: '지구를 걸고, 5점 먼저.', draw: (K) => { K.arena(K.h * 0.62); K.fig('minku', 'ready', 0, 0.2, 0.95, 74); K.horns(K.w * 0.8, K.h * 0.95 - 66, 7); K.fig('xeno', 'ready', 0, 0.8, 0.95, 72, true); K.ball(K.w * 0.5, K.h * 0.34, 3); } }],
  e_open: [
    { h: 1.1, cap: '본국 함대 도착. 정시.', draw: (K) => { K.F(0, 0, K.w, K.h, '#e59a7c'); K.F(0, K.h * 0.3, K.w, K.h, '#f2b189'); K.F(0, K.h * 0.62, K.w, K.h, SUN); for (const [x, y, k] of [[0.5, 0.36, 1.5], [0.18, 0.22, 0.7], [0.83, 0.2, 0.8], [0.3, 0.6, 0.5], [0.74, 0.58, 0.5]]) K.ship(K.w * x, K.h * y, k); K.town(K.h * 0.96, INK, 3, '#a8708a'); } },
    { h: 1.2, say: ['sunja', '회비는 내고 접수해라.'], at: 0.42, draw: (K) => { K.hall(K.h * 0.74); K.fig('sunja', 'sign', 0, 0.42, 1.3, 116); } },
    { h: 1.05, cap: '접수 대기, 312명.', draw: (K) => { K.hall(K.h * 0.74); ['minku:purple::', 'minku:pink::', ROOKIE, 'minku:orange::', 'minku:blue::'].forEach((k, i) => K.fig(k, 'idle', i % 2, 0.1 + i * 0.2, 0.97, 62, true)); } }],
  e_heir: [
    { h: 1.1, say: ['xeno', '…이제 좀 쉬어도 되겠네요.'], at: 0.6, draw: (K) => { K.hall(K.h * 0.76); K.fig('xeno', 'sign', 0, 0.6, 1.1, 88, true); } },
    { h: 1.15, cap: '지구의 자물쇠가 바뀌었다.', draw: (K) => { K.F(0, 0, K.w, K.h, SUN); K.rays(K.w * 0.5, K.h * 0.5, CREAM, 14); K.fig('minku', 'fist', 1, 0.5, 1, 90); } },
    { h: 1, say: ['sunja', '내일도 일곱 시다.'], at: 0.24, draw: (K) => { K.wall(K.h * 0.8, 70); K.fig('minku', 'back', 0, 0.66, 0.97, 70, true); K.fig('sunja', 'idle', 0, 0.2, 0.98, 60, true); } }],
  e_fun: [
    { h: 0.9, half: 0, cap: '거짓 보고. 처음이다.', draw: (K) => { K.F(0, 0, K.w, K.h, NIGHT); K.F(0, K.h * 0.7, K.w, K.h, '#5f4348'); K.F(0, K.h * 0.7, K.w, 1, '#8d6248'); K.veil([[K.w * 0.34, 0], [K.w * 0.66, 0], [K.w, K.h], [0, K.h]], 0.2, SUN); K.shade(K.w * 0.53, K.h * 0.94, 34, 5, 0.3); K.prop('report', 0.5, 0.97, Math.min(1, (K.h - 26) / 78)); } },
    { h: 0.9, half: 1, say: ['xeno', '…다시요.'], draw: (K) => { K.F(0, 0, K.w, K.h, LAV); K.horns(K.w * 0.5, K.h * 1.9 - 148, 12); K.fig('xeno', 'sign', 0, 0.5, 1.9, 150, true); } },
    { h: 1.05, cap: '벽에 치면, 이제 벽이 받아친다.', draw: (K) => { K.wall(K.h * 0.8, 80); K.fig('minku', 'drive', 0, 0.3, 0.97, 76); K.ball(K.w * 0.6, K.h * 0.4); K.O(K.w * 0.78, K.h * 0.4, 5, SUN); } },
    { h: 1.05, say: ['sunja', '일곱 시다. 늦지 마.'], at: 0.24, draw: (K) => { K.hall(K.h * 0.74); ['haneul', 'docheol', 'yuna'].forEach((k, i) => K.fig(k, 'idle', 0, 0.5 + i * 0.19, 0.9, 58, true)); K.fig('sunja', 'sign', 0, 0.22, 1.2, 92); } }],
  e_more: [
    { h: 1.15, cap: '본국. 첫 랠리, 세 번.', draw: (K) => { K.F(0, 0, K.w, K.h, '#574274'); K.stars(7, 40); K.prop('world', 0.8, 0.26, 0.75, { mid: true }); K.F(0, K.h * 0.8, K.w, K.h, ROSE); K.F(0, K.h * 0.8, K.w, 1, '#b9849b'); for (const [x, y, a] of [[0.08, 0.86, 9], [0.4, 0.95, 12], [0.62, 0.87, 7], [0.93, 0.92, 10]]) { K.shade(K.w * x, K.h * y, a, 1.6, 0.3); K.F(K.w * x - a * 0.6, K.h * y + 1.5, a * 1.4, 0.5, '#b9849b'); } K.fig('minku:purple::', 'wall', 0, 0.2, 0.96, 62); K.fig('minku:orange::', 'ready', 0, 0.8, 0.96, 62, true); K.shade(K.w * 0.5, K.h * 0.95, 34, 2.4); K.prop('slab', 0.5, 0.96, 0.75); K.ball(K.w * 0.52, K.h * 0.36); } },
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
      const k = Math.min(1, (t - i * STAY) / OPEN), dy = (1 - k) * 5; q.save(); q.globalAlpha = k; q.fillStyle = INK; q.fillRect(X0 - 1, h2(y + dy) - 1, a + 2, h + 2); q.beginPath(); q.rect(X0, h2(y + dy), a, h); q.clip(); q.translate(X0, h2(y + dy)); q.globalAlpha = 1; p.draw(kit(X, q, a, h, t, !!p.say));
      if (p.cap) { const f = 's', L2 = textW(p.cap, f) > a - 14 ? p.cap.split(/(?<=[.,]) /) : [p.cap], bw = Math.max(...L2.map((s) => textW(s, f))) + 10, bh = L2.length * 11 + 5; q.fillStyle = INK; q.fillRect(3.5, 3.5, bw + 1, bh + 1); q.fillStyle = CREAM; q.fillRect(4, 4, bw, bh); L2.forEach((s, j) => text(q, s, 9, 6.5 + j * 11, { font: f, color: INK })); }
      q.restore(); if (p.say && k >= 1) { const bw = textW(p.say[1], 'b') + 14, cx = Math.max(X0 + bw / 2 + 3, Math.min(X0 + a - bw / 2 - 3, X0 + a * (p.at ?? 0.5))); X.balloon(p.say[1], cx, y + 32); }
    }
    if (p.half !== 0) y += h + G;
  });
  if (n === L.length && t > (n - 1) * STAY + 0.8 && Math.floor(t * 2) % 2) for (let i = 0; i < 8; i++) { q.fillStyle = ROSE; q.fillRect(W / 2 - 4 + i / 2, H - 12 + i / 2, 8 - i, 0.5); }
}
