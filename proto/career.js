// 커리어: 부마다 리그 한 시즌, 4위 안이면 대회 세 판, 우승하면 윗부. 화면과 분리된 규칙. docs/career-design.md
import { rngOf } from './sim.js?v=37';
import { DIVS, FOES, powerOf } from './foes.js?v=37';

export const CUT = 4, ROUNDS = ['8강', '4강', '결승'], ME = 'me';
export const BALLS = (rank, no = 1, div = 0) => Math.min(3, ((div > 2 ? { 1: 2 } : { 1: 3, 2: 2 })[rank] ?? 1) + (no > 2 ? 1 : 0)); // 리그 순위가 대회의 공(목숨) 수다. 세 번째 시즌부터는 하나를 더 준다. 위의 두 부는 1위만 둘이다
const ofDiv = (d) => Object.values(FOES).filter((f) => f.div === d && !f.rival);
/** 우승한 부에서 제노가 찾아와 치는 시범전: 부 → [몇 점 먼저, 상한] */
export const SHOW = { 0: [3, 4], 2: [5, 6] };
/** 끼울 수 있는 응용기: 하나, 구청장배에서 이기면 둘, 전국 선수권에서 이기면 셋 */
export const slotsOf = (hung) => 1 + (hung.includes('sunja') ? 1 : 0) + (hung.includes('docheol') ? 1 : 0);
export const TOP = DIVS.length - 1;
const beaten = (C, id) => (C.book[id]?.w ?? 0) > 0;
/** 아랫부에서 같이 올라온 조연: 아직 못 이겨 본 사람이 먼저다 */
function risen(C) { const L = ofDiv(C.div - 1).filter((f) => f.cast && f.gives); return (L.find((f) => !beaten(C, f.id)) ?? L[0])?.id; }
/** 그 시즌의 상대. 라켓을 건 라이벌은 다 같이 올라온다. 방어 시즌에는 제노까지 다섯과, 아직 못 이겨 본 사람이 돌아온다 */
function crew(C) {
  const d = C.div, own = ofDiv(d).filter((f) => !f.bench).map((f) => f.id); if (!d) return own; const up = DIVS.slice(0, d).map((D) => D.host);
  if (!C.title) return [...up, risen(C), ...own]; const all = Object.keys(FOES).filter((id) => !FOES[id].rival), r = rngOf(C.seed + C.years * 31), mix = (L) => L.map((id) => [r(), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return [...up, 'xeno', ...mix(all.filter((id) => !beaten(C, id))), ...mix(all.filter((id) => beaten(C, id) && FOES[id].div >= 3))].slice(0, 9);
}

export function newCareer(seed) { return { div: 0, no: 0, seed, phase: 'league', season: null, cup: null, cur: null, book: {}, trophies: [], show: [] }; }
const row = () => ({ w: 0, l: 0, log: [] });
/** 승급에 실패한 뒤의 시즌은 몇 판인가: 4위 밖이었으면 다섯 판, 대회에서 떨어졌으면 세 판만 치고 떨어진 그 라운드로 돌아간다 */
export const SHORT = 5, RETRY = 3;
/** 대회에서 떨어진 자리: 이미 이긴 라운드는 다시 안 친다. 대진도 그대로라 나를 떨어뜨린 사람과 다시 붙는다 */
export const backOf = (C) => (C.phase === 'miss' && C.cup?.out && !C.cup.def ? { i: C.cup.i, foes: cupIds(C) } : null);
/** 시즌을 연다. short: 승급에 실패한 뒤의 짧은 시즌. 진 상대, 새 얼굴, 상위권 순으로 채운다 */
export function openSeason(C, short = false) {
  const prev = C.season, back = backOf(C), all = ofDiv(C.div); short &&= !C.title; C.years = (C.years ?? C.no) + 1; C.no += 1; let ids = crew(C);
  if (short && prev) { const lost = prev.played.filter((p) => !p.won).map((p) => p.id), top = rank(prev).filter((id) => id !== ME); ids = [...new Set([...lost.slice(0, 3), ...all.filter((f) => f.bench).map((f) => f.id), ...lost, ...top, ...ids])].filter((id) => FOES[id] && (C.div || !FOES[id].rival)); let n = 0; ids = ids.filter((id) => !FOES[id].rival || ++n < 3).slice(0, back ? RETRY : SHORT); }
  C.season = { div: C.div, seed: (C.seed + C.no * 7919 + C.div * 104729) >>> 0, short, ids, rounds: ids.length, r: 0, rows: Object.fromEntries([ME, ...ids].map((id) => [id, row()])), met: {}, played: [], offer: [], last: null, before: null, ...(short && back ? { back } : {}) };
  C.phase = 'league'; C.cup = null; C.cur = null; offer(C); return C.season;
}
/** 지구에 온 지 몇 해째인가. 벽만 친 열 해 다음이 11년차, 한 시즌이 한 해다 */
export const yearOf = (C) => 10 + Math.max(1, C?.years ?? C?.no ?? 1);
export const formOf = (S, id) => { const l = S.rows[id].log.slice(-2); return l.length < 2 ? 0 : l.every(Boolean) ? 1 : l.some(Boolean) ? 0 : -1; };
const left = (S) => S.ids.filter((id) => !S.played.some((p) => p.id === id));
/** 게시판의 둘. 첫 시즌 첫 판은 쉬운 두 사람 */
function offer(C, skip = []) {
  const S = C.season, L = left(S); if (!C.div && C.no === 1 && S.r === 0) { S.offer = [...L].sort((a, b) => FOES[a].power - FOES[b].power).slice(0, 2); return; }
  const r = rngOf(S.seed + 131 * (S.r + 1) + (skip.length ? 57 : 0)), n = C.div > 2 ? 3 : 2, pool = !C.div && C.no === 1 && S.r < 3 ? L.filter((id) => FOES[id].power < 6) : L, out = []; if (skip.length) { const rest = pool.filter((id) => !skip.includes(id)); out.push(...rest.map((id) => [r(), id]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1])); } while (out.length < n && pool.length > out.length) { const id = pool[Math.floor(r() * pool.length)]; if (!out.includes(id)) out.push(id); } S.offer = out;
}
/** 커피 자판기: 시즌에 한 번, 게시판의 상대를 다시 뽑는다. 남은 사람이 더 없으면 못 한다 */
export const canRedraw = (C) => C.phase === 'league' && !C.cur && !C.season.redrawn && left(C.season).length > C.season.offer.length;
export function redraw(C) { if (!canRedraw(C)) return false; C.season.redrawn = true; offer(C, C.season.offer); return true; }
const key = (a, b) => `${a}>${b}`;
/** 순위: 이긴 수, 둘이 붙은 결과, 그래도 같으면 이름난 쪽이 위(나는 맨 아래) */
export function rank(S) { const pow = (id) => (id === ME ? 0 : powerOf(id, S.div)); return Object.keys(S.rows).sort((a, b) => S.rows[b].w - S.rows[a].w || S.rows[a].l - S.rows[b].l || (S.met[key(b, a)] ?? 0) - (S.met[key(a, b)] ?? 0) || pow(b) - pow(a)); }
export const place = (S) => rank(S).indexOf(ME) + 1;
function put(S, a, b, aWon) { S.rows[a][aWon ? 'w' : 'l'] += 1; S.rows[b][aWon ? 'l' : 'w'] += 1; S.rows[a].log.push(aWon); S.rows[b].log.push(!aWon); S.met[key(a, b)] = (S.met[key(a, b)] ?? 0) + (aWon ? 1 : 0); S.met[key(b, a)] = (S.met[key(b, a)] ?? 0) + (aWon ? 0 : 1); }
/** 고른 상대와 친다. 도중에 꺼도 그 판은 이어서 친다 */
export function choose(C, id, sharp = false) { if (!C.season.offer.includes(id)) return false; C.half ??= {}; for (const x of C.season.offer) if (x !== id && !FOES[x].rival) C.half[x] = Math.max(C.half[x] ?? 0, sharp ? 2 : 1); // 미룬 사람의 경기는 옆에서 본다. 접이식 의자(sharp)가 있으면 버릇을 다 적는다
  C.cur = { id, score: null }; return true; }
/** 리그 한 판의 결과. 남들도 한 판씩 치고 라운드가 넘어간다 */
export function record(C, won) {
  const S = C.season, id = C.cur.id, r = rngOf(S.seed + 977 * (S.r + 1)); S.before = place(S); S.old = rank(S); put(S, ME, id, won); S.played.push({ id, won });
  const rest = S.ids.filter((x) => x !== id); let best = null, low = 1e9; // 아직 안 만난 사람끼리 붙인다
  for (let k = 0; k < 24; k++) { const a = [...rest]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } let n = 0; for (let i = 0; i + 1 < a.length; i += 2) n += S.met[key(a[i], a[i + 1])] != null ? 1 : 0; if (n < low) { low = n; best = a; } }
  const out = []; for (let i = 0; i + 1 < best.length; i += 2) { const [a, b] = [best[i], best[i + 1]], p = 1 / (1 + Math.exp(-0.42 * (powerOf(a, S.div) - powerOf(b, S.div)) - 0.3 * (formOf(S, a) - formOf(S, b)))), w = r() < p; put(S, a, b, w); out.push(w ? [a, b] : [b, a]); }
  S.last = { id, won, out }; S.r += 1; C.cur = null; const now = place(S);
  if (S.r >= S.rounds) { S.end = now; const n = C.title ? 1 : BALLS(now, C.no, C.div); C.phase = C.title || now <= CUT ? 'cup' : 'miss'; if (C.phase === 'cup') C.cup = { balls: n, all: n, more: !C.title && C.no > 2, i: C.title ? 2 : S.back?.i ?? 0, rank: now, out: false, foes: S.back?.foes ?? cupLine(C), ...(C.title ? { def: true } : {}) }; else close(C, false); } else offer(C);
  return { from: S.before, to: now };
}
/** 남의 소식 두 줄까지: 순위가 바뀐 것, 연승, 이변 */
export function news(S) {
  const out = []; for (const id of S.ids) { const l = S.rows[id].log; let n = 0; while (n < l.length && l[l.length - 1 - n]) n++; if (n >= 3) out.push([n, `${FOES[id].name} ${n}연승.`]); }
  out.sort((a, b) => b[0] - a[0]); const up = S.last?.out.find(([w, l]) => powerOf(l, S.div) - powerOf(w, S.div) >= 2); return [out[0]?.[1], up && `${FOES[up[0]].name}, ${FOES[up[1]].name}에게 이겼다.`, !up && S.last?.out[0] && `${FOES[S.last.out[0][0]].name}, ${FOES[S.last.out[0][1]].name}에게 이겼다.`].filter(Boolean).slice(0, 2);
}
/** 대회의 세 상대: 윗부의 초청 선수, 윗부의 주인, 지난 우승자 */
export const cupFoes = (div) => [Object.values(FOES).find((f) => f.guest && f.div === div + 1)?.id ?? 'amara', DIVS[div + 1]?.host ?? 'yuna', DIVS[div].host];
/** 이번 대회의 대진. 세계 선수권의 4강은 리그에서 가장 높은 사람이다. 방어전은 한 판, 리그 1위가 온다 */
function cupLine(C) { const L = rank(C.season).filter((id) => id !== ME); if (C.title) return [null, null, L[0]]; const F = cupFoes(C.div); if (C.div === TOP) F[1] = L.find((id) => !F.includes(id)) ?? 'yuna'; return F; }
export const cupIds = (C) => C.cup.foes ?? cupFoes(C.div);
export const cupFoe = (C) => cupIds(C)[C.cup.i];
/** 진심으로 나오나: 윗부에 올라온 라이벌, 자기 대회 결승의 주인 */
export const isDeep = (C, id, final = false) => !!FOES[id].rival && (!!C.title || C.div > FOES[id].div || (final && C.div === FOES[id].div));
/** 방어 시즌마다 공이 5% 빨라진다(하한 0.8배) */
export const fastOf = (C) => (C.title ? Math.max(0.8, 0.95 ** C.title.n) : 1);
/** 한 해를 닫는다. 연말 보고가 이것을 읽는다 */
function close(C, won) { const S = C.season, R = S.rows[ME]; C.sum = { y: yearOf(C), div: C.div, end: S.end ?? place(S), w: R.w, l: R.l, won, cup: C.phase !== 'miss' || !!C.cup, def: !!C.title, n: C.title?.n ?? 0, top: rank(S).find((id) => id !== ME) }; }
export function beginCup(C) { C.cur ??= { id: cupFoe(C), score: null }; return C.cur; }
/** 대회 한 판의 결과: 'next' 다음 상대, 'again' 공을 내고 다시, 'out' 탈락, 'champ' 우승 */
export function recordCup(C, won) {
  const K = C.cup; C.cur = null; if (!won) { K.balls -= 1; if (K.balls > 0) return 'again'; K.out = true; C.phase = 'miss'; close(C, false); if (C.title) { C.lost = C.title.n; C.title = null; } return 'out'; }
  if (K.i < 2) { K.i += 1; return 'next'; } C.phase = 'champ'; if (K.def) C.title.n += 1; else C.trophies.push({ div: C.div, no: C.no }); return 'champ';
}
/** 우승한 해를 닫고 윗부로. 세계 챔피언이 되면 방어 시즌이다 */
export function promote(C) { close(C, true); if (SHOW[C.div] && !C.show.includes(C.div)) C.show.push(C.div); if (C.div < TOP) { C.div += 1; C.no = 0; } else C.title ??= { n: 0 }; C.season = null; openSeason(C); return true; }
/** 시 리그가 없던 때의 저장: 구청장배를 이미 우승했으면 시 리그로 올린다 */
export function thaw(C) { if (!C || C.div || !C.trophies.some((t) => t.div === 0) || C.phase === 'champ') return false; const y = C.told === yearOf(C); C.season.end ??= place(C.season); C.phase = 'soon'; promote(C); if (y) C.told = C.sum.y; return true; }

/** 수첩: 만난 상대마다 이긴 수, 진 수. deep: 진심일 때 이긴 수(d). 처음 이겼으면 true */
export function note(C, id, won, deep = false) { const b = (C.book[id] ??= { w: 0, l: 0 }), first = won && !b.w; b[won ? 'w' : 'l'] += 1; if (won && deep) b.d = (b.d ?? 0) + 1; return first; }
/** 버릇을 얼마나 아나: 0 모른다, 1 반쯤(미뤄 두고 옆에서 봤거나 한 번 졌다), 2 다 안다(이겼거나 두 번 졌다). 라이벌은 진심일 때 두 번 이겨야 다 안다 */
export function known(C, id) { const b = C?.book[id]; if (FOES[id].rival) return !b ? 0 : (b.d ?? 0) >= (id === 'xeno' ? 1 : 2) ? 2 : 1; return b?.w || b?.l > 1 ? 2 : C?.half?.[id] ?? (b ? 1 : 0); }
