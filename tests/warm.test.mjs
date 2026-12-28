import assert from 'node:assert/strict';
import test from 'node:test';
import { playBot } from '../proto/bot.js?v=42';
import { RIVALS } from '../proto/sim.js?v=42';
import { after, FIRST, learn, levelOf, soften, START, TOP } from '../proto/warm.js?v=42';

const fresh = () => ({ wins: {}, hung: [] });
test('몸풀기: 0단계는 원래 상대 그대로고, 오를수록 느긋하다', () => {
  const R = RIVALS.sunja; assert.equal(soften(R, 0), R); let was = R;
  for (let g = 1; g <= TOP; g++) { const t = soften(R, g); assert.ok(t.poise < was.poise && t.regen <= was.regen && t.balls.cut.T > was.balls.cut.T && t.balls.push.wide < was.balls.push.wide); assert.deepEqual(t.seq, R.seq); was = t; }
});
test('몸풀기: 지면 오르고 이기면 내리고, 전국 리그부터는 없다', () => {
  const s = fresh(); assert.equal(levelOf(s), START); assert.ok(learn(s, false, 5)); assert.equal(levelOf(s), TOP); assert.ok(!learn(s, false, 5)); assert.equal(after(3, true, 4), 2); assert.equal(after(3, true, 1), 1); assert.equal(after(0, true, 0), 0);
  s.wins.sunja = 1; s.warm = 5; s.career = { div: 1 }; assert.equal(levelOf(s), 2); s.career.div = 2; assert.equal(levelOf(s), 0); assert.ok(!learn(s, false, 7));
});
test('몸풀기: 예전 저장은 하던 자리에 맞춘다', () => { assert.equal(levelOf({ wins: { sunja: 1 }, hung: [], career: { div: 0 } }), 2); assert.equal(levelOf({ wins: { sunja: 1 }, hung: ['sunja'], career: { div: 1 } }), 0); });
test('몸풀기: 처음 하는 손도 오순자를 세 판 안에 이긴다', () => {
  let ok = 0; for (let i = 1; i <= 40; i++) { let g = START; for (let k = 0; k < 3; k++) { const m = playBot({ rival: 'sunja', ease: 1.08, sigma: 0.115, posErr: 10, slip: 0.6, react: 0.36, aim: false, serveErr: 0.11, ...FIRST, tune: soften(RIVALS.sunja, g), seed: i * 50 + k }); if (m.winner === 'me') { ok++; break; } g = after(g, false, 5); } }
  assert.ok(ok >= 34, `${ok}/40`);
});
