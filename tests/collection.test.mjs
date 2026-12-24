// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { v } = JSON.parse(readFileSync(new URL('../assets/version.json', import.meta.url), 'utf8')); // 앱과 같은 모듈 인스턴스를 쓰도록 같은 버전으로 부른다
const C = await import(`../src/game/collection.js?v=${v}`);
const B = await import(`../src/game/backup.js?v=${v}`);
const { createMatch, createShot, serverFor, makeAiParams, LEAGUES } = await import(`../src/core/index.js?v=${v}`);

const mem = (d = {}) => ({ getItem: (k) => d[k] ?? null, setItem: (k, x) => { d[k] = String(x); }, removeItem: (k) => { delete d[k]; }, key: (i) => Object.keys(d)[i] ?? null, get length() { return Object.keys(d).length; }, d });
const REC = { matches: 0, wins: 0, totalPerfect: 0, bestRally: 0, bestCounters: 0, bestSpecials: 0 };
const SUM = { perfect: 30, counters: 20, specials: 3, longestRally: 14 };

test('도감: 상대 45명, 모르는 상대는 기록하지 않는다', () => {
  assert.equal(C.FOES.length, 45); assert.equal(new Set(C.FOES.map((f) => f.id)).size, 45);
  const c = C.createCollection(mem()); const f = C.FOES[0];
  c.recordMatch({ opp: f, league: f.league, won: true, score: { me: 11, opp: 0 }, summary: SUM });
  c.recordMatch({ opp: f, league: f.league, won: false, score: { me: 3, opp: 11 }, summary: SUM });
  c.recordMatch({ opp: { name: '코치' }, league: 'amateur', won: true, score: { me: 12, opp: 10 }, summary: SUM });
  const s = c.load(); assert.deepEqual(s.foes, { [f.id]: { w: 1, l: 1 } }); assert.equal(s.shutouts, 1); assert.equal(s.deuceWins, 1);
});
test('주간 도전: 월요일에 바뀌고 과거로 돌려도 다시 받을 수 없다', () => {
  assert.equal(C.weekKey(new Date(2026, 11, 27)), '2026-12-21'); assert.equal(C.weekKey(new Date(2026, 11, 28)), '2026-12-28');
  let now = new Date(2026, 11, 24); const c = C.createCollection(mem(), { now: () => now });
  assert.equal(c.claimWeekly(c.weekly().goals[0].id), 0);
  for (let i = 0; i < 12; i++) c.recordMatch({ opp: C.FOES[0], league: C.FOES[0].league, won: true, score: { me: 11, opp: 1 }, summary: SUM });
  for (let i = 0; i < 4; i++) c.endSurvivalMatch(true);
  const ids = c.weekly().goals.map((g) => g.id); assert.equal(new Set(ids).size, 3);
  assert.deepEqual(ids.map((id) => c.claimWeekly(id)), [2, 2, 4]); assert.equal(c.claimWeekly(ids[0]), 0);
  now = new Date(2026, 11, 10); assert.equal(c.weekly().key, '2026-12-21'); assert.equal(c.claimWeekly(ids[0]), 0);
  now = new Date(2026, 11, 30); assert.ok(c.weekly().goals.every((g) => g.value === 0 && !g.claimed));
});
test('업적: 한 번만 받는다', () => {
  const c = C.createCollection(mem()); const rec = { ...REC, wins: 1 };
  assert.equal(c.claimAchievement('win1', null, REC), 0); assert.equal(c.claimable(null, rec), 1);
  assert.equal(c.claimAchievement('win1', null, rec), 1); assert.equal(c.claimAchievement('win1', null, rec), 0);
});
test('연승 도전: 이기면 이어지고 지면 끝난다. 상대 데이터가 항상 유효하다', () => {
  const c = C.createCollection(mem()); c.startSurvival(9);
  for (let i = 1; i <= 3; i++) assert.equal(c.endSurvivalMatch(true).streak, i);
  assert.equal(c.survival().n, 3); assert.deepEqual(c.endSurvivalMatch(false), { streak: 3, best: 3, isBest: false, over: true }); assert.equal(c.survival(), null);
  const ids = new Set(C.FOES.map((f) => f.id));
  for (let seed = 0; seed < 50; seed++) for (let n = 0; n < 32; n++) {
    const f = C.survivalFoe(n, seed); assert.ok(ids.has(`${f.league}:${f.name}`)); assert.equal(f.league, LEAGUES[Math.floor((n % 15) / 3)]);
    assert.ok(Object.values(makeAiParams(f.league, f.tier, f.style, f.cycle)).every((x) => x !== undefined && !Number.isNaN(x)));
  }
});
test('깨진 저장도 기본값으로 열린다', () => {
  for (const raw of ['{', 'null', '[]', '{"foes":5,"weekly":"x","survival":{"n":-1}}']) { const s = C.createCollection(mem({ [C.COLLECTION_KEY]: raw })).load(); assert.deepEqual(s.foes, {}); assert.equal(s.survival, null); }
});
test('백업: 한글 포함 왕복, 닉네임 제외, 깨진 코드는 저장을 건드리지 않는다', () => {
  const a = mem({ 'tabgu-king-save-v1': '{"n":"도민구"}', 'tabgu-king-nick-locked-v1': '{"nick":"x"}', other: '1' });
  const code = B.exportBackup(a); const b = mem({ 'tabgu-king-records-v1': '{}', 'tabgu-king-nick-locked-v1': '{"nick":"y"}' });
  for (const x of ['', 'abc', code.slice(0, -9), 'TK1.' + btoa('{"evil":"1"}')]) assert.equal(B.importBackup(x, b), false);
  assert.ok('tabgu-king-records-v1' in b.d); assert.equal(B.importBackup(` ${code}\n`, b), true);
  assert.deepEqual(b.d, { 'tabgu-king-save-v1': '{"n":"도민구"}', 'tabgu-king-nick-locked-v1': '{"nick":"y"}' });
});
// side 가 점수를 잃게 한다: 받는 쪽이면 놓치고, 서브하는 쪽이면 받은 공을 돌려준 뒤 놓친다
const lose = (m, side) => {
  if (m.state === 'POINT') m.nextPoint();
  const shot = (s) => createShot({ from: { side: s, x: 50 }, aim: { targetX: 50, power: 0.3, spin: 0 }, stats: { power: 3, spin: 3, focus: 3 } });
  m.serve(shot(m.server));
  if (m.rally && m.rally.receiver !== side) m.respond({ grade: 'GOOD' }, shot(m.rally.receiver));
  m.respond({ grade: 'MISS' });
};
test('5점 경기: 5점에 끝나고 4:4 는 듀스, 11점 기본은 그대로', () => {
  assert.equal(serverFor('me', 20, true), 'me');
  for (const [winScore, want] of [[5, 5], [undefined, 11]]) {
    const m = createMatch({ winScore }); while (!m.winner) lose(m, 'opp'); assert.deepEqual(m.score, { me: want, opp: 0 });
  }
  const d = createMatch({ winScore: 5 }); for (let i = 0; i < 4; i++) { lose(d, 'opp'); lose(d, 'me'); }
  lose(d, 'opp'); assert.equal(d.winner, null); lose(d, 'opp'); assert.deepEqual(d.score, { me: 6, opp: 4 }); assert.equal(d.winner, 'me');
});
test('초상 자리: 선수 45명과 주인공 모두 서로 다른 파일명이 있다', async () => {
  const { PORTRAITS } = await import(`../src/ui/art.js?v=${v}`);
  const ids = ['도민구', ...C.FOES.map((f) => f.name)].map((n) => PORTRAITS[n]); assert.ok(ids.every(Boolean)); assert.equal(new Set(ids).size, 46);
});
test('체험판: 스토어 주소가 있어야 켜지고, 아마추어 1회차만 열린다', async () => {
  const T = await import(`../src/game/trial.js?v=${v}`);
  for (const e of [undefined, {}, { storeUrl: '' }, { storeUrl: 'javascript:alert(1)' }]) assert.equal(T.storeUrlOf(e), null);
  assert.equal(T.storeUrlOf({ storeUrl: 'https://play.google.com/x' }), 'https://play.google.com/x');
  assert.deepEqual([null, { league: 'amateur', cycle: 1 }, { league: 'third', cycle: 1 }, { league: 'amateur', cycle: 2 }].map(T.seasonLocked), [false, false, true, true]);
  assert.deepEqual([0, 1, 2, 3, 15].map((n) => T.foeLocked(C.survivalFoe(n, 1))), [false, false, false, true, true]);
});
