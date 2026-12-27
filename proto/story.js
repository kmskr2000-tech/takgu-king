// 커리어의 이야기: 다음에 할 일 하나, 탁구장에 돌아왔을 때 나올 장면. 화면과 분리된 규칙. docs/career-design.md 8절
import { backOf, formOf, known, place, ROUNDS, SHOW, TOP, yearOf } from './career.js?v=39';
import { DIVS, FOES } from './foes.js?v=39';
import { RIVALS } from './sim.js?v=39';
import { BASE, levelOf } from './base.js?v=39';
import { FUSES, HANDS, HAND_IDS, FUSE_IDS } from './hands.js?v=39';
import { found, nudge, toLearn } from './learn.js?v=39';
import { FUSE } from './sim.js?v=39';
import { CLUES, heard } from './prize.js?v=39';

export const isCareer = (s) => s.mode === 'career';
const cupWon = (s) => s.hung.includes('sunja'), shown = (s) => !!s.career?.show.length, at = (s) => (s.career?.season ? s.career.div : -1), inCup = (s, d) => at(s) === d && s.career.phase === 'cup' && s.career.cup.i === 0;
/** 새것은 한 판에 하나만 가르친다. turn: 지금까지 친 판 수, mark: 이번 판 뒤에 하나를 가르쳤다, free: 아직 안 가르쳤다. docs/career-design.md 18절 */
export const turn = (s) => [s.wins, s.losses, ...Object.values(s.career?.book ?? {}).map(({ w, l }) => ({ w, l }))].reduce((n, o) => n + Object.values(o ?? {}).reduce((a, b) => a + b, 0), 0);
export const mark = (s) => { s.taught = turn(s); };
export const free = (s) => s.taught !== turn(s);
const techDue = (s) => (s.career?.cur ? null : Object.keys(s.note).find((k) => s.note[k] >= 5 && !s.tech.includes(k)) ?? null), handDue = (s) => (s.career?.cur ? null : toLearn(s));
/** 가르치는 장면(teach)이 지금 나와도 되나. 급한 순서: 둘째 칸 1, 기본기, 회비 2, 응용기, 기지 3, 귀띔 */
export const may = (s, c) => !c.teach || (free(s) && !(c.teach > 1 && techDue(s)) && !(c.teach > 2 && handDue(s)));
/** 장면. 틀은 flow.js 의 SCENES 와 같다. to: 장면이 끝나면 여는 화면, ahead: 연말 보고보다 먼저 나온다. '#comic' 만화 칸(comic.js), '#old' 낡은 수첩 한 장 */
export const SCENES = [
  { id: 'first', must: true, when: (s) => s.wins.sunja, cast: { sunja: [52] }, lines: [['sunja', '사람하고도 되네.'], ['minku', '…손이 떨립니다.'], ['sunja', '벽은 준 대로만 준다.'], ['sunja', '사람은 안 그래.'], ['#report', ['지구인 약함.', '정복 용이.']], ['sunja', '뭘 그리 적냐.'], ['sunja', '아까 깔려 온 공 있지.'], ['sunja', '그게 커트다. 내 밥줄.'], ['sunja', '벽에 대고 훔쳐 가 봐.']] },
  { id: 'entry', must: true, to: 'table', when: (s) => s.tech.includes('cut') && !!s.career, cast: { sunja: [52] }, lines: [['#cover', ['1부', '구 리그', '다섯 부 위에 세계가 있다.']], ['sunja', '세계 챔피언 보고 싶다며.'], ['sunja', '구 리그에 네 이름 냈다.'], ['minku', '…제 이름을요?'], ['#paper', '구 리그 참가 신청', '새마을 탁구장 도민구'], ['minku', '규정상 가장 강한 자만'], ['minku', '꺾으면 됩니다.'], ['sunja', '그 사람, 다섯 층 위다.'], ['sunja', '일곱 판 쳐서 4위 안이면'], ['sunja', '구청장배다.'], ['#report', ['정정.', '표본 부족.', '조사 연장.']]] },
  { id: 'dues', teach: 2, when: (s) => s.seen.includes('entry') && s.career?.no > 0 && (s.career.season.r > 1 || s.career.no > 1 || s.career.div > 0), cast: { sunja: [52] }, lines: [['sunja', '구경꾼이 생겼네.'], ['sunja', '회비는 받아야지.'], ['minku', '…관측당하는 쪽입니까.']] },
  { id: 'kit', must: true, when: (s) => s.kit?.length > 0, cast: { sunja: [52, 0] }, lines: [['sunja', '남의 걸 베꼈다며.'], ['minku', '…표본 채취입니다.'], ['sunja', '아무 때나 쓰면 독이다.'], ['sunja', '상대 보고 골라 끼워.']] },
  { id: 'cup', must: true, when: (s) => s.career?.phase === 'cup' && !cupWon(s), cast: { sunja: [52] }, lines: (s) => [['#cover', ['대회', '구청장배', '세 판. 우승하면 못 하나.']], ['sunja', `${s.career.cup.rank}등이면 공이 ${s.career.cup.all}개다.`], ['sunja', '지면 하나씩 깨진다.'], ['sunja', '결승에는 내가 있다.'], ['minku', '…이미 이겼습니다.'], ['sunja', '그날은 가르친 거다.'], ['sunja', '삼십 년째 내 대회다.']] },
  { id: 'promise', must: true, when: (s) => s.career?.phase === 'cup' && s.career.cup.i === 2 && !cupWon(s) && !s.career.div, cast: { haneul: [52, 0] }, lines: [['haneul', '오늘은 몸풀기였어요.'], ['haneul', '시장기에서 또요. 진심으로.'], ['minku', '…진 쪽이 왜 약속을 합니까.'], ['haneul', '졌으니까 하죠.'], ['#report', ['이유 불명.', '삭제하지 않음.']]] },
  { id: 'miss', when: (s) => s.career?.phase === 'miss' && !cupWon(s), cast: { sunja: [52] }, lines: [['sunja', '한 번에 되는 사람 없다.'], ['minku', '…사람은 그렇습니까.'], ['sunja', '다음 시즌, 또 냈다.'], ['minku', '…다시.']] },
  { id: 'xeno', must: true, ahead: true, when: cupWon, cast: { sunja: [-20], xeno: [54, 3] }, lines: [['#comic', 'peg'], ['#pegs', '구청장배 우승', '못 2/6 · 다음은 시 리그'], ['sunja', '삼십 년 만에 졌다.'], ['sunja', '나도 올라가 봐야지.'], ['#report', ['정정.', '오순자 분류: 스승.']], ['xeno', '저기… 벽 아저씨 맞죠.'], ['xeno', '나도 벽이랑 쳤어요.'], ['sunja', '…세계 챔피언인데, 쟤.'], ['xeno', '3점만 쳐 봐요.']] },
  { id: 'up', must: true, ahead: true, when: shown, cast: { sunja: [-20], xeno: [54, null, 4] }, lines: (s) => [['#old', 0], ['minku', '…제 보고서가 아닙니다.'], ['xeno', s.showBest?.[0] >= 3 ? '…졌네요. 다시요.' : s.showBest?.[0] ? `${s.showBest[0]}점. 재밌어요.` : '아직은 벽이 낫네요.'], ['xeno', '다음엔 더 큰 데서요.'], ['xeno', '머리띠, 좀 더 내려 써요.'], ['sunja', '그 자리가 못 여섯째다.']] },
  // ── 2부 시 리그: 진 사람이 왜 약속을 하는가 ──
  { id: 'si', must: true, to: 'table', when: (s) => at(s) >= 1, cast: { sunja: [52] }, lines: [['#cover', ['2부', '시 리그', '또 맨 아랫줄이다.']], ['sunja', '여기선 스승 아니다.'], ['sunja', '같은 줄에 선 선수다.'], ['minku', '…그럼 누구에게 묻습니까.'], ['sunja', '지고 나서 물어.']] },
  { id: 'slot2', teach: 1, to: 'kit', when: (s) => at(s) >= 1 && s.career.phase === 'league' && !s.career.cur && s.slot?.length === 1 && s.kit.length > 1, cast: { sunja: [52] }, lines: [['sunja', '응용기, 하나 더 끼워.'], ['minku', '…두 개를 한 번에 말입니까.'], ['sunja', '우승한 사람은 둘이다.']] },
  { id: 'jabd', when: (s) => !!s.career && s.tech.includes('jab'), cast: { sunja: [52] }, lines: [['sunja', '벽이 받아 줄 때까지 쳐.'], ['#report', ['같은 동작 412회.', '본국 기준: 형벌.', '지구 기준: 연습.', '차이를 조사 중.']]] },
  { id: 'cup1', must: true, to: 'cup', when: (s) => inCup(s, 1), cast: { docheol: [28, 0], haneul: [56, 1] }, lines: [['#cover', ['대회', '시장기', '약속한 사람이 있다.']], ['docheol', '하늘이가 말이 많아졌어요.'], ['docheol', '당신 때문에.'], ['haneul', '약속 지키러 왔네요.'], ['minku', '…왔습니다.'], ['haneul', '이번엔 안 봐줘요.']] },
  { id: 'win1', must: true, ahead: true, when: (s) => s.hung.includes('haneul'), cast: { haneul: [52] }, lines: [['#pegs', '시장기 우승', '못 3/6 · 다음은 전국 리그'], ['haneul', '…졌다.'], ['haneul', '전국에서 또 해요.'], ['haneul', '이번엔 제가 도전자.'], ['#comic', 'pledge'], ['#report', ['약속 이행.', '새 약속 수락.', '판정과 무관.', '기록함.']], ['#old', 1]] },
  // ── 3부 전국 리그: 강하다는 것은 무엇인가 ──
  { id: 'kr', must: true, to: 'table', when: (s) => at(s) >= 2, cast: { sunja: [52] }, lines: [['#cover', ['3부', '전국 리그', '벽이 처음으로 답했다.']], ['#comic', 'answer'], ['#recv', ['보고가 늦다.']], ['minku', '…십 년 만에 그겁니까.'], ['sunja', '누구랑 얘기하냐.'], ['minku', '…벽입니다.']] },
  { id: 'readd', when: (s) => !!s.career && s.tech.includes('read'), cast: { sunja: [52] }, lines: [['sunja', '공 말고 사람을 봐.'], ['#report', ['지구인은 치기 전에', '이미 친다.', '강함의 정의,', '수정 필요.']]] },
  { id: 'cup2', must: true, to: 'cup', when: (s) => inCup(s, 2), cast: { yuna: [28, 0], docheol: [56, 3] }, lines: [['#cover', ['대회', '전국 선수권', '7년째 주인이 같다.']], ['yuna', '당신이 사람일 확률, 3%.'], ['minku', '…'], ['yuna', '괜찮아요.'], ['yuna', '탁구는 100%니까.'], ['docheol', '제 학생이 졌다길래요.'], ['docheol', '7년 동안 아무도 안 왔죠.'], ['docheol', '반갑네요.']] },
  { id: 'win2', must: true, ahead: true, when: (s) => s.hung.includes('docheol'), cast: { docheol: [28], xeno: [56, 2] }, lines: [['#pegs', '전국 선수권 우승', '못 4/6 · 응용기를 셋까지 끼운다'], ['docheol', '박자를 뺏겼군요. 겁니다.'], ['xeno', "보고서, 아직 '미착수'죠?"], ['minku', '…어떻게.'], ['xeno', "저는 이십 년째 '조사 중'."], ['xeno', '5점만 쳐 봐요.']] },
  { id: 'up2', must: true, ahead: true, when: (s) => !!s.career?.show.includes(2), cast: { xeno: [52] }, lines: [['#comic', 'antenna'], ['xeno', '이건 이제 안 써요.'], ['#paper', '사람 가면', '옷장에 넣어 두었다'], ['minku', '…감쪽같습니다.'], ['#old', 2]] },
  // ── 4부 아시아 투어: 나는 왜 보고를 늦추는가 ──
  { id: 'asia', must: true, to: 'table', when: (s) => at(s) >= 3, cast: { sunja: [52] }, lines: [['#cover', ['4부', '아시아 투어', '선배의 보고서가 왔다.']], ['#comic', 'reports'], ['#report', ['제노의 보고서 240통.', "전부 '조사 연장 요청'.", '지구는 이십 년 전에', '이미 정복됐다.']], ['sunja', '표정이 왜 그래.'], ['minku', '…자물쇠를 봤습니다.']] },
  { id: 'sky', when: (s) => at(s) === 3 && s.career.season.played.some((p) => p.id === 'haneul'), cast: { haneul: [52] }, lines: [['haneul', '세계에서도 같은 줄이에요.'], ['haneul', '거기서 또 약속해요.'], ['minku', '…기록했습니다.']] },
  { id: 'cup3', must: true, to: 'cup', when: (s) => inCup(s, 3), cast: { xeno: [28], yuna: [56, 5] }, lines: [['#cover', ['대회', '아시아 선수권', '지키는 사람과 여는 사람.']], ['xeno', '첫 보고 봤어요.'], ['xeno', "'정복 용이'."], ['minku', '…정정했습니다.'], ['xeno', '뭐라고요.'], ['minku', '…아직 못 썼습니다.'], ['yuna', '지키는 건 처음이에요.'], ['yuna', '양보할 확률 0%.']] },
  { id: 'win3', must: true, ahead: true, when: (s) => s.hung.includes('yuna'), cast: { yuna: [52] }, lines: [['#pegs', '아시아 선수권 우승', '못 5/6 · 하나 남았다'], ['yuna', '사람일 확률, 정정.'], ['yuna', '상관없음.'], ['#report', ['나는 왜 보고를', '늦추는가.', '조사 중.']], ['#old', 3]] },
  // ── 5부 세계 투어: 나는 돌아가고 싶은가 ──
  { id: 'world', must: true, to: 'table', when: (s) => at(s) >= 4, cast: { sunja: [-20], haneul: [6], docheol: [32], yuna: [58] }, lines: [['#cover', ['5부', '세계 투어', '다 여기 있다.']], ['sunja', '다 여기 있네.'], ['sunja', '네가 끌고 온 거다.'], ['#report', ['표본들이 따라온다.', '불편하지 않음.']]] },
  { id: 'cup4', must: true, to: 'cup', when: (s) => at(s) === 4 && s.career.phase === 'cup' && s.career.cup.i === 2 && !s.career.title, cast: { xeno: [52] }, lines: [['#cover', ['결승', '세계 선수권', '상대는 이십 년 전의 나다.']], ['#old', 4], ['xeno', '이십 년 동안 쳤어요.'], ['xeno', '아무도 못 이기게.'], ['xeno', '지구를 못 가져가게.'], ['xeno', '당신이 이기면,'], ['xeno', '지구로 뭘 할 거죠.'], ['minku', '…이기고 쓰겠습니다.'], ['#comic', 'lock']] },
  { id: 'crown', must: true, ahead: true, when: (s) => s.hung.includes('xeno'), cast: { sunja: [-20], xeno: [54] }, lines: [['#pegs', '세계 챔피언', '못 6/6 · 지구는 네 것이다'], ['xeno', '…다시요. 더 큰 데서.'], ['sunja', '더듬이 눌러라.'], ['sunja', '십 년 전에도 말했다.'], ['xeno', '…'], ['sunja', '너는 이십 년 전에.'], ['minku', '…보고서를 쓰겠습니다.']] },
  // ── 챔피언이 된 뒤 ──
  { id: 'keep', must: true, to: 'table', when: (s) => !!s.career?.title && s.ends?.length > 0, cast: { sunja: [52] }, lines: [['#cover', ['방어 시즌', '이제 네가 자물쇠다', '리그 끝에 한 판. 공은 하나.']], ['sunja', '결승은 네가 기다린다.'], ['sunja', '리그 1위가 온다.'], ['minku', '…지면 어떻게 됩니까.'], ['sunja', '지구 주인이 바뀌지.']] },
  { id: 'rookie', must: true, to: 'cup', when: (s) => !!s.career?.title && s.career.phase === 'cup', cast: { rookie: [52, 1] }, lines: [['#recv', ['후임 정찰병 파견.']], ['minku', '…벌써.'], ['rookie', '저기… 챔피언 맞죠.'], ['rookie', '저도 벽이랑 쳤습니다.'], ['minku', '…더듬이 누르십시오.']] },
  { id: 'fall', must: true, when: (s) => s.career?.lost != null && s.career.phase === 'miss', cast: { sunja: [52] }, lines: [['sunja', '졌네.'], ['minku', '…지구가 넘어갔습니다.'], ['sunja', '내년에 찾아와.'], ['minku', '…다시.']] },
  // ── 정찰 기지: 관원이 모일 때마다 탁구장이 자란다(base.js) ──
  ...[
    [['sunja', '전기세는 누가 내냐.'], ['minku', '…회비로 냅니다.']],
    [['sunja', '옥상에 저건 뭐냐.'], ['minku', '…빨래 건조대입니다.'], ['sunja', '빨래가 없는데.']],
    [['sunja', '저걸로 드라마 나오냐.'], ['minku', '…본국이 나옵니다.'], ['sunja', '재미없겠네.']],
    [['sunja', '애들이 별 보러 온다.'], ['sunja', '네 집은 어느 쪽이냐.'], ['minku', '…저쪽, 네 번째입니다.']],
    [['sunja', '주차는 뒤에 해라.'], ['minku', '…옮기겠습니다.'], ['#report', ['기지 완성.', '인원 22명. 전원 지구인.', '철수 계획: 없음.']]],
  ].map((L, i) => ({ id: `base${i + 1}`, teach: 3, when: (s) => !!s.career && s.seen.includes('dues') && levelOf(s.gym?.mem) > i, cast: { sunja: [52] }, lines: [['#paper', BASE[i + 1].name, `기지 ${i + 1}/5단계`], ...L] })),
];
/** 새 규칙이나 새 부를 여는 장면(FRESH)이 나온 판에는 다른 것을 가르치지 않는다. entry 는 커트 배우기와, kit 은 응용기 배우기와 한 묶음이라 세지 않는다 */
const FRESH = ['cup', 'xeno', 'si', 'win2', 'kr', 'asia', 'world', 'keep'];
for (const c of SCENES) if (c.teach || FRESH.includes(c.id)) c.take = mark;
/** 제노가 이십 년 전에 쓴 낡은 수첩. 다섯 장, 마지막 장에는 오순자의 글씨 한 줄뿐이다 */
export const OLD = [['지구인 약함.', '정복 용이.'], ['아줌마가 밥을 줌.', '대가 없음.', '이유 조사 중.'], ['가장 강한 자를 꺾으면', '이 별은 본국의 것이 된다.', '방법을 찾았다.', '내가 가장 강한 자가 되면 된다.'], ['약속함.', '돌아오지 않기로 함.', '돌아오면 지고 싶어질 것 같음.'], ['밥은 먹고 다녀라.']];
/** 다시 볼 수 있는 것: [이름, 이 장면을 본 뒤에 열린다] */
export const COMICS = { crash: ['불시착', 'intro'], meet: ['벽값', 'intro'], peg: ['삼십 년 쓴 라켓', 'xeno'], pledge: ['약속', 'win1'], answer: ['벽의 대답', 'kr'], antenna: ['제노의 머리띠', 'up2'], reports: ['240통', 'asia'], lock: ['두 정찰병', 'cup4'] }, OLD_AT = ['up', 'win1', 'up2', 'win3', 'cup4'];

/** 수첩의 사람들. 부마다 한 쪽, 마지막 쪽은 라이벌 */
export const PAGES = [...DIVS.map((_, d) => Object.values(FOES).filter((f) => f.div === d && !f.rival).map((f) => f.id)), DIVS.map((d) => d.host)], PEOPLE = PAGES.flat();
/** 조사 진척(%): 이겨 본 사람, 기본기, 응용기, 합체기, 받은 라켓 */
export function progress(s) { const b = s.career?.book ?? {}; return Math.floor((PEOPLE.filter((id) => b[id]?.w).length + s.tech.length + s.kit.length + found(s) + s.hung.length) / (PEOPLE.length + 4 + HAND_IDS.length + FUSE_IDS.length + 5) * 100); }
export const rivalsKnown = (s) => DIVS.filter((d) => known(s.career, d.host) > 1).length;
/** 최종 보고서의 마지막 줄 넷. 지구인을 얼마나 들여다봤느냐로 열린다 */
export const ENDS = [
  { id: 'open', line: ['정복 완료.', '접수 개시.'], name: '접수', ok: () => true, need: () => '' },
  { id: 'heir', line: ['정복 완료.', '소유주만 변경.'], name: '자물쇠', ok: (s) => rivalsKnown(s) >= 5, need: (s) => `라이벌 버릇 ${rivalsKnown(s)}/5` },
  { id: 'fun', line: ['정복 불가.', '사유: 재미있음.'], name: '거짓 보고', ok: (s) => progress(s) >= 70, need: (s) => `조사 진척 ${progress(s)}/70%` },
  { id: 'more', line: ['정복 보류.', '탁구대 반입 요청.'], name: '반입 요청', ok: (s) => progress(s) >= 100, need: (s) => `조사 진척 ${progress(s)}/100%` },
];
/** 고른 뒤에 나오는 것 */
export const endScene = (id) => ({ id: `end_${id}`, told: null, must: true, replay: true, cast: { sunja: [52] }, lines: {
  open: [['#report', ['정복 완료.', '접수 개시.'], '정찰 보고 최종호'], ['#comic', 'e_open'], ['#cover', ['결말 하나', '접수', '이기기만 한 정찰병.']]],
  heir: [['#report', ['정복 완료.', '소유주 변경.', '그 밖의 변경 없음.'], '정찰 보고 최종호'], ['#comic', 'e_heir'], ['#cover', ['결말 둘', '자물쇠', '지구의 자물쇠가 바뀌었다.']]],
  fun: [['#report', ['정복 불가.', '사유: 재미있음.', '추신: 귀환 불가.', '사유: 내일도 일곱 시.'], '정찰 보고 최종호'], ['#comic', 'e_fun'], ['#cover', ['결말 셋', '거짓 보고', '내일도 일곱 시다.']]],
  more: [['#report', ['정복 보류.', '본국에 탁구대', '반입 요청.'], '정찰 보고 최종호'], ['#comic', 'e_more'], ['#cover', ['결말 넷', '반입 요청', '본국이 탁구를 배운다.']]],
}[id] });

/** 연말 보고: 한 시즌이 한 해다. 해가 끝나고 탁구장에 돌아오면 한 번. 떨어진 해에도 나온다 */
const REPLY = ['(무응답)', '보고가 늦다.', '사유서 제출 요망.', '후임 검토 중.'], AFTER = ['판정 접수. 해석 중.', '후임, 연락 두절.', '후임이 탁구를 침.', '본국도 탁구를 침.', '(무응답)'];
export function yearEnd(s) {
  const C = s.career, L = C?.sum; if (!isCareer(s) || !L || C.told === L.y || C.phase === 'champ') return null;
  const D = DIVS[L.div], seen = Object.keys(C.book).filter((id) => FOES[id] && !FOES[id].rival && known(C, id) > 1).length, top = L.div === TOP, won = L.won;
  const cup = L.def ? (won ? `지구 방어 ${L.n}년째.` : '타이틀 상실.') : won ? `${D.cup} 우승.` : L.cup ? `${D.cup} 탈락.` : `${D.cup} 못 나감.`;
  return { id: `year${L.y}`, must: true, cast: {}, told: L.y, lines: [['#report', [`${D.name} ${L.end}위. ${L.w}승 ${L.l}패.`, cup, `파악한 버릇 ${seen}건.`, `주의 대상: ${FOES[L.top].name}.`, L.def ? (won ? '지구: 이상 없음.' : '지구: 소유주 변경.') : won ? (top ? { fun: '정복: 불가.', more: '정복: 보류.' }[s.lastEnd] ?? '정복: 완료.' : `정복: 5분의 ${L.div + 1}.`) : L.div ? `정복: 5분의 ${L.div}.` : '정복: 미착수.'], `연말 보고. 지구 ${L.y}년차`], ['#recv', [won && top ? AFTER[Math.min(AFTER.length - 1, L.n)] : REPLY[Math.min(REPLY.length, L.y - 10) - 1]]]] };
}
/** 합체기를 찾은 판 뒤의 본국 보고. 처음 하나만 길고, 그다음부터는 한 장이다 */
export function fuseNews(s) {
  const L = s.news ?? []; if (!isCareer(s) || !L.length || !free(s)) return null; const take = (o) => { o.news = []; o.named = true; mark(o); }, F = FUSES[L[0]], pair = FUSE[L[0]].map((h) => HANDS[h].name).join(' + ');
  if (s.named) return { id: `fuse_${L[0]}`, cast: {}, take, lines: [['#report', ['합체기 추가.', ...L.slice(0, 3).map((id) => `${FUSES[id].name}: ${FUSE[id].map((h) => HANDS[h].name).join(', ')}.`), `누적 ${found(s)}건.`]]] };
  return { id: 'fuse_first', must: true, take, cast: { sunja: [52] }, lines: [['#report', ['지구 기술 둘을 이었다.', '지구인도 모르는 기술이다.', '명명 권한을 요청함.']], ['#recv', ['승인.', '이름은 짧게.']], ['#paper', F.name, pair], ['sunja', '그건 내가 안 가르쳤다.']] };
}
/** 재료 둘을 가지고도 세 판을 못 찾으면 오순자가 귀띔한다 */
export function hintScene(s) {
  const id = isCareer(s) && free(s) && !techDue(s) && !handDue(s) ? nudge(s) : null; if (!id) return null; const [a, b] = FUSE[id].map((h) => HANDS[h].name);
  return { id: `hint_${id}`, take: (o) => { (o.told ??= []).push(id); mark(o); }, cast: { sunja: [52] }, lines: [['sunja', '왜 따로따로 쓰냐.'], ['sunja', `${a}, 그다음에`], ['sunja', `바로 ${b}. 이어 봐.`]] };
}
const name = (id) => FOES[id].name;
/** 두 줄 단추의 둘째 줄: 왜 이 판을 치나. 17자까지 */
function reason(C, s) {
  const S = C.season, asked = heard(s, C.div); const cup = DIVS[C.div].cup; if (S.back) { const n = S.rounds - S.r; return n === 1 ? `이 판 뒤가 ${ROUNDS[S.back.i]}이다` : `${n}판 뒤 ${ROUNDS[S.back.i]}. 순위가 공`; } if (!S.r) return C.title ? '챔피언의 리그다' : `4위 안이면 ${cup}`; if (C.title) return S.rounds - S.r === 1 ? '이 판 뒤가 방어전이다' : `지금 ${place(S)}위. 1위가 도전한다`; const p = place(S), n = S.rounds - S.r, hot = S.offer.find((id) => formOf(S, id) > 0);
  if (asked && asked < CLUES[C.div].say.length && n % 3 === 0) return CLUES[C.div].ask; /* 떡밥: 아직 안 풀린 의문 */
  if (n === 1) return p <= 4 ? '마지막 판. 지키면 대회' : '마지막 판. 이겨야 산다'; if (hot && n % 2) return `${name(hot)}, 2연승 중이다`; return p <= 4 ? `지금 ${p}위. 네 자리뿐이다` : `지금 ${p}위. 4위까지 간다`;
}
/** 지금 할 일 하나. go = [종류, 인자] */
export function task(s, techName, need) {
  if (!s.tut) return { label: '벽 앞에 선다', why: '지구 정복, 첫걸음', go: s.seen.includes('intro') ? ['drill', 'tutorial'] : ['intro'] };
  if (!s.wins.sunja) return { label: s.losses.sunja ? '…다시. 오순자' : '오순자와 첫 판', why: '십 년 만에 사람 공', go: ['match', 'sunja'] };
  const t = Object.keys(techName).find((k) => (s.note[k] ?? 0) >= need && !s.tech.includes(k)); if (t && !s.career?.cur && free(s)) return { label: `${techName[t]} 베끼기`, why: '벽은 받은 대로 돌려준다', go: ['drill', t] };
  const L = toLearn(s); if (L && !s.career?.cur && free(s)) return { label: `${HANDS[L].name} 베끼기`, why: '본 것을 벽에서 베낀다', go: ['lesson', L] };
  const C = s.career, D = DIVS[C.div];
  if (C.cur) return { label: `${name(C.cur.id)} 경기 잇기`, why: C.cur.score ? `${C.cur.score[0]} 대 ${C.cur.score[1]}에서 멈췄다` : '코트에서 기다린다', go: ['cplay'] };
  if (C.phase === 'cup' && C.title) return { label: '타이틀 방어전', why: '공 하나. 지면 지구가 넘어간다', go: ['cup'] };
  if (C.phase === 'cup') return { label: `${D.cup} ${ROUNDS[C.cup.i]}`, why: `공 ${C.cup.balls}개. 지면 하나 깨진다`, go: ['cup'] };
  if (C.phase === 'miss' && C.lost != null) return { label: '도전자로 다시 나간다', why: '타이틀을 찾아온다', go: ['reopen'] };
  const back = backOf(C); if (back) return { label: '다시 붙으러 간다', why: `세 판 치면 바로 ${ROUNDS[back.i]}이다`, go: ['reopen'] };
  if (C.phase === 'miss') return { label: '다음 시즌에 나간다', why: '이번에는 다섯 판이다', go: ['reopen'] };
  if (C.phase === 'champ' && SHOW[C.div]) return { label: `제노와 ${SHOW[C.div][0]}점 시범전`, why: '지구에서 가장 강한 자', go: ['show'] };
  if (C.phase === 'champ') return { label: '최종 보고서를 쓴다', why: '마지막 줄은 내가 고른다', go: ['final'] };
  return { label: `${C.season.r + 1}R 상대 고르기`, why: reason(C, s), go: ['pick'] };
}
/** 로비와 시작 화면의 한 줄 */
export function line(s) {
  const C = s.career; if (!C) return '새마을 탁구장'; const D = DIVS[C.div], S = C.season;
  if (C.phase === 'cup') return C.title ? '타이틀 방어전' : `${D.cup} ${ROUNDS[C.cup.i]}`; if (C.title) return `세계 챔피언 · 방어 ${C.title.n}번`; if (C.phase === 'champ') return `${D.cup} 우승`; if (C.phase === 'miss') return `${D.name} ${S.end}위`;
  return S.r ? `${D.name} ${S.r}R · ${place(S)}위` : `${D.name} 첫 라운드`;
}
/** 꾸미기의 옷: 무엇을 하면 열리나 */
const beat = (id) => (s) => (s.career?.book[id]?.w ?? 0) > 0;
export const WEAR = {
  wall: [(s) => !!s.wins.sunja, '오순자에게 이긴다'], fast: [beat('byeol'), '문별에게 이긴다'], aside: [beat('malja'), '박말자에게 이긴다'], blank: [beat('eunha'), '정은하에게 이긴다'],
  mirror: [(s) => !!s.firsts?.includes('top'), '리그를 1위로 마친다'], fresh: [cupWon, '구청장배에서 우승한다'], mask: [(s) => !!s.career?.show.includes(2), '제노와 5점 시범전을 친다'], six: [(s) => !!s.firsts?.includes('clean'), '공을 안 깨고 우승한다'],
};
/** 같은 사람에게 세 번째 졌을 때 오순자가 던지는 한마디 */
export const HINT = { cut: '걔는 급한 사람 잡아먹어.', fast: '걔보다 먼저 가 있어.', pace: '걔는 박자로 속여. 공을 봐.', wide: '걔는 발이 느려. 반대로.', body: '붙으면 져. 비켜서.', tempo: '걔는 발을 봐. 공 말고.', read: '걔는 네 버릇을 외웠어.', mirror: '네가 친 걸 네가 받는 거야.' };
export const rivalName = (r) => RIVALS[r].name;
