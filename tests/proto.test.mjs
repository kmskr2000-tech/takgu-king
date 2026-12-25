import test from 'node:test';
import assert from 'node:assert/strict';
import { playBot, series } from '../proto/bot.js';
import { createMatch, LANES, matchOf } from '../proto/sim.js';
import { FW, FH, FOOT, PAL, POSES, figure } from '../proto/sprites.js';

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
test('배우지 않은 기술은 나가지 않는다', () => { const m = playBot({ rival: 'sunja', seed: 3, useCut: true }); assert.equal(m.cuts, 0); });
test('도트 프레임: 팔레트 안의 색, 테두리 안 잘림, 발 기준선', () => {
  for (const who of ['minku', 'sunja', 'haneul']) { let base = null; for (const [name, frames] of Object.entries(POSES)) frames.forEach((p, i) => {
    const g = figure(who, p); let low = 0;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = g.get(x, y); assert.ok(c in PAL, c); if (c !== '.') { low = Math.max(low, y); assert.ok(x > 0 && x < FW - 1 && y > 0 && y < FH - 1, `${who} ${name} ${i} 잘림`); } }
    base ??= low; // 대기 첫 프레임의 발바닥이 기준
    if (['idle', 'ready', 'wall', 'cut'].includes(name)) assert.ok(Math.abs(low - base) <= 1 && Math.abs(base - FOOT) <= 2, `${who} ${name} ${i} 발 ${low}`);
  }); }
});
