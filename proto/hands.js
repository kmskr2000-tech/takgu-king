// 한 수: 밤에 한 명을 이길 때마다 셋 중 하나를 노트에 적는다. 그 밤에만 쓰고, 얻는 것과 잃는 것이 함께 있다.
import { FUSE, NIGHTS, RIVALS, rngOf, SERIOUS } from './sim.js?v=34';

const h = (name, from, plus, minus, pop) => ({ name, from, plus, minus, pop });
export const HANDS = {
  float: h('높이 띄우기', 'sunja', '띄운 공 피해 2.7배', '커트 자체 피해 없음', '떴다!'),
  riposte: h('되받아치기', 'sunja', '빠른 공을 딱 치면 반격', '강타가 더 빨리 온다', '되받았다!'),
  color: h('색 맞추기', 'sunja', '상성이 더 세진다', '틀리면 판정이 좁다', '딱 맞다!'),
  chain: h('정타 사슬', 'haneul', '정타 덤 3배, 덜 끊긴다', '둘을 잇기 전엔 약하다', '사슬!'),
  rush: h('빨리빨리', 'haneul', '내 공이 빨라진다', '오는 공도 빨라진다', null),
  corner: h('구석 찌르기', 'haneul', '좌우 공이 더 깊다', '구석은 판정이 좁다', null),
  jab: h('몸쪽 찌르기', 'docheol', '몸쪽 공 2.6배', '흔들림이 사라진다', '찔렀다!'),
  beat: h('엇박', 'docheol', '타구 바꾸면 +10%', '같은 타구는 절반', '엇박!'),
  serve: h('박자 서브', 'docheol', '딱 맞은 서브 2.6배', '어긋난 서브는 위기', '서브!'),
  shake: h('흔들기', 'yuna', '덜 뛰어도 흔들린다', '못 흔들면 피해 3/5', null),
  feint: h('쌓고 반대로', 'yuna', '둘 쌓고 반대 3배', '같은 쪽 셋은 읽힌다', '속였다!'),
  finish: h('이른 끝', 'yuna', '찬스가 일찍 온다', '찬스는 정타만 끝낸다', '지금!'),
};
export const HAND_IDS = Object.keys(HANDS), SLOTS = 3;
/** 수첩 칸에 쓰는 짧은 이름 */
export const SHORT = { float: '띄우기', riposte: '되받기', color: '색', chain: '사슬', rush: '빨리', corner: '구석', jab: '몸쪽', beat: '엇박', serve: '서브', shake: '흔들기', feint: '반대로', finish: '이른 끝' };
const u = (name, how, gain, pop) => ({ name, how, gain, pop });
/** 합체기: 응용기 둘이 연달아 터진 것(규칙은 sim.js 의 FUSE). how 손으로 하는 일, gain 덤, pop 덤이 걸릴 때의 한마디 */
export const FUSES = {
  wall: u('철벽', '강타를 커트로 딱 받는다', '한 번은 헛쳐도 넘어간다', '단단해졌다!'), rainbow: u('무지개', '색 맞춰 띄우고, 뜬 공을 친다', '다음 점수도 지친 채 시작한다', '숨이 끊겼다!'),
  counter: u('역습', '강타를 띄워 받고 바로 친다', '세 공 동안 쉽게 흔들린다', '움츠렸다!'), bolt: u('낙뢰', '커트로 띄우고 바로 내리친다', '상대가 한 공 동안 굳는다', '굳었다!'),
  clash: u('맞불', '색이 바뀌면 타구도 바꾼다', '다음 공 판정이 넓어진다', '이어 간다!'), drill: u('송곳', '타구를 바꿔 가며 몸쪽으로', '두 공이 가운데로 느리게 온다', '몸이 막혔다!'),
  wiper: u('와이퍼', '끝에서 끝으로 딱', '더 크게 흔들린다', '크게 흔들렸다!'), third: u('3구 공격', '서브를 딱, 다음 공도 딱', '정타 사슬이 바로 붙는다', '3구!'),
  stroke: u('일필휘지', '정타만 이어 찬스까지', '찬스가 조금 어긋나도 끝난다', '끝까지!'), empty: u('빈집털이', '같은 쪽 둘, 셋째는 먼 반대로', '상대 발이 느려진다', '발이 묶였다!'),
};
export const FUSE_IDS = Object.keys(FUSES), nameOf = (id) => (HANDS[id] ?? FUSES[id]).name;
/** 끼운 것으로 노릴 수 있는 합체기 */
export const aims = (hands) => FUSE_IDS.filter((id) => FUSE[id].every((h) => hands.includes(h)));
/** 안 맞는 짝: 같이 끼우고 한 판을 치면 수첩에 까닭이 적힌다 */
export const ODD = [['shake', 'jab', '몸쪽으로 치면 흔들림이 꺼진다'], ['chain', 'rush', '공이 빨라져 정타가 끊긴다'], ['beat', 'drive', '그냥 떼도 드라이브라 같은 타구다']];
export const oddOf = (hands, base) => ODD.map((_, i) => i).filter((i) => hands.includes(ODD[i][0]) && (ODD[i][1] === base || hands.includes(ODD[i][1])));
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
