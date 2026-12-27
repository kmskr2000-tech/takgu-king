import test from 'node:test';
import assert from 'node:assert/strict';
import * as CR from '../proto/career.js';
import { DIVS, FOES, HABITS, matchFor, TYPES } from '../proto/foes.js';
import { HAND_IDS, HANDS } from '../proto/hands.js';
import * as FLOW from '../proto/flow.js';
import * as STORY from '../proto/story.js';
import * as COMIC from '../proto/comic.js';
import { careerRun, divRun, playBot } from '../proto/bot.js';

const league = (seed, win, C = CR.newCareer(seed)) => { if (!C.season) CR.openSeason(C); while (C.phase === 'league') { const id = C.season.offer.at(-1); assert.ok(CR.choose(C, id)); CR.note(C, id, win(C.season.r)); CR.record(C, win(C.season.r)); } return C; };

test('한 시즌: 모두 같은 수를 치고, 나는 한 사람과 한 번씩만 친다', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const C = CR.newCareer(seed), S = CR.openSeason(C); assert.equal(CR.place(S), 8); assert.equal(S.offer.length, 2); assert.ok(S.offer.every((id) => FOES[id].power <= 2)); league(seed, (r) => r % 2 === 0, C);
    assert.equal(new Set(S.played.map((p) => p.id)).size, 7); for (const r of Object.values(S.rows)) assert.equal(r.w + r.l, 7); assert.equal(Object.values(S.rows).reduce((a, r) => a + r.w, 0), 28);
  }
});
test('4위 안이면 대회, 순위가 공 수다. 못 들면 짧은 시즌을 다시 친다', () => {
  const A = league(3, () => true); assert.equal(A.phase, 'cup'); assert.equal(A.season.end, 1); assert.equal(A.cup.balls, 3);
  const B = league(3, () => false); assert.equal(B.phase, 'miss'); assert.equal(B.cup, null); const S = CR.openSeason(B, true); assert.equal(S.ids.length, 5); assert.ok(S.ids.includes('jo') && S.ids.includes('gyesan')); assert.equal(CR.place(S), 6);
  assert.deepEqual([1, 2, 3, 4].map((r) => CR.BALLS(r)), [3, 2, 1, 1]); assert.deepEqual([1, 2, 3, 4].map((r) => CR.BALLS(r, 3)), [3, 3, 2, 2]);
});
test('대회: 지면 공 하나로 같은 상대와 다시, 셋을 이기면 우승, 공이 없으면 탈락', () => {
  const C = league(5, () => true), go = (w) => { CR.beginCup(C); return CR.recordCup(C, w); }; assert.deepEqual(CR.cupIds(C), ['han', 'haneul', 'sunja']); assert.equal(CR.cupFoe(C), 'han');
  assert.deepEqual([go(false), go(true), go(false), go(true), go(true)], ['again', 'next', 'again', 'next', 'champ']); assert.equal(C.phase, 'champ'); CR.promote(C); assert.equal(C.phase, 'league'); assert.equal(C.div, 1); assert.ok(C.show.includes(0));
  const D = league(5, () => true); D.cup.balls = 1; CR.beginCup(D); assert.equal(CR.recordCup(D, false), 'out'); assert.equal(D.phase, 'miss');
});
test('치다가 꺼도 그 판과 점수가 남는다', () => {
  const C = CR.newCareer(9); CR.openSeason(C); CR.choose(C, C.season.offer[0]); C.cur.score = [3, 2]; const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), tut: true, wins: { sunja: 1 }, tech: ['cut'], career: JSON.parse(JSON.stringify(C)) }, t = FLOW.nextTask(s);
  assert.deepEqual(t.go, ['cplay']); assert.equal(t.why, '3 대 2에서 멈췄다');
});
test('명단: 유형과 버릇이 있고, 글이 칸을 넘지 않는다', () => {
  for (const f of Object.values(FOES)) { assert.ok(TYPES[f.type], f.id); for (const h of f.habits) assert.ok(HABITS[h], h); for (const s of [f.line, f.win, f.loss]) assert.ok(s && s.length <= 18, `${f.name}: ${s}`); if (f.gives) assert.ok(HANDS[f.gives], f.gives); assert.ok(matchFor(f).tune.poise > 0); }
  for (const t of Object.values(TYPES)) { assert.ok(t.rule.every((r) => r.length <= 20)); assert.ok(t.tip.length <= 13, t.tip); } assert.equal(DIVS.length, 5);
});
test('장면: 다섯 부 이야기의 말풍선은 16자 이하, 할 일의 까닭은 17자 이하', () => {
  const C = league(5, () => true), s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), tut: true, wins: { sunja: 1 }, tech: ['cut'], career: C }; for (const c of STORY.SCENES) for (const [who, l] of FLOW.linesOf(c, s)) if (who[0] !== '#') assert.ok(l.length <= 16, l);
  assert.equal(FLOW.pendingScene({ ...s, career: null }).id, 'first'); assert.equal(FLOW.pendingScene({ ...s, seen: ['first', 'entry', 'dues'] }).id, 'cup');
  for (let seed = 1; seed < 30; seed++) { const K = CR.newCareer(seed); CR.openSeason(K); while (K.phase === 'league') { const t = FLOW.nextTask({ ...s, career: K }); assert.ok(t.why.length <= 17, t.why); assert.deepEqual(t.go, ['pick']); CR.choose(K, K.season.offer[0]); CR.record(K, seed % 3 > 0); } }
});
test('옛 저장에서는 탁구장과 설정만 가져온다', () => {
  const s = FLOW.load(null, FLOW.newCareerSave({ wins: { sunja: 3 }, hung: ['sunja'], opt: { snd: false }, gym: { dues: 90, own: ['score'] } })); assert.equal(s.gym.dues, 90); assert.equal(s.opt.snd, false); assert.deepEqual(s.wins, {}); assert.deepEqual(s.hung, []); assert.equal(FLOW.pendingScene(s), null);
});
test('난이도: 중간 실력은 구 리그를 한두 시즌에, 서툴러도 네 시즌쯤에 넘는다', () => {
  const o = (sigma) => ({ sigma, posErr: 8, slip: 0.15, react: 0.28, ease: 1.08 }), run = (g, n = 16) => Array.from({ length: n }, (_, i) => divRun(i + 1, o(g))), avg = (L) => L.reduce((a, r) => a + r.seasons, 0) / L.length;
  const mid = avg(run(0.08)), low = run(0.088).map((r) => r.seasons).sort((a, b) => a - b)[8]; assert.ok(mid >= 1 && mid < 2, `중간 ${mid}`); assert.ok(low <= 4, `서툰 ${low}`);
});

test('정찰 보고: 전체판 인트로는 가만히 둬도 1분 이하, 찍히는 줄과 말풍선은 칸을 넘지 않는다', () => {
  assert.ok(FLOW.SCOUT.reduce((a, c) => a + c.len, 0) <= 60); for (const c of FLOW.SCOUT) for (const [, l] of c.say) assert.ok(l.length <= 16, l);
  const C = league(5, () => true), s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), career: C }; for (const c of STORY.SCENES) for (const [who, L] of FLOW.linesOf(c, s)) if (who === '#report') assert.ok(L.length <= 5 && L.every((l) => l.length <= 16), L.join());
});
test('연말 보고: 한 시즌이 한 해, 떨어진 해에도 한 번만 나온다', () => {
  const C = CR.newCareer(3); CR.openSeason(C); assert.equal(CR.yearOf(C), 11); const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), career: C }; assert.equal(FLOW.yearEnd(s), null); while (C.phase === 'league') { CR.choose(C, C.season.offer[0]); CR.record(C, false); }
  assert.equal(C.phase, 'miss'); const y = FLOW.yearEnd(s); assert.equal(y.told, 11); for (const l of y.lines[0][1]) assert.ok(l.length <= 18, l); C.told = 11; assert.equal(FLOW.yearEnd(s), null); CR.openSeason(C, true); assert.equal(CR.yearOf(C), 12); assert.equal(CR.yearOf({ no: 3 }), 13);
});

test('처음부터 끝까지: 다섯 부를 우승하면 최종 보고서, 그 뒤는 방어 시즌. 장면은 한 번씩만 나온다', () => {
  const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), tut: true, wins: { sunja: 1 }, tech: ['cut'], seen: ['intro', 'dues'], career: CR.newCareer(7), gym: { mem: 0, own: [] } }, C = s.career; CR.openSeason(C); const seen = [];
  const watch = () => { for (let c, n = 0; (c = FLOW.nextScene(s)); n++) { assert.ok(n < 12, c.id); assert.ok(!seen.includes(c.id), c.id); seen.push(c.id); if (c.told) C.told = c.told; else s.seen.push(c.id); for (const b of FLOW.linesOf(c, s)) { if (b[0] === '#comic') assert.ok(COMIC.PAGES[b[1]], b[1]); if (b[0] === '#old') assert.ok(STORY.OLD[b[1]]); } } };
  for (let d = 0; d < 6; d++) {
    assert.equal(C.div, Math.min(d, 4)); watch(); while (C.phase === 'league') { assert.ok(C.season.offer.length); const id = C.season.offer[0]; assert.ok(CR.choose(C, id)); CR.note(C, id, true, CR.isDeep(C, id)); CR.record(C, true); s.gym.mem = Math.min(22, s.gym.mem + 1); watch(); }
    while (C.phase === 'cup') { watch(); const { id } = CR.beginCup(C), last = C.cup.i === 2; CR.note(C, id, true, CR.isDeep(C, id, last)); if (CR.recordCup(C, true) === 'champ' && !s.hung.includes(id)) s.hung.push(id); }
    watch(); const go = FLOW.nextTask(s).go[0]; if (d === 0 || d === 2) assert.equal(go, 'show'); if (d === 4) { assert.equal(go, 'final'); s.ends.push('fun'); s.lastEnd = 'fun'; } CR.promote(C);
  }
  watch(); assert.equal(s.hung.length, 5); assert.equal(C.title.n, 1); for (const c of STORY.SCENES) if (!['jabd', 'readd', 'rookie', 'fall', 'miss', 'kit', 'first', 'entry', 'dues', 'slot2'].includes(c.id)) assert.ok(seen.includes(c.id), `안 나온 장면 ${c.id}`);
});
test('새것은 한 판에 하나: 장면, 베끼기, 귀띔이 같은 판 뒤에 겹치지 않고, 밀린 것도 끝내 다 나온다', () => {
  for (const seed of [3, 7, 11, 20]) {
    const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), tut: true, wins: { sunja: 1 }, tech: ['cut'], seen: ['intro', 'first', 'entry'], saw: [], career: CR.newCareer(seed), gym: { mem: 0, own: [] } }, C = s.career, taught = {}; CR.openSeason(C);
    const story = (c) => ['cup', 'xeno', 'si', 'win2', 'kr', 'asia', 'world', 'keep'].includes(c.id), add = (id) => (taught[STORY.turn(s)] ??= []).push(id);
    const home = () => { for (let i = 0; i < 20; i++) { // 탁구장에 돌아와 장면을 보고, 할 일이 베끼기면 베낀다
      const c = FLOW.nextScene(s); if (c) { c.take?.(s); if (c.told) C.told = c.told; else s.seen.push(c.id); if (c.teach || /^(hint|fuse)_/.test(c.id)) add(c.id); else if (story(c)) (taught[STORY.turn(s)] ??= []).story = true; continue; }
      const [k, id] = FLOW.nextTask(s).go; if (k === 'lesson') s.kit.push(id); else if (k === 'drill') s.tech.push(id); else return; add(id); STORY.mark(s); if (s.slot.length < 1) s.slot.push(s.kit[0] ?? id); } assert.fail('끝나지 않는다'); };
    const win = (id, deep) => { const f = FOES[id]; CR.note(C, id, true, deep); for (const h of [f.gives, deep && f.deepGives]) if (h && !s.kit.includes(h) && !s.saw.includes(h)) s.saw.push(h); const t = TYPES[f.type].tech; if (t && !s.tech.includes(t)) s.note[t] = 5; s.gym.mem = Math.min(22, Math.floor(STORY.turn(s) / 2.5)); };
    for (let d = 0; d < 5; d++) {
      while (C.phase === 'league') { home(); const id = C.season.offer[0]; CR.choose(C, id); win(id, CR.isDeep(C, id)); CR.record(C, true); } while (C.phase === 'cup') { home(); const { id } = CR.beginCup(C), deep = CR.isDeep(C, id, C.cup.i === 2); win(id, deep); if (CR.recordCup(C, true) === 'champ') s.hung.push(id); }
      if (d === 4) s.ends.push('fun'); if (CR.SHOW[d]) { home(); CR.note(C, 'xeno', false); } CR.promote(C); home(); // 시범전이 없는 부는 우승하자마자 올라간다
    }
    for (const [n, L] of Object.entries(taught)) { assert.ok(L.length < 2, `${n}판 뒤 ${L}`); assert.ok(!(L.story && L.length), `${n}판 뒤 이야기와 ${L}`); } for (let i = 0; i < 12 && C.phase === 'league'; i++) { win(C.season.offer[0], false); CR.choose(C, C.season.offer[0]); CR.record(C, true); home(); }
    assert.equal(s.tech.length, 4); assert.ok(s.kit.length >= 11, `${s.kit}`); for (const id of ['dues', 'slot2', 'base1', 'base2', 'base3']) assert.ok(s.seen.includes(id), `안 나온 장면 ${id}`);
  }
});
test('결말 넷: 접수는 늘 고를 수 있고, 나머지는 관찰과 조사 진척으로 열린다. 만화 칸의 글은 한 줄', () => {
  const s = { ...FLOW.fresh(), ...FLOW.newCareerSave(null), career: CR.newCareer(1) }; CR.openSeason(s.career); assert.deepEqual(STORY.ENDS.map((e) => e.ok(s)), [true, false, false, false]); for (const e of STORY.ENDS) { assert.ok(COMIC.PAGES[`e_${e.id}`]); assert.ok(STORY.endScene(e.id).lines.length >= 3); }
  for (const p of Object.values(COMIC.PAGES).flat()) assert.ok((p.cap ?? p.say[1]).length <= 26, p.cap); assert.equal(COMIC.tapTo('crash', 0), 2.6); assert.equal(COMIC.tapTo('crash', 99), Infinity);
});
test('정찰 기지: 물건은 고를 것을 늘리고, 관원이 모이면 탁구장이 다섯 번 자란다', async () => {
  const GYM = await import('../proto/gym.js?v=37'), { BASE, levelOf, nextBase } = await import('../proto/base.js?v=37');
  let moved = 0; for (let seed = 1; seed < 40; seed++) {
    const C = CR.newCareer(seed); C.div = 1; CR.openSeason(C); const old = [...C.season.offer]; assert.ok(CR.redraw(C)); assert.equal(C.season.offer.length, old.length); assert.equal(new Set(C.season.offer).size, old.length); assert.ok(C.season.offer.every((id) => !old.includes(id))); assert.ok(!CR.redraw(C)); moved++;
    const id = C.season.offer[0], other = C.season.offer[1]; CR.choose(C, id, true); if (!FOES[other].rival) assert.equal(CR.known(C, other), 2); CR.record(C, true); assert.ok(!CR.canRedraw(C)); while (C.phase === 'league') { CR.choose(C, C.season.offer[0]); CR.record(C, true); } assert.equal(new Set(C.season.played.map((p) => p.id)).size, C.season.rounds);
  } assert.equal(moved, 39);
  assert.deepEqual([0, 3, 4, 9, 13, 18, 21, 22, 30].map(levelOf), [0, 0, 1, 2, 3, 4, 4, 5, 5]); assert.equal(nextBase(22), null); assert.ok(BASE.at(-1).need <= GYM.memCap({ own: GYM.ITEM_IDS }));
});
test('대회에서 떨어지면: 세 판만 치고 떨어진 그 라운드의 같은 상대로 돌아간다', () => {
  const C = league(5, () => true); CR.beginCup(C); CR.recordCup(C, true); const id = CR.cupFoe(C); while (C.phase === 'cup') { CR.beginCup(C); CR.recordCup(C, false); }
  assert.equal(C.phase, 'miss'); assert.deepEqual(CR.backOf(C), { i: 1, foes: CR.cupIds(C) }); const old = JSON.parse(JSON.stringify(C)); assert.equal(CR.backOf(old).i, 1); // 저장했다 켜도 같다
  const S = CR.openSeason(C, true); assert.equal(S.ids.length, CR.RETRY); league(5, () => false, C); assert.equal(C.phase, 'cup', '꼴찌라도 나간다'); assert.equal(C.cup.balls, 1); assert.equal(C.cup.i, 1); assert.equal(CR.cupFoe(C), id);
  CR.beginCup(C); assert.equal(CR.recordCup(C, true), 'next'); CR.beginCup(C); assert.equal(CR.recordCup(C, true), 'champ'); CR.promote(C); assert.equal(C.season.back, undefined); assert.equal(CR.backOf(C), null);
});
test('난이도 순서: 결승은 뒤로 갈수록 어렵고, 제노 결승이 가장 높은 고비다. 리그에는 벽이 없다', () => { // 결승은 한 번 돌 때 한두 판뿐이라 50번으로는 5%p 가 흔들린다. 400번 돌리면 89, 76, 62, 54, 44%
  const o = { sigma: 0.08, posErr: 8, slip: 0.15, react: 0.28, ease: 1.08 }, T = {}; for (let i = 1; i <= 150; i++) for (const [k, [w, l]] of Object.entries(careerRun(i, o).tally)) { (T[k] ??= [0, 0])[0] += w; T[k][1] += l; }
  const p = (k) => T[k][0] / (T[k][0] + T[k][1]), F = DIVS.map((d, i) => p(`${i}${d.host}*`)); for (let i = 1; i < 5; i++) assert.ok(F[i] < F[i - 1] + 0.05, `결승 ${F.map((x) => x.toFixed(2))}`);
  assert.ok(F[4] > 0.33 && F[4] < 0.53, `제노 ${F[4]}`); assert.ok(F[0] - F[4] > 0.25); for (const k in T) if (!k.endsWith('*') && T[k][0] + T[k][1] > 135) assert.ok(p(k) > F[4] - 0.04 && p(k) > 0.4, `${k} ${p(k)}`);
});
test('응용기: 하나만 끼웠을 때 늘 정답도, 늘 손해도 없다', () => { // 카드 없이도 타구를 바꿔 치고 띄워 칠 줄 아는 사람과 견준다
  const o = { sigma: 0.08, posErr: 8, slip: 0.15, react: 0.28, ease: 1.08, techs: ['cut', 'drive', 'jab', 'read'], useCut: true, useDrive: true, serveErr: 0.08 }, OWN = { float: 'float', jab: 'jab', feint: 'feint' }, L = ['ren', 'priya', 'nguyen', 'bat', 'arif', 'mei', 'ole'], best = new Set();
  const rate = (id, hands) => { let w = 0; const own = OWN[hands[0]]; for (const style of new Set(['', 'beat', 'float', own ? `${own}+beat` : ''])) { let n = 0; for (let i = 1; i <= 60; i++) if (playBot({ ...o, ...matchFor(id, { div: FOES[id].div }), hands, style, seed: i * 31 + 7 }).winner === 'me') n++; w = Math.max(w, n); } return w / 60; }, base = L.map((id) => rate(id, [])), G = {};
  for (const h of HAND_IDS) { G[h] = L.map((id, i) => rate(id, [h]) - base[i]); const a = G[h].reduce((x, y) => x + y, 0) / L.length; assert.ok(a > -0.06 && a < 0.12, `${HANDS[h].name} ${a.toFixed(2)}`); }
  L.forEach((_, i) => best.add(HAND_IDS.reduce((a, b) => (G[b][i] > G[a][i] ? b : a)))); assert.ok(best.size >= 3, [...best].join());
});
