// 시험용 봇: 사람처럼 반응 지연·위치 오차·방향 실수·타이밍 오차를 갖고 같은 입력 통로로만 친다.
import { createMatch, KING, kingMatch, NIGHTS, rngOf } from './sim.js?v=42';
import { deal, nightTune, oddOf, SLOTS } from './hands.js?v=42';
import { LADDER } from './flow.js?v=42';
import { DIVS, FOES, matchFor } from './foes.js?v=42';
import { after, LIMIT, soften } from './warm.js?v=42';
import * as CR from './career.js?v=42';

/** style: 카드와 상관없이 정해 두고 치는 법('beat', 'float+beat' 따위). null 이면 adapt 가 끼운 카드에 맞춘다. serveErr: 서브를 떼는 시각의 오차(초) */
export function playBot({ rival, seed, sigma = 0.05, slip = 0.05, posErr = 3, aim = true, useCut = false, useDrive = false, idle = false, dodge = true, readBook = 0.6, react = 0.2, techs = [], tune = null, base = 'wall', maxT = 900, to, cap, score, onEvents = null, hands = [], adapt = false, ease = 1, plus = true, go = null, gear = {}, style = null, serveErr = 0 }) {
  const m = createMatch({ rival, seed, techs, tune, base, to, cap, score, hands, ease, plus, gear });
  const r = rngOf(seed * 7919 + 13);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  let plan = null, lastBall = null, need = [];
  const want = (id) => (style != null ? style.split('+').includes(id) : adapt && hands.includes(id));
  while (!m.over && m.t < maxT) {
    const inp = {}, sky = m.sky;
    if (!idle) {
      if (m.phase === 'myServe') { inp.held = true; if (m.toss < 0.02) m.sv = gauss() * serveErr; if (m.toss >= 0.55 + (m.sv ?? 0)) { inp.held = false; inp.release = 'wall'; } } else if (m.phase === 'in') {
        if (m.ball !== lastBall) {
          lastBall = m.ball;
          need.push(Math.abs(m.ball.x1 - m.heroX) - 18 <= 0.75 * 220 * m.ball.T);
          const far = m.oppX > 50 ? -1 : 1; // 상대가 없는 쪽
          const cut = useCut && m.techs.has('cut') && !m.chance && !m.ball.floated && (['drive', 'kill'].includes(m.ball.kind) || (rival === 'xeno' && m.ball.kind === 'push'));
          const drive = useDrive && m.techs.has('drive') && !m.chance && m.ball.kind === 'cut';
          const pr = rival === 'yuna' && r() < readBook ? m.predict() : null, best = pr != null && !(m.streak >= 4) ? (pr === 0 ? 2 : pr === 2 ? 0 : far > 0 ? 2 : 0) : rival === 'xeno' ? (m.last ? 2 - m.last.lane || 0 : 2) : far > 0 ? 2 : 0, any = Math.floor(r() * 3);
          const hard = m.ball.glare ? 1.3 : sky?.force && !m.chance ? 1 + sky.force * 0.1 : 1; // 해에 가린 공과 휘는 공은 사람도 더 틀린다
          plan = { x: m.ball.x1 + (m.ball.kind === 'jam' ? (dodge ? (m.ball.x1 > 50 ? -11.5 : 11.5) + gauss() * posErr * 0.6 : 0) : gauss() * posErr * hard), lane: aim && r() >= slip ? best : any, at: m.ball.T + gauss() * sigma * (m.ball.glare ? hard : 1) * Math.max(0.85, Math.min(1.5, 0.9 / m.ball.T)), // 빠른 공일수록 사람의 오차도 커진다
            shot: cut ? 'cut' : drive ? 'drive' : 'wall' };
          // 고른 한 수에 맞춰 치는 사람: 몸쪽으로, 둘 쌓고 반대로, 타구를 바꿔 가며
          if (want('jab') && !['yuna', 'xeno'].includes(rival) && plan.lane === best) plan.lane = m.oppX < 32 ? 0 : m.oppX > 68 ? 2 : 1;
          if (want('feint') && !m.chance) { const [a, b] = m.mine.slice(-2); if (b != null) plan.lane = a === b ? (b === 0 ? 2 : 0) : b; }
          if (want('beat') && !m.bind.keep && m.last?.shot === plan.shot && !m.chance) plan.shot = plan.shot !== 'wall' ? 'wall' : m.ball.kind === 'cut' && m.techs.has('drive') ? 'drive' : m.techs.has('cut') && m.ball.kind !== 'cut' ? 'cut' : 'wall';
          if (want('float') && !m.chance && m.techs.has('cut') && m.ball.kind !== 'cut') plan.shot = m.ball.floated ? 'wall' : 'cut';
          if (m.R.move === 'breath' && dodge && m.same.length > 1 && m.same.every((k) => k === plan.shot)) plan.shot = plan.shot !== 'wall' ? 'wall' : m.ball.kind === 'cut' && m.techs.has('drive') ? 'drive' : m.techs.has('cut') ? 'cut' : 'wall'; // 숨 세기: 셋째는 바꿔 친다
          // 합체기를 노리고 치는 사람: 띄우고 때리기, 색이 있으면 색부터
          const k = m.ball.kind, T = m.techs; if (go && !m.chance) { if (go === 'bolt' && !m.ball.floated && k !== 'cut' && T.has('cut')) plan.shot = 'cut'; if (['clash', 'rainbow', 'wall', 'counter'].includes(go) && ['drive', 'kill'].includes(k) && T.has('cut')) plan.shot = 'cut'; if (['clash', 'rainbow'].includes(go) && k === 'cut' && T.has('drive')) plan.shot = 'drive'; if (m.ball.floated && plan.shot === 'cut') plan.shot = 'wall'; }
        }
        inp.held = true; if (m.ball.t > react) inp.target = plan.x; inp.lane = plan.lane;
        if (m.ball.t >= plan.at) { inp.held = false; inp.release = plan.shot; }
      } else { inp.held = true; inp.target = m.phase === 'out' ? (dodge && ['third', 'edge'].includes(m.next?.move) && m.ball.t > react ? Math.max(20, Math.min(80, m.next.x)) : 50) : m.heroX; }
    }
    m.step(inp); if (onEvents) onEvents(m.drain());
  }
  m.reachable = need.every(Boolean);
  return m;
}
export function series(n, o) {
  let w = 0, t = 0, h = 0, k = 0, reach = true;
  for (let i = 1; i <= n; i++) { const m = playBot({ ...o, seed: i }); if (m.winner === 'me') w++; t += m.t; for (const x of m.rallyHits) { h += x; k++; } reach &&= m.reachable; }
  return { win: w / n, time: t / n, hits: h / k, reach };
}
/** 왕 자리 한 번. 돌려보낸 사람 수와 걸린 시간(경기 사이 4초 포함) */
export function kingRun(seed, o, hung = ['sunja']) {
  let balls = KING.balls, n = 0, t = 0, i = 0, reach = true;
  for (; balls > 0 && i < 80; i++) { const m = playBot({ ...o, ...kingMatch(i, hung), seed: seed * 100 + i }); t += m.t + 4; reach &&= m.reachable; if (m.winner === 'me') n++; else balls--; }
  return { n, t, i, reach };
}

/** 밤 한 번. pick(세 장, 노트) 이 고른 수를 적는다(null 이면 안 적는다) */
export function nightRun(seed, o, pick = () => null) {
  const stage = o.stage ?? 0; let balls = NIGHTS[stage].balls, i = 0, t = 0, hits = 0, n = 0; const st = { hands: [], gone: [], seen: [] };
  for (let k = 0; balls > 0 && i < LADDER.length; k++) {
    const rival = LADDER[i], m = playBot({ ...o, rival, hands: st.hands, tune: nightTune(stage, rival, st.hands), seed: seed * 100 + k }); t += m.t; for (const x of m.rallyHits) { hits += x; n++; }
    if (m.winner !== 'me') { balls--; continue; } if (++i >= LADDER.length) break;
    const ids = deal(seed, i, rival, st), id = pick(ids, st.hands, seed * 31 + i); st.seen = ids; if (id) { if (st.hands.length >= SLOTS) st.gone.push(st.hands.shift()); st.hands.push(id); }
  }
  return { win: i >= LADDER.length, i, balls, t, hits: hits / n, hands: st.hands };
}

/** 새로 배운 것부터 끼우되, 수첩이 안 맞는다고 적는 짝은 같이 안 끼운다 */
const fit = (hands, n) => { const out = []; for (const h of hands) if (out.length < n && !oddOf([...out, h], 'wall').length) out.push(h); return out; };
/** 커리어를 처음부터: 부마다 우승할 때까지의 판 수와 시즌 수, 상대마다의 승패. 기술은 배울 수 있는 부에서 두 판 만에 하나씩 베낀다고 친다. from, to: 도는 부 */
export function careerRun(seed, o, { limit = 12, from = 0, to = CR.TOP } = {}) {
  let g = o.warm ?? 0; const C = CR.newCareer(seed), tally = {}, hung = DIVS.slice(0, from).map((d) => d.host), hands = from ? Object.values(FOES).filter((f) => f.gives && f.div < from).map((f) => f.gives) : [], out = []; let n = 0; C.div = from; CR.openSeason(C);
  const fight = (id, final = false) => {
    const deep = CR.isDeep(C, id, final), techs = ['cut', ...(C.div || n > 1 ? ['drive'] : []), ...(C.div > 1 || (C.div === 1 && n > 3) ? ['jab'] : []), ...(C.div > 2 || (C.div === 2 && n > 3) ? ['read'] : [])], S = C.season;
    const K = matchFor(id, { div: C.div, form: C.cup ? 0 : CR.formOf(S, id), deep, host: final && FOES[id].div === C.div, away: !C.cup && FOES[id].div === C.div, k: CR.fastOf(C) }), m = playBot({ ...o, ...K, tune: soften(K.tune, Math.min(g, LIMIT[C.div] ?? 0)), techs, useCut: true, useDrive: techs.includes('drive'), hands: fit(hands, CR.slotsOf(hung)), adapt: C.div > 0, seed: seed * 1000 + n + C.div * 131 });
    n += 1; const won = m.winner === 'me'; if (o.warm != null) g = after(Math.min(g, LIMIT[C.div] ?? 0), won, m.score.opp); const b = (tally[`${C.div}${id}${final ? '*' : ''}`] ??= [0, 0]); b[won ? 0 : 1] += 1; if (CR.note(C, id, won, deep) && FOES[id].gives) hands.unshift(FOES[id].gives); if (won && final && FOES[id].deepGives) hands.unshift(FOES[id].deepGives); return won;
  };
  while (C.div <= to) {
    const d = C.div; let seasons = 1; n = 0; const ranks = [];
    for (;;) {
      while (C.phase === 'league') { const id = C.season.offer[0]; CR.choose(C, id); CR.record(C, fight(id)); } ranks.push(C.season.end);
      while (C.phase === 'cup') { const { id } = CR.beginCup(C); CR.recordCup(C, fight(id, C.cup.i === 2)); }
      if (C.phase === 'champ') break; if (++seasons > limit) return { out: [...out, { d, n, seasons: Infinity, ranks }], tally, C }; CR.openSeason(C, true);
    }
    out.push({ d, n, seasons, ranks }); hung.push(DIVS[d].host); if (d === to) break; CR.promote(C);
  }
  return { out, tally, C };
}
/** 한 부만: 앞선 부에서 얻는 수를 들고 시작한다 */
export function divRun(seed, o, { limit = 12, div = 0 } = {}) { const r = careerRun(seed, o, { limit, from: div, to: div }), a = r.out[0]; return { n: a.n, seasons: a.seasons, ranks: a.ranks, tally: r.tally }; }
