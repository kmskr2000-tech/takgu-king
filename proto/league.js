// 동네 단체 리그: 화면과 분리된 규칙. 상대가 한 명씩 나오고, 그때마다 우리 셋 중 누가 받을지 고른다.
// 내 경기만 직접 치고, 나머지는 미리 보이는 구질 상성으로 갈린다. 운은 "반반"에만 있고 시즌 시드로 고정된다.
import { RIVALS, rngOf } from './sim.js?v=13';

export const STYLE = { cut: '커트', fast: '속공', tempo: '변박', read: '읽기', mirror: '거울' };
export const BEATS = { cut: 'fast', fast: 'tempo', tempo: 'read', read: 'cut' };
const BASE = { cut: 'sunja', fast: 'haneul', tempo: 'docheol', read: 'yuna', mirror: 'xeno' };
export const MATES = { sunja: { name: '오순자', style: 'cut' }, haneul: { name: '차하늘', style: 'fast' } };
const P = (id, name, style, hair, cap = false) => ({ id, name, style, hair, cap });
export const TEAMS = [
  { name: '새마을 탁구장', short: '새마을', c: 'r' },
  { name: '은하수 탁구교실', short: '은하수', c: 'y', cloth: 'yellow', say: '셋이 다 다르다. 주장은 변박.', men: [P('g1', '문별', 'fast', 'brown'), P('g2', '정은하', 'cut', 'red'), P('g3', '강유성', 'tempo', 'brown', true)] },
  { name: '중앙시장 상인회', short: '시장', c: 'm', cloth: 'green', say: '깎고 또 깎는다. 하나는 읽는다.', men: [P('m1', '최영배', 'cut', 'black'), P('m2', '김계산', 'read', 'black'), P('m3', '박말자', 'cut', 'grey', true)] },
  { name: '시청 동호회', short: '시청', c: 'l', cloth: 'grey', say: '주장이 노트를 들고 다닌다.', men: [P('c1', '이과장', 'cut', 'black'), P('c2', '조주임', 'tempo', 'grey'), P('c3', '한국장', 'read', 'grey', true)] },
  { name: '한빛 실업 2군', short: '한빛', c: 'O', cloth: 'orange', say: '주장의 거울은 상성이 없다.', men: [P('h1', '오지훈', 'fast', 'gold'), P('h2', '류강', 'read', 'gold'), P('h3', '백도현', 'mirror', 'black', true)] },
];
// 네 주에 우리 연결전 하나씩. 둘째 주에는 우리가 쉬는 날의 경기까지 함께 붙는다
const WEEKS = [[[0, 1], [2, 3]], [[0, 2], [1, 4], [1, 2], [3, 4]], [[0, 3], [2, 4]], [[0, 4], [1, 3]]];
export const LAST = WEEKS.length;
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 첫 시즌은 쉬운 팀부터, 다음 시즌부터는 만나는 순서가 바뀐다 */
export const newSeason = (seed, no = 1) => ({ seed, no, ids: no > 1 ? shuffle([1, 2, 3, 4], rngOf(seed)) : [1, 2, 3, 4], week: 0, pts: [0, 0, 0, 0, 0], h2h: {}, tie: null, last: null, done: 0 });
const pairs = (L) => WEEKS[L.week].map((p) => p.map((i) => (i ? L.ids[i - 1] : 0)));
export const foeOf = (L) => pairs(L)[0][1];
export const manOf = (team, id) => TEAMS[team].men.find((p) => p.id === id);
const worth = (p) => (p.cap ? 2 : 1);

/** a 가 b 를 만났을 때: 'win' | 'lose' | 'even' */
export const foresee = (a, b) => (BEATS[a] === b ? 'win' : BEATS[b] === a ? 'lose' : 'even');
export function beginTie(L) { const foe = foeOf(L); L.tie = { foe, men: shuffle(TEAMS[foe].men.map((p) => p.id), rngOf(L.seed + L.week * 131 + foe)), bench: ['me', ...Object.keys(MATES)], res: [], us: 0, them: 0, who: null, score: null }; }
/** 지금 나온 상대. 그 뒤에 누가 어떤 순서로 나올지는 모르고, 누가 남았는지만 안다 */
export const nowMan = (L) => manOf(L.tie.foe, L.tie.men[L.tie.res.length]);
export const restMen = (L) => TEAMS[L.tie.foe].men.filter((p) => L.tie.men.indexOf(p.id) > L.tie.res.length);
export function mateWins(L, who) { const f = foresee(MATES[who].style, nowMan(L).style); return f === 'even' ? rngOf(L.seed * 3 + L.week * 977 + L.tie.res.length * 31 + (who === 'sunja' ? 7 : 0))() < 0.5 : f === 'win'; }
/** 내가 직접 칠 상대의 경기 설정. 주장은 원판, 나머지는 자세가 조금 약하다 */
export function matchFor(team, p) {
  const rival = BASE[p.style], R = RIVALS[rival];
  return { rival, look: `${rival}:${TEAMS[team].cloth}:::${p.hair}`, tune: { name: p.name, title: `${TEAMS[team].short} ${p.cap ? '주장' : STYLE[p.style]}`, ...(p.cap ? {} : { poise: R.poise - 20 }) } };
}
const book = (L, a, b, x, y) => { if (x > y) L.pts[a] += 3; else if (x < y) L.pts[b] += 3; else { L.pts[a] += 1; L.pts[b] += 1; } L.h2h[`${a}${b}`] = x - y; L.h2h[`${b}${a}`] = y - x; };
/** 한 경기의 결과를 적는다. 주장을 이기면 2점. 세 경기가 끝나면 다른 팀 결과까지 더하고 주를 넘긴다 */
export function record(L, won) {
  const t = L.tie, p = nowMan(L); t.res.push({ p: p.id, who: t.who, won }); if (won) t.us += worth(p); else t.them += worth(p);
  t.bench = t.bench.filter((x) => x !== t.who); t.who = null; t.score = null; if (t.res.length < 3) return false;
  const out = [[0, t.foe, t.us, t.them]]; book(L, 0, t.foe, t.us, t.them);
  pairs(L).slice(1).forEach(([a, b], n) => {
    const r = rngOf(L.seed + L.week * 53 + n * 17 + a * 5 + b), A = shuffle(TEAMS[a].men, r), B = shuffle(TEAMS[b].men, r); let x = 0, y = 0;
    A.forEach((m, i) => { const f = foresee(m.style, B[i].style), w = f === 'even' ? r() < 0.5 : f === 'win', k = Math.max(worth(m), worth(B[i])); if (w) x += k; else y += k; });
    book(L, a, b, x, y); out.push([a, b, x, y]);
  });
  L.last = { week: L.week, out, res: t.res, foe: t.foe, us: t.us, them: t.them }; L.tie = null; L.week += 1; if (L.week >= LAST) L.done = rank(L).indexOf(0) + 1;
  return true;
}
/** 순위: 승점, 맞대결, 그래도 같으면 우리가 아래 */
export const rank = (L) => [0, 1, 2, 3, 4].sort((a, b) => L.pts[b] - L.pts[a] || (L.h2h[`${b}${a}`] ?? 0) - (L.h2h[`${a}${b}`] ?? 0) || (a === 0 ? 1 : b === 0 ? -1 : a - b));
