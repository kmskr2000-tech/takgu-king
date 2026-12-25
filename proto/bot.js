// 시험용 봇: 사람처럼 반응 지연·위치 오차·타이밍 오차를 갖고 같은 입력 통로로만 친다.
import { createMatch, rngOf, DT } from './sim.js';

export function playBot({ rival, seed, sigma = 0.05, posErr = 1.5, aim = true, useCut = false, idle = false, react = 0.2, techs = [], tune = null, maxT = 900 }) {
  const m = createMatch({ rival, seed, techs, tune });
  const r = rngOf(seed * 7919 + 13);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  let plan = null, lastBall = null, need = [];
  while (!m.over && m.t < maxT) {
    const inp = {};
    if (!idle) {
      if (m.phase === 'myServe') { inp.held = true; inp.target = m.heroX; if (m.toss >= 0.55 + (plan?.serve ?? 0)) { inp.held = false; inp.release = 'wall'; } } else if (m.phase === 'in') {
        if (m.ball !== lastBall) {
          lastBall = m.ball;
          need.push(Math.abs(m.ball.x1 - m.heroX) - 12 <= 0.75 * 220 * m.ball.T);
          const far = m.oppX > 50 ? -1 : 1;
          const cut = useCut && m.techs.has('cut') && !m.chance && !m.ball.floated && m.ball.T < 0.8;
          plan = { x: m.ball.x1 - (aim ? far * 7 : 0) + gauss() * posErr, at: m.ball.T + gauss() * sigma * Math.max(0.85, Math.min(1.5, 0.9 / m.ball.T)), // 빠른 공일수록 사람의 오차도 커진다
            shot: cut ? 'cut' : 'wall' };
        }
        inp.held = true; if (m.ball.t > react) inp.target = plan.x;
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
