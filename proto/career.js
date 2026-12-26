// 커리어: 부마다 리그 한 시즌, 4위 안이면 대회 세 판, 우승하면 윗부. 화면과 분리된 규칙. docs/career-design.md
import { rngOf } from './sim.js?v=25';
import { DIVS, FOES } from './foes.js?v=25';

export const CUT = 4, ROUNDS = ['8강', '4강', '결승'], ME = 'me';
export const BALLS = (rank, no = 1) => Math.min(3, ({ 1: 3, 2: 2 }[rank] ?? 1) + (no > 2 ? 1 : 0)); // 리그 순위가 대회의 공(목숨) 수다. 세 번째 시즌부터는 하나를 더 준다
const ofDiv = (d) => Object.values(FOES).filter((f) => f.div === d && !f.guest && !f.rival);
/** 만들어 둔 부. 여기까지만 올라간다 */
export const READY = 1;

export function newCareer(seed) { return { div: 0, no: 0, seed, phase: 'league', season: null, cup: null, cur: null, book: {}, trophies: [], show: [] }; }
const row = () => ({ w: 0, l: 0, log: [] });
/** 시즌을 연다. short: 승급에 실패한 뒤의 다섯 판짜리. 진 상대, 새 얼굴, 상위권 순으로 채운다 */
export function openSeason(C, short = false) {
  const prev = C.season, all = ofDiv(C.div); C.years = (C.years ?? C.no) + 1; C.no += 1; let ids = all.filter((f) => !f.bench).map((f) => f.id);
  if (short && prev) { const lost = prev.played.filter((p) => !p.won).map((p) => p.id), top = rank(prev).filter((id) => id !== ME); ids = [...new Set([...lost.slice(0, 3), ...all.filter((f) => f.bench).map((f) => f.id), ...lost, ...top, ...ids])].filter((id) => FOES[id] && !FOES[id].rival).slice(0, 5); }
  C.season = { seed: (C.seed + C.no * 7919) >>> 0, short, ids, rounds: ids.length, r: 0, rows: Object.fromEntries([ME, ...ids].map((id) => [id, row()])), met: {}, played: [], offer: [], last: null, before: null };
  C.phase = 'league'; C.cup = null; C.cur = null; offer(C); return C.season;
}
/** 지구에 온 지 몇 해째인가. 벽만 친 열 해 다음이 11년차, 한 시즌이 한 해다 */
export const yearOf = (C) => 10 + Math.max(1, C?.years ?? C?.no ?? 1);
export const formOf = (S, id) => { const l = S.rows[id].log.slice(-2); return l.length < 2 ? 0 : l.every(Boolean) ? 1 : l.some(Boolean) ? 0 : -1; };
const left = (S) => S.ids.filter((id) => !S.played.some((p) => p.id === id));
/** 게시판의 둘. 첫 시즌 첫 판은 쉬운 두 사람 */
function offer(C) {
  const S = C.season, L = left(S); if (C.no === 1 && S.r === 0) { S.offer = [...L].sort((a, b) => FOES[a].power - FOES[b].power).slice(0, 2); return; }
  const r = rngOf(S.seed + 131 * (S.r + 1)), pool = C.no === 1 && S.r < 3 ? L.filter((id) => FOES[id].power < 6) : L, out = []; while (out.length < 2 && pool.length > out.length) { const id = pool[Math.floor(r() * pool.length)]; if (!out.includes(id)) out.push(id); } S.offer = out;
}
const key = (a, b) => `${a}>${b}`;
/** 순위: 이긴 수, 둘이 붙은 결과, 그래도 같으면 이름난 쪽이 위(나는 맨 아래) */
export function rank(S) { const pow = (id) => (id === ME ? 0 : FOES[id].power); return Object.keys(S.rows).sort((a, b) => S.rows[b].w - S.rows[a].w || S.rows[a].l - S.rows[b].l || (S.met[key(b, a)] ?? 0) - (S.met[key(a, b)] ?? 0) || pow(b) - pow(a)); }
export const place = (S) => rank(S).indexOf(ME) + 1;
function put(S, a, b, aWon) { S.rows[a][aWon ? 'w' : 'l'] += 1; S.rows[b][aWon ? 'l' : 'w'] += 1; S.rows[a].log.push(aWon); S.rows[b].log.push(!aWon); S.met[key(a, b)] = (S.met[key(a, b)] ?? 0) + (aWon ? 1 : 0); S.met[key(b, a)] = (S.met[key(b, a)] ?? 0) + (aWon ? 0 : 1); }
/** 고른 상대와 친다. 도중에 꺼도 그 판은 이어서 친다 */
export function choose(C, id) { if (!C.season.offer.includes(id)) return false; C.cur = { id, score: null }; return true; }
/** 리그 한 판의 결과. 남들도 한 판씩 치고 라운드가 넘어간다 */
export function record(C, won) {
  const S = C.season, id = C.cur.id, r = rngOf(S.seed + 977 * (S.r + 1)); S.before = place(S); S.old = rank(S); put(S, ME, id, won); S.played.push({ id, won });
  const rest = S.ids.filter((x) => x !== id); let best = null, low = 1e9; // 아직 안 만난 사람끼리 붙인다
  for (let k = 0; k < 24; k++) { const a = [...rest]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } let n = 0; for (let i = 0; i + 1 < a.length; i += 2) n += S.met[key(a[i], a[i + 1])] != null ? 1 : 0; if (n < low) { low = n; best = a; } }
  const out = []; for (let i = 0; i + 1 < best.length; i += 2) { const [a, b] = [best[i], best[i + 1]], p = 1 / (1 + Math.exp(-0.42 * (FOES[a].power - FOES[b].power) - 0.3 * (formOf(S, a) - formOf(S, b)))), w = r() < p; put(S, a, b, w); out.push(w ? [a, b] : [b, a]); }
  S.last = { id, won, out }; S.r += 1; C.cur = null; const now = place(S);
  if (S.r >= S.rounds) { S.end = now; C.phase = now <= CUT ? 'cup' : 'miss'; if (now <= CUT) C.cup = { balls: BALLS(now, C.no), all: BALLS(now, C.no), more: C.no > 2, i: 0, rank: now, out: false }; } else offer(C);
  return { from: S.before, to: now };
}
/** 남의 소식 두 줄까지: 순위가 바뀐 것, 연승, 이변 */
export function news(S) {
  const out = []; for (const id of S.ids) { const l = S.rows[id].log; let n = 0; while (n < l.length && l[l.length - 1 - n]) n++; if (n >= 3) out.push([n, `${FOES[id].name} ${n}연승.`]); }
  out.sort((a, b) => b[0] - a[0]); const up = S.last?.out.find(([w, l]) => FOES[l].power - FOES[w].power >= 2); return [out[0]?.[1], up && `${FOES[up[0]].name}, ${FOES[up[1]].name}에게 이겼다.`, !up && S.last?.out[0] && `${FOES[S.last.out[0][0]].name}, ${FOES[S.last.out[0][1]].name}에게 이겼다.`].filter(Boolean).slice(0, 2);
}
/** 대회의 세 상대: 윗부의 초청 선수, 윗부의 주인, 지난 우승자 */
export const cupFoes = (div) => [Object.values(FOES).find((f) => f.guest && f.div === div + 1)?.id ?? 'han', DIVS[div + 1]?.host ?? 'xeno', DIVS[div].host];
export const cupFoe = (C) => cupFoes(C.div)[C.cup.i];
export function beginCup(C) { C.cur ??= { id: cupFoe(C), score: null }; return C.cur; }
/** 대회 한 판의 결과: 'next' 다음 상대, 'again' 공을 내고 다시, 'out' 탈락, 'champ' 우승 */
export function recordCup(C, won) {
  const K = C.cup; C.cur = null; if (!won) { K.balls -= 1; if (K.balls > 0) return 'again'; K.out = true; C.phase = 'miss'; return 'out'; }
  if (K.i < 2) { K.i += 1; return 'next'; } C.phase = 'champ'; C.trophies.push({ div: C.div, no: C.no }); return 'champ';
}
/** 시범전까지 마치고 윗부로. 아직 안 만든 부면 여기서 멈춘다 */
export function promote(C) { C.show.push(C.div); if (C.div + 1 >= READY) { C.phase = 'soon'; return false; } C.div += 1; C.no = 0; C.season = null; openSeason(C); return true; }

/** 수첩: 만난 상대마다 이긴 수, 진 수. 처음 이겼으면 true */
export function note(C, id, won) { const b = (C.book[id] ??= { w: 0, l: 0 }), first = won && !b.w; b[won ? 'w' : 'l'] += 1; return first; }
