// 응용기 배우기와 합체기: 규칙, 봇, 저장, 장면
import test from 'node:test';
import assert from 'node:assert/strict';
import { FUSE, PLUS, RIVALS } from '../proto/sim.js';
import { aims, FUSE_IDS, FUSES, HAND_IDS, HANDS, oddOf } from '../proto/hands.js';
import { clue, cue, giver, LEARN, MASTER, mastered, MISSED, nudge, record, toLearn } from '../proto/learn.js';
import * as FLOW from '../proto/flow.js';
import * as STORY from '../proto/story.js';
import * as CR from '../proto/career.js';
import { playBot } from '../proto/bot.js';

const career = (o = {}) => { const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), tut: true, wins: { sunja: 1 }, tech: ['cut', 'drive'], career: CR.newCareer(3), ...o }; CR.openSeason(s.career); return s; };
test('합체기 열은 저마다 다른 응용기 둘이고, 이름과 하는 법과 덤이 있다', () => {
  assert.equal(FUSE_IDS.length, 10); assert.deepEqual([...FUSE_IDS].sort(), Object.keys(FUSE).sort()); assert.equal(new Set(Object.values(FUSE).map((p) => [...p].sort().join())).size, 10);
  for (const id of FUSE_IDS) { assert.equal(FUSE[id].length, 2); for (const h of FUSE[id]) assert.ok(HANDS[h], h); for (const k of ['name', 'how', 'gain', 'pop']) assert.ok(FUSES[id][k], `${id} ${k}`); assert.ok(!HAND_IDS.includes(id)); }
  assert.deepEqual(aims(['float', 'beat', 'color']).sort(), ['bolt', 'clash', 'rainbow']); assert.deepEqual(oddOf(['shake', 'jab'], 'wall'), [0]);
});
test('응용기를 안 끼운 판은 덤을 켜도 꺼도 똑같다', () => {
  for (const rival of Object.keys(RIVALS).filter((r) => !RIVALS[r].wall)) for (let seed = 1; seed < 6; seed++) { const [a, b] = [true, false].map((plus) => playBot({ rival, seed, sigma: 0.05, posErr: 6, techs: ['cut', 'drive'], useCut: true, useDrive: true, plus })); assert.deepEqual([a.score, a.t, a.best], [b.score, b.t, b.best]); }
});
test('합체기는 한 랠리에 같은 것이 한 번만, 두 재료를 끼운 판에서만 터진다', () => {
  for (const id of FUSE_IDS) {
    let n = 0; for (let seed = 1; seed < 40 && n < 3; seed++) {
      let seen = new Set(); playBot({ rival: 'haneul', seed, sigma: 0.05, posErr: 4, react: 0.2, techs: ['cut', 'drive'], useCut: true, useDrive: true, adapt: true, hands: FUSE[id], go: id, onEvents: (E) => { for (const e of E) { if (e.type === 'ready') seen = new Set(); if (e.type === 'fuse') { assert.equal(e.id, id); assert.ok(!seen.has(id), id); seen.add(id); n++; } } } });
    }
    assert.ok(n > 0, `${id}: 한 번도 안 터졌다`);
  }
  assert.ok(PLUS.slow <= 1.4 && PLUS.wiper <= 0.5); // 묶는 정도의 상한
});
test('열두 응용기 모두 가르쳐 주는 사람과 따라 치기 과정, 안 터진 까닭이 있다', () => {
  for (const id of HAND_IDS) { const L = LEARN[id]; assert.ok(L.say && L.done && L.chips({ tech: [] }).length, id); assert.ok(giver(id)); assert.ok(MISSED[id]); assert.ok(L.chips({ tech: ['cut', 'drive'] }).length <= 3); }
  assert.equal(cue({ R: { wall: true } }, 'float'), null);
});
test('이겨서 본 응용기는 벽에서 따라 쳐야 내 것이고, 그것이 다음 할 일이 된다', () => {
  const s = career({ seen: STORY.SCENES.map((c) => c.id) }); assert.equal(toLearn(s), null); s.saw = ['float']; assert.equal(toLearn(s), 'float'); assert.deepEqual(FLOW.nextTask(s).go, ['lesson', 'float']); s.kit.push('float'); assert.notEqual(FLOW.nextTask(s).go[0], 'lesson');
});
test('판이 끝나면 적히고, 처음 찾은 합체기는 본국에 보고한다. 못 찾으면 세 판 뒤에 귀띔이 온다', () => {
  const s = career({ kit: ['float', 'beat', 'color'], seen: STORY.SCENES.map((c) => c.id) }), before = STORY.progress(s); assert.deepEqual(clue(s, 'bolt'), ['float', null]); assert.deepEqual(clue(s, 'wall'), [null, 'color']);
  assert.deepEqual(record(s, { bursts: { float: MASTER }, fuses: { bolt: 2 }, foe: 'sunja', end: true }), ['bolt']); assert.ok(mastered(s, 'float')); assert.deepEqual(clue(s, 'bolt'), ['float', 'beat']); assert.ok(STORY.progress(s) > before);
  let c = FLOW.nextScene(s); assert.equal(c.id, 'fuse_first'); c.take(s); assert.equal(FLOW.nextScene(s), null); record(s, { fuses: { clash: 1 }, end: true }); assert.equal(FLOW.nextScene(s), null, '같은 판에는 하나만'); s.wins.a = 1; c = FLOW.nextScene(s); assert.equal(c.id, 'fuse_clash'); c.take(s);
  record(s, { end: true }); assert.equal(nudge(s), 'rainbow'); s.wins.a = 2; c = FLOW.nextScene(s); assert.equal(c.id, 'hint_rainbow'); c.take(s); assert.equal(FLOW.nextScene(s), null); assert.deepEqual(clue(s, 'rainbow'), ['float', 'color']);
});
