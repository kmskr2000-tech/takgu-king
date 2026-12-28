// 게임의 흐름: 다음에 할 일 하나, 탁구장에 돌아왔을 때 나올 장면 하나. 화면과 분리된 규칙이라 시험할 수 있다.
import { NIGHTS, RIVALS, stageOf } from './sim.js?v=42';
import { foeOf, TEAMS } from './league.js?v=42';
import * as STORY from './story.js?v=42';

export const LADDER = ['sunja', 'haneul', 'docheol', 'yuna', 'xeno'];
export const NEED = 5; // 상대의 장기를 이만큼 잘 받아내면 베낄 수 있다
export const TECH_NAME = { cut: '커트', drive: '드라이브', jab: '찌르기', read: '읽기' };

export const fresh = () => ({ tut: false, marks: 0, story: 3, note: {}, tech: [], wins: {}, losses: {}, best: 0, hung: [], night: null, nlog: null, racket: 'minku', king: 0, balls: [], wear: {}, league: null, flags: 0, ctl: 4, seen: [], used: [], moved: 0, opt: { snd: true, vib: true } });

export const isOpen = (s, r) => { const i = LADDER.indexOf(r); return i === 0 || !!s.wins[LADDER[i - 1]]; };
export const champion = (s) => s.hung.length >= LADDER.length;
export const nightOpen = (s) => !!s.wins.xeno;
/** 방어전: 세계 챔피언이 된 뒤. 옛 저장에서 이미 해 본 사람은 닫지 않는다 */
export const kingOpen = (s) => !STORY.isCareer(s) && (champion(s) || s.king > 0 || s.balls.length > 0); // 방어전과 동네 리그의 칠판은 옛 모드의 것이다
/** 리그: 순자와 하늘이 라켓을 걸면 셋이라 팀이다. 이미 연 저장은 닫지 않는다 */
export const leagueOpen = (s) => !STORY.isCareer(s) && ((s.hung.includes('sunja') && s.hung.includes('haneul')) || !!s.league || s.seen.includes('league'));
/** 동네 대표: 리그 한 시즌을 REP 위 안으로 마쳤다. main.js 의 leagueRecord 가 used 에 'rep' 을 넣는다 */
export const REP = 3;
export const repOK = (s) => s.used.includes('rep');
/** 문에 서 있는 사람: 만났지만 아직 못 이긴 첫 사람 */
export const atDoor = (s) => (s.wins.sunja ? LADDER.find((r) => !s.wins[r]) ?? null : null);
const josa = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
export const withJosa = (w, a, b) => w + josa(w, a, b);

export const ROUND = ['1회전', '2회전', '8강', '준결승', '결승'];
export const PLACES = ['gym', 'gym', 'arena', 'arena', 'world'], PLACE_NAME = ['구민 체육관', '시민 체육관', '전국 경기장', '아시아 경기장', '세계 결승장'];
const CUP = [ // 왜 하나(17자까지), 이기면, 아직 못 나가는 까닭
  ['우승하면 시장기에 나간다', '못 둘. 시장기 출전권', '도장 다섯이 차야 본선이다'], ['우승하면 라켓 셋, 팀이다', '못 셋. 팀이 됐다', '구청장배 우승자만 나간다'],
  ['우승하면 국가대표다', '못 넷. 국가대표', '동네 대표만 나간다'], ['우승하면 세계 선수권', '못 다섯. 세계 출전권', '국가대표만 나간다'], ['이기면 세계 챔피언', '못 여섯. 세계 챔피언', '아시아 우승자만 나간다'],
];
const cup = (i) => ({ id: `cup${i}`, kind: 'night', stage: i, name: NIGHTS[i].name, place: PLACES[i], why: CUP[i][0], win: CUP[i][1], lock: CUP[i][2], peg: true, done: (s) => s.hung.includes(NIGHTS[i].guest) });
/** 세계 챔피언까지의 길. 로비의 사각형, 「길」 화면, nextTask 가 같이 쓴다 */
export const ROAD = [
  { id: 'qual', kind: 'ladder', name: '예선', place: 'hall', why: '추천 도장 다섯이면 본선', win: '도장 다섯. 본선 진출', lock: '', done: (s) => !!s.wins.xeno },
  cup(0), cup(1),
  { id: 'league', kind: 'league', name: '동네 리그', place: 'gym', why: '3위 안이면 전국에 간다', win: '동네 대표. 전국 출전권', lock: '라켓 셋이 걸려야 팀이다', done: (s) => repOK(s) || s.hung.length > 2 },
  cup(2), cup(3), cup(4),
];
export const stepOf = (s) => { const i = ROAD.findIndex((r) => !r.done(s)); return i < 0 ? ROAD.length : i; };
const stamps = (s) => LADDER.filter((r) => s.wins[r]).length;
/** 로비와 시작 화면의 한 줄: 지금 몇 번째인가 */
export const roadLine = (s) => { if (STORY.isCareer(s)) return STORY.line(s); const i = stepOf(s), R = ROAD[i]; return !R ? `세계 챔피언${s.king ? ` · 방어 최고 ${s.king}명` : ''}` : `${i + 1}/${ROAD.length} ${R.name}${R.kind === 'ladder' ? ` 도장 ${stamps(s)}/5` : ''}`; };

const COME = { sunja: '추천 도장 다섯이면 본선', haneul: '이기면 도장을 준단다', docheol: '하늘이 코치가 왔다', yuna: '사흘째 문밖에서 적었다', xeno: '챔피언이 도장을 들고 왔다' }; // 왜 이 사람과 붙나
export const why = (r) => COME[r];

/** 지금 할 일 하나. go = [종류, 인자]. why 는 까닭(17자까지) */
export function nextTask(s) {
  if (STORY.isCareer(s)) return STORY.task(s, TECH_NAME, NEED);
  if (!s.tut) return { label: '벽 앞에 선다', why: '세계 챔피언, 첫걸음', go: s.seen.includes('intro') ? ['drill', 'tutorial'] : ['intro'] };
  if (s.league?.tie) return { label: '리그 잇기', why: '벤치에서 둘이 기다린다', go: ['league'] };
  if (s.night) return { label: `${NIGHTS[s.night.stage ?? stageOf(s.hung)].name} 잇기`, why: `${ROUND[s.night.i]} ${RIVALS[LADDER[s.night.i]].name}, 공 ${s.night.balls}개`, go: ['night'] };
  const t = Object.keys(TECH_NAME).find((k) => (s.note[k] ?? 0) >= NEED && !s.tech.includes(k)); if (t) return { label: `${TECH_NAME[t]} 베끼기`, why: '벽은 받은 대로 돌려준다', go: ['drill', t] };
  const R = ROAD[stepOf(s)];
  if (!R) return { label: '챔피언 방어전', why: s.king ? `최고 ${s.king}명. 줄은 길다` : '문밖에 줄이 섰다', go: ['king'] };
  if (R.kind === 'ladder') { const r = LADDER.find((k) => !s.wins[k]); return { label: s.losses[r] ? `…다시. ${RIVALS[r].name}` : `도장 ${stamps(s) + 1}/5: ${RIVALS[r].name}`, why: COME[r], go: ['match', r] }; }
  if (R.kind === 'league') { const L = s.league; return { label: !L ? '동네 리그에 나간다' : L.done ? '다음 시즌' : `다음: ${TEAMS[foeOf(L)].name}`, why: L?.done ? '대표는 세 팀만 간다' : R.why, go: ['league'] }; }
  return { label: `${R.name}에 나간다`, why: R.why, go: ['night'] };
}

/** 장 표지: 번호, 제목, 한 줄 */
export const CHAPTERS = [null, ['1장', '추천 도장 다섯', '벽하고만 십 년, 대회는 처음.'], ['2장', '구청장배', '대회 하나에 못 하나.'], ['3장', '동네 대표', '라켓 셋이면 팀이다.'], ['4장', '세계로', '남은 못은 셋.']];

/* 탁구장에 돌아오면 나오는 장면. 위에서부터 하나씩, must 는 이 장면을 봐야 다음 판이 말이 되는 것이라 잇따라 나온다.
 * lines: [말하는 사람, 글] 한 줄씩. '#cover' 장 표지, '#pegs' 벽의 못과 큰 글씨, '#paper' 문에 붙은 쪽지, '#last' 마지막 그림.
 * cast: 사람 [설 자리, 들어오는 줄, 나가는 줄]. 자리는 방 가운데가 0. 줄을 안 적으면 처음부터 서 있다(들어오는 줄 0 은 시작하자마자 걸어온다) */
export const SCENES = [
  { id: 'jjokji', must: true, when: (s) => s.wins.sunja, cast: { sunja: [52] }, lines: [['#cover', 1], ['sunja', '사람하고도 되네.'], ['#paper', '구청장배 신청서', '추천 도장 1/5'], ['sunja', '도장 다섯이면 본선이다.'], ['minku', '…넷은 누가 찍어요.'], ['sunja', '소문냈다. 올 거야.']] },
  { id: 'haneul', must: true, when: (s) => s.wins.sunja, cast: { sunja: [-20], haneul: [52, 0] }, lines: [['haneul', '벽 아저씨 여기예요?'], ['haneul', '이기면 도장 줄게요.'], ['haneul', '3초면 끝나지만.']] },
  { id: 'docheol', must: true, when: (s) => s.wins.haneul, cast: { haneul: [40, null, 1], docheol: [54, 1] }, lines: [['haneul', '코치님한테 이를 거예요.'], ['docheol', '제 학생이 졌다길래요.'], ['docheol', '도장은 치고 나서 보죠.']] },
  { id: 'yuna', must: true, when: (s) => s.wins.docheol, cast: { docheol: [0], yuna: [54, 1] }, lines: [['docheol', '7년 만에 땀이 나네요.'], ['yuna', '사흘째 적고 있었어요.'], ['yuna', '공식 기록은 0건.'], ['yuna', '1건째는 제가 할게요.']] },
  { id: 'xeno', must: true, when: (s) => s.wins.yuna, cast: { yuna: [40, null, 1], sunja: [-20], xeno: [54, 1] }, lines: [['yuna', '노트에 없는 공이에요.'], ['xeno', '저기… 도장 하나 남았죠.'], ['xeno', '나도 벽이랑 쳤어요.'], ['sunja', '…세계 챔피언인데, 쟤.']] },
  { id: 'empty', must: true, when: (s) => s.wins.xeno, cast: { xeno: [52, null, 2], sunja: [-20] }, lines: [['xeno', '…다시요.'], ['xeno', '더 큰 데서요. 공식으로.'], ['#paper', '구청장배 신청서', '추천 도장 5/5'], ['sunja', '본선이다. 체육관 가자.']] },
  { id: 'night', must: true, when: (s) => s.wins.xeno, cast: { sunja: [-26], haneul: [2, 0], docheol: [26, 0], yuna: [50, 0], xeno: [74, 0] }, lines: [['#cover', 2], ['sunja', '본선은 다섯 판 연속.'], ['haneul', '어, 우리도 다 나가요.'], ['sunja', '구청장배는 내가 삼십 년.'], ['sunja', '날 넘으면 라켓을 건다.'], ['xeno', '저는 결승에 있을게요.']] },
  { id: 'city', must: true, when: (s) => s.hung.includes('sunja'), cast: { sunja: [-20], haneul: [16], xeno: [56, 3] }, lines: [['#pegs', '구청장배 우승', '못 2/6 · 다음은 시장기'], ['sunja', '삼십 년 만에 졌다.'], ['sunja', '입상자는 다 시로 간다.'], ['haneul', '시장기는 제 대회예요.'], ['xeno', '…다시요. 시에서.']] },
  { id: 'league', must: true, when: (s) => s.hung.includes('haneul'), cast: { sunja: [8], haneul: [52, 0] }, lines: [['#pegs', '시장기 우승', '못 3/6 · 라켓이 셋이다'], ['#cover', 3], ['haneul', '졌으니까 걸게요, 라켓.'], ['sunja', '전국은 동네 대표만 가.'], ['sunja', '대표는 단체전 3등까지.'], ['sunja', '라켓 셋이면 팀이다.'], ['haneul', '제가 에이스 할게요.']] },
  { id: 'miss', when: (s) => (s.league?.done ?? 0) > REP && !repOK(s), cast: { sunja: [-20], haneul: [16] }, lines: [['haneul', '아, 진짜! 한 번만 더요.'], ['sunja', '대표는 세 팀만 간다.'], ['sunja', '다음 시즌, 또 냈다.']] },
  { id: 'rep', must: true, veil: 'dusk', when: (s) => repOK(s) && !s.hung.includes('docheol'), cast: { sunja: [-20], haneul: [16], docheol: [56, 2] }, lines: (s) => [['sunja', s.flags ? '우승기는 문 위에 건다.' : '동네 대표, 새마을.'], ['haneul', '봤죠, 에이스.'], ['docheol', '전국은 제 무대입니다.'], ['docheol', '7년 만에 나갑니다.'], ['#cover', 4]] },
  { id: 'asia', must: true, when: (s) => s.hung.includes('docheol'), cast: { docheol: [0], yuna: [54, 1] }, lines: [['#pegs', '전국 선수권 우승', '못 4/6 · 국가대표'], ['docheol', '박자를 뺏겼군요. 겁니다.'], ['yuna', '아시아는 대표만 가요.'], ['yuna', '후보 칠 년, 첫 주전이에요.'], ['yuna', '양보할 확률, 0%.']] },
  { id: 'xeno2', must: true, when: (s) => s.hung.includes('yuna') && s.hung.length >= 4, cast: { sunja: [-20], xeno: [54] }, lines: [['#pegs', '아시아 선수권 우승', '못 5/6 · 하나 남았다'], ['xeno', '저기… 저만 남았네요.'], ['xeno', '타이틀전은 안 져 봤어요.'], ['xeno', '이번엔 진심으로 할게요.'], ['sunja', '공은 하나만 준단다.']] },
  { id: 'finale', must: true, when: champion, cast: { sunja: [-34], haneul: [-10], docheol: [14], yuna: [38], xeno: [62] }, lines: [['xeno', '…졌네요. 처음이에요.'], ['xeno', '…다시요.'], ['minku', '그래, 다시.'], ['#pegs', '세계 챔피언', '못 6/6'], ['#paper', '새마을 탁구왕', '세계 챔피언 도민구'], ['sunja', '내일도 일곱 시다.'], ['#last', '벽은 오늘 쉰다.']] },
  { id: 'king', must: true, when: champion, cast: { sunja: [52] }, lines: [['sunja', '문밖에 줄이 섰다.'], ['sunja', '챔피언은 받아 줘야지.'], ['minku', '…몇 명이요.'], ['sunja', '올 때까지.']] },
  { id: 'dues', when: (s) => !!s.gym && !!s.wins.sunja, cast: { sunja: [52] }, lines: [['sunja', '구경꾼이 생겼네.'], ['sunja', '회비는 받아야지.']] },
  { id: 'note', when: (s) => s.wins.sunja && Object.values(s.note).some((n) => n > 0), cast: { sunja: [52, 0] }, lines: [['sunja', '잘 받은 건 적어 둬.']] },
  { id: 'shelf', when: (s) => s.balls.length > 0, cast: { sunja: [52, 0] }, lines: [['sunja', '공은 저기 올려 둬.']] },
  { id: 'moved', when: (s) => s.moved === 1, cast: { sunja: [52, 0] }, lines: [['sunja', '자리 좀 바꿨다.']] },
];
export const linesOf = (c, s) => (typeof c.lines === 'function' ? c.lines(s) : c.lines);
export const pendingScene = (s) => (STORY.isCareer(s) ? STORY.SCENES : SCENES).find((c) => !s.seen.includes(c.id) && c.when(s) && STORY.may(s, c)) ?? null;
export const yearEnd = STORY.yearEnd;
/** 탁구장에 돌아왔을 때 나올 장면: 우승 장면, 연말 보고, 봐야 하는 장면, 새로 찾은 합체기, 나머지 차례, 귀띔 */
export const nextScene = (s) => { const c = pendingScene(s); return c?.ahead ? c : STORY.yearEnd(s) ?? (c?.must ? c : null) ?? STORY.fuseNews(s) ?? c ?? STORY.hintScene(s); };
export const mustSee = (s) => !!nextScene(s)?.must;
export const INTRO = [ // 초, [말하는 사람, 대사]. 그림 다섯 장은 지금 것 그대로
  { len: 5.5, say: [[null, '십 년. 벽하고만.']] }, { len: 6.2, say: [['sunja', '오늘로 딱 십 년이다.'], ['sunja', '이제 사람하고 쳐라.']] },
  { len: 5.8, say: [['sunja', '못은 여섯 갠데'], ['sunja', '라켓은 하나네.']] }, { len: 6.6, say: [['sunja', '대회 하나에 못 하나.'], ['sunja', '마지막 못이 세계다.']] },
  { len: 5.8, say: [['sunja', '신청서는 내가 썼다.'], ['minku', '…네?']] },
];

/** 인트로에서 말 한 줄이 떠 있는 시간(초). 누르면 바로 다음 줄로 간다 */
export const TALK = 2.4;
/** 전체판의 인트로. pic: 위 다섯 그림 가운데 하나, 'r' 은 검은 화면에 찍히는 보고, 'c' 는 만화 칸. 1 은 탁구장에서 둘이 나누는 말이고 head 는 때와 곳이다 */
export const SCOUT = [
  { pic: 'r', len: 9.6, head: '정찰 보고 제1호', say: [[null, '대상: 지구. 정복: 미착수.'], [null, '규정: 최강자를 꺾으면'], [null, '그 별은 꺾은 자의 것.'], [null, '착륙 실패. 통신기 파손.']] },
  { pic: 'c', len: 8.6, comic: 'crash', say: [] },
  { pic: 'c', len: 13.8, comic: 'meet', say: [] },
  { pic: 1, len: 2.6 + 3 * TALK, head: '십 년 뒤, 밤 열 시', say: [['sunja', '문 닫는다. 또 벽이냐.'], ['minku', '…물을 것이 있습니다.'], ['minku', '가장 강한 지구인은.']] },
  { pic: 'c', len: 8.6, comic: 'champ', say: [] },
  { pic: 1, len: 0.4 + 5 * TALK, say: [['sunja', '벽만 친 놈하고 누가 쳐.'], ['sunja', '사람부터 이겨라. 나부터.'], ['sunja', '구청장배만 삼십 년이다.'], ['minku', '…지금 말입니까.'], ['sunja', '불은 켜 두마.']] },
];
export const introOf = (s) => (STORY.isCareer(s) ? SCOUT : INTRO);

/** 커리어의 새 저장. 옛 저장에서는 설정, 탁구장, 옷만 가져온다 */
export const newCareerSave = (old) => ({ mode: 'career', opt: { snd: true, vib: true, ...old?.opt }, ...(old?.gym ? { gym: old.gym } : {}), kit: [], saw: [], slot: [], firsts: [], ends: [], career: null, scout: 1 });

export const THINGS = { wall: (s) => s.tut && !!s.wins.sunja, door: (s) => !!s.wins.sunja, note: (s) => s.seen.includes('note'), night: nightOpen, shelf: (s) => s.balls.length > 0, king: kingOpen, league: leagueOpen };

export function load(raw, base = {}) {
  const old = raw && !raw.seen && (raw.tut || Object.keys(raw.wins ?? {}).length), s = Object.assign(fresh(), base, raw ?? {});
  if (raw && raw.ctl !== 4) { s.tut = false; s.ctl = 4; }
  if (old) { s.seen = ['intro']; s.used = Object.keys(THINGS).filter((k) => THINGS[k](s)); s.moved = s.wins.sunja ? 1 : 0; }
  if (raw && (raw.story ?? 1) < 3) { // 길이 생기기 전의 저장: 지난 장면은 본 것으로 치고, 줄거리는 한 장으로 알려 준다
    if (s.league && (s.league.done > 0 || s.league.no > 1 || s.flags > 0) && !s.used.includes('rep')) s.used.push('rep'); // 한 시즌을 마친 적이 있으면 순위와 상관없이 대표로 친다
    for (const c of SCENES) if (c.id !== 'moved' && c.when(s) && !s.seen.includes(c.id)) s.seen.push(c.id);
    if (s.tut && s.wins.sunja) s.recap = true;
  }
  s.story = 3; return s;
}
