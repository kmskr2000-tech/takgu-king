import assert from 'node:assert/strict';
import test from 'node:test';
import { BATS, buyWear, CLOTH, FX, GOOD_IDS, GOODS, HATS, HEAD, KINDS, LEGS, owned, PAD } from '../proto/closet.js';

const save = (dues) => ({ gym: { dues }, career: { book: {}, trophies: [] } });

test('옷장: 회비가 모자라면 못 사고, 한 번 사면 다시 내지 않는다', () => {
  const s = save(119); assert.equal(buyWear(s, 'pan'), false); assert.equal(s.gym.dues, 119);
  s.gym.dues = 130; assert.equal(buyWear(s, 'pan'), true); assert.equal(s.gym.dues, 10); assert.ok(owned(s, 'pan')); assert.equal(buyWear(s, 'pan'), false); assert.equal(s.gym.dues, 10);
});
test('옷장: 이겨서 얻는 것은 회비로 못 산다', () => {
  const s = save(9999); for (const id of ['saucer', 'crown']) { assert.equal(buyWear(s, id), false); assert.equal(owned(s, id), false); }
  s.career.book.xeno = { w: 1 }; s.career.trophies.push({ div: 4 }); assert.ok(owned(s, 'saucer')); assert.ok(owned(s, 'crown')); assert.equal(s.gym.dues, 9999);
});
test('옷장: 모든 물건에 그림이 있고, 종류마다 한 화면(열 칸)에 들어간다', () => {
  const art = { bat: BATS, top: CLOTH, pants: LEGS, head: HATS, fx: FX }; for (const id of GOOD_IDS) assert.ok(art[GOODS[id].kind][id], id);
  const old = { bat: 1, top: 5, head: 2 }; for (const [k] of KINDS) assert.ok(GOOD_IDS.filter((id) => GOODS[id].kind === k).length + (old[k] ?? 0) <= 10, k);
  assert.equal(HEAD.length, 12); assert.equal(PAD.length, 12);
});
