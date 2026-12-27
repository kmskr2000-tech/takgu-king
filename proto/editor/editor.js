// 탁구왕 에디터. 게임은 play.html 안에서 그대로 돌고, 여기서는 값과 그림과 장면만 바꿔 넣는다. 설명은 docs/editor.md
import { LOOK0, PALETTES } from './post.js?v=1';
import { ADJ0, adjust, bounds, canvas, colors, copy, ctx, fitCell, fitSheet, flat, loadImg, pixelPad, toBlob } from './image.js?v=1';

const $ = (id) => document.getElementById(id), KEY = 'takgu.editor.v1', clone = (x) => JSON.parse(JSON.stringify(x));
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) if (k === 'on') for (const [t, f] of Object.entries(v)) e.addEventListener(t, f); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null)); return e; };
const btn = (t, f, o = {}) => el('button', { type: 'button', textContent: t, on: { click: f }, ...o });
const WHO = { sunja: '오순자', haneul: '차하늘', docheol: '마도철', yuna: '서유나', xeno: '제노' }, LADDER = Object.keys(WHO), KIND = { push: '보통', cut: '커트', drive: '드라이브', jam: '몸쪽', slow: '느린' };
const S = Object.assign({ tune: {}, look: { ...LOOK0 }, mine: [], adj: {}, jump: null, tab: 'scene', o: { rival: 'sunja', me: 0, opp: 0, racket: 'wall', intro: false, deep: false, night: 0, balls: 3, hands: [], king: 0, week: 0, state: 'max', skill: 'mid', img: 'minku', anim: 'idle', cell: 0 } }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } })());
S.look = { ...LOOK0, ...S.look }; const O = S.o; O.stage ??= 0; let later = 0; const keep = () => { clearTimeout(later); later = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 저장이 막혀도 계속 쓴다 */ } }, 200); };
let ed = null, p = null, frame = null, tick = 0, serial = 0; const toast = (t) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tick); tick = setTimeout(() => $('toast').classList.remove('on'), 2200); };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), guard = (f) => async (...a) => { try { await f(...a); } catch (e) { console.error(e); toast(e.message); } };

// ── 게임 화면 ────────────────────────────────────────
const host = window.__edit = { images: {}, onError: (t) => { if (!ed?.p) { $('msg').textContent = `게임을 불러오지 못했어요. ${t}`; $('msg').className = 'bad'; } else console.warn(t); }, onModules: (e) => { ed = e; base.clear(); applyTune(); }, onReady: (e) => { p = e.p; $('msg').textContent = ''; if (e.fx) e.fx.look = S.look; syncBar(); run(S.jump ?? { k: 'screen', a: 'gym', state: 'max' }); draw(); } };
function mount() { ed = p = null; $('msg').textContent = '게임을 불러오는 중'; $('msg').className = ''; const f = el('iframe', { src: `play.html?hand=1&hd=1&n=${serial += 1}`, title: '탁구왕' }); f.setAttribute('allow', 'autoplay; vibrate'); $('fit').replaceChildren(f); frame = f; }
let vw = 0, vh = 0;
function fit() {
  const r = $('stage').getBoundingClientRect(), wide = innerWidth >= 860, w = wide ? Math.min(r.width, Math.round(r.height * 0.5)) : innerWidth, h = wide ? r.height : innerHeight - $('bar').offsetHeight - parseFloat(getComputedStyle(document.body).paddingBottom || 0);
  if (w !== vw || Math.abs(h - vh) > 1) { vw = w; vh = h; $('fit').style.width = `${w}px`; $('fit').style.height = `${h}px`; } const k = Math.min(1, r.width / w, r.height / h); $('fit').style.transform = `scale(${k}) translateX(-50%)`;
}
new ResizeObserver(fit).observe($('stage')); addEventListener('resize', fit);

const RATES = [1, 0.5, 0.25, 2], AUTO = { low: ['서툰 손', { sigma: 0.1, posErr: 10, slip: 0.3, react: 0.33 }], mid: ['보통 손', { sigma: 0.075, posErr: 8, slip: 0.15, react: 0.28 }], high: ['잘 치는 손', { sigma: 0.045, posErr: 4, slip: 0.05, react: 0.2 }] };
let auto = '', paused = false, rate = 1;
function syncBar() { if (ed) { ed.clock.on = !paused; ed.clock.rate = rate; ed.auto = auto ? AUTO[auto][1] : null; } $('play').textContent = paused ? '계속' : '멈춤'; $('play').classList.toggle('on', paused); $('step').disabled = !paused; $('rate').textContent = `빠르기 ${rate}배`; $('rate').classList.toggle('on', rate !== 1); $('auto').textContent = auto ? `자동: ${AUTO[auto][0]}` : '자동 경기'; $('auto').classList.toggle('on', !!auto); }
$('play').onclick = () => { paused = !paused; syncBar(); }; $('step').onclick = () => { if (ed) ed.clock.step = 1; };
$('rate').onclick = () => { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; syncBar(); };
$('auto').onclick = () => { const k = ['', ...Object.keys(AUTO)]; auto = k[(k.indexOf(auto) + 1) % k.length]; syncBar(); };
$('open').onclick = () => { const shut = document.body.classList.toggle('shut'); $('open').textContent = shut ? '편집' : '닫기'; if (!shut) draw(); };

// ── 장면 바로 가기 ───────────────────────────────────
const BALLS = ['wall', 'fast', 'aside', 'blank', 'mirror', 'fresh', 'six', 'lap1', 'lap2', 'lap3'], TECHS = ['cut', 'drive', 'jab', 'read'], ones = (n) => Object.fromEntries(LADDER.slice(0, n).map((r) => [r, 1]));
const STATES = { new: '맨 처음', door: '오순자를 이긴 뒤', five: '다섯 명을 다 이긴 뒤', hung: '첫째 밤을 넘긴 뒤', max: '모두 열림' };
/** 저장을 원하는 진행 상태로 갈아 끼운다. 실제 플레이 기록과는 다른 자리에 저장된다 */
function setState(name, extra = {}) {
  const { flow, gym } = ed.M, s = p.save, opt = s.opt, n = flow.fresh(), i = Object.keys(STATES).indexOf(name);
  if (i >= 1) Object.assign(n, { tut: true, wins: ones(i >= 2 ? 5 : 1), tech: i >= 2 ? [...TECHS] : ['cut'] });
  if (i >= 3) n.hung = ['sunja']; if (i >= 4) Object.assign(n, { hung: [...LADDER], king: 20, balls: [...BALLS], flags: 1, note: Object.fromEntries(TECHS.map((t) => [t, flow.NEED])) });
  n.gym = gym.newGym({ ...n, wins: {} }); if (i >= 4) { n.gym.own = [...gym.ITEM_IDS]; n.gym.mem = gym.memCap(n.gym); n.gym.dues = 999; }
  if (i >= 1) { n.seen = ['intro', ...flow.SCENES.map((c) => c.id)]; n.used = Object.keys(flow.THINGS); }
  for (const k of Object.keys(s)) delete s[k]; Object.assign(s, n, { opt }, extra); store();
}
const store = () => frame.contentWindow.localStorage.setItem('takgu.wall.hand', JSON.stringify(p.save));
const press = async (id, done) => { for (let i = 0; i < 60 && !done(); i++) { p.buttons.find((b) => b.id === id)?.go(); await wait(60); } if (!done()) throw new Error('그 장면으로 가지 못했어요'); };
const until = async (f) => { for (let i = 0; i < 60 && !f(); i++) await wait(50); };
const gymAt = () => { p.enterGym(); };
const SCENE = { haneul: ['차하늘이 찾아온다', { wins: ones(1) }], docheol: ['마도철이 찾아온다', { wins: ones(2) }], yuna: ['서유나가 찾아온다', { wins: ones(3) }], xeno: ['제노가 찾아온다', { wins: ones(4) }], finale: ['마지막 장면', {}], night: ['밤에 다시 와', { hung: [] }], king: ['이긴 사람이 남는다', { hung: ['sunja'] }], league: ['리그 팀 결성', {}], note: ['노트를 받는다', { wins: ones(1), note: { cut: 1 } }], shelf: ['사인볼 선반', {}], dues: ['회비를 받는다', { wins: ones(1) }], moved: ['자리를 바꿨다', { moved: 1 }], ending: ['첫 시즌 뒤 맺음', {}] };
const SCREENS = { title: '시작 화면', intro: '인트로', gym: '탁구장', ladder: '라이벌', note: '기술', shelf: '옷장', decor: '꾸미기', guide: '안내', night: '밤 준비', hands: '한 수 고르기', king: '왕 자리 준비' }, DRILL = { free: '자유 연습', tutorial: '처음 훈련', cut: '커트', drive: '드라이브', jab: '찌르기', read: '읽기' };
let busy = false;
const run = guard(async (j) => {
  if (!p || busy) return; busy = true; paused = false; syncBar(); const M = ed.M, st = j.state ?? 'max', seed = 20261225;
  try {
    if (j.k === 'match') { setState('max'); p.start(j.rival, { quick: !j.intro, base: j.racket, score: j.me || j.opp ? [j.me, j.opp] : null, ...(j.deep && M.sim.SERIOUS[j.rival] ? { spar: true, tune: M.sim.SERIOUS[j.rival] } : {}) }); } else if (j.k === 'night') {
      const r = LADDER[j.i], stage = j.stage ?? 0; setState('five', { hung: LADDER.slice(0, stage), racket: j.racket === 'drive' ? 'haneul' : 'minku', night: { stage, racket: j.racket === 'drive' ? 'haneul' : 'minku', balls: j.balls, i: j.i, score: null, seed, hands: [...j.hands], gone: [], shown: [], offer: null } }); if (stage === 4) p.save.seen = p.save.seen.filter((x) => x !== 'finale'); p.start(r, { night: true, quick: true, hands: j.hands, tune: M.hands.nightTune(stage, r, j.hands), base: j.racket });
    } else if (j.k === 'king') {
      setState('max', { racket: j.racket === 'drive' ? 'haneul' : 'minku' }); const old = p.run; gymAt(); p.go('king'); await until(() => p.screen === 'king'); await press('go', () => p.run && p.run !== old && p.screen === 'match');
      if (j.i) { p.run.i = p.run.n = j.i; const k = M.sim.kingMatch(j.i, p.save.hung); p.start(k.rival, { king: k, tune: k.tune, base: j.racket, score: k.score, to: k.to, cap: k.cap }); }
    } else if (j.k === 'league') { const L = M.league.newSeason(seed); while (L.week < j.week) { M.league.beginTie(L); for (let i = 0; i < 3; i++) { L.tie.who = L.tie.bench[0]; M.league.record(L, i < 2); } } setState('max', { league: L }); gymAt(); p.go('league'); } else if (j.k === 'drill') { setState('max', TECHS.includes(j.a) ? { tech: TECHS.slice(0, TECHS.indexOf(j.a)) } : {}); p.startDrill(j.a); } else if (j.k === 'scene') {
      const x = clone(SCENE[j.a][1]); if (j.a === 'ending') { x.league = M.league.newSeason(seed); x.league.done = 1; } setState('max', x); if (j.a === 'dues') p.save.gym = M.gym.newGym({ ...p.save, wins: {} }); p.save.seen = p.save.seen.filter((s) => s !== j.a); gymAt();
    } else if (j.k === 'state') { setState(st); if (st === 'new') { gymAt(); p.go('title'); } else gymAt(); } else if (j.a === 'intro') { setState('new'); gymAt(); p.go('title'); await until(() => p.screen === 'title'); await press('go', () => p.screen === 'intro'); } else if (j.a === 'hands') { setState('five', { night: { stage: 0, racket: 'minku', balls: 3, i: 1, score: null, seed, hands: [], gone: [], shown: [], from: 'sunja', offer: M.hands.deal(seed, 1, 'sunja', {}) } }); gymAt(); p.go('hands'); } else { setState(st); gymAt(); if (j.a !== 'gym') p.go(j.a); }
    S.jump = j; keep();
  } finally { busy = false; }
});
const live = () => { const m = p?.m; if (!m || m.R.wall || p.screen !== 'match') { toast('경기 중에만 쓸 수 있어요'); return null; } if (m.over) { toast('이미 끝난 경기예요'); return null; } return m; };
/** 점수 하나를 준다. end 면 그 자리에서 경기를 끝낸다 */
function give(who, end) {
  const m = live(); if (!m) return; const you = who === 'me' ? 'opp' : 'me'; m.score[who] = end ? Math.max(m.to, m.score[you] + 2, m.score[who] + 1) : m.score[who] + 1; m.points += 1; m.rallyHits.push(m.myHits); m.chance = false; const a = m.score[who], b = m.score[you];
  if (end || (a >= m.to && a - b >= 2) || a >= m.to + 2) { m.over = true; m.winner = who; } m.phase = 'point'; m.timer = 0.8; m.streak = 0; const cause = { who, why: who === 'me' ? 'finish' : 'none', v: 0 }; m.cause = cause; m.events.push({ type: 'point', t: m.t, who, cause, over: m.over });
}
const poise = (k) => { const m = live(); if (!m) return; m.chance = k <= 0; m.poise = m.R.poise * k; if (m.chance) m.events.push({ type: 'chance', t: m.t }); };

const stepper = (label, key, lo, hi, show = (v) => v) => { const b = el('b', { textContent: show(O[key]) }), add = (d) => () => { O[key] = Math.max(lo, Math.min(hi, O[key] + d)); b.textContent = show(O[key]); keep(); }; return el('div', { className: 'line' }, el('span', { textContent: label }), el('div', { className: 'step' }, btn('−', add(-1), { ariaLabel: `${label} 줄이기` }), b, btn('+', add(1), { ariaLabel: `${label} 늘리기` }))); };
const chips = (map, cur, pick) => { const box = el('div', { className: 'chips' }); for (const [k, t] of Object.entries(map)) box.append(btn(t, () => { pick(k); [...box.children].forEach((c, i) => c.classList.toggle('on', Object.keys(map)[i] === cur())); keep(); }, { className: k === cur() ? 'on' : '' })); return box; };
const h = (t, s) => el('h2', {}, t, s ? el('small', { textContent: s }) : null), note = (t) => el('p', { className: 'note', textContent: t });
const racket = () => chips({ wall: '민구의 라켓', drive: '하늘의 라켓' }, () => O.racket, (k) => { O.racket = k; });
function sceneTab() {
  const M = ed.M, hands = el('div', { className: 'chips' }); for (const [id, x] of Object.entries(M.hands.HANDS)) hands.append(btn(x.name, (e) => { const i = O.hands.indexOf(id); if (i >= 0) O.hands.splice(i, 1); else if (O.hands.length >= M.hands.SLOTS) return toast(`한 수는 ${M.hands.SLOTS}개까지예요`); else O.hands.push(id); e.target.classList.toggle('on', i < 0); keep(); }, { className: O.hands.includes(id) ? 'on' : '' }));
  const toggle = (t, k) => btn(t, (e) => { O[k] = !O[k]; e.target.classList.toggle('on', O[k]); keep(); }, { className: O[k] ? 'on' : '' });
  return [
    h('지금 경기'), el('div', { className: 'chips' }, btn('내 점수 +1', () => give('me')), btn('상대 점수 +1', () => give('opp')), btn('이긴 걸로', () => give('me', true)), btn('진 걸로', () => give('opp', true)), btn('찬스 만들기', () => poise(0)), btn('상대 자세 채우기', () => poise(1)), btn('이 장면 다시', () => run(S.jump))),
    h('상대와 바로 붙기'), chips(WHO, () => O.rival, (k) => { O.rival = k; }), racket(), el('div', { className: 'line' }, stepper('내 점수', 'me', 0, 8), stepper('상대 점수', 'opp', 0, 8)), el('div', { className: 'chips' }, toggle('소개 장면부터', 'intro'), toggle('진심으로', 'deep')), btn('경기 시작', () => run({ k: 'match', rival: O.rival, racket: O.racket, me: O.me, opp: O.opp, intro: O.intro, deep: O.deep }), { className: 'main' }),
    h('밤'), stepper('몇째 밤', 'stage', 0, 4, (v) => M.sim.NIGHTS[v].name), stepper('몇 번째 상대', 'night', 0, 4, (v) => WHO[LADDER[v]]), stepper('남은 공', 'balls', 1, 3), el('details', {}, el('summary', {}, '적어 둔 한 수 ', el('small', { textContent: '세 개까지' })), hands), btn('밤 시작', () => run({ k: 'night', stage: O.stage, i: O.night, balls: O.balls, hands: [...O.hands], racket: O.racket }), { className: 'main' }),
    h('왕 자리'), stepper('도전자', 'king', 0, 19, (v) => `${v + 1}번째 ${WHO[LADDER[v % 5]]}`), btn('왕 자리 시작', () => run({ k: 'king', i: O.king, racket: O.racket }), { className: 'main' }),
    h('리그'), stepper('몇째 주', 'week', 0, 3, (v) => v + 1), btn('리그 열기', () => run({ k: 'league', week: O.week }), { className: 'main' }),
    h('화면'), el('div', { className: 'chips' }, Object.entries(SCREENS).map(([a, t]) => btn(t, () => run({ k: 'screen', a, state: 'max' })))),
    h('벽 연습'), el('div', { className: 'chips' }, Object.entries(DRILL).map(([a, t]) => btn(t, () => run({ k: 'drill', a })))),
    h('이야기 장면'), el('div', { className: 'chips' }, Object.entries(SCENE).map(([a, [t]]) => btn(t, () => run({ k: 'scene', a })))),
    h('진행 상태로 이어 하기'), note('여기서 한 플레이는 원래 게임 기록과 따로 저장돼요.'), el('div', { className: 'chips' }, Object.entries(STATES).map(([state, t]) => btn(t, () => run({ k: 'state', state })))),
  ];
}

// ── 밸런스 ───────────────────────────────────────────
const base = new Map(), num = (v, d = 2) => String(+(+v).toFixed(d)), F = { ms: (v) => `${Math.round(v * 1000)}ms`, s: (v) => `${num(v)}초`, x: (v) => `${num(v)}배`, n: (v) => num(v, 1), won: (v) => `${v}원` };
const hold = (path) => { const [m, ...k] = path.split('.'), last = k.pop(); if (last[0] === '$') return ed.M[m].__set?.[last.slice(1)] ? { get: () => ed.M[m][last.slice(1)], set: (v) => ed.M[m].__set[last.slice(1)](v) } : null; let o = ed.M[m]; for (const x of k) o = o?.[x]; if (o == null || (o[last] === undefined && last !== 'to')) return null; return { get: () => o[last] ?? 7, set: (v) => { if (Array.isArray(v)) o[last].splice(0, o[last].length, ...v); else { const m0 = p?.m; if (m0 && k[0] === 'RIVALS' && m0.rival === k[1] && m0.R[last] === o[last]) { m0.R[last] = v; if (last === 'poise') m0.poise = Math.min(m0.poise, v); } o[last] = v; if (last === 'to') o.cap = v + 2; } } }; };
const orig = (path) => { if (!base.has(path)) { const x = hold(path); base.set(path, x ? clone(x.get()) : undefined); } return base.get(path); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function setTune(path, v) { const o = orig(path); if (o === undefined) return; hold(path).set(clone(v)); if (same(v, o)) delete S.tune[path]; else S.tune[path] = clone(v); keep(); }
function applyTune(on = true) { for (const [path, v] of Object.entries(S.tune)) { const o = orig(path); if (o !== undefined) hold(path).set(clone(on ? v : o)); } }
const COMMON = [['민구 움직임'], ['민구 빠르기', 'sim.$HERO_SPEED', 120, 360, 5, 'n'], ['팔 닿는 거리', 'sim.$REACH', 8, 34, 1, 'n'], ['몸쪽 공에서 비켜설 거리', 'sim.$JAM', 0, 14, 0.5, 'n'], ['랠리 흐름'], ['공이 빨라지는 정도 (작을수록 급하다)', 'sim.PACE.rate', 0.8, 1, 0.01, 'x'], ['가장 빨라졌을 때', 'sim.PACE.floor', 0.4, 1, 0.02, 'x'], ['몇 번 친 뒤부터 빨라질지', 'sim.PACE.from', 0, 10, 1, 'n'], ['이만큼 뛰게 하면 흔들린다', 'sim.$RUN', 10, 70, 1, 'n'], ['흔들렸을 때 피해', 'sim.PACE.runK', 1, 2.5, 0.05, 'x'],
  ...Object.entries({ wall: '벽 리턴', drive: '드라이브', cut: '커트' }).flatMap(([k, t]) => [[t], ['"딱" 판정 폭', `sim.SHOTS.${k}.win.0`, 0.01, 0.15, 0.005, 'ms'], ['"톡" 판정 폭', `sim.SHOTS.${k}.win.1`, 0.03, 0.25, 0.005, 'ms'], ['"딱" 피해', `sim.SHOTS.${k}.dmg.0`, 0, 60, 1, 'n'], ['"톡" 피해', `sim.SHOTS.${k}.dmg.1`, 0, 40, 1, 'n'], ['"딱" 공이 가는 시간', `sim.SHOTS.${k}.fly.0`, 0.3, 1.4, 0.02, 's']]),
  ['상성'], ['유리할 때 피해', 'sim.MATCH.strong.dmg', 1, 3, 0.05, 'x'], ['유리할 때 판정 폭', 'sim.MATCH.strong.win', 1, 2, 0.05, 'x'], ['불리할 때 피해', 'sim.MATCH.weak.dmg', 0, 1, 0.05, 'x'], ['불리할 때 판정 폭', 'sim.MATCH.weak.win', 0.4, 1, 0.05, 'x'],
  ['상대의 한 수'], ['3초: 강타가 오는 시간', 'sim.MOVE.third.T', 0.5, 1.2, 0.02, 'x'], ['3초를 받아낸 뒤 흔들림', 'sim.MOVE.third.hurt', 1, 3, 0.1, 'x'], ['숨 세기: 몇 번 이으면 읽나', 'sim.MOVE.breath.n', 1, 4, 1, 'n'], ['2밀리미터: 자세가 이만큼 남으면', 'sim.MOVE.edge.below', 0.2, 1, 0.05, 'x'], ['2밀리미터: 몇 공마다', 'sim.MOVE.edge.every', 1, 6, 1, 'n'], ['2밀리미터를 받아낸 뒤 흔들림', 'sim.MOVE.edge.hurt', 1, 3, 0.1, 'x'], ['산사태: 자세가 이만큼 남으면', 'sim.MOVE.slide.below', 0.2, 1, 0.05, 'x'], ['산사태: 버티는 동안 피해', 'sim.MOVE.slide.hold', 0, 1, 0.05, 'x'],
  ['야외 날씨'], ['약한 바람이 미는 거리', 'sim.SKY.push.1', 0, 24, 1, 'n'], ['센 바람이 미는 거리', 'sim.SKY.push.2', 0, 32, 1, 'n'], ['젖은 칸에 튄 뒤의 시간', 'sim.SKY.skid', 0.3, 1, 0.05, 'x'], ['젖은 칸에 보낸 내 공의 피해', 'sim.SKY.hurt', 1, 2.5, 0.05, 'x'], ['둘째 칸이 젖는 점수', 'sim.SKY.more', 1, 8, 1, 'n'], ['이보다 느린 공이 해에 가린다', 'sim.SKY.slow', 0.6, 1.4, 0.05, 's'], ['해가 자리를 바꾸는 점수', 'sim.SKY.swap', 2, 9, 1, 'n'], ['눈부신 상대에게 커트 피해', 'sim.SKY.cut', 1, 6, 0.5, 'x'], ['지붕이 열리는 남은 템포', 'sim.SKY.open', 1, 6, 1, 'n']];
const PACE = { 0: '느리게', 1: '보통', 2: '빠르게' }, EASE = [1.16, 1.08, 1], paceNow = () => p?.save.opt.pace ?? 1; // main.js 의 PACES 와 같은 값
const rivalRows = (r, root = `sim.RIVALS.${r}`, head = '상대') => [[head], [r === 'xeno' ? '템포 칸 수' : '자세 (체력)', `${root}.poise`, r === 'xeno' ? 3 : 30, r === 'xeno' ? 14 : 300, r === 'xeno' ? 1 : 5, 'n'], ['한 번에 회복하는 자세', `${root}.regen`, 0, 30, 1, 'n'], ['움직이는 빠르기', `${root}.speed`, 20, 260, 5, 'n'], ['몇 점 내기', `${root}.to`, 3, 11, 1, 'n'], ...Object.keys(KIND).flatMap((k) => [[`${KIND[k]} 공이 오는 시간`, `${root}.balls.${k}.T`, 0.4, 1.6, 0.01, 's'], [`${KIND[k]} 공이 벌어지는 폭`, `${root}.balls.${k}.wide`, 0, 46, 1, 'n']])];
/** 진심일 때 달라지는 값만. 없는 값은 평소 값을 그대로 쓴다 */
const deepRows = (r) => rivalRows(r, `sim.SERIOUS.${r}`, '진심일 때').filter((x) => !x[1]?.endsWith('.to'));
const MODES = () => [['왕 자리'], ['공 (목숨)', 'sim.KING.balls', 1, 9, 1, 'n'], ['몇 점 내기', 'sim.KING.to', 1, 7, 1, 'n'], ['바퀴마다 빨라지는 정도', 'sim.KING.rate', 0.8, 1, 0.01, 'x'], ['상대가 앞서는 점수 한도', 'sim.KING.lead', 0, 4, 1, 'n'], ['밤마다 주는 공 (목숨)'], ...ed.M.sim.NIGHTS.map((n, i) => [n.name, `sim.NIGHTS.${i}.balls`, 1, 9, 1, 'n']), ['탁구장 물건 값'], ...ed.M.gym.ITEM_IDS.map((id) => [ed.M.gym.ITEMS[id].name, `gym.ITEMS.${id}.cost`, 0, 2000, 10, 'won'])];
const LABEL = () => Object.fromEntries([['공통', COMMON], ...LADDER.map((r) => [WHO[r], [...rivalRows(r), ['공 순서', `sim.RIVALS.${r}.seq`]]]), ...LADDER.map((r) => [`진심 ${WHO[r]}`, [...deepRows(r), ['공 순서', `sim.SERIOUS.${r}.seq`]]]), ['모드', MODES()]].flatMap(([g, L]) => { let s = ''; return L.flatMap((x) => { if (!x[1]) { s = x[0]; return []; } return [[x[1], { t: g === '공통' || g === '모드' ? `${s} · ${x[0]}` : `${g} · ${x[0]}`, f: F[x[5]] ?? ((v) => v.map((k) => KIND[k]).join(' ')) }]]; }); }));

/** 막대 하나. 원래 값과 다르면 원래 값과 되돌리기 단추가 나온다 */
function slider(label, { lo, hi, st, fmt, get, set, was }) {
  const out = el('output'), inp = el('input', { type: 'range', min: lo, max: hi, step: st, ariaLabel: label }), old = el('span'), back = el('div', { className: 'was', hidden: true }, old, btn('되돌리기', () => { set(was); show(); })), row = el('div', { className: 'row' }, el('label', { textContent: label }), out, inp, back);
  const show = () => { const v = get(); inp.value = v; out.textContent = fmt(v); const mod = Math.abs(v - was) > 1e-9; row.classList.toggle('mod', mod); back.hidden = !mod; old.textContent = `원래 ${fmt(was)}`; };
  inp.addEventListener('input', () => { set(+inp.value); show(); }); show(); return row;
}
const rows = (L) => { const out = []; let head = null; for (const [t, path, lo, hi, st, f] of L) { if (!path) { head = t; continue; } const was = orig(path); if (was === undefined) continue; if (head) { out.push(h(head)); head = null; } out.push(slider(t, { lo: Math.min(lo, was), hi: Math.max(hi, was), st, fmt: F[f], get: () => hold(path).get(), set: (v) => setTune(path, v), was })); } return out; };
function seqRow(root) {
  const path = `${root}.seq`; if (!orig(path)) return []; const kinds = Object.keys(hold(`${root}.balls`).get()), box = el('div'), put = (a) => { setTune(path, a); show(); };
  const show = () => { const a = [...hold(path).get()]; box.replaceChildren(el('div', { className: 'chips' }, a.map((k, i) => btn(KIND[k], () => { a[i] = kinds[(kinds.indexOf(k) + 1) % kinds.length]; put(a); }))), el('div', { className: 'chips' }, btn('하나 더', () => put([...a, kinds[0]]), { disabled: a.length >= 14 }), btn('하나 빼기', () => put(a.slice(0, -1)), { disabled: a.length < 2 }), S.tune[path] ? btn('되돌리기', () => put(orig(path))) : null)); };
  show(); return [h('공 순서', '누르면 다음 종류로 바뀐다'), box];
}
let bal = '승률'; let simOut = null;
function tuneTab() {
  const tabs = { 승률: '승률', 공통: '공통', ...WHO, 모드: '모드·물건' }, out = [chips(tabs, () => bal, (k) => { bal = k; draw(); })];
  if (bal === '승률') { const n = Object.keys(S.tune).length; out.push(note('자동 선수가 사람 대신 상대마다 100판을 쳐서, 원래 값과 지금 값을 나란히 보여 줘요. 실제 사람 승률이 아니라 바뀐 방향을 보는 용도예요.'), chips(Object.fromEntries(Object.entries(AUTO).map(([k, x]) => [k, x[0]])), () => O.skill, (k) => { O.skill = k; }), btn('승률 재기', guard(measure), { className: 'main', id: 'measure' }), simOut ?? note(n ? `지금 바꾼 값 ${n}개` : '아직 바꾼 값이 없어요. 위에서 상대나 공통을 골라 값을 바꿔 보세요.')); } else if (bal === '공통') out.push(h('공 빠르기', '게임 설정과 같다. 다음 경기부터'), chips(PACE, () => String(paceNow()), (k) => { p.save.opt.pace = +k; store(); }), ...rows(COMMON)); else if (bal === '모드') out.push(...rows(MODES())); else {
    const fight = (deep) => btn(deep ? '진심인 상대와 붙어 보기' : '이 상대와 붙어 보기', () => run({ k: 'match', rival: bal, racket: O.racket, me: 0, opp: 0, deep }), { className: 'main' });
    out.push(...rows(rivalRows(bal)), ...seqRow(`sim.RIVALS.${bal}`), el('div', { className: 'chips' }, fight(false)), ...rows(deepRows(bal)), ...seqRow(`sim.SERIOUS.${bal}`), el('div', { className: 'chips' }, fight(true)));
  }
  return out;
}
async function measure() {
  const b = $('measure'), { bot, sim } = ed.M, k = AUTO[O.skill][1], all = { useCut: true, useDrive: true }, was = paused, e0 = ed, N = 100, ease = EASE[paceNow()]; b.disabled = true; ed.clock.on = false;
  const one = async (rival, i) => { let w = 0, t = 0, hit = 0, r = 0; for (let s = 1; s <= N; s++) { const m = bot.playBot({ rival, seed: s, techs: TECHS.slice(0, i), ...all, ...k, ease }); if (m.winner === 'me') w++; t += m.t; for (const x of m.rallyHits) { hit += x; r++; } if (s % 10 === 0) await wait(0); } return { win: w / N, t: t / N, hit: hit / r }; };
  const modes = async () => { const o = { techs: TECHS, ...all, ...k, ease }, night = sim.NIGHTS.map(() => 0); let n = 0; for (let s = 1; s <= 30; s++) { n += bot.kingRun(s, o).n; for (const i of night.keys()) { if (bot.nightRun(s, { ...o, stage: i }).win) night[i]++; await wait(0); } } return { king: n / 30, night: night.map((c) => c / 30) }; };
  const pass = async (tag) => { const o = {}; for (const [i, r] of LADDER.entries()) { b.textContent = `${tag} ${WHO[r]} 재는 중`; o[r] = await one(r, i); } b.textContent = `${tag} 밤과 왕 자리 재는 중`; o.modes = await modes(); return o; };
  try {
    const changed = Object.keys(S.tune).length > 0; let A, B; try { applyTune(false); A = await pass('원래 값'); } finally { applyTune(true); } B = changed ? await pass('지금 값') : A;
    const pc = (v) => `${Math.round(v * 100)}%`, cell = (a, c, f, up = 1) => el('td', { className: Math.abs(c - a) < 0.02 * Math.max(1, Math.abs(a)) ? '' : (c > a) === (up > 0) ? 'up' : 'down', textContent: f(c) }), tr = (...x) => el('tr', {}, ...x), td = (t) => el('td', { textContent: t });
    simOut = el('div', {}, h(`${AUTO[O.skill][0]}으로 친 결과`), el('table', {}, el('thead', {}, tr(...['상대', '원래 승률', '지금 승률', '한 판', '랠리'].map((t) => el('th', { textContent: t })))), el('tbody', {}, LADDER.map((r) => tr(td(WHO[r]), td(pc(A[r].win)), cell(A[r].win, B[r].win, pc), td(`${Math.round(B[r].t)}초`), td(`${num(B[r].hit, 1)}번`))), sim.NIGHTS.map((x, i) => tr(td(`${x.name} 넘길 확률`), td(pc(A.modes.night[i])), cell(A.modes.night[i], B.modes.night[i], pc), td(''), td(''))), tr(td('왕 자리 평균'), td(`${num(A.modes.king, 1)}명`), cell(A.modes.king, B.modes.king, (v) => `${num(v, 1)}명`), td(''), td('')))), note(`랠리는 한 점에 내가 친 횟수예요. ${sim.RIVALS.sunja.name}부터 순서대로, 그때까지 배운 기술만 들고 쳤어요. 공 빠르기는 "${PACE[paceNow()]}"로 쟀어요. 밤에는 "진심일 때" 값이 섞여요.`)); 
  } finally { if (ed === e0) { ed.clock.on = !was; } if (S.tab === 'tune') draw(); }
}

// ── 그림 ─────────────────────────────────────────────
const IMG = { minku: '민구', ...WHO, kids: '관원', props: '소품', room: '탁구장' }, CELLS = ['서기', '준비', '달리기', '휘두르기', '낮은 커트', '휘청', '주먹', '무릎', '치는 준비', '뒤로 빼기', '맞는 순간', '뻗어 올리기', '머리 옆', '아래로 깎기', '끌어 올린 마무리', '발 구르기'], ANIM = { idle: '서기', ready: '준비', step: '달리기', back: '뒤로 빼기', wall: '벽 리턴', drive: '드라이브', cut: '커트', whiff: '헛침', fist: '주먹', shake: '흔들림', flail: '휘청', again: '다시', kneel: '무릎' };
const first = {}, made = {}; // 원본, 새로 넣은 그림(색 보정 전)
const db = () => new Promise((ok, no) => { const r = indexedDB.open('takgu-editor', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('img', mode), r = f(t.objectStore('img')); t.oncomplete = () => { d.close(); ok(r?.result); }; t.onerror = () => { d.close(); no(t.error); }; }); };
const human = (n) => n === 'minku' || !!WHO[n], now = (n) => adjust(made[n] ?? first[n], S.adj[n] ?? ADJ0), changed = (n) => !!made[n] || !flat(S.adj[n]);
async function loadImages() {
  const v = /main\.js\?v=([\w.]+)/.exec(await (await fetch('../index.html', { cache: 'no-store' })).text())?.[1] ?? '0';
  await Promise.all(Object.keys(IMG).map(async (n) => { first[n] = copy(await loadImg(`../img/${n}.png?v=${v}`)); try { const b = await tx('readonly', (s) => s.get(n)); if (b) { const u = URL.createObjectURL(b); made[n] = copy(await loadImg(u)); URL.revokeObjectURL(u); } } catch (e) { console.warn(e); } if (changed(n)) await publish(n); }));
}
async function publish(n) { if (host.images[n]) URL.revokeObjectURL(host.images[n]); if (changed(n)) host.images[n] = URL.createObjectURL(await toBlob(now(n))); else delete host.images[n]; }
/** 바꾼 그림을 게임에 넣는다. 방은 바탕을 새로 구워야 해서 게임을 다시 연다 */
const applyImg = async (n, quick = false) => { const A = ed?.M.art; if (A?.__bank && n !== 'room') { A.ART.img[n] = now(n); A.__bank.clear(); } await publish(n); if (!quick && (n === 'room' || !A?.__bank)) mount(); };
const saveImg = guard(async (n) => { const b = made[n] && await toBlob(made[n]); await tx('readwrite', (s) => (b ? s.put(b, n) : s.delete(n))); });
const pickFile = (accept, f) => { const i = el('input', { type: 'file', accept }); i.onchange = guard(async () => { if (i.files[0]) await f(i.files[0]); }); i.click(); };
async function give2(blob, name) { const f = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; } const u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
/** 시트에서 한 칸씩의 자리. 소품은 빈 세로줄로 나눈다 */
function cellsOf(n) {
  const c = first[n], w = c.width, H = c.height; if (n === 'room') return [[0, 0, w, H]]; if (n === 'kids') return Array.from({ length: 12 }, (_, i) => [i % 6 * w / 6, (i / 6 | 0) * H / 2, w / 6, H / 2]);
  if (human(n)) { const k = ed?.cell ?? 176, cols = Math.floor(w / k); return Array.from({ length: cols * Math.floor(H / k) }, (_, i) => [i % cols * k, (i / cols | 0) * k, k, k]); }
  const d = ctx(c).getImageData(0, 0, w, H).data, out = []; let s = -1; for (let x = 0; x <= w; x++) { let full = false; if (x < w) for (let y = 0; y < H && !full; y++) full = d[(y * w + x) * 4 + 3] > 0; if (full && s < 0) s = x; if (!full && s >= 0) { if (x - s > 6) out.push([s, 0, x - s, H]); s = -1; } } return out;
}
let pad = null, showing = 0;
const ADJ = [['밝기', 'light', -1, 1], ['또렷함', 'contrast', -0.6, 1], ['진하기', 'sat', -1, 1.5], ['빛깔 돌리기', 'hue', -1, 1], ['따뜻함', 'warm', -1, 1]], pct = (v) => `${Math.round(v * 100)}`;
function imageTab() {
  if (pad) return padView(); const n = O.img, cells = cellsOf(n); O.cell = Math.min(O.cell, cells.length - 1); const sheet = el('div', { className: 'sheetview' }), view = el('canvas', { className: 'board view' }), box = () => cells[O.cell];
  const paint = () => { const c = now(n); [...sheet.children].forEach((b, i) => { const [x, y, w, H] = cells[i], v = b.firstChild, k = Math.max(w, H); v.width = v.height = k; ctx(v).drawImage(c, x, y, w, H, (k - w) / 2, k - H, w, H); }); if (!human(n)) { const [x, y, w, H] = box(); view.width = w; view.height = H; ctx(view).drawImage(c, x, y, w, H, 0, 0, w, H); } };
  if (cells.length > 1) cells.forEach((_, i) => sheet.append(btn('', () => { O.cell = i; [...sheet.children].forEach((b, j) => b.classList.toggle('on', i === j)); label(); paint(); keep(); }, { className: i === O.cell ? 'on' : '', ariaLabel: human(n) ? CELLS[i] ?? `${i + 1}번 칸` : `${i + 1}번 칸` }))); [...sheet.children].forEach((b) => b.append(canvas(1, 1)));
  const name = el('span'), label = () => { name.textContent = cells.length > 1 ? `고른 칸: ${human(n) ? CELLS[O.cell] ?? O.cell + 1 : `${O.cell + 1}번`}` : ''; }; label(); paint();
  if (human(n)) { const id = showing += 1, t0 = performance.now(), M = ed.M; view.width = view.height = ed.cell; const loop = () => { if (id !== showing || !view.isConnected && performance.now() - t0 > 500) return; const f = M.sprites.POSES[O.anim]?.length ?? 1, i = Math.floor((performance.now() - t0) / (O.anim === 'idle' || O.anim === 'ready' ? 420 : 130)) % f, q = ctx(view); q.clearRect(0, 0, view.width, view.height); try { q.drawImage(M.art.person(n, O.anim, i, null), 0, 0); } catch { return; } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  const a = S.adj[n] ??= { ...ADJ0 }; let q = 0; const recolor = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { paint(); applyImg(n, true); }); keep(); };
  const put = async (c, msg) => { made[n] = c; await saveImg(n); await applyImg(n); toast(msg); draw(); };
  return [
    chips(IMG, () => O.img, (k) => { O.img = k; O.cell = 0; draw(); }), view, human(n) ? chips(ANIM, () => O.anim, (k) => { O.anim = k; }) : null,
    cells.length > 1 ? h('칸 고르기', '누르면 아래 단추가 그 칸에 적용된다') : null, sheet, name,
    el('div', { className: 'chips' }, btn('점 찍어 고치기', () => { const c = now(n); pad = { n, c, box: box(), name: name.textContent }; draw(); $('body').scrollTop = 0; }, { className: 'main' }), n === 'room' ? null : btn('이 칸을 내 그림으로', () => pickFile('image/*', async (f) => { const u = URL.createObjectURL(f); try { const pic = copy(await loadImg(u)), c = fitCell(now(n), box(), pic); S.adj[n] = { ...ADJ0 }; await put(c, '이 칸을 바꿨어요'); } finally { URL.revokeObjectURL(u); } }))),
    note('단색 배경은 저절로 지우고, 원래 그림의 키와 발 자리에 맞춰 도트로 줄여요.'),
    h('색 보정', IMG[n]), ...ADJ.map(([t, k, lo, hi]) => slider(t, { lo, hi, st: 0.02, fmt: pct, get: () => a[k], set: (v) => { a[k] = v; recolor(); }, was: 0 })), n === 'room' ? btn('게임에 넣어 보기', () => applyImg(n), { className: 'main' }) : null,
    h('시트 통째로'), el('div', { className: 'chips' }, btn('내려받기', guard(async () => give2(await toBlob(now(n)), `${n}.png`))), btn('시트 바꾸기', () => pickFile('image/png,image/webp,image/*', async (f) => { const u = URL.createObjectURL(f); try { const pic = copy(await loadImg(u)); S.adj[n] = { ...ADJ0 }; await put(fitSheet(pic, first[n].width, first[n].height), '그림을 바꿨어요'); } finally { URL.revokeObjectURL(u); } })), btn('원래 그림으로', guard(async () => { delete made[n]; delete S.adj[n]; keep(); await saveImg(n); await applyImg(n); toast('원래 그림으로 돌렸어요'); draw(); }), { disabled: !changed(n) })),
  ];
}
function padView() {
  const cv = el('canvas', { className: 'board' }), b = bounds(crop(pad.c, pad.box)), pal = colors(pad.c, pad.box), color = el('input', { type: 'color', ariaLabel: '색 고르기' }), tools = el('div', { className: 'chips' }), sw = el('div', { className: 'chips' }), back = btn('되돌리기', () => { P.undo(); sync(); });
  const P = pixelPad(cv, pad.c, pad.box, () => sync()), T = { pen: '연필', erase: '지우개', pick: '색 집기', move: '옮기기' }, zoom = el('input', { type: 'range', min: 1, max: 12, step: 0.5, ariaLabel: '확대' }); zoom.oninput = () => P.focus(+zoom.value);
  const sync = () => { [...tools.children].forEach((c, i) => c.classList.toggle('on', Object.keys(T)[i] === P.tool)); color.value = P.color; [...sw.children].forEach((c, i) => c.classList.toggle('on', pal[i] === P.color)); back.disabled = !P.canUndo(); };
  for (const [k, t] of Object.entries(T)) tools.append(btn(t, () => { P.tool = k; sync(); })); for (const c of pal) sw.append(btn('', () => { P.color = c; P.tool = 'pen'; sync(); }, { className: 'sw', ariaLabel: `색 ${c}`, style: `background:${c}` })); color.oninput = () => { P.color = color.value; P.tool = 'pen'; sync(); };
  if (b) { const z = Math.max(1, Math.min(12, Math.floor(Math.max(pad.box[2], pad.box[3]) / Math.max(b.w, b.h) * 2) / 2)); P.x = b.x + b.w / 2 - 1; P.y = b.y + b.h / 2 - 1; P.zoom = z; const v = Math.max(pad.box[2], pad.box[3]) / z; P.x = b.x + b.w / 2 - v / 2; P.y = b.y + b.h / 2 - v / 2; zoom.value = z; } P.color = pal[0] ?? P.color; P.paint(); sync();
  const size = chips({ 1: '한 점', 2: '두 점', 4: '네 점' }, () => String(P.size), (k) => { P.size = +k; });
  return [h(`${IMG[pad.n]} 점 찍기`, pad.name), cv, tools, el('div', { className: 'line' }, el('span', { textContent: '확대' }), zoom, back), size, el('div', { className: 'line' }, el('span', { textContent: '색' }), color), sw,
    el('div', { className: 'chips' }, btn('저장하고 게임에 넣기', guard(async () => { const n = pad.n; if (P.dirty) { made[n] = pad.c; S.adj[n] = { ...ADJ0 }; keep(); await saveImg(n); await applyImg(n); toast('게임에 넣었어요'); } pad = null; draw(); }), { className: 'main' }), btn('그만두기', () => { pad = null; draw(); }))];
}
const crop = (c, [x, y, w, H]) => { const o = canvas(w, H); ctx(o).drawImage(c, x, y, w, H, 0, 0, w, H); return o; };

// ── 화풍 ─────────────────────────────────────────────
const LOOKS = {
  원래: {}, 선명하게: { contrast: 0.18, sat: 0.28, light: 0.05 }, 포근하게: { warm: 0.5, sat: 0.1, light: 0.08, glow: 0.35, vig: 0.25 }, '옛 오락실': { scan: 0.8, curve: 0.45, split: 0.35, glow: 0.45, sat: 0.25, vig: 0.35, ui: 1 }, '옛 휴대 게임기': { pal: 'gameboy', dither: 0.8, contrast: 0.25, light: 0.18, px: 2 }, '열여섯 색': { pal: 'pico', dither: 0.6, contrast: 0.12, light: 0.12, sat: 0.2 },
  수채화: { brush: 3, light: 0.2, sat: 0.22, contrast: -0.05, paper: 0.85 }, 수묵화: { pal: 'ink', dither: 0.35, brush: 2, ink: 0.75, light: 0.34, contrast: 0.25, paper: 0.8 }, 만화: { brush: 2, ink: 0.9, levels: 5, dither: 0, sat: 0.45, light: 0.16, dots: 0.5 }, '흑백 영화': { sat: -1, contrast: 0.35, light: 0.06, grain: 0.5, vig: 0.7 }, '네온 밤': { pal: 'neon', dither: 0.7, contrast: 0.2, light: 0.1, glow: 0.7, vig: 0.3 }, 노을: { pal: 'dusk', dither: 0.7, warm: 0.15, contrast: 0.1, light: 0.12 }, 사탕: { pal: 'candy', dither: 0.6, light: 0.3, contrast: 0.1 }, '빛바랜 사진': { pal: 'sepia', dither: 0.4, light: 0.1, grain: 0.35, vig: 0.4, paper: 0.3 },
};
const TIP = { 원래: ['#6b4a2c', '#2f4f80', '#c4423a'], 선명하게: ['#8a5420', '#2256b0', '#e8342a'], 포근하게: ['#a8703a', '#5a5a78', '#dd6a3c'], '옛 오락실': ['#7a4a20', '#1f4fa0', '#101018'], 수채화: ['#cda67e', '#8fb0cc', '#e4988a'], 만화: ['#d08a3a', '#3f7ad0', '#141414'], '흑백 영화': ['#1a1a1a', '#777777', '#dddddd'], '옛 휴대 게임기': PALETTES.gameboy, '열여섯 색': ['#ab5236', '#29adff', '#ff004d', '#ffec27'], 수묵화: PALETTES.ink, '네온 밤': PALETTES.neon.slice(1, 9), 노을: PALETTES.dusk.slice(1, 7), 사탕: PALETTES.candy.slice(1, 9), '빛바랜 사진': PALETTES.sepia };
const PAL = { none: '그대로', gameboy: '초록 넷', ink: '먹', mono: '흑백', sepia: '갈색', pico: '열여섯 색', neon: '네온', dusk: '노을', candy: '사탕' };
const LS = [['색'], ['밝기', 'light', -1, 1], ['또렷함', 'contrast', -0.6, 1], ['진하기', 'sat', -1, 1.5], ['빛깔 돌리기', 'hue', -1, 1], ['따뜻함', 'warm', -1, 1], ['그림체'], ['붓질 (수채화처럼 뭉갠다)', 'brush', 0, 5, 1], ['먹선', 'ink', 0, 1], ['점 크기', 'px', 1, 6, 1], ['색 단계 줄이기 (0은 끔)', 'levels', 0, 12, 1], ['점묘 섞기', 'dither', 0, 1], ['만화 망점', 'dots', 0, 1], ['종이 결', 'paper', 0, 1], ['화면 느낌'], ['빛 번짐', 'glow', 0, 1], ['가장자리 어둡게', 'vig', 0, 1], ['필름 알갱이', 'grain', 0, 1], ['화면 가로줄', 'scan', 0, 1], ['볼록한 화면', 'curve', 0, 1], ['색 갈라짐', 'split', 0, 1]];
function lookTab() {
  if (!ed.fx) return [note('이 기기에서는 화풍 필터를 켤 수 없어요(WebGL2가 필요해요).')]; const L = S.look, set = (o) => { Object.assign(L, LOOK0, o); keep(); draw(); }, is = (o) => same({ ...LOOK0, ...o }, { ...LOOK0, ...L });
  const card = (t, o, cols) => btn('', () => set(o), { className: is(o) ? 'on' : '' }), grid = el('div', { className: 'looks' }); for (const [t, o] of Object.entries(LOOKS)) { const b = card(t, o); b.append(el('i', {}, TIP[t].map((c) => el('b', { style: `background:${c}` }))), el('span', { textContent: t })); grid.append(b); }
  const peek = btn('누르고 있으면 원래 화면', () => {}); for (const [t, v] of [['pointerdown', true], ['pointerup', false], ['pointerleave', false], ['pointercancel', false]]) peek.addEventListener(t, () => { if (ed?.fx) ed.fx.off = v; }); peek.addEventListener('contextmenu', (e) => e.preventDefault());
  return [
    h('화풍'), grid, S.mine.length ? el('div', { className: 'chips' }, S.mine.map((m, i) => btn(m.name, () => set(m.look), { className: is(m.look) ? 'on' : '' }))) : null,
    el('div', { className: 'chips' }, peek, btn('내 화풍으로 저장', () => { S.mine.push({ name: `내 화풍 ${S.mine.length + 1}`, look: { ...L } }); keep(); draw(); toast('저장했어요'); }), S.mine.some((m) => is(m.look)) ? btn('이 화풍 지우기', () => { S.mine = S.mine.filter((m) => !is(m.look)); keep(); draw(); }) : null, btn('지금 화면 그림으로 저장', guard(async () => give2(await ed.fx.shot(), '탁구왕-화면.png')))),
    btn('글자와 단추에도 적용', (e) => { L.ui = L.ui ? 0 : 1; e.target.classList.toggle('on', !!L.ui); keep(); }, { className: L.ui ? 'on' : '' }),
    h('정해진 색만 쓰기'), chips(PAL, () => L.pal, (k) => { L.pal = k; }),
    ...LS.map(([t, k, lo, hi, st = 0.02]) => (k ? slider(t, { lo, hi, st, fmt: st === 1 ? (v) => String(v) : pct, get: () => L[k], set: (v) => { L[k] = v; keep(); }, was: LOOK0[k] }) : h(t))),
  ];
}

// ── 내보내기 ─────────────────────────────────────────
const looks = () => Object.fromEntries(Object.entries(S.look).filter(([k, v]) => v !== LOOK0[k])), imgs = () => Object.keys(IMG).filter(changed);
function report() {
  const L = LABEL(), out = [`탁구왕 에디터에서 바꾼 것 (게임 판 ${ed.v})`], t = Object.entries(S.tune); out.push('', '[밸런스]', ...(t.length ? t.map(([k, v]) => { const x = L[k] ?? { t: k, f: String }; return `${x.t}: ${x.f(orig(k) ?? v)} → ${x.f(v)}`; }) : ['그대로']));
  const lk = looks(), names = Object.fromEntries(LS.filter((x) => x[1]).map((x) => [x[1], x[0]])); out.push('', '[화풍]', Object.keys(lk).length ? Object.entries(lk).map(([k, v]) => (k === 'pal' ? `정해진 색 ${PAL[v]}` : k === 'ui' ? '글자에도 적용' : `${names[k]} ${num(v)}`)).join(', ') : '그대로');
  out.push('', '[그림]', ...(imgs().length ? imgs().map((n) => `${IMG[n]}: ${[made[n] && '새 그림', !flat(S.adj[n]) && `색 보정(${ADJ.filter(([, k]) => S.adj[n][k]).map(([x, k]) => `${x} ${pct(S.adj[n][k])}`).join(', ')})`].filter(Boolean).join(', ')}`) : ['그대로'])); if (t.length || Object.keys(lk).length) out.push('', JSON.stringify({ tune: S.tune, look: lk })); return out.join('\n');
}
function exportTab() {
  const box = el('textarea', { readOnly: true, value: report(), ariaLabel: '바꾼 내용' }); let sure = false;
  return [
    h('바꾼 내용'), box, note('마음에 들면 복사해서 클로드에게 붙여 넣어 주세요. 그대로 게임에 반영해요. 그림을 바꿨다면 파일로 저장해서 함께 주세요.'),
    el('div', { className: 'chips' }, btn('글로 복사', guard(async () => { try { await navigator.clipboard.writeText(box.value); } catch { box.focus(); box.select(); if (!document.execCommand('copy')) throw new Error('복사하지 못했어요. 글을 길게 눌러 복사해 주세요'); } toast('복사했어요'); }), { className: 'main' }),
      btn('파일로 저장', guard(async () => { const o = { app: 'takgu-editor', v: ed.v, tune: S.tune, look: looks(), adj: S.adj, img: Object.fromEntries(Object.keys(made).map((n) => [n, made[n].toDataURL('image/png')])) }; await give2(new Blob([JSON.stringify(o)], { type: 'application/json' }), '탁구왕-에디터.json'); })),
      btn('파일 불러오기', () => pickFile('.json,application/json', async (f) => { let o; try { o = JSON.parse(await f.text()); } catch { /* 아래에서 알린다 */ } if (o?.app !== 'takgu-editor') throw new Error('에디터에서 저장한 파일이 아니에요'); await wipe(); Object.assign(S, { tune: o.tune ?? {}, look: { ...LOOK0, ...o.look }, adj: o.adj ?? {} }); for (const n of Object.keys(IMG)) if (o.img?.[n]) { const pic = copy(await loadImg(o.img[n])); made[n] = fitSheet(pic, first[n].width, first[n].height); await saveImg(n); await publish(n); } keep(); mount(); toast('불러왔어요'); }))),
    h('처음으로'), btn('바꾼 것 모두 지우기', guard(async (e) => { if (!sure) { sure = true; e.target.textContent = '정말 모두 지울까요? 한 번 더 누르기'; return; } await wipe(); keep(); mount(); toast('모두 원래대로 돌렸어요'); })),
  ];
}
async function wipe() { S.tune = {}; S.look = { ...LOOK0 }; S.adj = {}; simOut = null; for (const n of Object.keys(IMG)) if (made[n] || host.images[n]) { delete made[n]; await saveImg(n); await publish(n); } }

// ── 판 ───────────────────────────────────────────────
const TABS = { scene: ['장면', sceneTab], tune: ['밸런스', tuneTab], image: ['그림', imageTab], look: ['화풍', lookTab], out: ['내보내기', exportTab] };
for (const [k, [t]] of Object.entries(TABS)) $('tabs').append(btn(t, () => { S.tab = k; pad = null; keep(); draw(); $('body').scrollTop = 0; }, { role: 'tab' }));
let drawn = '';
function draw() { [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-selected', Object.keys(TABS)[i] === S.tab)); if (!p) return; const y = drawn === S.tab ? $('body').scrollTop : 0; drawn = S.tab; showing += 1; $('body').replaceChildren(...TABS[S.tab][1]().filter(Boolean)); $('body').scrollTop = y; }
if (!TABS[S.tab]) S.tab = 'scene'; draw(); fit(); syncBar();
loadImages().catch((e) => console.warn(e)).finally(mount);
