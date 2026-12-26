// 커리어의 이야기: 다음에 할 일 하나, 탁구장에 돌아왔을 때 나올 장면. 화면과 분리된 규칙. docs/career-design.md 8절
import { formOf, place, rank, READY, ROUNDS, yearOf } from './career.js?v=25';
import { DIVS, FOES } from './foes.js?v=25';
import { RIVALS } from './sim.js?v=25';

export const isCareer = (s) => s.mode === 'career';
const cupWon = (s) => s.hung.includes('sunja'), shown = (s) => !!s.career?.show.length;
/** 장면. 틀은 flow.js 의 SCENES 와 같다. to: 장면이 끝나면 여는 화면 */
export const SCENES = [
  { id: 'first', must: true, when: (s) => s.wins.sunja, cast: { sunja: [52] }, lines: [['sunja', '사람하고도 되네.'], ['minku', '…손이 떨립니다.'], ['#report', ['지구인 약함.', '정복 용이.']], ['sunja', '나 하나 이기고 지구를 재냐.'], ['sunja', '내 커트부터 훔쳐 가.']] },
  { id: 'entry', must: true, to: 'table', when: (s) => s.tech.includes('cut') && !!s.career, cast: { sunja: [52] }, lines: [['#cover', ['1부', '구 리그', '다섯 부 위에 세계가 있다.']], ['sunja', '구 리그에 네 이름 냈다.'], ['minku', '…제 이름을요?'], ['#paper', '구 리그 참가 신청', '새마을 탁구장 도민구'], ['minku', '규정상 가장 강한 자만'], ['minku', '꺾으면 됩니다.'], ['sunja', '그 사람, 다섯 층 위다.'], ['sunja', '일곱 판 쳐서 4위 안이면'], ['sunja', '구청장배다.'], ['#report', ['정정.', '표본 부족.', '조사 연장.']]] },
  { id: 'dues', when: (s) => s.seen.includes('entry') && s.career?.no > 0 && s.career.season.r > 0, cast: { sunja: [52] }, lines: [['sunja', '구경꾼이 생겼네.'], ['sunja', '회비는 받아야지.'], ['minku', '…관측당하는 쪽입니까.']] },
  { id: 'kit', when: (s) => s.kit?.length > 0, cast: { sunja: [52, 0] }, lines: [['sunja', '한 수 베꼈다며.'], ['minku', '…표본 채취입니다.'], ['sunja', '아무 때나 쓰면 독이다.'], ['sunja', '상대 보고 골라 끼워.']] },
  { id: 'cup', must: true, when: (s) => s.career?.phase === 'cup' && !cupWon(s), cast: { sunja: [52] }, lines: (s) => [['#cover', ['대회', '구청장배', '세 판. 우승하면 못 하나.']], ['sunja', `${s.career.cup.rank}등이면 공이 ${s.career.cup.all}개다.`], ['sunja', '지면 하나씩 깨진다.'], ['sunja', '결승에는 내가 있다.'], ['minku', '…이미 이겼습니다.'], ['sunja', '그날은 가르친 거다.'], ['sunja', '삼십 년째 내 대회다.']] },
  { id: 'promise', must: true, to: 'cup', when: (s) => s.career?.phase === 'cup' && s.career.cup.i === 2 && !cupWon(s), cast: { haneul: [52, 0] }, lines: [['haneul', '오늘은 몸풀기였어요.'], ['haneul', '시장기에서 또요. 진심으로.'], ['minku', '…진 쪽이 왜 약속을 합니까.'], ['haneul', '졌으니까 하죠.'], ['#report', ['이유 불명.', '삭제하지 않음.']]] },
  { id: 'miss', when: (s) => s.career?.phase === 'miss' && !cupWon(s), cast: { sunja: [52] }, lines: [['sunja', '한 번에 되는 사람 없다.'], ['minku', '…사람은 그렇습니까.'], ['sunja', '다음 시즌, 또 냈다.'], ['minku', '…다시.']] },
  { id: 'xeno', must: true, when: cupWon, cast: { sunja: [-20], xeno: [54, 2] }, lines: [['#pegs', '구청장배 우승', '못 2/6 · 다음은 시 리그'], ['sunja', '삼십 년 만에 졌다.'], ['sunja', '나도 올라가 봐야지.'], ['#report', ['정정.', '오순자 분류: 스승.']], ['xeno', '저기… 벽 아저씨 맞죠.'], ['xeno', '나도 벽이랑 쳤어요.'], ['sunja', '…세계 챔피언인데, 쟤.'], ['xeno', '3점만 쳐 봐요.']] },
  { id: 'up', must: true, to: 'soon', when: shown, cast: { sunja: [-20], xeno: [54, null, 4] }, lines: (s) => [['#report', ['지구인 약함.', '정복 용이.'], '벽 뒤에서 나온 낡은 수첩'], ['minku', '…제 보고서가 아닙니다.'], ['xeno', s.showBest?.[0] >= 3 ? '…졌네요. 다시요.' : s.showBest?.[0] ? `${s.showBest[0]}점. 재밌어요.` : '아직은 벽이 낫네요.'], ['xeno', '다음엔 더 큰 데서요.'], ['xeno', '머리띠, 좀 더 내려 써요.'], ['sunja', '그 자리가 못 여섯째다.'], ['#cover', ['2부', '시 리그', '또 맨 아랫줄이다.']]] },
];
/** 연말 보고: 한 시즌이 한 해다. 해가 끝나고 탁구장에 돌아오면 한 번. 떨어진 해에도 나온다 */
const REPLY = ['(무응답)', '보고가 늦다.', '사유서 제출 요망.', '후임 검토 중.'];
export function yearEnd(s) {
  const C = s.career, S = C?.season; if (!isCareer(s) || !S || !['miss', 'soon'].includes(C.phase) || C.told === yearOf(C)) return null;
  const me = S.rows.me, D = DIVS[C.div], end = S.end ?? place(S), won = C.phase === 'soon', known = Object.keys(C.book).filter((id) => FOES[id] && !FOES[id].rival).length, top = rank(S).find((id) => id !== 'me'), y = yearOf(C);
  return { id: `year${y}`, must: true, cast: {}, told: y, lines: [['#report', [`${D.name} ${end}위. ${me.w}승 ${me.l}패.`, won ? `${D.cup} 우승.` : end <= 4 ? `${D.cup} 탈락.` : `${D.cup} 못 나감.`, `파악한 버릇 ${known}건.`, `주의 대상: ${FOES[top].name}.`, won ? '정복: 5분의 1.' : '정복: 미착수.'], `연말 보고. 지구 ${y}년차`], ['#recv', [REPLY[Math.min(REPLY.length, y - 10) - 1]]]] };
}
const name = (id) => FOES[id].name;
/** 두 줄 단추의 둘째 줄: 왜 이 판을 치나. 17자까지 */
function reason(C) {
  const S = C.season; if (!S.r) return '4위 안이면 구청장배'; const p = place(S), n = S.rounds - S.r, hot = S.offer.find((id) => formOf(S, id) > 0);
  if (n === 1) return p <= 4 ? '마지막 판. 지키면 대회' : '마지막 판. 이겨야 산다'; if (hot && n % 2) return `${name(hot)}, 2연승 중이다`; return p <= 4 ? `지금 ${p}위. 네 자리뿐이다` : `지금 ${p}위. 4위까지 간다`;
}
/** 지금 할 일 하나. go = [종류, 인자] */
export function task(s, techName, need) {
  if (!s.tut) return { label: '벽 앞에 선다', why: '지구 정복, 첫걸음', go: s.seen.includes('intro') ? ['drill', 'tutorial'] : ['intro'] };
  if (!s.wins.sunja) return { label: s.losses.sunja ? '…다시. 오순자' : '오순자와 첫 판', why: '십 년 만에 사람 공', go: ['match', 'sunja'] };
  const t = Object.keys(techName).find((k) => (s.note[k] ?? 0) >= need && !s.tech.includes(k)); if (t && !s.career?.cur) return { label: `${techName[t]} 베끼기`, why: '벽은 받은 대로 돌려준다', go: ['drill', t] };
  const C = s.career, D = DIVS[C.div];
  if (C.cur) return { label: `${name(C.cur.id)} 경기 잇기`, why: C.cur.score ? `${C.cur.score[0]} 대 ${C.cur.score[1]}에서 멈췄다` : '코트에서 기다린다', go: ['cplay'] };
  if (C.phase === 'cup') return { label: `${D.cup} ${ROUNDS[C.cup.i]}`, why: `공 ${C.cup.balls}개. 지면 하나 깨진다`, go: ['cup'] };
  if (C.phase === 'miss') return { label: '다음 시즌에 나간다', why: '이번에는 다섯 판이다', go: ['reopen'] };
  if (C.phase === 'champ') return { label: '제노와 3점 시범전', why: '지구에서 가장 강한 자', go: ['show'] };
  if (C.phase === 'soon') return { label: '시 리그', why: '맨 아랫줄에 이름이 있다', go: ['soon'] };
  return { label: `${C.season.r + 1}R 상대 고르기`, why: reason(C), go: ['pick'] };
}
/** 로비와 시작 화면의 한 줄 */
export function line(s) {
  const C = s.career; if (!C) return '새마을 탁구장'; const D = DIVS[C.div], S = C.season;
  if (C.phase === 'cup') return `${D.cup} ${ROUNDS[C.cup.i]}`; if (C.phase === 'soon') return DIVS[READY].name; if (C.phase === 'champ') return `${D.cup} 우승`; if (C.phase === 'miss') return `${D.name} ${S.end}위`;
  return S.r ? `${D.name} ${S.r}R · ${place(S)}위` : `${D.name} 첫 라운드`;
}
/** 꾸미기의 옷: 무엇을 하면 열리나 */
const beat = (id) => (s) => (s.career?.book[id]?.w ?? 0) > 0;
export const WEAR = {
  wall: [(s) => !!s.wins.sunja, '오순자에게 이긴다'], fast: [beat('byeol'), '문별에게 이긴다'], aside: [beat('malja'), '박말자에게 이긴다'], blank: [beat('eunha'), '정은하에게 이긴다'],
  mirror: [(s) => !!s.firsts?.includes('top'), '리그를 1위로 마친다'], fresh: [cupWon, '구청장배에서 우승한다'], six: [(s) => !!s.firsts?.includes('clean'), '공을 안 깨고 우승한다'],
};
export const rivalName = (r) => RIVALS[r].name;
