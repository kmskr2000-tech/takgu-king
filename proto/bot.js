// 시험용 봇: 사람처럼 반응 지연·위치 오차·방향 실수·타이밍 오차를 갖고 같은 입력 통로로만 친다.
import { createMatch, rngOf, DT } from './sim.js?v=7';

export function playBot({ rival, seed, sigma = 0.05, slip = 0.05, posErr = 3, aim = true, useCut = false, useDrive = false, idle = false, dodge = true, readBook = 0.6, react = 0.2, techs = [], tune = null, base = 'wall', maxT = 900 }) {
  const m = createMatch({ rival, seed, techs, tune, base });
  const r = rngOf(seed * 7919 + 13);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  let plan = null, lastBall = null, need = [];
  while (!m.over && m.t < maxT) {
    const inp = {};
    if (!idle) {
      if (m.phase === 'myServe') { inp.held = true; if (m.toss >= 0.55 + (plan?.serve ?? 0)) { inp.held = false; inp.release = 'wall'; } } else if (m.phase === 'in') {
        if (m.ball !== lastBall) {
          lastBall = m.ball;
          need.push(Math.abs(m.ball.x1 - m.heroX) - 18 <= 0.75 * 220 * m.ball.T);
          const far = m.oppX > 50 ? -1 : 1; // 상대가 없는 쪽
          const cut = useCut && m.techs.has('cut') && !m.chance && !m.ball.floated && (['drive', 'kill'].includes(m.ball.kind) || (rival === 'xeno' && m.ball.kind === 'push'));
          const drive = useDrive && m.techs.has('drive') && !m.chance && m.ball.kind === 'cut';
          const pr = rival === 'yuna' && r() < readBook ? m.predict() : null, best = pr != null && !(m.streak >= 4) ? (pr === 0 ? 2 : pr === 2 ? 0 : far > 0 ? 2 : 0) : rival === 'xeno' ? (m.last ? 2 - m.last.lane || 0 : 2) : far > 0 ? 2 : 0, any = Math.floor(r() * 3);
          plan = { x: m.ball.x1 + (m.ball.kind === 'jam' ? (dodge ? (m.ball.x1 > 50 ? -11.5 : 11.5) + gauss() * posErr * 0.6 : 0) : gauss() * posErr), lane: aim && r() >= slip ? best : any, at: m.ball.T + gauss() * sigma * Math.max(0.85, Math.min(1.5, 0.9 / m.ball.T)), // 빠른 공일수록 사람의 오차도 커진다
            shot: cut ? 'cut' : drive ? 'drive' : 'wall' };
        }
        inp.held = true; if (m.ball.t > react) inp.target = plan.x; inp.lane = plan.lane;
        if (m.ball.t >= plan.at) { inp.held = false; inp.release = plan.shot; }
      } else { inp.held = true; inp.target = m.phase === 'out' ? 50 : m.heroX; }
    }
    m.step(inp);
  }
  m.reachable = need.every(Boolean);
  return m;
}
export function series(n, o) {
  let w = 0, t = 0, h = 0, k = 0, reach = true;
  for (let i = 1; i <= n; i++) { const m = playBot({ ...o, seed: i }); if (m.winner === 'me') w++; t += m.t; for (const x of m.rallyHits) { h += x; k++; } reach &&= m.reachable; }
  return { win: w / n, time: t / n, hits: h / k, reach };
}
