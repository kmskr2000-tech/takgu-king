// 한 수: 밤에 한 명을 이길 때마다 셋 중 하나를 노트에 적는다. 그 밤에만 쓰고, 얻는 것과 잃는 것이 함께 있다.
import { NIGHTS, RIVALS, rngOf, SERIOUS } from './sim.js?v=21';

const h = (name, from, plus, minus, pop) => ({ name, from, plus, minus, pop });
export const HANDS = {
  float: h('높이 띄우기', 'sunja', '띄운 공 피해 2.6배', '커트 자체 피해 없음', '떴다!'),
  riposte: h('되받아치기', 'sunja', '강타를 딱 치면 반격', '강타가 더 빨리 온다', '되받았다!'),
  color: h('색 맞추기', 'sunja', '상성이 더 세진다', '틀리면 판정이 좁다', '딱 맞다!'),
  chain: h('정타 사슬', 'haneul', '연속 정타 덤 2배', '조금 어긋나면 약하다', '사슬!'),
  rush: h('빨리빨리', 'haneul', '내 공이 빨라진다', '오는 공도 빨라진다', null),
  corner: h('구석 찌르기', 'haneul', '좌우 공이 더 깊다', '구석은 판정이 좁다', null),
  jab: h('몸쪽 찌르기', 'docheol', '몸쪽 정타 2.2배', '흔들림이 사라진다', '찔렀다!'),
  beat: h('엇박', 'docheol', '타구 바꾸면 +20%', '같은 타구는 -40%', '엇박!'),
  serve: h('박자 서브', 'docheol', '딱 맞은 서브 3배', '어긋난 서브는 위기', '서브!'),
  shake: h('흔들기', 'yuna', '덜 뛰어도 흔들린다', '못 흔들면 피해 3/4', null),
  feint: h('쌓고 반대로', 'yuna', '둘 쌓고 반대 2.2배', '같은 쪽 셋은 읽힌다', '속였다!'),
  finish: h('이른 끝', 'yuna', '찬스가 일찍 온다', '찬스는 정타만 끝낸다', '지금!'),
};
export const HAND_IDS = Object.keys(HANDS), SLOTS = 3;
// 9×9 아이콘
export const ICON = {
  float: ['....#....', '...###...', '..#.#.#..', '....#....', '....#....', '.........', '...###...', '..#####..', '...###...'], riposte: ['...#.....', '..##.....', '.#######.', '..##...#.', '...#...#.', '.......#.', '.......#.', '.#######.', '.........'],
  color: ['.###.....', '#####....', '#####....', '#####.##.', '.###.#..#', '....#...#', '....#...#', '.....#..#', '......##.'], chain: ['.###.....', '#...#....', '#...#....', '#..###...', '.##.#.##.', '...###..#', '....#...#', '....#...#', '.....###.'],
  rush: ['#...#....', '.#...#...', '..#...#..', '...#...#.', '....#...#', '...#...#.', '..#...#..', '.#...#...', '#...#....'], corner: ['#########', '#.......#', '#.......#', '#...#...#', '#..#.....', '#.#......', '###...#..', '##...###.', '####..#..'],
  jab: ['...###...', '...###...', '....#....', '..#####..', '.#.#.#.#.', '#..###..#', '...#.#...', '..#...#..', '.........'], beat: ['...##....', '...#.#...', '...#..#..', '...#..#..', '...#.....', '.###.....', '####.....', '####.....', '.##......'],
  serve: ['...###...', '..#...#..', '..#...#..', '...###...', '.........', '....#....', '...###...', '..#.#.#..', '....#....'], shake: ['.........', '..#...#..', '.#.....#.', '#..###..#', '#..###..#', '#..###..#', '.#.....#.', '..#...#..', '.........'],
  feint: ['.....#...', '.....##..', '#######..', '.....##..', '.....#...', '...#.....', '..##.....', '..#######', '..##.....'], finish: ['....#....', '....#....', '.#..#..#.', '..#...#..', '....#....', '###...###', '..#...#..', '.#..#..#.', '....#....'],
};

/** 세 장(의자가 있으면 네 장). 첫 장은 방금 이긴 사람의 수, 나머지는 노트와 지운 수, 바로 앞에 나온 수를 뺀 것. 같은 인자는 같은 세 장 */
export function deal(seed, i, beaten, { hands = [], gone = [], seen = [], n = 3, again = 0 } = {}) {
  const r = rngOf(seed + 977 * (i + 1) + 48850 * again), take = (a) => a.splice(Math.floor(r() * a.length), 1)[0], ok = (id) => !hands.includes(id) && !gone.includes(id);
  const own = HAND_IDS.filter((id) => ok(id) && HANDS[id].from === beaten), out = own.length ? [take(own)] : [];
  let rest = HAND_IDS.filter((id) => ok(id) && !out.includes(id) && !seen.includes(id)); if (rest.length < n) rest = HAND_IDS.filter((id) => ok(id) && !out.includes(id));
  while (out.length < n && rest.length) { const all = out.length === 2 && HANDS[out[0]].from === HANDS[out[1]].from ? rest.filter((id) => HANDS[id].from !== HANDS[out[0]].from) : rest, id = take(all.length ? [...all] : rest); out.push(id); rest = rest.filter((k) => k !== id); }
  return out;
}
/** 밤의 상대 설정. 노트에 적힌 만큼 상대도 준비해 온다. 안 적었으면 원래 밤과 같다 */
export function nightTune(stage, rival, hands = []) {
  const deep = NIGHTS[stage].serious.includes(rival) ? SERIOUS[rival] : null, c = hands.length; if (!c) return deep; const R = { ...RIVALS[rival], ...deep };
  if (R.rule === 'mirror') { const k = c >= 3 ? 0.98 : 1; return { ...deep, balls: Object.fromEntries(Object.entries(R.balls).map(([a, b]) => [a, { ...b, T: b.T * k }])) }; }
  return { ...deep, poise: Math.round(R.poise * (1 + 0.03 * c)), speed: R.speed + 2 * c };
}
