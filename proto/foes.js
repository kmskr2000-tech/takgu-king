// 상대 명단: 치는 방식(TYPES) × 버릇(HABITS) × 부의 체급(DIVS). 한 사람이 createMatch 의 rival 과 tune 한 덩어리가 된다. docs/career-design.md 6절
import { RIVALS, SERIOUS } from './sim.js?v=21';

/** 치는 방식. base 는 규칙과 몸놀림의 바탕, tech 는 잘 받아내면 베끼는 기술, rule 두 줄은 처음 만날 때, tip 은 진 뒤와 수첩에 */
export const TYPES = {
  cut: { name: '깎기', c: 'p', base: 'sunja', tech: 'cut', rule: ['느린 보라 공이 깔려 온다.', '먼 구석으로 뛰게 하면 흔들린다.'], tip: '보라 공은 늦게 뗀다' },
  fast: { name: '속공', c: 'u', base: 'haneul', tech: 'drive', rule: ['빠른 파란 공이 온다.', '커트로 늦추면 기회가 온다.'], tip: '미리 가서 기다린다' },
  pace: { name: '완급', c: 'l', base: 'haneul', tech: 'drive', tune: { speed: 95, seq: ['drive', 'slow', 'push', 'drive', 'slow'], balls: { drive: { T: 0.66, wide: 36 }, push: { T: 0.82, wide: 30 }, slow: { T: 1.15, wide: 34 } } }, rule: ['느린 하얀 공을 섞는다.', '박자 말고 공을 보고 뗀다.'], tip: '하얀 공은 한 박자 늦다' },
  wide: { name: '벌리기', c: 'm', base: 'sunja', tech: 'drive', tune: { sig: 'drive', speed: 48, regen: 6, seq: ['push', 'push', 'drive', 'push', 'drive'], balls: { push: { T: 0.86, wide: 47 }, drive: { T: 0.76, wide: 47 } } }, rule: ['양쪽 끝으로만 보낸다.', '치고 나면 가운데로 돌아온다.'], tip: '발이 느리다. 반대로' },
  body: { name: '몸쪽', c: 'r', base: 'docheol', tech: 'jab', tune: { rule: null, seq: ['jam', 'push', 'jam', 'drive', 'jam', 'push'], balls: { jam: { T: 0.9, wide: 0 }, push: { T: 0.86, wide: 34 }, drive: { T: 0.7, wide: 34 } } }, rule: ['빨간 공이 몸으로 온다.', '옆으로 비켜서서 친다.'], tip: '빨간 공은 비켜서 친다' },
  tempo: { name: '변박', c: 'R', base: 'docheol', tech: 'jab', rule: ['발 구르기: 1번 빠름, 3번 느림.', '빨간 공은 비켜서 친다.'], tip: '공 말고 발소리를 센다' },
  read: { name: '읽기', c: 'P', base: 'yuna', tech: 'read', rule: ['자주 보낸 쪽으로 미리 뛴다.', '불 켜진 칸을 피해 친다.'], tip: '두 번 쌓고 반대로' },
  mirror: { name: '거울', c: 'g', base: 'xeno', tech: null, rule: ['방향도 기술도 그대로 돌아온다.', '상성을 이으면 뚫린다.'], tip: '커트 다음은 드라이브' },
};
const slower = (balls, k) => Object.fromEntries(Object.entries(balls).map(([a, b]) => [a, { ...b, T: b.T * k }]));
/** 버릇: 이름과, 완성된 설정을 고치는 함수 */
export const HABITS = {
  short: { name: '순서가 짧다', go: (t) => ({ ...t, seq: t.seq.slice(0, 3) }) },
  quick: { name: '공이 조금 빠르다', go: (t) => ({ ...t, balls: slower(t.balls, 0.95) }) },
  mixed: { name: '두 색을 섞는다', go: (t) => (t.balls.cut ? { ...t, seq: t.seq.map((k, i) => (i % 4 === 1 ? 'drive' : k)), balls: { drive: { T: 0.76, wide: 38 }, ...t.balls } } : { ...t, seq: t.seq.map((k, i) => (i % 4 === 1 ? 'cut' : k)), balls: { cut: { T: 1.03, wide: 32 }, ...t.balls } }) },
  same: { name: '같은 쪽을 또 친다', go: (t) => ({ ...t, flip: 0.35 }) },
  narrow: { name: '가운데로 몬다', go: (t) => ({ ...t, balls: Object.fromEntries(Object.entries(t.balls).map(([a, b]) => [a, { ...b, wide: Math.max(0, b.wide - 10) }])) }) },
  tough: { name: '잘 안 흔들린다', go: (t) => ({ ...t, poise: Math.round(t.poise * 1.3), regen: Math.max(2, t.regen - 3) }) },
};
/** 부: 이름, 대회, 그 대회의 주인, 경기장, 체급(공이 오는 시간, 자세) */
export const DIVS = [
  { name: '구 리그', cup: '구청장배', host: 'sunja', place: 'gym', placeName: '구민 체육관', T: 1, poise: 1 },
  { name: '시 리그', cup: '시장기', host: 'haneul', place: 'gym', placeName: '시민 체육관', T: 0.97, poise: 1.1 },
  { name: '전국 리그', cup: '전국 선수권', host: 'docheol', place: 'arena', placeName: '전국 경기장', T: 0.94, poise: 1.2 },
  { name: '아시아 투어', cup: '아시아 선수권', host: 'yuna', place: 'arena', placeName: '아시아 경기장', T: 0.91, poise: 1.3 },
  { name: '세계 투어', cup: '세계 선수권', host: 'xeno', place: 'world', placeName: '세계 결승장', T: 0.88, poise: 1.4 },
];
const TEAM = { y: ['은하수', 'yellow', 'y'], m: ['중앙시장', 'green', 'm'], l: ['시청', 'grey', 'l'], o: ['한빛', 'orange', 'O'] };
const P = (id, name, team, type, body, hair, power, habits, line, more = {}) => ({ id, name, team: TEAM[team][0], c: TEAM[team][2], type, look: `${body}:${TEAM[team][1]}:::${hair}`, power, habits, line, div: 0, ...more });
/** power: 다른 사람끼리의 경기에서 쓰는 힘. poise: 체급 위에 더하는 자세. gives: 처음 이기면 베끼는 수 */
export const FOES = Object.fromEntries([
  P('lee', '이과장', 'l', 'cut', 'docheol', 'black', 1, ['short'], '점심시간엔 제가 1등입니다.', { poise: -24, win: '오후 회의는 망했네요.', loss: '자, 일하러 갑시다.' }),
  P('byeol', '문별', 'y', 'fast', 'haneul', 'brown', 2, ['narrow'], '빨리 끝내고 숙제해야 돼요.', { poise: -14, win: '엄마한테 말하지 마요.', loss: '숙제하러 갈게요!' }),
  P('bae', '최영배', 'm', 'wide', 'docheol', 'grey', 2, [], '생선은 양쪽으로 뒤집는 거야.', { poise: -16, win: '허허, 싱싱하네.', loss: '다리가 풀렸구먼.' }),
  P('eunha', '정은하', 'y', 'cut', 'yuna', 'red', 3, ['same'], '우리 교실은 깎기부터 배워요.', { poise: -10, win: '우리 반에 올래요?', loss: '기초부터 다시 해요.' }),
  P('jihun', '오지훈', 'o', 'fast', 'xeno', 'gold', 4, [], '2군이지만 실업팀이에요.', { poise: -4, win: '1군엔 비밀로 해 주세요.', loss: '실업팀은 다르죠?' }),
  P('yuseong', '강유성', 'y', 'pace', 'docheol', 'brown', 5, ['quick'], '급할 것 없어요. 천천히.', { cast: true, poise: 22, gives: 'color', win: '색을 봤군요. 그거예요.', loss: '서두르면 진다니까요.' }),
  P('malja', '박말자', 'm', 'cut', 'sunja', 'grey', 6, ['mixed', 'quick'], '깎는 건 시장에서 내가 최고야.', { cast: true, poise: 20, gives: 'riposte', win: '에누리 없이 졌네.', loss: '덤으로 하나 더 줄까?' }),
  // 짧은 시즌에 새로 올라온 얼굴
  P('jo', '조주임', 'l', 'wide', 'yuna', 'black', 3, ['quick'], '과장님 복수하러 왔어요.', { poise: -12, bench: true, win: '과장님, 죄송해요.', loss: '보셨죠, 과장님!' }),
  P('gyesan', '김계산', 'm', 'pace', 'xeno', 'black', 4, ['same', 'quick'], '계산은 끝났습니다.', { poise: 8, bench: true, win: '계산이 틀렸네요.', loss: '영수증 드릴까요?' }),
  // 구청장배에 초대받아 온 시 리그 선수
  P('han', '한국장', 'l', 'body', 'docheol', 'grey', 6, [], '시에서 나왔습니다. 살살 하죠.', { poise: -18, div: 1, guest: true, win: '시에 보고하겠습니다.', loss: '시 리그는 더 셉니다.' }),
].map((f) => [f.id, f]));
/** 다섯 라이벌. 자기 대회의 결승에서는 진심(deep)이다 */
const LINE = { sunja: ['삼십 년, 내 대회다.', '…그래. 이 맛이었지.', '네트에 다 걸리지?'], haneul: ['3초면 끝나요.', '…시에서 봐요. 진짜로!', '시장기는 제 대회예요.'], docheol: ['발소리를 들어 봐요.', '박자를 뺏겼군요.', '식기 전에 한 잔 하시죠.'], yuna: ['당신 데이터는 다 있어요.', '노트에 없는 공이었어요.', '예측대로네요.'], xeno: ['나도 벽이랑 쳤어요.', '…졌네요. 다시요.', '…다음엔 더 큰 데서요.'] };
const HOME = { sunja: ['새마을', 'r', 'cut', 'float'], haneul: ['시 대표', 'u', 'fast', 'rush'], docheol: ['전국', 'R', 'tempo', 'serve'], yuna: ['국가대표', 'q', 'read', 'finish'], xeno: ['세계 1위', 'y', 'mirror', null] };
for (const [id, [team, c, type, gives]] of Object.entries(HOME)) FOES[id] = { id, name: RIVALS[id].name, team, c, type, look: null, power: 8, habits: [], line: LINE[id][0], win: LINE[id][1], loss: LINE[id][2], gives, rival: id };

/** 이 사람과의 경기 설정. form: 기세(1 오름, -1 식음), deep: 진심, lift: 사람마다 고친 체급 */
export function matchFor(foe, { div = 0, form = 0, deep = false } = {}) {
  const f = typeof foe === 'string' ? FOES[foe] : foe, k = DIVS[div], type = TYPES[f.type], rival = f.rival ?? type.base, mirror = rival === 'xeno';
  let t = { ...RIVALS[rival], ...(f.rival ? {} : type.tune), ...(deep ? SERIOUS[f.rival] : {}) }; if (deep && SERIOUS[f.rival].balls) t.balls = { ...RIVALS[rival].balls, ...SERIOUS[f.rival].balls };
  for (const h of f.habits) t = HABITS[h].go(t);
  if (!f.rival) t = { ...t, name: f.name, title: f.team, balls: slower(t.balls, k.T), poise: mirror ? t.poise : Math.round(t.poise * k.poise + (f.poise ?? 0)) };
  else if (deep && !mirror) t = { ...t, poise: t.poise + 60, balls: slower(t.balls, 0.96) }; // 대회의 주인은 더 단단하다
  if (form && !mirror) t.poise = Math.round(t.poise * (1 + 0.1 * form));
  return { rival, look: f.look, tune: t };
}
