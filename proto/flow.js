// 게임의 흐름: 다음에 할 일 하나, 탁구장에 돌아왔을 때 나올 장면 하나. 화면과 분리된 규칙이라 시험할 수 있다.
import { NIGHTS, RIVALS, stageOf } from './sim.js?v=20';
import { foeOf, TEAMS } from './league.js?v=20';

export const LADDER = ['sunja', 'haneul', 'docheol', 'yuna', 'xeno'];
export const NEED = 5; // 상대의 장기를 이만큼 잘 받아내면 베낄 수 있다
export const TECH_NAME = { cut: '커트', drive: '드라이브', jab: '찌르기', read: '읽기' };

export const fresh = () => ({ tut: false, marks: 0, note: {}, tech: [], wins: {}, losses: {}, best: 0, hung: [], night: null, nlog: null, racket: 'minku', king: 0, balls: [], wear: {}, league: null, flags: 0, ctl: 4, seen: [], used: [], moved: 0, opt: { snd: true, vib: true } });

export const isOpen = (s, r) => { const i = LADDER.indexOf(r); return i === 0 || !!s.wins[LADDER[i - 1]]; };
export const nightOpen = (s) => !!s.wins.xeno;
export const kingOpen = (s) => s.hung.length > 0;
/** 리그: 오순자와 차하늘이 있어야 한다. 둘째 밤이 생기기 전까지는 왕 자리에서 차하늘을 한 번 돌려보내면 팀에 든다 */
export const leagueOpen = (s) => s.hung.includes('sunja') && (s.hung.includes('haneul') || s.king >= 2);
/** 문에 서 있는 사람: 만났지만 아직 못 이긴 첫 사람 */
export const atDoor = (s) => (s.wins.sunja ? LADDER.find((r) => !s.wins[r]) ?? null : null);
const josa = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
export const withJosa = (w, a, b) => w + josa(w, a, b);

/** 지금 할 일 하나. 탁구장의 큰 버튼, 시작 화면의 작은 글자, 경기 끝 화면이 같이 쓴다. go = [종류, 인자] */
export function nextTask(s) {
  if (!s.tut) return { label: '벽 앞에 선다', why: '벽을 치며 손부터 푼다', go: s.seen.includes('intro') ? ['drill', 'tutorial'] : ['intro'] };
  if (s.league?.tie) return { label: '리그 잇기', why: '치던 단체전이 남아 있다', go: ['league'] };
  if (s.night) return { label: '밤 잇기', why: `${RIVALS[LADDER[s.night.i]].name} 차례, 남은 공 ${s.night.balls}개`, go: ['night'] };
  const t = Object.keys(TECH_NAME).find((k) => (s.note[k] ?? 0) >= NEED && !s.tech.includes(k)); if (t) return { label: `${TECH_NAME[t]} 베끼기`, why: '다섯 번 받았다. 이제 내 기술로', go: ['drill', t] };
  const r = LADDER.find((k) => isOpen(s, k) && !s.wins[k]); if (r) return { label: s.losses[r] ? `…다시. ${RIVALS[r].name}` : `${withJosa(RIVALS[r].name, '과', '와')} 붙는다`, why: `라이벌 ${LADDER.indexOf(r) + 1}/5  ${r === 'xeno' ? '이기면 밤이 열린다' : '다 이기면 밤이 열린다'}`, go: ['match', r] };
  const N = NIGHTS[stageOf(s.hung)], night = { label: N.name, why: `넘기면 ${withJosa(RIVALS[N.guest].name, '이', '가')} 벽에 라켓을 건다`, go: ['night'] };
  if (!s.hung.includes('sunja')) return night;
  if (!leagueOpen(s)) return { label: '왕 자리에 선다', why: '차하늘을 돌려보내면 리그가 열린다', go: ['king'] };
  if (!s.league) return { label: '리그에 나간다', why: '셋이 한 팀으로 우승기를 노린다', go: ['league'] };
  if (s.league.done && s.hung.length < LADDER.length) return night; // 한 시즌을 마치면 남은 못을 채우러 간다
  return { label: s.league.done ? '다음 시즌' : `다음: ${TEAMS[foeOf(s.league)].name}`, why: s.league.done ? '새 봄 시즌이 시작된다' : '봄 시즌 우승기를 노린다', go: ['league'] };
}

/** 안내: 이 게임에 있는 것 전부. 위에서 아래로 이어진다. what 은 하는 일, get 은 거기서 얻는 것, lock 은 여는 법 */
export const GUIDE = [
  { id: 'ladder', name: '라이벌', what: '다섯 라이벌을 차례로 이긴다', lock: '오순자를 이기면 열린다', open: (s) => !!s.wins.sunja },
  { id: 'note', name: '기술', what: '받아낸 기술을 배운다', lock: '오순자를 이기면 열린다', open: (s) => s.seen.includes('note') },
  { id: 'night', name: '밤', what: '넘기면 벽에 라켓이 걸린다', lock: '라이벌 다섯을 이기면 열린다', open: nightOpen },
  { id: 'king', name: '왕 자리', what: '끝없이 버텨 사인볼을 모은다', lock: '첫째 밤을 넘기면 열린다', open: kingOpen },
  { id: 'shelf', name: '옷장', what: '사인볼로 얻은 옷을 입는다', lock: '왕 자리에서 사인볼을 얻으면', open: (s) => s.balls.length > 0 },
  { id: 'league', name: '리그', what: '셋이 한 팀, 우승기를 딴다', lock: '왕 자리에서 차하늘을 이기면', open: leagueOpen },
  { id: 'ledger', name: '꾸미기', what: '받은 회비로 탁구장을 채운다', lock: '오순자를 이기면 열린다', open: (s) => s.seen.includes('dues') },
];

// 탁구장에 돌아오면 나오는 장면. 한 번에 하나, 위에서부터. must 는 이 장면을 봐야 다음 판이 말이 되는 것
export const SCENES = [
  { id: 'haneul', who: 'haneul', must: true, when: (s) => s.wins.sunja, say: ['아저씨, 몇 살이에요?'] },
  { id: 'docheol', who: 'docheol', must: true, when: (s) => s.wins.haneul, say: ['커피 한 잔 해요.'] },
  { id: 'yuna', who: 'yuna', must: true, when: (s) => s.wins.docheol, say: ['리턴 성공률 91%.'] },
  { id: 'xeno', who: 'xeno', must: true, when: (s) => s.wins.yuna, say: ['나도 벽이랑 쳤어요.'] },
  { id: 'night', who: 'sunja', must: true, when: (s) => s.wins.xeno, say: ['밤에 다시 와.', '이번엔 진심이야.'] },
  { id: 'king', who: 'sunja', must: true, when: (s) => s.hung.includes('sunja'), say: ['이긴 사람이', '남는 거야.'] },
  { id: 'league', who: 'haneul', must: true, when: leagueOpen, say: ['분해서 못 가요.', '팀 할래요.'] },
  { id: 'ending', who: null, must: true, when: (s) => !!s.league && (s.league.done > 0 || s.league.no > 1), say: [] },
  { id: 'finale', who: null, must: true, when: (s) => s.hung.length >= LADDER.length, say: [] },
  { id: 'dues', who: 'sunja', when: (s) => !!s.gym && !!s.wins.sunja, say: ['구경꾼이 생겼네.', '회비는 받아야지.'] },
  { id: 'note', who: 'sunja', when: (s) => s.wins.sunja && Object.values(s.note).some((n) => n > 0), say: ['잘 받은 건 적어 둬.'] },
  { id: 'shelf', who: 'sunja', when: (s) => s.balls.length > 0, say: ['공은 저기 올려 둬.'] },
  { id: 'moved', who: 'sunja', when: (s) => s.moved === 1, say: ['자리 좀 바꿨다.'] },
];
export const pendingScene = (s) => SCENES.find((c) => !s.seen.includes(c.id) && c.when(s)) ?? null;
export const mustSee = (s) => !!pendingScene(s)?.must;
export const INTRO = [ // 초, 말하는 사람, 대사
  { len: 6, who: null, say: ['십 년. 벽하고만.'] }, { len: 6, who: 'sunja', say: ['벽이 불쌍하다, 얘.'] },
  { len: 7, who: 'sunja', say: ['못은 여섯 갠데', '라켓은 하나네.'] }, { len: 5, who: 'sunja', say: ['사람이랑 쳐 봐.', '…네.'] },
];

// 탁구장의 물건: 열린 뒤에만 누를 수 있다
export const THINGS = {
  wall: (s) => s.tut && !!s.wins.sunja, door: (s) => !!s.wins.sunja, note: (s) => s.seen.includes('note'), night: nightOpen, shelf: (s) => s.balls.length > 0, king: kingOpen, league: leagueOpen,
};
/** 저장을 읽어 빈칸을 채운다. 흐름이 생기기 전의 저장은 이미 본 장면으로 쳐서 한꺼번에 쏟아지지 않게 한다 */
export function load(raw, base = {}) {
  const old = raw && !raw.seen && (raw.tut || Object.keys(raw.wins ?? {}).length), s = Object.assign(fresh(), base, raw ?? {});
  if (raw && raw.ctl !== 4) { s.tut = false; s.ctl = 4; } // 조작이 바뀌면 연습부터 다시 보여준다. 기술·승패 기록은 그대로 둔다
  if (old) { s.seen = ['intro', ...SCENES.filter((c) => c.when(s)).map((c) => c.id)]; s.used = Object.keys(THINGS).filter((k) => THINGS[k](s)); s.moved = s.wins.sunja ? 1 : 0; }
  return s;
}
