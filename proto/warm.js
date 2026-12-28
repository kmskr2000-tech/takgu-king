// 처음 하는 사람의 몸풀기: 지면 다음 판이 느긋해지고, 이기면 원래 세기로 돌아간다. 조작과 판정 폭은 건드리지 않고 상대만 바꾼다. docs/career-design.md 24절
export const TOP = 5, START = 4, FIRST = { to: 5, cap: 7 };
/** 부마다 어디까지 느긋해지나. 전국 리그부터는 원래 세기다 */
export const LIMIT = [5, 2];
/** 한 단계마다: 자세, 되찾는 자세, 공이 오는 시간, 좌우 폭 */
export const STEP = { poise: 0.15, regen: 0.3, T: 0.06, wide: 0.12 };

/** 지금 단계. 이 규칙이 생기기 전 저장은 어디까지 갔는지로 정한다 */
export const levelOf = (s) => { const d = s.wins?.sunja ? s.career?.div ?? 0 : 0; return Math.min(LIMIT[d] ?? 0, s.warm ?? (!s.wins?.sunja ? START : s.hung?.length ? 0 : 2)); };
/** 상대의 설정을 g 단계만큼 느긋하게 */
export function soften(t, g) {
  if (!g) return t; const k = STEP, balls = Object.fromEntries(Object.entries(t.balls).map(([id, b]) => [id, { ...b, T: b.T * (1 + k.T * g), wide: b.wide * (1 - k.wide * g) }]));
  return { ...t, balls, poise: Math.max(20, Math.round(t.poise * (1 - k.poise * g))), regen: Math.max(0, t.regen * (1 - k.regen * g)) };
}
/** 한 판을 마친 뒤의 단계. 지면 둘 오르고, 이기면 하나, 한 점만 주고 이기면 둘 내려간다 */
export const after = (g, won, lost = 9) => (won ? Math.max(0, g - (lost < 2 ? 2 : 1)) : Math.min(TOP, g + 2));
/** 저장에 적는다. 다음 판이 더 느긋해졌으면 true */
export function learn(s, won, lost) { const was = levelOf(s); s.warm = after(was, won, lost); return levelOf(s) > was; }
