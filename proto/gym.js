// 치면 자라는 탁구장: 한 판이 끝나면 회비가 들어오고, 회비로 물건을 놓는다. 물건은 할 수 있는 일을 늘릴 뿐 능력치는 올리지 않는다.
import { atDoor, leagueOpen, NEED, nightOpen, TECH_NAME } from './flow.js?v=37';
import { levelOf } from './base.js?v=37';

const hungOne = (s) => s.hung.length > 0;
const it = (name, cost, say, x, y, w, h, open = null, when = null) => ({ name, cost, say, x, y, w, h, open: open ?? (() => true), when });
export const ITEMS = { // 이름, 값, 한 줄, 180×320 탁구장에서의 자리. 맨 위 14칸과 맨 아래 60칸은 로비의 띠가 쓴다
  score: it('점수판', 30, '왜 실점했는지 세어 준다', 124, 14, 28, 20),
  plant: it('화분', 80, '누가 물을 줬다', 166, 234, 12, 18),
  basket: it('공 바구니', 150, '벽 공을 골라 친다', 2, 176, 14, 16),
  coffee: it('커피 자판기', 300, '대회 중에 한 수를 다시 고른다', 62, 130, 20, 42, nightOpen, '본선에 나가면'),
  chair: it('접이식 의자', 450, '대회 중에 한 수 후보가 넷', 4, 212, 16, 20, nightOpen, '본선에 나가면'),
  bag: it('라켓 가방', 750, '대회에서 지면 라켓을 바꾼다', 2, 112, 14, 18, nightOpen, '본선에 나가면'),
  photo: it('단체 사진', 400, '다 같이 찍었다', 37, 17, 20, 16, hungOne, '구청장배를 우승하면'),
  lamp: it('스탠드 등', 900, '진심인 상대와 연습한다', 24, 200, 10, 38, hungOne, '구청장배를 우승하면'),
  stove: it('난로', 700, '주전자가 끓는다', 4, 238, 16, 18, leagueOpen, '리그에 나가면'),
};
export const ITEM_IDS = Object.keys(ITEMS);
/** 승급 리그에서 물건이 하는 일. 고를 수 있는 것을 하나씩 늘릴 뿐 능력치는 올리지 않는다. 규칙은 season.js 와 career.js 에 있다 */
export function careerItems() {
  const on = (n) => (s) => (s.career?.book ? Object.values(s.career.book).filter((b) => b.w).length : 0) >= n, set = (id, say, n) => Object.assign(ITEMS[id], { say, open: on(n), when: `${n}명을 이기면` });
  set('coffee', '시즌에 한 번 상대를 다시 뽑는다', 2); set('chair', '미룬 상대의 버릇을 다 적는다', 3); set('stove', '주전자가 끓는다', 5);
  Object.assign(ITEMS.bag, { say: '대회 중에 라켓을 한 번 바꾼다', open: hungOne, when: '구청장배를 우승하면' }); ITEMS.lamp.say = '라이벌의 진심과 연습한다';
}
/** 새 탁구장. 이미 많이 친 저장에는 그동안의 몫을 한 번 준다 */
export function newGym(s) {
  const sum = (o) => Object.values(o ?? {}).reduce((a, b) => a + b, 0), w = sum(s.wins), l = sum(s.losses);
  const dues = s.tut && w + l > 0 ? Math.min(1500, 30 * w + 5 * l + 150 * s.hung.length + 10 * s.king + 30 * s.balls.length + 200 * s.flags) : 0;
  return { dues, total: dues, mem: dues > 300 ? 4 : 0, gauge: 0, own: [], want: null, feed: 0 };
}
/** 로비의 빨간 점: 지금 가서 할 일이 새로 생긴 곳 */
export function news(s) {
  const g = s.gym, id = g && s.seen.includes('dues') ? goal(s) : null, r = atDoor(s);
  return { ledger: !!id && g.dues >= ITEMS[id].cost, shelf: s.balls.length > (s.sawBalls ?? 0), note: Object.keys(TECH_NAME).some((k) => (s.note[k] ?? 0) >= NEED && !s.tech.includes(k)), ladder: !!r && !s.losses[r] };
}
export const memCap = (g) => 4 + 2 * g.own.length;
export const rateOf = (g) => 1 + g.mem / 20;
export const owns = (g, id) => !!g?.own.includes(id);
/** 다음에 놓을 물건: 고른 것, 없으면 살 수 있는 것 중 가장 싼 것 */
export function goal(s) { const g = s.gym, free = ITEM_IDS.filter((id) => !g.own.includes(id) && ITEMS[id].open(s)); return free.includes(g.want) ? g.want : free.sort((a, b) => ITEMS[a].cost - ITEMS[b].cost)[0] ?? null; }
/** 회비의 바탕값. 진 판은 딴 점수만큼, 한 점도 못 따도 조금은 받는다. 이미 이긴 상대를 되풀이하는 것은 벌이가 되지 않는다 */
export function baseDues({ kind, win, my, first = false, lap = 0, clear = false, firstClear = false, record = false, tie = false, champion = false }) {
  if (kind === 'ladder') return first ? (win ? 30 : Math.min(18, Math.max(3, 3 * my))) : win ? 10 : Math.min(6, Math.max(1, my));
  if (kind === 'night') return (win ? 40 : Math.min(24, Math.max(4, 4 * my))) + (clear ? 100 : 0) + (firstClear ? 200 : 0);
  if (kind === 'king') return (win ? Math.min(21, 12 + 3 * lap) : Math.min(6, Math.max(1, 3 * my))) + (record ? 30 : 0);
  if (kind === 'league') return (win ? 40 : Math.min(24, Math.max(4, 4 * my))) + (tie ? 30 : 0) + (champion ? 150 : 0);
  return 0;
}
/** k: 옷의 효과로 더 받는 배율. 이긴 판에만 붙는다 */
export function earn(s, r, k = 1) {
  const g = s.gym, base = baseDues(r), gain = Math.round(base * rateOf(g) * (r.win ? k : 1)), before = g.dues, was = g.mem; g.dues += gain; g.total += gain;
  if (base) { g.gauge += r.win ? 2 : r.my >= 3 ? 1 : 0; let up = (r.clear || r.champion ? 2 : 0) + (r.record ? 1 : 0); while (g.gauge >= 5) { g.gauge -= 5; up += 1; } g.mem = Math.min(memCap(g), g.mem + up); }
  return { gain, before, joined: g.mem - was, level: levelOf(g.mem) > levelOf(was) ? levelOf(g.mem) : 0, full: !!base && g.mem >= memCap(g) && g.own.length < ITEM_IDS.length };
}
export function buy(s, id) { const g = s.gym, i = ITEMS[id]; if (!i || g.own.includes(id) || !i.open(s) || g.dues < i.cost) return false; g.dues -= i.cost; g.own.push(id); if (g.want === id) g.want = null; return true; }

// ── 꾸미기: 능력과 상관없는 취향. 첫 번째 것은 처음부터 있고, 나머지는 회비로 한 번 사면 언제든 바꾼다
const dec = (name, cost) => ({ name, cost });
export const DECOR = {
  rug: { name: '깔개', list: { wine: dec('붉은 깔개', 0), forest: dec('초록 깔개', 60), navy: dec('남색 깔개', 60), stripe: dec('줄무늬 깔개', 150), none: dec('맨바닥', 0) } },
  table: { name: '탁구대', list: { green: dec('초록 탁구대', 0), blue: dec('파란 탁구대', 100), wine: dec('자주 탁구대', 100), black: dec('검은 탁구대', 200), pink: dec('분홍 탁구대', 200) } },
  light: { name: '조명', list: { bulb: dec('백열등', 0), white: dec('형광등', 80), dusk: dec('노을빛', 150), moon: dec('달빛', 150), neon: dec('네온', 300) } },
};
const FIRST = { rug: 'wine', table: 'green', light: 'bulb' };
/** 지금 고른 것. 옛 저장이나 모르는 이름이면 처음 것 */
export const lookOf = (g, kind) => (DECOR[kind].list[g?.look?.[kind]] ? g.look[kind] : FIRST[kind]);
export const hasLook = (g, kind, id) => DECOR[kind].list[id].cost === 0 || !!g?.got?.includes(`${kind}:${id}`);
/** 고른다. 아직 없으면 회비를 내고 산다. 모자라면 false */
export function dress(s, kind, id) {
  const g = s.gym, d = DECOR[kind]?.list[id]; if (!d) return false;
  if (!hasLook(g, kind, id)) { if (g.dues < d.cost) return false; g.dues -= d.cost; g.got = [...(g.got ?? []), `${kind}:${id}`]; }
  g.look = { ...g.look, [kind]: id }; return true;
}
/** 산 물건을 치우거나 다시 놓는다. 치워도 쓰임새와 관원 자리는 그대로다 */
export const shown = (g, id) => owns(g, id) && !g.hide?.includes(id);
export function stow(s, id) { const g = s.gym; if (!owns(g, id)) return; g.hide = g.hide?.includes(id) ? g.hide.filter((k) => k !== id) : [...(g.hide ?? []), id]; }
