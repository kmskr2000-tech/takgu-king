// 상대 명단: 치는 방식(TYPES) × 버릇(HABITS) × 부의 체급(DIVS). 한 사람이 createMatch 의 rival 과 tune 한 덩어리가 된다. docs/career-design.md 6절
import { RIVALS, SERIOUS } from './sim.js?v=37';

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
/** 이름 있는 상대의 한 수: 이름, 두 줄(전조 먼저, 받는 법 다음), 수첩의 한 줄. 규칙은 sim.js 의 MOVE */
export const PLOY = {
  third: { name: '3초', rule: ['점 셋이 차면 먼 구석에 강타.', '미리 가서 받아내면 흔들린다.'], tell: '점 셋이면 강타' },
  breath: { name: '숨 세기', rule: ['같은 기술을 세 번 이으면 읽는다.', '두 칸이 같으면 바꿔 친다.'], tell: '두 칸이 같으면 바꾼다' },
  flip: { name: '뒤집힌 거울', rule: ['보낸 방향의 반대로 돌아온다.', '왼쪽에 보내고 오른쪽으로 간다.'], tell: '반대쪽으로 온다' },
  edge: { name: '2밀리미터', rule: ['구석이 반짝이면 맨 끝에 온다.', '받아내면 반대쪽이 빈다.'], tell: '반짝이면 맨 끝' },
  slide: { name: '산사태', rule: ['발을 세 번 구르면 몸쪽 공 셋.', '셋째까지 받아내면 무너진다.'], tell: '발 구르면 몸쪽 셋' },
};
/** 야외 원정: 이름, 장소, 두 줄. 규칙은 sim.js 의 SKY. place 는 납작한 도트의 배경 */
export const AIR = {
  wind: { name: '바람', place: 'shore', at: '제주 해안', rule: ['화살표 쪽으로 공이 밀린다.', '두 점마다 바뀐다. 다음이 보인다.'], tell: '화살표 쪽으로 밀린다' },
  rain: { name: '비', place: 'alley', at: '비 오는 골목', rule: ['파란 칸에 튄 공은 빨라진다.', '내 공도 그렇다. 거기로 보낸다.'], tell: '파란 칸에서 빨라진다' },
  sun: { name: '해', place: 'beach', at: '브라질 해변', rule: ['해를 보면 느린 공이 안 보인다.', '그림자를 본다. 5점에 교대한다.'], tell: '그림자를 보고 친다' },
  roof: { name: '지붕', rule: ['템포가 둘 남으면 지붕이 열린다.', '바람이 불고, 해가 비친다.'] },
};
const slower = (balls, k) => Object.fromEntries(Object.entries(balls).map(([a, b]) => [a, { ...b, T: b.T * k }]));
/** 버릇: 이름과, 완성된 설정을 고치는 함수 */
export const HABITS = {
  short: { name: '순서가 짧다', tag: '순서 짧음', go: (t) => ({ ...t, seq: t.seq.slice(0, 3) }) },
  quick: { name: '공이 조금 빠르다', tag: '조금 빠름', go: (t) => ({ ...t, balls: slower(t.balls, 0.95) }) },
  mixed: { name: '두 색을 섞는다', tag: '두 색', go: (t) => (t.balls.cut ? { ...t, seq: t.seq.map((k, i) => (i % 4 === 1 ? 'drive' : k)), balls: { drive: { T: 0.76, wide: 38 }, ...t.balls } } : { ...t, seq: t.seq.map((k, i) => (i % 4 === 1 ? 'cut' : k)), balls: { cut: { T: 1.03, wide: 32 }, ...t.balls } }) },
  same: { name: '같은 쪽을 또 친다', tag: '같은 쪽', go: (t) => ({ ...t, flip: 0.35 }) },
  narrow: { name: '가운데로 몬다', tag: '가운데', go: (t) => ({ ...t, balls: Object.fromEntries(Object.entries(t.balls).map(([a, b]) => [a, { ...b, wide: Math.max(0, b.wide - 10) }])) }) },
  wide: { name: '더 넓게 보낸다', tag: '더 넓게', go: (t) => ({ ...t, balls: Object.fromEntries(Object.entries(t.balls).map(([a, b]) => [a, { ...b, wide: b.wide ? Math.min(48, b.wide + 6) : 0 }])) }) },
  tough: { name: '잘 안 흔들린다', tag: '단단함', go: (t) => ({ ...t, poise: Math.round(t.poise * 1.3), regen: Math.max(2, t.regen - 3) }) },
};
/** 부: 이름, 대회, 그 대회의 주인, 경기장, 체급(공이 오는 시간, 자세) */
export const DIVS = [
  { name: '구 리그', cup: '구청장배', host: 'sunja', place: 'gym', placeName: '구민 체육관', T: 1, poise: 1 },
  { name: '시 리그', cup: '시장기', host: 'haneul', place: 'gym', placeName: '시민 체육관', T: 0.985, poise: 1.05 },
  { name: '전국 리그', cup: '전국 선수권', host: 'docheol', place: 'arena', placeName: '전국 경기장', T: 0.97, poise: 1.1 },
  { name: '아시아 투어', cup: '아시아 선수권', host: 'yuna', place: 'arena', placeName: '아시아 경기장', T: 0.955, poise: 1.22 },
  { name: '세계 투어', cup: '세계 선수권', host: 'xeno', place: 'world', placeName: '세계 결승장', T: 0.94, poise: 1.3 },
];
// 한 줄: [소속, 도트 화면의 옷 색, 얼굴 칸의 색]
const TEAM = { y: ['은하수', 'yellow', 'y'], m: ['중앙시장', 'green', 'm'], l: ['시청', 'grey', 'l'], o: ['한빛', 'orange', 'O'],
  bus: ['시내버스', 'blue', 'u'], uni: ['시립대', 'red', 'r'], fire: ['소방서', 'orange', 'O'], lab: ['연구소', 'grey', 'l'], hall: ['시청 비서실', 'purple', 'p'], bike: ['배달', 'green', 'm'],
  gw: ['강원', 'orange', 'O'], jeju: ['제주', 'blue', 'u'], dj: ['대전', 'grey', 'l'], bs: ['부산', 'red', 'r'], gb: ['경북', 'green', 'm'], gj: ['광주', 'purple', 'p'],
  jp: ['일본', 'red', 'r'], in: ['인도', 'purple', 'p'], th: ['태국', 'green', 'm'], vn: ['베트남', 'red', 'r'], mn: ['몽골', 'blue', 'u'], tw: ['대만', 'pink', 'q'], id: ['인도네시아', 'green', 'm'],
  de: ['독일', 'white', 'l'], ng: ['나이지리아', 'green', 'm'], se: ['스웨덴', 'blue', 'u'], br: ['브라질', 'yellow', 'y'], it: ['이탈리아', 'green', 'm'], fr: ['프랑스', 'blue', 'u'] };
const P = (id, name, team, type, body, hair, power, habits, line, more = {}) => ({ id, name, team: TEAM[team][0], c: TEAM[team][2], type, look: `${body}:${TEAM[team][1]}:::${hair}`, power, habits, line, div: 0, ...more });
/** power: 그 부 안에서 다른 사람끼리의 경기에서 쓰는 힘. poise: 체급 위에 더하는 자세. move: 한 수, sky: 그 사람의 야외 경기장, air: 거기서 더하는 자세(둘 다 sim.js 의 MOVE, SKY). gives: 처음 이기면 보여 주는 응용기(벽에서 따라 치면 내 것) */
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
  // ── 시 리그. 한국장은 구청장배에도 초대받아 온다 ──
  P('han', '한국장', 'l', 'body', 'docheol', 'grey', 6, [], '시에서 나왔습니다. 살살 하죠.', { poise: -36, div: 1, guest: true, win: '시에 보고하겠습니다.', loss: '시 리그는 더 셉니다.' }),
  P('namgu', '남기사', 'bus', 'body', 'docheol', 'black', 5, ['same'], '막차는 구석까지 갑니다.', { div: 1, cast: true, poise: -34, gives: 'corner', win: '종점이네요. 내리시죠.', loss: '다음 정류장입니다.' }),
  P('seori', '윤서리', 'uni', 'fast', 'yuna', 'brown', 6, ['quick'], '하나, 둘, 셋. 안 끊겨요.', { div: 1, cast: true, poise: -24, gives: 'chain', win: '…끊겼다.', loss: '넷, 다섯, 여섯!' }),
  P('bulja', '강반장', 'fire', 'tempo', 'docheol', 'grey', 3, [], '출동 3분 전입니다.', { div: 1, poise: -40, win: '불은 제가 끕니다.', loss: '진화 완료.' }),
  P('noh', '노교수', 'lab', 'wide', 'xeno', 'grey', 2, ['short'], '이론상 제가 이깁니다.', { div: 1, poise: 40, win: '이론을 고쳐야겠군.', loss: '증명 끝.' }),
  P('kwon', '권비서', 'hall', 'pace', 'yuna', 'red', 3, ['narrow'], '다음 일정이 있습니다.', { div: 1, bench: true, poise: 2, win: '일정을 바꾸겠습니다.', loss: '5분 남았네요.' }),
  P('tak', '탁배달', 'bike', 'fast', 'xeno', 'black', 4, ['wide'], '식기 전에 끝낼게요.', { div: 1, bench: true, poise: -22, win: '식었네요. 죄송합니다.', loss: '맛있게 드세요!' }),
  // ── 전국 리그 ──
  P('gangto', '황강토', 'gw', 'body', 'docheol', 'black', 5, ['tough'], '산에서는 비켜 줘야 산다.', { div: 2, move: 'slide', cast: true, poise: -71, gives: 'jab', win: '산이 졌다.', loss: '비키라고 했잖나.' }),
  P('miso', '한미소', 'jeju', 'wide', 'haneul', 'brown', 6, ['quick', 'same'], '바람은 양쪽에서 불어요.', { div: 2, sky: 'wind', air: -30, cast: true, poise: 72, gives: 'shake', win: '바람이 멎었네요.', loss: '아직 산들바람이에요.' }),
  P('ryu', '류기록', 'dj', 'read', 'xeno', 'grey', 3, [], '제 표에 있는 분이네요.', { div: 2, guest: true, poise: -55, win: '표에 한 줄 더 적죠.', loss: '표대로입니다.' }),
  P('oh', '오분식', 'bs', 'tempo', 'sunja', 'black', 2, ['same'], '면은 3분, 공은 1분.', { div: 2, poise: 10, win: '면이 불었네.', loss: '한 그릇 더?' }),
  P('jang', '장군수', 'gb', 'cut', 'docheol', 'brown', 3, ['tough'], '우리 군 대표로 나왔소.', { div: 2, bench: true, poise: -6, win: '군민께 송구하오.', loss: '현수막 걸어야겠소.' }),
  P('seol', '설하나', 'gj', 'fast', 'xeno', 'black', 4, ['mixed'], '연습 때만 천재래요.', { div: 2, bench: true, poise: 16, win: '실전은 어렵네요.', loss: '오늘은 천재네요.' }),
  // ── 아시아 투어 ──
  P('ren', '사토 렌', 'jp', 'fast', 'xeno', 'black', 6, ['mixed', 'quick'], '한 점은 짧을수록 좋아요.', { div: 3, move: 'third', cast: true, poise: -17, gives: 'finish', win: '짧고 좋은 경기였어요.', loss: '3초 남았네요.' }),
  P('priya', '프리야', 'in', 'read', 'yuna', 'black', 5, ['quick'], '숨소리까지 세고 있어요.', { div: 3, move: 'breath', cast: true, poise: -88, win: '세다가 놓쳤어요.', loss: '다 세어 뒀어요.' }),
  P('mali', '말리', 'th', 'mirror', 'haneul', 'black', 3, [], '따라 하는 게 제일 쉬워요.', { div: 3, poise: -3, guest: true, win: '이건 못 따라 하겠어요.', loss: '똑같이 했는데요?' }),
  P('nguyen', '응우옌 안', 'vn', 'pace', 'xeno', 'black', 2, ['wide'], '비 오는 날 공 같죠.', { div: 3, sky: 'rain', air: -15, poise: 80, win: '날이 갰네요.', loss: '비가 더 오네요.' }),
  P('bat', '바트', 'mn', 'body', 'docheol', 'black', 4, ['tough'], '초원에서는 다 크게 쳐요.', { div: 3, poise: -40, win: '초원보다 넓네요.', loss: '말보다 느려요.' }),
  P('mei', '린 할머니', 'tw', 'cut', 'sunja', 'grey', 4, ['mixed', 'same'], '손주가 마흔이야.', { div: 3, bench: true, poise: 66, win: '손주한테 이를 거야.', loss: '밥은 먹고 왔어?' }),
  P('arif', '아리프', 'id', 'tempo', 'xeno', 'brown', 3, ['quick'], '북소리에 맞춰 쳐요.', { div: 3, bench: true, poise: -22, win: '박자가 새로웠어요.', loss: '둥, 둥, 탁.' }),
  // ── 세계 투어 ──
  P('clara', '클라라', 'de', 'read', 'haneul', 'gold', 5, ['quick'], '오차는 2밀리미터예요.', { div: 4, move: 'edge', cast: true, poise: -100, win: '오차가 아니었네요.', loss: '계산대로예요.' }),
  P('amara', '아마라', 'ng', 'mirror', 'yuna', 'black', 6, ['quick'], '거울은 거짓말을 안 해요.', { div: 4, move: 'flip', poise: -3, cast: true, win: '거울이 웃네요.', loss: '당신이 진 거예요.' }),
  P('ole', '올레', 'se', 'wide', 'xeno', 'gold', 3, ['quick', 'same'], '겨울이 길면 탁구를 쳐요.', { div: 4, guest: true, poise: 34, win: '봄이 왔네요.', loss: '아직 겨울이에요.' }),
  P('pedro', '페드로', 'br', 'fast', 'xeno', 'brown', 4, ['mixed', 'same'], '리듬 없이는 못 쳐요.', { div: 4, sky: 'sun', air: -16, poise: -4, win: '춤추고 싶어졌어요.', loss: '한 곡 더?' }),
  P('marco', '마르코', 'it', 'pace', 'docheol', 'black', 3, ['mixed', 'quick'], '식사는 두 시간. 공도요.', { div: 4, bench: true, poise: 0, win: '후식까지 졌네요.', loss: '커피는 서서 마셔요.' }),
  P('nina', '니나', 'fr', 'cut', 'haneul', 'gold', 4, ['quick', 'mixed', 'tough'], '깎는 건 조각이에요.', { div: 4, bench: true, poise: -26, win: '작품이 깨졌네요.', loss: '제목은 패배예요.' }),
].map((f) => [f.id, f]));
/** 다섯 라이벌. 자기 대회의 결승에서는 진심(deep)이다 */
const LINE = { sunja: ['삼십 년, 내 대회다.', '…그래. 이 맛이었지.', '네트에 다 걸리지?'], haneul: ['3초면 끝나요.', '아, 진짜! …또 해요.', '시장기는 제 대회예요.'], docheol: ['발소리를 들어 봐요.', '박자를 뺏겼군요.', '식기 전에 한 잔 하시죠.'], yuna: ['당신 데이터는 다 있어요.', '노트에 없는 공이었어요.', '예측대로네요.'], xeno: ['나도 벽이랑 쳤어요.', '…졌네요. 다시요.', '…다음엔 더 큰 데서요.'] };
const HOME = { sunja: ['새마을', 'r', 'cut', 'float'], haneul: ['시 대표', 'u', 'fast', 'rush'], docheol: ['전국', 'R', 'tempo', 'serve'], yuna: ['국가대표', 'q', 'read', 'feint'], xeno: ['세계 1위', 'y', 'mirror', null] };
for (const [id, [team, c, type, gives]] of Object.entries(HOME)) FOES[id] = { id, name: RIVALS[id].name, team, c, type, look: null, power: 8, habits: [], line: LINE[id][0], win: LINE[id][1], loss: LINE[id][2], gives, rival: id, div: DIVS.findIndex((d) => d.host === id) };
Object.assign(FOES.sunja, { host: 105 }); Object.assign(FOES.haneul, { host: 8 }); Object.assign(FOES.docheol, { host: 24 }); Object.assign(FOES.yuna, { host: 48 }); Object.assign(FOES.xeno, { host: -4, hostT: 0.96, sky: 'roof' }); // 결승에서 체급에 더하는 자세(없으면 60)
FOES.haneul.deepGives = 'beat'; // 시장기의 하늘은 진심이다. 이기면 응용기를 하나 더 보여 준다
/** 벽에 라켓을 건 라이벌은 윗부에 진심으로 같이 올라오고, 부가 오를 때마다 버릇이 하나씩 는다 */
const GROW = { sunja: ['quick', 'same', 'tough'], haneul: ['same', 'quick'], docheol: ['quick'], yuna: [], xeno: [] };
export const habitsOf = (id, div = 0) => { const f = FOES[id]; return f.rival ? GROW[id].slice(0, Math.max(0, div - f.div - 1)) : f.habits; };
/** 그 부에서의 힘. 라이벌은 제 부 바로 위에서 가장 세고, 오를수록 다른 사람과 비슷해진다 */
export const powerOf = (id, div = 0) => { const f = FOES[id]; return f.rival ? 8 - Math.max(0, div - f.div - 1) * 0.8 : f.div < div ? f.power - 1 : f.power; };

/** 이 판에 나오는 한 수나 날씨의 글. 없으면 null */
export const trickOf = (f, { away = false, host = false, plain = false } = {}) => (f.move ? (plain ? null : PLOY[f.move]) : f.sky && (f.rival ? host : away) ? AIR[f.sky] : null);
/** 이 사람과의 경기 설정. form: 기세(1 오름, -1 식음), deep: 진심, host: 그 대회의 주인으로 나온 결승, k: 방어 시즌마다 공이 빨라지는 배율, away: 그 사람의 야외 경기장에서 치나, plain: 치는 방식이 처음이라 한 수를 아끼나(새것은 한 판에 하나) */
export function matchFor(foe, { div = 0, form = 0, deep = false, host = deep, k: fast = 1, away = false, plain = false } = {}) {
  const f = typeof foe === 'string' ? FOES[foe] : foe, k = DIVS[div], type = TYPES[f.type], rival = f.rival ?? type.base, mirror = rival === 'xeno';
  let t = { ...RIVALS[rival], ...(f.rival ? {} : type.tune), ...(deep ? SERIOUS[f.rival] : {}) }; if (deep && SERIOUS[f.rival].balls) t.balls = { ...RIVALS[rival].balls, ...SERIOUS[f.rival].balls };
  for (const h of habitsOf(f.id, div)) t = HABITS[h].go(t);
  if (!f.rival) t = { ...t, name: f.name, title: f.team, balls: slower(t.balls, k.T), poise: Math.max(mirror ? 3 : 30, Math.round(t.poise * (mirror ? 1 : k.poise) + (f.poise ?? 0))) };
  else if (host) t = { ...t, poise: t.poise + (f.host ?? (mirror ? 0 : 60)), balls: slower(t.balls, f.hostT ?? 0.96) }; else if (mirror && div < f.div) t = { ...t, poise: t.poise - 1 }; // 대회의 주인은 더 단단하다
  if (f.move && !plain) t.move = f.move; if (f.sky && (mirror ? host : away)) { t.sky = f.sky; t.poise += f.air ?? 0; } // 야외는 그 사람과의 리그 원정 한 판뿐이고, 지붕은 제노의 결승에만 있다
  if (fast < 1) t.balls = slower(t.balls, fast);
  if (form && !mirror) t.poise = Math.round(t.poise * (1 + 0.1 * form));
  return { rival, look: f.look, tune: t };
}
