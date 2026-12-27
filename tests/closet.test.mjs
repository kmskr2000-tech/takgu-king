import assert from 'node:assert/strict';
import test from 'node:test';
import { playBot } from '../proto/bot.js?v=40';
import { earn } from '../proto/gym.js?v=40';
import { createMatch } from '../proto/sim.js?v=40';
import { BATS, buyWear, CLOTH, FX, GEAR, GOOD_IDS, GOODS, HATS, HEAD, KINDS, LEGS, owned, PAD } from '../proto/closet.js';

const save = (dues) => ({ gym: { dues }, career: { book: {}, trophies: [] } });

test('옷장: 회비가 모자라면 못 사고, 한 번 사면 다시 내지 않는다', () => {
  const s = save(119); assert.equal(buyWear(s, 'pan'), false); assert.equal(s.gym.dues, 119);
  s.gym.dues = 130; assert.equal(buyWear(s, 'pan'), true); assert.equal(s.gym.dues, 10); assert.ok(owned(s, 'pan')); assert.equal(buyWear(s, 'pan'), false); assert.equal(s.gym.dues, 10);
});
test('옷장: 이겨서 얻는 것은 회비로 못 산다', () => {
  const s = save(9999); for (const id of ['saucer', 'crown']) { assert.equal(buyWear(s, id), false); assert.equal(owned(s, id), false); }
  s.career.book.xeno = { w: 1 }; s.career.trophies.push({ div: 4 }); assert.ok(owned(s, 'saucer')); assert.ok(owned(s, 'crown')); assert.equal(s.gym.dues, 9999);
});
test('옷장: 모든 물건에 그림이 있고, 종류마다 두 쪽(스무 칸)에 들어간다', () => {
  const art = { bat: BATS, top: CLOTH, pants: LEGS, head: HATS, fx: FX }; for (const id of GOOD_IDS) assert.ok(art[GOODS[id].kind][id], id);
  const old = { bat: 1, top: 5, head: 2 }; for (const [k] of KINDS) assert.ok(GOOD_IDS.filter((id) => GOODS[id].kind === k).length + (old[k] ?? 0) <= 20, k);
  assert.equal(HEAD.length, 12); assert.equal(PAD.length, 12);
});
test('착용 효과: 일부에만 있고, 안 쓰면 규칙이 그대로다', () => {
  assert.equal(Object.keys(GEAR).length, 7); for (const id of Object.keys(GEAR)) assert.ok(GOODS[id] && GEAR[id].tell, id);
  const o = { rival: 'haneul', seed: 3 }, sig = (m) => [m.winner, m.t, m.score]; assert.deepEqual(sig(playBot(o)), sig(playBot({ ...o, gear: {} })));
});
/** 늦게 휘둘러 헛치게 한다. 막은 횟수와 끝난 점수 */
const lateMiss = (score, gear) => {
  const m = createMatch({ rival: 'haneul', seed: 2, to: 3, cap: 5, first: 'opp', score, gear }); let n = 0; const was = m.score.opp;
  for (let i = 0; i < 4000 && !m.over && m.score.opp === was; i++) { m.step(m.phase === 'in' ? (m.ball.t >= m.ball.T + 0.17 ? { release: 'wall', fromX: m.ball.x1 } : { held: true, target: m.ball.x1 }) : {}); n += m.drain().filter((e) => e.type === 'guard').length; } return [n, m.score.opp];
};
test('냄비 뚜껑: 질 뻔한 때에만, 한 판에 한 번 막는다', () => {
  assert.deepEqual(lateMiss([0, 2], GEAR.lid), [1, 3]); assert.deepEqual(lateMiss([0, 0], GEAR.lid), [0, 1]); assert.deepEqual(lateMiss([0, 2], {}), [0, 3]);
});
test('금색 바지: 이긴 판의 회비만 는다', () => {
  const g = (win, k) => { const s = { gym: { dues: 0, total: 0, mem: 0, gauge: 0, own: [] } }; return earn(s, { kind: 'league', win, my: 5 }, k).gain; };
  assert.ok(g(true, GEAR.sun.dues) > g(true)); assert.equal(g(false, GEAR.sun.dues), g(false));
});
