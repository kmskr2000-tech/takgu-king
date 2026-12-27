import assert from 'node:assert/strict';
import test from 'node:test';
import { FOES } from '../proto/foes.js?v=39';
import { GOODS } from '../proto/closet.js?v=39';
import { backfill, CLUES, DROP, grant, HAND_OVER, nextClue, prizes, took } from '../proto/prize.js?v=39';

const save = () => ({ kit: [], saw: [], tech: [], hung: [], loot: [], career: { book: {}, trophies: [] } });
const lines = CLUES.reduce((n, c) => n + c.say.length, 0);

test('상품: 사람마다 물건이 다르고, 건네는 말이 있다', () => {
  const ids = Object.values(DROP); assert.equal(new Set(ids).size, ids.length);
  for (const [who, id] of Object.entries(DROP)) { assert.ok(FOES[who], who); assert.ok(GOODS[id], id); assert.ok(HAND_OVER[id]?.length <= 15, id); assert.ok(!FOES[who].gives, `${who}는 기술도 준다`); }
});
test('상품: 이기면 늘 무언가 있고, 물건과 목격담은 큰 것이 없을 때 하나만 나온다', () => {
  const s = save(); let n = 0; for (let i = 0; i < 400; i++) {
    const L = prizes(s, 'lee', { kind: 'league', div: 4 }); if (!L.length) break; n++;
    const small = L.filter((p) => p.k === 'goods' || p.k === 'clue'); assert.ok(small.length === 0 || L.length === 1);
    for (const p of L) { if (p.k === 'hand') s.saw.push(p.id); if (p.k === 'tech') s.tech.push(p.id); } grant(s, L);
  }
  assert.ok(took(s, 'tie')); assert.equal(nextClue(s, 4), -1); assert.ok(n >= lines + 1);
});
test('상품: 목격담은 지금 부까지만 풀리고, 제노는 제 이야기를 하지 않는다', () => {
  const s = save(); s.clue = [5, 0, 0, 0, 0]; assert.equal(nextClue(s, 0), -1); assert.equal(nextClue(s, 1), 1);
  s.tech = ['cut', 'smash', 'loop', 'drive']; s.loot = Object.values(DROP); s.career.book.xeno = { w: 1 };
  assert.ok(prizes(s, 'xeno', { kind: 'cup', div: 4 }).every((p) => p.k !== 'clue'));
  assert.deepEqual(prizes(s, 'lee', { kind: 'spar', div: 4 }), []);
});
test('상품: 의문과 목격담은 화면 폭에 들어간다', () => { for (const c of CLUES) { assert.ok(c.ask.length <= 17, c.ask); for (const t of c.say) assert.ok(t.length <= 19, t); } });
test('상품: 물건이 생기기 전 저장은 이긴 사람의 것을 가진 것으로 친다', () => {
  const s = save(); delete s.loot; s.career.book = { lee: { w: 2 }, bae: { w: 0, l: 1 } }; backfill(s); assert.deepEqual(s.loot, ['tie']); s.loot = []; backfill(s); assert.deepEqual(s.loot, []);
});
