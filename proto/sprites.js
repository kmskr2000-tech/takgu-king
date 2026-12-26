// 도트 인물: 관절 자세 → 굵은 팔다리를 도트로 찍고(빛은 왼쪽 위) 부위마다 어두운 테두리를 둘러 한 장의 스프라이트로 굽는다.
// 그림 파일은 쓰지 않는다. 프레임마다 색과 비율이 같다.
import { drawBody, makeBody } from './body.js?v=25';

export const PAL = {
  '.': null,
  k: '#0d0f1a', n: '#1b1f33', N: '#2b3350', g: '#3f4a6b', G: '#6b7896', l: '#a7b3c9', w: '#e8ecf2', c: '#fff6d6',
  t: '#14342f', T: '#1f5a4c', m: '#2f8a6a', M: '#7fd1a3',
  b: '#4a2f2a', B: '#7a4a35', o: '#b5764a', s: '#f2c9a0', S: '#c98f6b', h: '#ffe3c2',
  O: '#ff8a1f', y: '#ffd23f', r: '#e23d3d', R: '#8f1d2c',
  u: '#3d7be0', U: '#24478f', v: '#9fd0ff', p: '#7b4bb7', P: '#4a2c78', q: '#ff6fa3', a: '#b98be0',
};
// 재질 = [어두움, 중간, 밝음]
const MAT = {
  skin: ['S', 's', 'h'], hood: ['g', 'G', 'l'], pants: ['n', 'N', 'g'], shoe: ['G', 'w', 'c'], red: ['R', 'r', 'O'], rubber: ['R', 'r', 'r'],
  gold: ['o', 'y', 'c'], green: ['T', 'm', 'M'], orange: ['R', 'O', 'y'], pink: ['p', 'q', 'h'], purple: ['P', 'p', 'a'], blue: ['U', 'u', 'v'], white: ['l', 'w', 'c'], brown: ['b', 'B', 'o'], black: ['k', 'n', 'N'], sock: ['l', 'w', 'w'], wood: ['B', 'o', 's'],
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixes = new Map();
/** 두 색 섞기 (16진 글자) */
export function mix(a, b, k) { const key = a + b + k; let c = mixes.get(key); if (!c) { const A = rgb(PAL[a] ?? a), B = rgb(PAL[b] ?? b); c = '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); mixes.set(key, c); } return c; }
const lum = (h) => { const [r, g, b] = rgb(PAL[h] ?? h); return r * 0.3 + g * 0.6 + b * 0.1; };
/** 촘촘한 도트(2배)용 다섯 단 명암: 어두운 쪽은 차갑게, 밝은 쪽은 따뜻하게 */
const RAMP = new Map(); const ramp = (M) => { const k = M.join(''); if (!RAMP.has(k)) { if (M[0] === 'R' && M[1] === 'r') M = [M[0], M[1], '#ff7d5c']; RAMP.set(k, [mix(M[0], '#1a1238', 0.34), mix(M[0], M[1], 0.18), mix(M[1], M[0], 0.18), mix(M[1], M[2], 0.42), mix(M[2], '#ffe8c4', 0.22)]); } return RAMP.get(k); };

export class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill('.'); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? '.' : this.d[y * this.w + x]; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  /** 2배 도트의 테두리: 검은 선 대신 닿은 색을 어둡게 쓴다 */
  dark(x, y, k) { let best = null, l = 999; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = this.get(x + a, y + b); if (c !== '.' && lum(c) < l) { l = lum(c); best = c; } } return best ? mix(best, '#120e22', k) : '#120e22'; }
  put(x, y, c) { this.d[y * this.w + x] = c; }
  // 다른 그림을 얹되, 이미 그려진 부위와 맞닿는 가장자리에 어두운 선을 남긴다
  over(src, line = 'k') {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (src.get(x, y) !== '.' || this.get(x, y) === '.' || !line) continue;
      if (src.get(x + 1, y) !== '.' || src.get(x - 1, y) !== '.' || src.get(x, y + 1) !== '.' || src.get(x, y - 1) !== '.') this.d[y * this.w + x] = this.u ? mix(this.get(x, y), '#120e22', 0.5) : line;
    }
    for (let i = 0; i < this.d.length; i++) if (src.d[i] !== '.') this.d[i] = src.d[i];
  }
  outline(c = 'k') {
    if (this.u) { const o = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.get(x, y) === '.' && (this.get(x + 1, y) !== '.' || this.get(x - 1, y) !== '.' || this.get(x, y + 1) !== '.' || this.get(x, y - 1) !== '.')) o.push([x, y, this.dark(x, y, 0.72)]); for (const [x, y, k] of o) this.set(x, y, k); return; }
    const s = this.d.slice(), at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? '.' : s[y * this.w + x]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (at(x, y) === '.' && (at(x + 1, y) !== '.' || at(x - 1, y) !== '.' || at(x, y + 1) !== '.' || at(x, y - 1) !== '.')) this.d[y * this.w + x] = c;
  }
}

function limb(g, pts, mat) {
  const M = MAT[mat];
  const L = new Grid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    let best = 9, nx = 0, ny = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / q)), r = r0 + (r1 - r0) * t;
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t, k = Math.hypot(ex, ey) / r;
      if (k < best) { best = k; nx = ex / r; ny = ey / r; }
    }
    if (best <= 1) { const li = -nx * 0.62 - ny * 0.78; L.d[y * g.w + x] = g.u ? ramp(M)[li > 0.72 ? 4 : li > 0.36 ? 3 : li > -0.12 ? 2 : li > -0.52 ? 1 : 0] : li > 0.42 ? M[2] : li < -0.34 ? M[0] : M[1]; }
  }
  g.over(L);
}
/** 손으로 찍은 도트를 계단 없이 두 배로 (Scale2x) */
function twice(rows) {
  const at = (x, y) => rows[y]?.[x] ?? '.', out = [];
  rows.forEach((r, y) => { let a = '', b = ''; [...r].forEach((e, x) => { const B = at(x, y - 1), D = at(x - 1, y), F = at(x + 1, y), H = at(x, y + 1), ok = B !== H && D !== F; a += (ok && D === B ? D : e) + (ok && B === F ? F : e); b += (ok && D === H ? D : e) + (ok && H === F ? F : e); }); out.push(a, b); }); return out;
}
function stamp(g, rows, x, y, line = 'k', flip = false, big = true) {
  const L = new Grid(g.w, g.h);
  if (g.u) { // 둥근 머리에 맞춰 왼쪽 위는 밝게, 오른쪽 아래는 어둡게
    const T = big ? twice(rows) : rows, w = T[0].length, h = T.length; T.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; const li = -((i - w * 0.45) / w) * 0.9 - ((j - h * 0.42) / h) * 1.1, flat = 'kuUrR'.includes(c); L.set(x + i, y + j, flat ? PAL[c] : li > 0.42 ? mix(c, '#ffe8c4', 0.2) : li > 0.12 ? mix(c, '#ffe8c4', 0.07) : li < -0.42 ? mix(c, '#22143c', 0.34) : li < -0.12 ? mix(c, '#22143c', 0.15) : PAL[c]); })); g.over(L, line); return;
  }
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') L.set(x + (flip ? r.length - 1 - i : i), y + j, c); }));
  g.over(L, line);
}

// ── 머리 (손으로 찍은 도트) ─────────────────────────────
const HEADS = {
  // 민구 뒤통수: 헝클어진 검은 머리 + 빨간 머리띠
  minku: [
    '......n..nn......',
    '...nnnNnnNNnn....',
    '..nNNNgNNNgNNnn..',
    '.nNNgNNNgNNNNNnn.',
    'nnNgNNNNNNNgNNNn.',
    '.nNNNNNNNNNNNNNnn',
    'nnNNNNgNNNNNNNnn.',
    'nrrrrrrrrrrrrRRRn',
    'nOrrrrrrrrrrrrRRn',
    '.nnNNnNNNnNNNnnn.',
    'sSnNNNnNNNnNNnnSS',
    'sSnnNNnnNNnnnnnSS',
    '.SnnnnnnnnnnnnnS.',
    '..knnSnnnnSnnnk..',
    '...kSSsssssSSk...',
  ],
  // 오순자: 뽀글 파마, 자주색 테 안경, 다문 입
  sunja: [
    '....BB.BBo.BB....',
    '..BBooBoooBooBB..',
    '.BoooBooBoooBooB.',
    'BoooBBoooBoooBoB.',
    'BoBooooBooooBoooB',
    'bBoBBbBBbBBbBBoBB',
    'BBbBssshhsssSbBBb',
    'bBbsskkssskksSbBb',
    'BbPpppPsPpppPSbBB',
    'bbPwkpPPPwkpPSbbb',
    '.bPpppPsPpppPSbb.',
    '.bsqqssSSssqqSb..',
    '..ssqssssssqsS...',
    '...sssRRRRssS....',
    '....SsssssSS.....',
  ],
  // 차하늘: 높이 묶은 머리, 흰 머리띠, 자신만만한 눈
  haneul: [
    '......nnnnn......',
    '....nnNNNNNnn....',
    '...nNNggNNNNNn...',
    '..nNNgNNNNNNNNn..',
    '..nNNNNNNNNNNNn..',
    '..wwwwwwwwwwwwl..',
    '..uuuuuuuuuuuuU..',
    '.nNnhhsnhssNnNNn.',
    '.nNhhnnshsnnsNNn.',
    '.nsskkksskkksSnn.',
    '.nsswkusswkusSn..',
    '..sskkssskkssSn..',
    '..shqssSssssqS...',
    '...sssssRRssS....',
    '....SssssSSS.....',
  ],
  // 마도철: 관자놀이가 센 짧은 머리, 콧수염
  docheol: [
    '.....nnnnnnn.....',
    '...nnNNgNNNNnn...',
    '..nNNgNNNNNNNNn..',
    '..nNNNNNNNNNNNn..',
    '..nNnnNNnnNNnNn..',
    '..GnhhsnsshnsnG..',
    '..GhhhssssssssG..',
    '..GnnnnssnnnnsG..',
    '.sGswkksswkkssGS.',
    '.SssssssssssssSS.',
    '..sssshSSssssS...',
    '..ssgnnnnnngsS...',
    '..SsssRRRRsssS...',
    '...SgSssssSgS....',
    '.....SSSSSS......',
  ],
  // 서유나: 단발, 머리핀, 네모 안경
  yuna: [
    '.....bbbbbbb.....',
    '...bbBBBBBBBbb...',
    '..bBBoBBBBBBBBb..',
    '.bBBoBBBBBBBBBBb.',
    '.bBBBBBBBBBqqBBb.',
    '.bBBBBBBBBBBBBBb.',
    '.bBBsBBsBBsBBsBb.',
    '.bBsssssssssssBb.',
    '.bBkkkksskkkksBb.',
    '.bBkwukkkkwuksBb.',
    '.bBkkkksskkkksBb.',
    '.bBsqssSsssqsSBb.',
    '.bBbsssRRsssSbBb.',
    '..bb.SssssSS.bb..',
    '.....SSSSSS......',
  ],
  // 제노: 은빛 머리, 옅은 눈
  xeno: [
    '......llll.......',
    '...llwwwwwwll....',
    '..lwwcwwwwwwwl...',
    '.lwwcwwwwwwwwwl..',
    '.lwcwwwlwwwwwwl..',
    '.lwwwwlwwwlwwwwl.',
    '.lwwlhwlhsslwwwl.',
    '.lwlhhslsssslwl..',
    '.llshkkksskkkSl..',
    '..lssvUsssvUsSl..',
    '..lsssssssssSS...',
    '...shssSsssssS...',
    '...sssssRRssS....',
    '....sssssssS.....',
    '.....SSSSSS......',
  ],
};
const FACES = { // 표정 덮어쓰기 [x, y, 글자들]
  sunja: { hurt: [[4, 9, 'kPp'], [10, 9, 'kPp'], [6, 13, 'kRRk'], [7, 14, 'RR']], happy: [[6, 13, 'RwwR'], [7, 14, 'RR']], down: [[3, 9, 'pkkp'], [9, 9, 'pkkp'], [6, 13, 'SkkS']] },
  haneul: { hurt: [[4, 10, 'kwk'], [9, 10, 'kwk'], [7, 13, 'kkk'], [7, 14, 'Rk']], happy: [[6, 12, 'kkkk'], [6, 13, 'Rwww'], [7, 14, 'RR']], down: [[4, 10, 'kkk'], [9, 10, 'kkk'], [7, 13, 'SkkS']] },
  docheol: { hurt: [[4, 8, 'kwk'], [9, 8, 'kwk'], [6, 12, 'kkkk']], happy: [[4, 8, 'kkk'], [9, 8, 'kkk'], [6, 12, 'wwww']], down: [[4, 8, 'skk'], [9, 8, 'skk'], [6, 12, 'SkkS']] },
  yuna: { hurt: [[4, 9, 'ww'], [10, 9, 'ww'], [7, 12, 'kk'], [7, 13, 'kk']], happy: [[4, 9, 'kk'], [10, 9, 'kk'], [6, 12, 'RwwR']], down: [[4, 9, 'sk'], [10, 9, 'sk'], [6, 12, 'SkkS']] },
  xeno: { hurt: [[4, 9, 'kvk'], [9, 9, 'kvk'], [7, 12, 'kkk']], happy: [[7, 12, 'RRRs']], down: [[4, 9, 'skk'], [9, 9, 'skk'], [6, 12, 'RwwR']] },
};
const LOOK = {
  minku: { top: 'hood', sleeve: 'hood', legs: 'pants', shoe: 'shoe', back: true, scale: 1.06 },
  sunja: { top: 'purple', sleeve: 'purple', legs: 'black', shoe: 'white', wide: 1.1, scale: 0.92 },
  haneul: { top: 'blue', sleeve: 'white', legs: 'blue', shoe: 'white', wide: 0.86, scale: 0.96, skinLeg: true, tail: true },
  docheol: { top: 'red', sleeve: 'red', legs: 'pants', shoe: 'white', wide: 1.12, scale: 1 },
  yuna: { top: 'pink', sleeve: 'pink', legs: 'black', shoe: 'white', wide: 0.84, scale: 0.95, skinLeg: true },
  xeno: { top: 'white', sleeve: 'white', legs: 'white', shoe: 'black', wide: 0.96, scale: 1.04 },
};

// 민구의 차림. 열쇠 'minku:옷:머리띠:라켓' 으로 그린다. 모양은 같고 색만 다르다
export const OUTFIT = {
  purple: { top: 'purple', sleeve: 'hood' }, blue: { top: 'blue', sleeve: 'white' }, red: { top: 'red', sleeve: 'red', legs: 'black' },
  pink: { top: 'pink', sleeve: 'pink', legs: 'black' }, white: { top: 'white', sleeve: 'white', legs: 'white', shoe: 'black' },
  // 리그 상대 팀 옷
  yellow: { top: 'gold', sleeve: 'gold', legs: 'black' }, green: { top: 'green', sleeve: 'white', legs: 'black' }, grey: { top: 'hood', sleeve: 'hood', legs: 'pants' }, orange: { top: 'orange', sleeve: 'black', legs: 'black' },
};
// 머리색 바꾸기: 사람마다 머리에 쓰인 글자 셋을 다른 셋으로
const HAIR = { brown: 'bBo', black: 'nNg', grey: 'Glw', red: 'bRr', gold: 'oOy' }, HAIR_OF = { sunja: 'bBo', haneul: 'nNg', docheol: 'nNg', yuna: 'bBo', xeno: 'lwc' };

// ── 자세 ─────────────────────────────────────────────
// 원점 = 발 가운데. x 는 화면 오른쪽, y 는 위가 음수. racket 은 손에서 라켓이 향하는 각(도).
const P = (o) => ({ hip: [0, -19], chest: [0, -31], head: [0, -43], rs: 7, rh: [12, -24], re: [11, -29], lh: [-10, -23], le: [-10, -29], rf: [6, 0], lf: [-6, 0], rk: [6.5, -10], lk: [-6.5, -10], racket: -60, ...o });
export const POSES = {
  idle: [P({}), P({ hip: [0, -18], chest: [0, -30], head: [0, -42], rh: [12, -23], lh: [-10, -22] })],
  step: [
    P({ chest: [2, -31], head: [3, -42], rf: [10, 0], lf: [-7, 0], rk: [8, -9] }),
    P({ hip: [0, -20], chest: [2, -32], head: [3, -44], rf: [6, -2], lf: [-3, 0], rk: [6, -11], lk: [-3, -10] }),
    P({ chest: [2, -31], head: [3, -42], rf: [4, 0], lf: [-10, -1], lk: [-7, -9] }),
    P({ hip: [0, -20], chest: [2, -32], head: [3, -44], rf: [8, 0], lf: [-4, -3], lk: [-5, -11] }),
  ],
  ready: [
    P({ hip: [-1, -17], chest: [2, -28], head: [2, -39], rh: [17, -20], re: [13, -23], lh: [-8, -27], le: [-10, -25], rf: [9, 0], lf: [-8, 0], rk: [9, -9], lk: [-7, -9], racket: 10 }),
    P({ hip: [-1, -16], chest: [3, -27], head: [2, -38], rh: [19, -19], re: [14, -22], lh: [-7, -29], le: [-10, -25], rf: [10, 0], lf: [-8, 0], rk: [10, -8], lk: [-7, -9], racket: 25 }),
  ],
  back: [P({ hip: [0, -16], chest: [3, -27], head: [2, -38], rh: [19, -13], re: [15, -20], lh: [-7, -28], le: [-9, -25], rf: [10, 0], lf: [-8, 0], racket: 50 })], // 치기 전에 라켓을 뒤로 뺀다
  wall: [
    P({ hip: [0, -18], chest: [1, -30], head: [0, -41], rh: [15, -31], re: [13, -26], lh: [-11, -26], rf: [8, 0], lf: [-8, 0], racket: -70 }),
    P({ hip: [0, -19], chest: [-1, -31], head: [-1, -42], rh: [7, -39], re: [12, -33], lh: [-12, -25], rf: [7, 0], lf: [-8, 0], racket: -100 }),
    P({ hip: [0, -19], chest: [-1, -31], head: [-1, -43], rh: [3, -40], re: [9, -34], lh: [-12, -25], rf: [6, 0], lf: [-8, 0], racket: -130 }),
  ],
  drive: [
    P({ hip: [0, -15], chest: [5, -25], head: [5, -36], rh: [20, -11], re: [16, -19], lh: [-6, -28], le: [-7, -24], rf: [11, 0], lf: [-9, 0], rk: [11, -7], lk: [-7, -8], racket: 60 }),
    P({ hip: [0, -18], chest: [2, -30], head: [1, -41], rh: [20, -30], re: [15, -26], lh: [-12, -24], rf: [9, 0], lf: [-9, 0], racket: -20 }),
    P({ hip: [-1, -21], chest: [-2, -34], head: [-2, -46], rh: [6, -51], re: [11, -42], lh: [-14, -27], rf: [7, -2], lf: [-8, 0], racket: -110 }),
    P({ hip: [-1, -20], chest: [-3, -32], head: [-3, -44], rh: [-7, -47], re: [3, -43], lh: [-13, -24], rf: [6, 0], lf: [-8, 0], racket: -165 }),
  ],
  cut: [
    P({ hip: [0, -18], chest: [2, -30], head: [1, -41], rh: [16, -42], re: [15, -34], lh: [-10, -25], rf: [8, 0], lf: [-8, 0], racket: -60 }),
    P({ hip: [0, -16], chest: [1, -27], head: [0, -38], rh: [17, -26], re: [14, -28], lh: [-11, -23], rf: [9, 0], lf: [-9, 0], rk: [9, -8], racket: -15 }),
    P({ hip: [0, -15], chest: [-1, -26], head: [-1, -36], rh: [9, -15], re: [12, -21], lh: [-13, -24], rf: [10, 0], lf: [-9, 0], rk: [10, -7], racket: 15 }),
    P({ hip: [0, -16], chest: [-1, -27], head: [-1, -38], rh: [3, -14], re: [9, -20], lh: [-13, -25], rf: [9, 0], lf: [-9, 0], rk: [9, -8], racket: 40 }),
  ],
  whiff: [
    P({ chest: [3, -29], head: [4, -40], rh: [18, -32], re: [14, -28], rf: [9, 0], lf: [-8, 0], racket: -30 }),
    P({ hip: [1, -17], chest: [5, -26], head: [7, -36], rh: [8, -38], re: [13, -32], lh: [-9, -18], rf: [10, 0], lf: [-8, 0], racket: -140 }),
    P({ hip: [1, -15], chest: [5, -24], head: [8, -33], rh: [11, -12], re: [12, -18], lh: [0, -11], le: [-2, -18], rf: [8, 0], lf: [-6, 0], rk: [9, -8], lk: [-6, -8], racket: 70 }),
  ],
  again: [ // "…다시." 허리 숙여 공을 줍는다
    P({ hip: [0, -17], chest: [2, -27], head: [3, -36], rh: [11, -16], lh: [-8, -16], racket: 70 }),
    P({ hip: [0, -13], chest: [5, -20], head: [8, -26], rh: [15, -6], re: [12, -13], lh: [3, -4], le: [0, -12], rk: [9, -8], lk: [-7, -7], racket: 60 }),
    P({ hip: [0, -16], chest: [3, -26], head: [3, -36], rh: [12, -17], lh: [-5, -22], le: [-9, -20], racket: 50 }),
    P({ rh: [11, -20], lh: [-9, -31], le: [-12, -25], racket: 30, ballHand: true }),
  ],
  fist: [
    P({ hip: [0, -17], chest: [0, -28], head: [0, -38], lh: [-9, -24], le: [-12, -22] }),
    P({ hip: [0, -20], chest: [0, -33], head: [0, -45], lh: [-12, -50], le: [-13, -40], rh: [13, -27] }),
    P({ hip: [0, -19], chest: [0, -32], head: [0, -44], lh: [-11, -47], le: [-13, -38], rh: [13, -26] }),
  ],
  shake: [
    P({ chest: [-3, -30], head: [-5, -41], rh: [13, -31], re: [10, -28], lh: [-14, -31], le: [-12, -28], racket: -20 }),
    P({ chest: [3, -29], head: [5, -40], rh: [15, -22], lh: [-7, -29], racket: 10 }),
  ],
  flail: [
    P({ hip: [0, -17], chest: [-3, -27], head: [-6, -37], rh: [12, -42], re: [11, -33], lh: [-15, -36], le: [-13, -29], racket: -40 }),
    P({ hip: [0, -17], chest: [-4, -27], head: [-7, -36], rh: [14, -36], re: [11, -30], lh: [-16, -28], le: [-13, -26], racket: 10 }),
  ],
  kneel: [
    P({ hip: [0, -14], chest: [0, -24], head: [1, -33], rh: [11, -13], re: [11, -20], lh: [-10, -14], le: [-10, -20], rk: [8, -6], lk: [-8, -6], racket: 60 }),
    P({ hip: [0, -10], chest: [0, -20], head: [2, -28], rh: [12, -5], re: [11, -13], lh: [-9, -5], le: [-10, -13], rk: [9, -2], lk: [-9, -2], racket: 80 }),
    P({ hip: [0, -10], chest: [0, -19], head: [2, -26], rh: [12, -4], re: [11, -12], lh: [-9, -4], le: [-10, -12], rk: [9, -2], lk: [-9, -2], racket: 90 }),
  ],
};

export const FW = 88, FH = 88, FOOT = 74;

/** 한 프레임을 도트 격자로 굽는다. mirror: 상대(마주 보는 사람)는 라켓 손이 화면 왼쪽에 온다 */
export function figure(key, pose, face = null, u = 1) {
  const [who, wearTop, band, rubber, hair] = key.split(':'), K = { ...LOOK[who], ...OUTFIT[wearTop] }, z = K.scale * u, cx = FW * u / 2, FT = FOOT * u, W = K.wide ?? 1;
  const at = ([x, y], r) => [cx + x * z, FT + y * z, r * z];
  const g = new Grid(FW * u, FH * u); g.u = u > 1; // 2배일 때 옷의 무늬는 2×2 로 찍는다
  const dot = g.set.bind(g); if (g.u) g.set = (x, y, k) => { x = Math.round(x); y = Math.round(y); for (let i = 0; i < 4; i++) { const X = x + (i & 1), Y = y + (i >> 1), o = g.get(X, Y); if (o !== '.') dot(X, Y, i === 3 ? mix(k, '#22143c', 0.22) : k); } };
  const D = (n) => n * u;
  if (g.u) return figureHD(g, key, pose, face, u, K);
  const c = pose.chest, h = pose.hip, tilt = (c[0] - h[0]) * 0.25;
  const shR = [c[0] + pose.rs * W, c[1] - 1 + tilt], shL = [c[0] - pose.rs * W, c[1] - 1 - tilt];
  const leg = (kn, ft, side) => {
    const hp = [h[0] + side * 3.6 * W, h[1]];
    if (K.skinLeg) { limb(g, [at(hp, 4.4), at(kn, 3), at([ft[0], ft[1] - 3], 2.4)], 'skin'); limb(g, [at([ft[0], ft[1] - 5], 2.4), at([ft[0], ft[1] - 3], 2.4)], 'sock'); limb(g, [at(hp, 5), at([(hp[0] + kn[0]) / 2, (hp[1] + kn[1]) / 2], 5)], K.legs); } else limb(g, [at(hp, 4.8), at(kn, 3.9), at([ft[0], ft[1] - 3.5], 3.1)], K.legs);
    limb(g, [at([ft[0] - 0.6, ft[1] - 1.4], 2.7), at([ft[0] + side * 2.2, ft[1] - 1], 2.4)], K.shoe);
  };
  const arm = (sh, el, ha, side) => {
    if (side > 0) {
      const a = (pose.racket * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)];
      const bx = [ha[0] + u[0] * 7.5, ha[1] + u[1] * 7.5];
      limb(g, [at(ha, 1.1), at([ha[0] + u[0] * 4, ha[1] + u[1] * 4], 1.1)], 'brown');
      limb(g, [at(bx, 5), at([bx[0] + u[0] * 1.6, bx[1] + u[1] * 1.6], 5)], rubber ? 'gold' : 'rubber');
      const [px, py] = at(bx, 1).map(Math.round); g.set(px - D(2), py - D(2), rubber ? 'w' : 'q'); g.set(px - D(1), py - D(3), rubber ? 'w' : 'q');
    }
    limb(g, [at(el, 2.5), at(ha, 2.2)], K.skinLeg ? 'skin' : K.sleeve);
    limb(g, [at(sh, 3.6), at(el, 3)], K.sleeve);
    limb(g, [at(ha, 2.3), at([ha[0], ha[1] + 0.5], 2.3)], 'skin');
  };
  const near = K.back;
  if (K.tail) limb(g, [at([pose.head[0] + 5, pose.head[1] - 4], 3.4), at([pose.head[0] + 12, pose.head[1] - 1], 3), at([pose.head[0] + 13, pose.head[1] + 7], 1.6)], hair === 'grey' ? 'hood' : hair || 'black');
  if (near) { arm(shR, pose.re, pose.rh, 1); arm(shL, pose.le, pose.lh, -1); }
  leg(pose.lk, pose.lf, -1); leg(pose.rk, pose.rf, 1);
  limb(g, [at([c[0], c[1] + 0.5], 7.6 * W), at([(c[0] + h[0]) / 2, (c[1] + h[1]) / 2], 7 * W), at([h[0], h[1] - 1.5], 6.6 * W)], K.top);
  // 옷 디테일
  const mid = at([c[0], c[1]], 1), dx = Math.round(mid[0]), dy = Math.round(mid[1]);
  if (who === 'minku') { limb(g, [at([c[0] - 4, c[1] - 5], 3.1), at([c[0] + 4, c[1] - 5], 3.1)], K.top); for (let i = -3; i <= 3; i++) g.set(dx + D(0 + i), dy + D(0 + 4 + (Math.abs(i) === 3 ? 0 : 0)), 'g'); }
  if (who === 'sunja') { for (let i = -5; i < 13; i++) g.set(dx, dy + D(0 + i), i % 3 ? 'P' : 'y'); g.set(dx + D(0 - 4), dy + D(0 + 1), 'q'); g.set(dx + D(0 - 5), dy + D(0 + 2), 'q'); g.set(dx + D(0 - 4), dy + D(0 + 2), 'y'); g.set(dx + D(0 - 3), dy + D(0 + 2), 'q'); g.set(dx + D(0 - 4), dy + D(0 + 3), 'q'); }
  if (who === 'haneul') { for (let i = -5; i <= 5; i++) { g.set(dx + D(0 + i), dy + D(0 + 2), 'w'); g.set(dx + D(0 + i), dy + D(0 + 3), 'v'); } g.set(dx + D(0 - 1), dy + D(0 - 6), 's'); g.set(dx, dy + D(0 - 6), 's'); g.set(dx + D(0 + 1), dy + D(0 - 6), 's'); g.set(dx, dy + D(0 - 5), 's'); }
  if (who === 'docheol') { for (let i = -7; i < 13; i++) g.set(dx, dy + D(0 + i), i % 2 ? 'w' : 'l'); for (const e of [-5, 5]) for (let i = -3; i < 11; i++) g.set(dx + D(0 + e), dy + D(0 + i), 'w'); g.set(dx + D(0 - 1), dy + D(0 + 1), 'y'); g.set(dx + D(0 - 1), dy + D(0 + 2), 'O'); g.set(dx + D(0 - 2), dy + D(0 + 2), 'y'); }
  if (who === 'yuna') { /* 라이벌은 뒤집혀 그려지므로 숫자 2를 거꾸로 찍는다 */ ['www', 'w..', 'www', '..w', 'www'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'w') g.set(dx + D(0 - 1 + i), dy + D(0 + j - 1), 'w'); })); for (let i = -4; i <= 4; i++) g.set(dx + D(0 + i), dy + D(0 + 7), 'P'); }
  if (who === 'xeno') { for (let i = -6; i < 12; i++) { g.set(dx, dy + D(0 + i), 'y'); if (i > -4) { g.set(dx + D(0 - 5), dy + D(0 + i), 'o'); g.set(dx + D(0 + 5), dy + D(0 + i), 'o'); } } for (let i = -5; i <= 5; i++) g.set(dx + D(0 + i), dy + D(0 + 11), 'k'); g.set(dx, dy + D(0 + 11), 'y'); g.set(dx + D(0 + 3), dy, 'y'); g.set(dx + D(0 + 2), dy + D(0 + 1), 'y'); g.set(dx + D(0 + 3), dy + D(0 + 1), 'O'); g.set(dx + D(0 + 4), dy + D(0 + 1), 'y'); g.set(dx + D(0 + 3), dy + D(0 + 2), 'y'); }
  if (!near) { arm(shR, pose.re, pose.rh, 1); arm(shL, pose.le, pose.lh, -1); }
  const H = HEADS[who], hx = Math.round(cx + pose.head[0] * z - H[0].length * u / 2), hy = Math.round(FT + pose.head[1] * z - D(8));
  const gold = { r: 'y', R: 'o', O: 'c' }, rows = H.map((r) => [...r].map((ch) => (band && gold[ch]) || (hair && HAIR[hair][HAIR_OF[who].indexOf(ch)]) || ch));
  for (const [x, y, t] of FACES[who]?.[face] ?? []) [...t].forEach((ch, i) => { rows[y][x + i] = ch; });
  stamp(g, rows.map((r) => r.join('')), hx, hy);
  if (who === 'minku') { const s = pose.head[0] > 2 ? -1 : 1; [[0, 0], [1, 1], [2, 1], [3, 2], [1, 2], [2, 3], [2, 4]].forEach(([x, y], i) => (g.u ? (x, y, k) => { for (let i = 0; i < 4; i++) dot(x + (i & 1), y + (i >> 1), k); } : dot)(hx + D((s > 0 ? 16 : 0) + s * x), hy + D(8 + y), i % 2 ? (band ? 'o' : 'R') : band ? 'y' : 'r')); }
  if (pose.ballHand) { const [bx, by] = at([pose.lh[0], pose.lh[1] - 4], 1); limb(g, [[bx, by, 1.8], [bx, by + 0.1, 1.8]], 'red'); g.set(bx, by, 'O'); }
  g.outline('k');
  return g;
}

/** 머리 글자판: 머리띠와 머리색, 표정을 입힌다 */
function headRows(who, band, hair, face) {
  const gold = { r: 'y', R: 'o', O: 'c' }, rows = HEADS[who].map((r) => [...r].map((ch) => (band && gold[ch]) || (hair && HAIR[hair][HAIR_OF[who].indexOf(ch)]) || ch));
  for (const [x, y, t] of FACES[who]?.[face] ?? []) [...t].forEach((ch, i) => { rows[y][x + i] = ch; }); return rows.map((r) => r.join(''));
}
/** 2배 도트 인물. 몸은 body.js, 머리는 위의 글자판 */
const TALL = 1.05;
function figureHD(g, key, pose, face, u, K) {
  const [who, , band, rubber, hair, kid] = key.split(':'), hu = kid ? 1 : u, z = K.scale * u * (kid ? 0.54 : 1), // 관원 아이: 몸은 절반, 머리는 1배 도트
     cx = FW * u / 2, FT = FOOT * u, at = ([x, y], r) => [cx + x * z, FT + y * z * TALL, r * z];
  const B = makeBody({ g, z, at, MAT, ramp, mix, PAL }), [X, Y] = pose.head, tailMat = hair === 'grey' ? 'hood' : hair || 'black';
  if (K.tail) B.band([[X + 4, Y - 5, 2.2], [X + 9.5, Y - 5.6, 3.1], [X + 13, Y - 1, 3.2], [X + 13.4, Y + 5, 2.2], [X + 11.6, Y + 9.4, 0.5]], tailMat, { round: true, paint: (a, s) => (Math.abs(((s * 0.9 + 20) % 1) - 0.5) < 0.16 ? 0.4 : a < 2.2 && a > 1 ? 'blue' : 0) });
  drawBody(B, who, K, pose, rubber);
  const H = headRows(who, band, hair, face); if (who === 'minku') H.splice(11, 4, 'sSnnNNnnNNNnnNnSS', '.SnNnnNnnNnnNnnS.', '...nnNnnnNnnn....', '....n.nnn.nn.....'); // 목덜미가 턱처럼 보이지 않게 머리카락으로 덮는다
  const hx = Math.round(cx + X * z - H[0].length * hu / 2), hy = Math.round(FT + Y * z * TALL - 8 * hu); stamp(g, H, hx, hy, 'k', false, !kid);
  if (who === 'minku') { const s = X > 2 ? -1 : 1, x = (hx + (s > 0 ? 16 : 0) * u - cx) / z, y = (hy + 8.5 * u - FT) / z / TALL, w = Math.sin((pose.rh[0] + pose.chest[0]) * 0.7) * 0.8; for (const [dx, dy] of [[3.6, 1.2 + w], [2.6, 3.8 + w]]) B.band([[x, y, 0.8], [x + s * dx * 0.55, y + dy * 0.35, 0.95], [x + s * dx, y + dy, 0.75]], band ? 'gold' : 'red', { li: dy > 3 ? -0.3 : 0.1 }); }
  if (pose.ballHand) { const [bx, by] = [pose.lh[0], pose.lh[1] - 3.6]; B.band([[bx, by, 1.8], [bx, by + 0.1, 1.8]], 'orange', { round: true }); }
  g.outline('k'); return g;
}
