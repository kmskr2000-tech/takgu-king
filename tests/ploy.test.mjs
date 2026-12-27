import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, MOVE } from '../proto/sim.js';
import { AIR, FOES, matchFor, PLOY, trickOf } from '../proto/foes.js';
import { playBot } from '../proto/bot.js';

const BOT = { sigma: 0.08, posErr: 8, slip: 0.15, react: 0.28, ease: 1.08, techs: ['cut', 'drive'], useCut: true, useDrive: true };
const by = (k, v) => Object.values(FOES).find((f) => f[k] === v);
/** 봇으로 n판을 치며 일어난 일을 판마다 모은다 */
const play = (id, how, n = 12) => Array.from({ length: n }, (_, i) => { const log = [], f = FOES[id]; const m = playBot({ ...BOT, ...matchFor(id, { div: f.div, ...how }), seed: i + 1, onEvents: (e) => log.push(...e) }); return { m, log }; });
const all = (runs) => runs.flatMap((r) => r.log);

test('한 수는 이름 있는 다섯, 날씨는 셋과 지붕뿐이고 글이 칸을 넘지 않는다', () => {
  for (const k in PLOY) assert.equal(Object.values(FOES).filter((f) => f.move === k).length, 1, k);
  for (const k in AIR) assert.equal(Object.values(FOES).filter((f) => f.sky === k).length, 1, k);
  assert.deepEqual(Object.keys(PLOY).sort(), Object.keys(MOVE).sort());
  for (const x of [...Object.values(PLOY), ...Object.values(AIR)]) { assert.equal(x.rule.length, 2); for (const r of x.rule) assert.ok(r.length <= 20, r); if (x.tell) assert.ok(x.tell.length <= 13, x.tell); }
});
test('한 판에 새것은 하나: 치는 방식이 처음이면 한 수를 아끼고, 야외는 원정 때만이다', () => {
  for (const k in PLOY) { const f = by('move', k), o = { div: f.div }; assert.equal(matchFor(f, { ...o, plain: true }).tune.move, undefined); assert.equal(trickOf(f, { plain: true }), null); assert.equal(matchFor(f, o).tune.move, k); assert.equal(trickOf(f), PLOY[k]); }
  for (const k of ['wind', 'rain', 'sun']) { const f = by('sky', k), o = { div: f.div }; assert.equal(matchFor(f, o).tune.sky, undefined); assert.equal(trickOf(f), null); assert.equal(matchFor(f, { ...o, away: true }).tune.sky, k); }
  assert.equal(matchFor('xeno', { div: 4 }).tune.sky, undefined); assert.equal(matchFor('xeno', { div: 4, deep: true }).tune.sky, 'roof');
});
test('3초: 셋째 공은 먼 구석의 강타이고, 치기 전에 자리가 정해진다', () => {
  let n = 0, k = 0, x = null; for (const e of all(play(by('move', 'third').id))) { if (e.type === 'ready') { n = 0; x = null; } else if (e.type === 'ploy') { x = e.x; assert.equal(n, MOVE.third.at - 1); } else if (e.type === 'oppHit') { n += 1; if (e.move === 'third') { k += 1; assert.equal(n, 3); assert.equal(e.kind, 'kill'); assert.equal(e.x, x); } } }
  assert.ok(k > 5);
});
test('숨 세기: 한 기술로만 치면 읽히고, 칸이 둘 차면 바꿔 치는 사람은 안 읽힌다', () => {
  const f = by('move', 'breath'), run = (dodge) => { let n = 0; for (let i = 1; i <= 60; i++) playBot({ ...BOT, useCut: false, useDrive: false, dodge, ...matchFor(f, { div: f.div }), seed: i, onEvents: (E) => { for (const e of E) if (e.type === 'oppHit' && e.move === 'breath') n += 1; } }); return n; };
  const same = run(false), mixed = run(true); assert.ok(same > 30, `${same}`); assert.equal(mixed, 0);
});
test('2밀리미터와 산사태: 산사태는 한 랠리에 한 번 몸쪽 셋이고, 2밀리미터는 탁구대 맨 끝이다', () => {
  for (const k of ['edge', 'slide']) {
    let seen = 0, jabs = 0, ploys = 0; for (const e of all(play(by('move', k).id, {}, 20))) {
      if (e.type === 'ready') jabs = ploys = 0; else if (e.type === 'ploy') { ploys += 1; seen += 1; } else if (e.type === 'oppHit' && ['slide', 'slid'].includes(e.move)) jabs += 1; else if (e.type === 'oppHit' && e.move === 'edge') assert.ok(Math.abs(e.x - 50) > 45);
      if (k === 'slide') assert.ok(ploys <= 1 && jabs <= MOVE.slide.n);
    }
    assert.ok(seen > 5, `${k} ${seen}`);
  }
});
test('뒤집힌 거울: 옆으로 보낸 공은 반대쪽으로 돌아온다', () => {
  const f = by('move', 'flip'); let k = 0; for (let i = 1; i <= 8; i++) { let lane = 1; const s = { ...BOT, ...matchFor(f, { div: f.div }), seed: i }; const flat = playBot({ ...s, onEvents: (E) => { for (const e of E) if (e.type === 'hit') lane = e.lane ?? lane; else if (e.type === 'oppHit' && e.move === 'flip') { k += 1; if (lane !== 1) assert.ok((e.x - 50) * (lane - 1) < 0); } } }); assert.ok(flat); }
  assert.ok(k > 5);
});
test('날씨: 랠리 중에는 안 바뀌고, 바뀌기 한 점 전에 먼저 보인다', () => {
  for (const id of ['wind', 'rain', 'sun'].map((k) => by('sky', k).id)) {
    let turns = 0; for (const { log } of play(id, { away: true })) { let told = false, live = false, open = false; for (const e of log) {
      if (e.type === 'serve' || e.type === 'oppHit') live = open = true; else if (e.type === 'point') live = false; else if (e.type === 'omen') told = true;
      else if (e.type === 'weather') { assert.equal(live, false); if (open) { assert.ok(told, `${id} 예고 없이 바뀜`); turns += 1; told = false; } }
    } }
    assert.ok(turns > 3, `${id} ${turns}`);
  }
});
test('날씨는 양쪽에 똑같이: 바람은 두 사람의 공을 같은 쪽으로 밀고, 젖은 칸은 두 사람의 공을 빠르게 한다', () => {
  for (const k of ['wind', 'rain']) {
    const f = by('sky', k), n = { me: 0, opp: 0 };
    for (let i = 1; i <= 6; i++) { const s = createMatch({ ...matchFor(f, { div: f.div, away: true }), seed: i }); for (let t = 0; t < 4000 && !s.over; t++) { const b = s.ball, inp = s.phase === 'myServe' ? (s.toss >= 0.55 ? { release: 'wall' } : { held: true }) : s.phase === 'in' ? (b.t >= b.T ? { release: 'wall', target: b.x1 } : { held: true, target: b.x1 }) : { held: true, target: 50 }; s.step(inp); const c = s.ball; if (!c || c.seen) continue; c.seen = true; if (k === 'wind' && c.drift) { assert.equal(Math.sign(c.drift), s.sky.dir); n[c.from] += 1; } if (c.wet) { assert.ok(c.T < c.T0); n[c.from] += 1; } } }
    assert.ok(n.me > 3 && n.opp > 3, `${k} ${JSON.stringify(n)}`);
  }
});
test('지붕: 제노의 템포가 둘 남으면 열리고, 한 판에 한 번이다', () => {
  let n = 0; for (const { log } of play('xeno', { deep: true }, 12)) { const k = log.filter((e) => e.type === 'roof').length; assert.ok(k <= 1); n += k; } assert.ok(n > 5, `${n}`);
});
test('한 수와 날씨가 있어도 못 받을 공은 없다', () => {
  for (const f of Object.values(FOES).filter((x) => x.move || x.sky)) for (const { m } of play(f.id, { away: true, deep: f.id === 'xeno' }, 10)) assert.ok(m.reachable, f.id);
});
