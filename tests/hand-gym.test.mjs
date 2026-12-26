import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, HANDS, HAND_IDS, ICON, nightTune } from '../proto/hands.js';
import * as G from '../proto/gym.js';
import { nightRun } from '../proto/bot.js';
import { createMatch, rngOf, SERIOUS } from '../proto/sim.js';

const all = { sunja: 1, haneul: 1, docheol: 1, yuna: 1, xeno: 1 };
const save = (o = {}) => ({ tut: true, wins: {}, losses: {}, hung: [], seen: [], king: 0, balls: [], flags: 0, ...o });

test('한 수: 같은 인자는 같은 세 장, 첫 장은 이긴 사람의 수, 노트와 지운 수는 안 나온다', () => {
  for (let s = 0; s < 300; s++) for (const [i, who] of ['sunja', 'haneul', 'docheol', 'yuna'].entries()) {
    const o = { hands: ['color', 'serve'], gone: ['rush'], seen: ['shake'] }, a = deal(s, i + 1, who, o);
    assert.deepEqual(a, deal(s, i + 1, who, o)); assert.equal(a.length, 3); assert.equal(new Set(a).size, 3);
    assert.equal(HANDS[a[0]].from, who); assert.ok(new Set(a.map((k) => HANDS[k].from)).size >= 2);
    for (const k of a) assert.ok(!['color', 'serve', 'rush'].includes(k));
    assert.equal(deal(s, i + 1, who, { ...o, n: 4 }).length, 4);
  }
  let differ = 0; for (let s = 0; s < 100; s++) if (deal(s, 1, 'sunja').join() !== deal(s, 1, 'sunja', { again: 1 }).join()) differ++;
  assert.ok(differ > 70);
});
test('한 수: 글은 카드 폭 안에 들고 아이콘은 9×9', () => {
  for (const id of HAND_IDS) { const h = HANDS[id]; assert.ok(h.name.length <= 6 && h.plus.length <= 14 && h.minus.length <= 14, id); assert.equal(ICON[id].length, 9); for (const l of ICON[id]) assert.equal(l.length, 9, id); }
});
test('한 수가 없으면 상대는 원래 밤 그대로다', () => {
  assert.deepEqual(nightTune(0, 'sunja', []), SERIOUS.sunja); assert.equal(nightTune(0, 'haneul', []), null);
  assert.ok(nightTune(0, 'haneul', ['float']).poise > 0); assert.ok(createMatch({ rival: 'haneul', seed: 1 }));
});
test('한 수를 아무렇게나 골라도 밤의 어려움은 그대로다', () => {
  const o = { sigma: 0.075, posErr: 8, slip: 0.15, react: 0.28, useCut: true, useDrive: true, techs: ['cut', 'drive', 'jab', 'read'] }, N = 100;
  const rate = (pick, adapt) => { let w = 0; for (let s = 1; s <= N; s++) w += nightRun(s, { ...o, adapt }, pick).win; return w / N; };
  const none = rate(), any = rate((ids, h, s) => ids[Math.floor(rngOf(s)() * ids.length)], true);
  assert.ok(Math.abs(none - any) <= 0.12, `${none} ${any}`);
});
test('회비: 져도 받고, 이긴 상대를 되풀이하면 적다', () => {
  assert.equal(G.baseDues({ kind: 'ladder', win: true, my: 7, first: true }), 30);
  assert.equal(G.baseDues({ kind: 'ladder', win: true, my: 7 }), 10);
  assert.ok(G.baseDues({ kind: 'night', win: false, my: 0 }) > 0); assert.equal(G.baseDues({ kind: 'spar', win: true, my: 7 }), 0);
  assert.equal(G.baseDues({ kind: 'night', win: true, my: 7, clear: true, firstClear: true }), 340);
});
test('탁구장: 첫 물건은 첫 승 뒤 바로, 관원은 물건 수만큼까지', () => {
  const s = save({ wins: { sunja: 1 } }); s.gym = G.newGym(save()); assert.equal(G.goal(s), 'score'); assert.equal(G.buy(s, 'score'), false);
  G.earn(s, { kind: 'ladder', win: true, my: 7, first: true }); assert.ok(G.buy(s, 'score')); assert.equal(G.buy(s, 'score'), false); assert.equal(s.gym.dues, 0); assert.equal(G.goal(s), 'plant');
  assert.equal(G.buy(s, 'stove'), false, '아직 안 열린 물건'); for (let i = 0; i < 200; i++) G.earn(s, { kind: 'king', win: true, my: 3, lap: 1 }); assert.equal(s.gym.mem, G.memCap(s.gym));
  s.gym.want = 'basket'; assert.equal(G.goal(s), 'basket');
});
test('탁구장: 이미 많이 친 저장은 그동안의 몫을 한 번 받는다', () => {
  const g = G.newGym(save({ wins: all, hung: ['sunja'], king: 5 })); assert.ok(g.dues > 300 && g.dues <= 1500); assert.equal(G.newGym(save()).dues, 0);
});
test('로비의 빨간 점: 살 수 있거나 새로 열린 것이 있을 때만 켜진다', () => {
  const g = (dues) => ({ dues, own: [], mem: 0 }), base = { seen: ['dues'], note: {}, tech: [], wins: { ...all }, hung: Object.keys(all) }, id = G.goal(save({ ...base, gym: g(0) }));
  assert.equal(G.news(save({ ...base, gym: g(0) })).ledger, false); assert.equal(G.news(save({ ...base, gym: g(G.ITEMS[id].cost) })).ledger, true);
  assert.equal(G.news(save({ ...base, seen: [], gym: g(9999) })).ledger, false);
  assert.equal(G.news(save({ ...base, balls: ['wall'], gym: g(0) })).shelf, true); assert.equal(G.news(save({ ...base, balls: ['wall'], sawBalls: 1, gym: g(0) })).shelf, false);
});
test('꾸미기: 처음 것은 거저, 나머지는 회비로 한 번 사면 언제든 바꾼다', () => {
  const s = save({ gym: { dues: 130, own: ['plant'], mem: 0 } }), g = s.gym; assert.equal(G.lookOf(g, 'rug'), 'wine'); assert.equal(G.lookOf(undefined, 'light'), 'bulb');
  assert.ok(G.dress(s, 'table', 'blue')); assert.equal(g.dues, 30); assert.equal(G.lookOf(g, 'table'), 'blue');
  assert.equal(G.dress(s, 'rug', 'navy'), false); assert.equal(G.lookOf(g, 'rug'), 'wine'); assert.equal(g.dues, 30);
  assert.ok(G.dress(s, 'table', 'green') && G.dress(s, 'table', 'blue')); assert.equal(g.dues, 30); assert.equal(G.dress(s, 'table', 'zzz'), false);
  for (const [k, d] of Object.entries(G.DECOR)) assert.equal(d.list[G.lookOf(g, k)] !== undefined, true, k);
});
test('물건은 치워도 쓰임새가 남고, 다시 놓을 수 있다', () => {
  const s = save({ gym: { dues: 0, own: ['coffee'], mem: 0 } }), cap = G.memCap(s.gym); G.stow(s, 'coffee'); assert.equal(G.shown(s.gym, 'coffee'), false); assert.ok(G.owns(s.gym, 'coffee')); assert.equal(G.memCap(s.gym), cap);
  G.stow(s, 'coffee'); assert.ok(G.shown(s.gym, 'coffee')); G.stow(s, 'lamp'); assert.equal(G.shown(s.gym, 'lamp'), false);
});
test('공 빠르기: 느리게 해도 판정 폭은 그대로다', () => {
  const T = (ease) => { const m = createMatch({ rival: 'sunja', seed: 3, first: 'opp', ease }); for (let i = 0; i < 600 && m.ball?.from !== 'opp'; i++) m.step({}); return m.ball.T; };
  assert.ok(Math.abs(T(1.08) / T(1) - 1.08) < 1e-6);
});
