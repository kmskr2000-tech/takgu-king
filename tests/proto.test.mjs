import test from 'node:test';
import assert from 'node:assert/strict';
import { kingRun, playBot, series } from '../proto/bot.js';
import { createMatch, LANES, matchOf } from '../proto/sim.js';
import { kingMatch, NIGHTS, RIVALS, SERIOUS, stageOf } from '../proto/sim.js';
import { nightRun } from '../proto/bot.js';
import { FW, FH, FOOT, PAL, POSES, figure } from '../proto/sprites.js';
import * as LG from '../proto/league.js';

const N = 200, MID = { sigma: 0.075, posErr: 8, slip: 0.15, react: 0.28 };
test('같은 시드와 입력이면 같은 경기', () => {
  const a = playBot({ rival: 'sunja', seed: 7 }), b = playBot({ rival: 'sunja', seed: 7 });
  assert.deepEqual([a.score, a.t, a.rallyHits], [b.score, b.t, b.rallyHits]);
});
test('가만히 있으면 0:7, 1분 안에 끝난다', () => { const m = playBot({ rival: 'sunja', seed: 1, idle: true }); assert.deepEqual(m.score, { me: 0, opp: 7 }); assert.ok(m.t < 60, `${m.t}`); });
test('정확하면 이기고 서툴면 진다', () => {
  assert.ok(series(N, { rival: 'sunja', sigma: 0, slip: 0, posErr: 0 }).win >= 0.95);
  assert.ok(series(N, { rival: 'sunja', sigma: 0.095, posErr: 8, aim: false }).win <= 0.2);
});
test('중간 실력은 오순자와 반반, 한 판 2~4분', () => { const r = series(N, { rival: 'sunja', ...MID }); assert.ok(r.win >= 0.3 && r.win <= 0.7, `승률 ${r.win}`); assert.ok(r.time >= 80 && r.time <= 240, `${r.time}s`); assert.ok(r.reach, '받을 수 없는 공이 있다'); });
test('차하늘은 베낀 커트가 열쇠다', () => {
  const o = { rival: 'haneul', sigma: 0.07, posErr: 8, slip: 0.15, react: 0.28 };
  const no = series(N, o), cut = series(N, { ...o, useCut: true, techs: ['cut'] });
  assert.ok(no.win <= 0.25, `커트 없이 ${no.win}`); assert.ok(cut.win >= 0.5, `커트로 ${cut.win}`); assert.ok(no.reach && cut.reach);
});
test('조준은 세 칸, 상성은 커트와 드라이브', () => {
  for (const lane of [0, 1, 2]) { // 튕긴 방향이 곧 떨어질 곳이다. 서 있는 자리와 무관하다
    const m = createMatch({ rival: 'wall', first: 'opp', to: 99, cap: 99 }); while (m.phase !== 'in') m.step({});
    while (m.ball.t < m.ball.T) m.step({ held: true, target: m.ball.x1 + 10 });
    m.step({ release: 'wall', lane }); assert.equal(m.ball.x1, LANES[lane]);
  }
  const s = createMatch({ rival: 'haneul', first: 'opp', seed: 2 }); while (!s.points) s.step({ held: true });
  assert.equal(s.score.opp, 1); assert.equal(s.heroX, 50, '직접 움직이지 않으면 민구는 서 있다');
  const f = createMatch({ rival: 'wall', first: 'opp', to: 99, cap: 99 }); while (f.phase !== 'in') f.step({});
  while (f.ball.t < f.ball.T) f.step({ held: true, target: f.ball.x1 }); const from = f.heroX; f.heroX += 25;
  f.step({ release: 'wall', lane: 2, fromX: from }); assert.equal(f.phase, 'out', '튕기는 손놀림에 민구가 딸려가도 맞는다');
  assert.deepEqual([matchOf('drive', 'cut'), matchOf('cut', 'drive'), matchOf('cut', 'cut'), matchOf('drive', 'drive'), matchOf('wall', 'cut'), matchOf('cut', 'push')], ['strong', 'strong', 'weak', 'weak', 'even', 'even']);
  const o = { rival: 'sunja', ...MID }; assert.ok(series(N, { ...o, useDrive: true, techs: ['drive'] }).time < series(N, o).time, '드라이브를 배워 오면 오순자전이 빨리 끝난다');
});
test('빈 곳으로 보내면 가운데로만 칠 때보다 훨씬 유리하다', () => {
  const o = { rival: 'sunja', sigma: 0.08, posErr: 5, slip: 0.15, react: 0.28 };
  const a = series(N, o).win, c = series(N, { ...o, aim: false }).win; assert.ok(a >= c + 0.2, `${a} 대 ${c}`);
});
test('랠리가 늘어지지 않는다: 내 타구 평균 6번, 열에 아홉은 8번 안에 끝난다', () => {
  const h = []; for (let i = 1; i <= N; i++) h.push(...playBot({ rival: 'sunja', ...MID, seed: i }).rallyHits);
  h.sort((a, b) => a - b); assert.ok(h.reduce((a, b) => a + b) / h.length <= 6); assert.ok(h[Math.floor(h.length * 0.9)] <= 8, `${h[Math.floor(h.length * 0.9)]}`);
});
const ALL = { useCut: true, useDrive: true };
test('뒤의 세 라이벌: 배운 기술로 중간 실력이 해볼 만하고, 서툴면 지고, 정확하면 이긴다', () => {
  for (const [rival, techs, lo, hi] of [['docheol', ['cut', 'drive'], 0.5, 0.85], ['yuna', ['cut', 'drive', 'jab'], 0.45, 0.8], ['xeno', ['cut', 'drive', 'jab', 'read'], 0.2, 0.55]]) {
    const o = { rival, techs, ...ALL }, mid = series(N, { ...o, ...MID });
    assert.ok(mid.win >= lo && mid.win <= hi, `${rival} ${mid.win}`); assert.ok(mid.reach, rival); assert.ok(mid.hits <= 6.5, `${rival} 랠리 ${mid.hits}`);
    assert.ok(series(N, { ...o, sigma: 0.1, posErr: 10, slip: 0.3, react: 0.33 }).win <= 0.15, rival); assert.ok(series(N, { ...o, sigma: 0.045, posErr: 4, slip: 0.05 }).win >= 0.9, rival);
  }
});
test('라이벌마다 규칙이 통한다: 몸쪽 비켜서기, 노트 읽기, 상성 잇기', () => {
  const d = { rival: 'docheol', techs: ['cut', 'drive'], ...ALL, ...MID }, y = { rival: 'yuna', techs: ['cut', 'drive', 'jab'], ...ALL, ...MID };
  assert.ok(series(N, d).win > series(N, { ...d, dodge: false }).win); assert.ok(series(N, { ...y, readBook: 1 }).win > series(N, { ...y, readBook: 0 }).win + 0.2);
  assert.ok(series(N, { rival: 'xeno', ...MID }).win < 0.1);
});
test('마도철의 발 구르기는 다음 공과 늘 맞는다', () => {
  const m = createMatch({ rival: 'docheol', first: 'opp', seed: 3 }); let n = 0, seen = 0;
  while (!m.over && m.t < 60) { m.step({}); for (const e of m.drain()) { if (e.type === 'tap') n = e.n; if (e.type === 'oppHit') { assert.equal(n, { drive: 1, cut: 3 }[e.kind] ?? 2); n = 0; seen++; } } }
  assert.ok(seen >= 7);
});
test('진심 오순자는 색을 보고 두 기술을 바꿔 써야 이긴다', () => {
  const o = { rival: 'sunja', tune: SERIOUS.sunja, techs: ['cut', 'drive', 'jab', 'read'], ...MID }, both = series(N, { ...o, ...ALL }), one = series(N, { ...o, useDrive: true });
  assert.ok(both.win >= one.win + 0.25, `${both.win} 대 ${one.win}`); assert.ok(both.reach);
});
test('하늘의 라켓은 치는 법을 바꾸지만 못 이기는 상대는 없다', () => {
  const o = { techs: ['cut', 'drive', 'jab', 'read'], ...ALL }, GOOD = { sigma: 0.045, posErr: 4, slip: 0.05 };
  for (const rival of ['sunja', 'haneul', 'docheol', 'yuna', 'xeno']) assert.ok(series(80, { ...o, ...GOOD, rival, base: 'drive' }).win >= 0.85, rival);
  assert.ok(series(80, { ...o, ...MID, rival: 'haneul' }).win - series(80, { ...o, ...MID, rival: 'haneul', base: 'drive' }).win > 0.15);
});
test('밤은 점수를 이어 받는다', () => { const m = createMatch({ rival: 'sunja', score: [3, 5] }); assert.deepEqual([m.score, m.points], [{ me: 3, opp: 5 }, 8]); });
test('배우지 않은 기술은 나가지 않는다', () => { const m = playBot({ rival: 'sunja', seed: 3, useCut: true }); assert.equal(m.cuts, 0); });
test('도트 프레임: 팔레트 안의 색, 테두리 안 잘림, 발 기준선', () => {
  for (const who of ['minku', 'minku:white:gold:gold', 'minku:purple', 'minku:blue', 'minku:red', 'minku:pink', ...LG.TEAMS.slice(1).flatMap((t, i) => t.men.map((p) => LG.matchFor(i + 1, p).look)), 'sunja', 'haneul', 'docheol', 'yuna', 'xeno']) { let base = null; for (const [name, frames] of Object.entries(POSES)) frames.forEach((p, i) => {
    const g = figure(who, p); let low = 0;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = g.get(x, y); assert.ok(c in PAL, c); if (c !== '.') { low = Math.max(low, y); assert.ok(x > 0 && x < FW - 1 && y > 0 && y < FH - 1, `${who} ${name} ${i} 잘림`); } }
    base ??= low; // 대기 첫 프레임의 발바닥이 기준
    if (['idle', 'ready', 'wall', 'cut'].includes(name)) assert.ok(Math.abs(low - base) <= 1 && Math.abs(base - FOOT) <= 2, `${who} ${name} ${i} 발 ${low}`);
  }); }
});
test('왕 자리: 바퀴마다 어려워지고, 실력만큼 오래 버티고, 늘어지지 않고, 받을 수 없는 공은 없다', () => {
  assert.deepEqual([0, 5, 10, 15].map((i) => kingMatch(i, ['sunja'])).map((k) => [k.rival, k.deep, k.score[1]]), [['sunja', false, 0], ['sunja', true, 1], ['sunja', true, 2], ['sunja', true, 2]]);
  assert.equal(kingMatch(5, []).deep, false); assert.ok(kingMatch(40).tune.balls.cut.T >= RIVALS.sunja.balls.cut.T * 0.8 - 1e-9);
  const o = { ...ALL, techs: ['cut', 'drive', 'jab', 'read'] }, med = (b) => { const r = Array.from({ length: 40 }, (_, i) => kingRun(i + 1, { ...o, ...b })).sort((a, c) => a.n - c.n); assert.ok(r.every((x) => x.reach && x.n <= 60)); return [r[20].n, r.reduce((a, x) => a + x.t, 0) / 2400]; };
  const [a, ta] = med(MID), [b, tb] = med({ sigma: 0.06, posErr: 6, slip: 0.1, react: 0.25 }), [c, tc] = med({ sigma: 0.045, posErr: 4, slip: 0.05 });
  assert.ok(a >= 3 && a <= 6, `중간 ${a}`); assert.ok(b >= 9 && b <= 13, `숙련 ${b}`); assert.ok(c >= 16 && c <= 25, `정밀 ${c}`); assert.ok(ta <= 6 && tb <= 9 && tc <= 14, `${ta} ${tb} ${tc}분`);
});
// 리그: 내 경기는 승률로 바꿔 돌린다. pick = 고르는 방식
const season = (seed, pick, win) => {
  const L = LG.newSeason(seed, 1 + (seed % 2)), r = (() => { let a = seed * 9973; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; })();
  while (!L.done) { LG.beginTie(L); do { const p = LG.nowMan(L), v = (w) => (w === 'me' ? win[p.style] : { win: 1, lose: 0, even: 0.5 }[LG.foresee(LG.MATES[w].style, p.style)]); const w = pick(L.tie.bench, v, r); L.tie.who = w; if (LG.record(L, w === 'me' ? r() < win[p.style] : LG.mateWins(L, w))) break; } while (L.tie); }
  return L;
};
const best = (bench, v) => [...bench].sort((a, b) => v(b) - v(a))[0], blind = (bench, v, r) => bench[Math.floor(r() * bench.length)];
const MY = { cut: 0.62, fast: 0.8, tempo: 0.78, read: 0.67, mirror: 0.3 }, FINE = { cut: 0.95, fast: 0.95, tempo: 0.95, read: 0.9, mirror: 0.8 };
test('리그: 같은 선택은 같은 결과, 승점이 맞고, 상대 순서는 미리 알 수 없다', () => {
  const L = season(12, best, FINE); assert.deepEqual(season(12, best, FINE), L); assert.equal(L.week, 4); assert.ok(L.pts.reduce((a, b) => a + b) <= 30 && L.pts.reduce((a, b) => a + b) >= 20); assert.equal(Object.keys(L.h2h).length, 20);
  const T = LG.newSeason(5); LG.beginTie(T); assert.equal(LG.restMen(T).length, 2); assert.ok(!LG.restMen(T).includes(LG.nowMan(T)));
});
test('리그: 고르는 눈과 손이 둘 다 우승을 가른다', () => {
  const rate = (pick, win) => Array.from({ length: 800 }, (_, i) => season(i + 1, pick, win)).filter((L) => L.done === 1).length / 800;
  const a = rate(best, MY), b = rate(blind, MY), c = rate(best, FINE); assert.ok(a >= 0.2 && a <= 0.55, `중간 ${a}`); assert.ok(a >= b + 0.1, `무작위 ${b}`); assert.ok(c >= a + 0.15, `숙련 ${c}`); console.log('리그 우승률', a, b, c);
});

// ── 흐름 ─────────────────────────────────────────────
import * as FLOW from '../proto/flow.js';
const S = (o = {}) => ({ ...FLOW.fresh(), ...o }), WON = (n) => Object.fromEntries(FLOW.LADDER.slice(0, n).map((r) => [r, 1])), T4 = ['cut', 'drive', 'jab', 'read'];
test('다음 할 일은 언제나 하나이고 세계 챔피언까지의 순서를 따른다', () => {
  const L = LG.newSeason(1), tied = LG.newSeason(1); LG.beginTie(tied); const late = { tut: true, tech: T4, wins: WON(5) }, H = (n) => FLOW.LADDER.slice(0, n), done = (n) => ({ ...L, week: 4, done: n });
  for (const [s, step, label, go] of [
    [S(), 0, '벽 앞에 선다', ['intro']], [S({ seen: ['intro'] }), 0, '벽 앞에 선다', ['drill', 'tutorial']],
    [S({ tut: true }), 0, '도장 1/5: 오순자', ['match', 'sunja']], [S({ tut: true, losses: { sunja: 1 } }), 0, '…다시. 오순자', ['match', 'sunja']],
    [S({ tut: true, losses: { sunja: 2 }, note: { cut: 5 } }), 0, '커트 베끼기', ['drill', 'cut']], [S({ tut: true, wins: WON(1), tech: ['cut'], note: { cut: 5 } }), 0, '도장 2/5: 차하늘', ['match', 'haneul']],
    [S(late), 1, '구청장배에 나간다', ['night']], [S({ ...late, night: { i: 2, balls: 1 } }), 1, '구청장배 잇기', ['night']], [S({ ...late, hung: H(1) }), 2, '시장기에 나간다', ['night']],
    [S({ ...late, hung: H(2) }), 3, '동네 리그에 나간다', ['league']], [S({ ...late, hung: H(2), league: L }), 3, '다음: 은하수 탁구교실', ['league']], [S({ ...late, hung: H(2), league: done(4) }), 3, '다음 시즌', ['league']],
    [S({ ...late, hung: H(2), league: tied, night: { i: 1, balls: 2 } }), 3, '리그 잇기', ['league']], [S({ ...late, hung: H(2), league: done(3), used: ['rep'] }), 4, '전국 선수권에 나간다', ['night']],
    [S({ ...late, hung: H(3), used: ['rep'] }), 5, '아시아 선수권에 나간다', ['night']], [S({ ...late, hung: H(4), used: ['rep'] }), 6, '세계 선수권에 나간다', ['night']], [S({ ...late, hung: H(5), used: ['rep'] }), 7, '챔피언 방어전', ['king']],
  ]) { const t = FLOW.nextTask(s); assert.deepEqual([FLOW.stepOf(s), t.label, t.go], [step, label, go]); assert.ok(t.why.length <= 17, t.why); assert.ok(FLOW.roadLine(s).startsWith(step < 7 ? `${step + 1}/7 ` : '세계 챔피언')); }
});
test('장면은 한 번에 하나, 새 사람이 먼저다', () => {
  const s = S({ tut: true, seen: ['intro', 'jjokji', 'haneul'], wins: WON(2), note: { drive: 2 } }); assert.equal(FLOW.pendingScene(s).id, 'docheol'); assert.ok(FLOW.mustSee(s));
  s.seen.push('docheol'); assert.equal(FLOW.pendingScene(s).id, 'note'); assert.ok(!FLOW.mustSee(s)); s.seen.push('note'); assert.equal(FLOW.pendingScene(s), null);
});
test('리그는 라켓 셋이 걸리면, 방어전은 챔피언이 되면 열린다. 이미 하던 저장은 닫지 않는다', () => {
  assert.ok(!FLOW.leagueOpen(S({ hung: ['sunja'] }))); assert.ok(FLOW.leagueOpen(S({ hung: ['sunja', 'haneul'] }))); assert.ok(FLOW.leagueOpen(S({ hung: ['sunja'], league: LG.newSeason(1) })));
  assert.ok(!FLOW.kingOpen(S({ hung: FLOW.LADDER.slice(0, 4) }))); assert.ok(FLOW.kingOpen(S({ hung: FLOW.LADDER }))); assert.ok(FLOW.kingOpen(S({ hung: ['sunja'], king: 2 })));
});
test('흐름이 생기기 전 저장: 장면이 쏟아지지 않고 기록은 그대로', () => {
  const raw = { tut: true, ctl: 4, wins: WON(5), losses: { sunja: 3 }, tech: T4, note: { cut: 5 }, hung: ['sunja'], king: 4, balls: ['wall'], marks: 9 }, s = FLOW.load(raw);
  assert.equal(FLOW.pendingScene(s).id, 'moved'); s.seen.push('moved'); assert.equal(FLOW.pendingScene(s), null); for (const k of ['wins', 'losses', 'tech', 'note', 'hung', 'king', 'balls', 'marks']) assert.deepEqual(s[k], raw[k]);
  const again = FLOW.load(JSON.parse(JSON.stringify(s))); assert.deepEqual(again, s); assert.equal(FLOW.load(null).tut, false); assert.equal(FLOW.load({ ...raw, ctl: 3 }).tut, false);
});
test('인트로는 30초 이하, 말풍선 한 줄은 16자 이하', () => {
  assert.ok(FLOW.INTRO.reduce((a, c) => a + c.len, 0) <= 30); const talk = [...FLOW.INTRO.flatMap((c) => c.say), ...FLOW.SCENES.flatMap((c) => FLOW.linesOf(c, S()))].filter(([who]) => !who || who[0] !== '#');
  assert.ok(talk.length > 60); for (const [who, l] of talk) assert.ok(l.length <= 16, `${who}: ${l}`);
});
test('기술 노트: 잘 받아내서 차고, 진 점수로는 차지 않는다', () => {
  const sig = { sunja: ['cut', 0], haneul: ['drive', 0], docheol: ['jab', 1], yuna: ['read', 1] };
  for (const [rival, [tag, g]] of Object.entries(sig)) { let n = 0; for (let seed = 1; seed <= 30; seed++) playBot({ rival, seed, sigma: 0.075, posErr: 8, slip: 0.15, react: 0.28, onEvents: (es) => es.forEach((e) => { if (e.type === 'hit' && e.tag === tag && e.grade <= g) n++; }) }); assert.ok(n / 30 >= 1, `${rival} ${n / 30}`); }
});

test('대회 다섯 개: 넘길 때마다 한 사람이 라켓을 걸고, 뒤로 갈수록 어렵다', () => {
  assert.deepEqual(NIGHTS.map((n) => n.guest), FLOW.LADDER); FLOW.LADDER.forEach((r, i) => { assert.equal(stageOf(FLOW.LADDER.slice(0, i)), i); assert.ok(NIGHTS[i].serious.includes(r)); }); assert.equal(stageOf(FLOW.LADDER), 4);
  const o = { sigma: 0.06, posErr: 8, slip: 0.15, react: 0.28, useCut: true, useDrive: true, techs: T4, ease: 1.08 }, rate = (stage, p = {}) => { let w = 0; for (let s = 1; s <= 40; s++) w += nightRun(s, { ...o, ...p, stage }).win; return w / 40; };
  const a = rate(2, { sigma: 0.075 }), b = rate(4), c = rate(4, { sigma: 0.045 }); assert.ok(a < 0.85, `중간 셋째 ${a}`); assert.ok(b > 0.1 && b < 0.75, `숙련 다섯째 ${b}`); assert.ok(c >= 0.7, `정밀 다섯째 ${c}`); assert.ok(rate(4, { sigma: 0.09 }) <= 0.05);
});
test('진심 제노는 한 공 앞의 공을 돌려준다', () => {
  const m = createMatch({ rival: 'xeno', tune: SERIOUS.xeno, seed: 2, techs: T4 }), sent = []; let last = null;
  for (let i = 0; i < 4000 && sent.length < 5 && !m.over; i++) { const inp = { held: true }; if (m.phase === 'myServe') { if (m.toss >= 0.55) { inp.held = false; inp.release = 'wall'; inp.lane = 1; } } else if (m.phase === 'in') { if (m.ball !== last) { last = m.ball; if (m.prev && m.ball.kind !== 'chance') assert.equal(m.ball.kind, m.prev.shot === 'wall' ? 'push' : m.prev.shot); } inp.target = m.ball.x1; if (m.ball.t >= m.ball.T) { inp.held = false; inp.release = sent.length % 2 ? 'cut' : 'wall'; sent.push(inp.release); inp.lane = sent.length % 3; } } m.step(inp); }
  assert.ok(sent.length >= 3);
});
