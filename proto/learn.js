// 응용기 배우기: 이긴 사람에게서 본 응용기를 벽에서 세 번 따라 쳐야 끼울 수 있다. 경기 중 순서 길잡이도 여기서 정한다. 화면과 분리된 규칙. docs/career-design.md 17절
import { FOES } from './foes.js?v=41';
import { FUSE_IDS, oddOf } from './hands.js?v=41';
import { FUSE, HANDK } from './sim.js?v=41';

export const MASTER = 10; // 이만큼 터뜨리면 손에 익는다. 붙는 것은 별과 효과 꾸미기뿐이다
export const giver = (id) => Object.values(FOES).find((f) => f.gives === id || f.deepGives === id).id;
const drive = (s) => s.tech.includes('drive'), W = (T, wide = 30) => ({ T, wide });
const fired = (id) => (e) => e.type === 'burst' && e.ids.includes(id);
const same = (m) => { const [a, b] = m.mine.slice(-2); return b == null ? 0 : a === b ? 2 : 1; };
/** chips: 따라 칠 순서 [손놀림 그림, 글], at: 지금 할 칸, tune: 벽이 주는 공, say: 옆에 선 사람의 말, ok: 성공으로 치는 일 */
export const LEARN = {
  color: { say: '색부터 봐요. 그다음에 쳐요.', done: '색을 봤군요.', chips: (s) => [['down', '파란 공엔 커트'], ...(drive(s) ? [['up', '보라 공엔 드라이브']] : [])], at: (m) => (m.ball?.kind === 'cut' ? 1 : 0), tune: (s) => ({ seq: drive(s) ? ['drive', 'cut', 'cut', 'drive'] : ['drive'], balls: { drive: W(0.86), cut: W(1.05) } }), ok: fired('color') },
  riposte: { say: '센 공일수록 딱 맞춰. 그럼 되돌아가.', done: '에누리 없이 돌려주네.', chips: () => [['in', '빨간 강타가 온다'], ['tap', '딱 맞춰 받는다']], at: (m) => (m.phase === 'in' ? 1 : 0), tune: () => ({ seq: ['kill'], balls: { kill: W(0.8, 32) } }), ok: fired('riposte') },
  float: { say: '띄웠으면 때려야지.', done: '그거야.', chips: (s) => [['down', '커트로 띄운다'], [drive(s) ? 'up' : 'tap', '뜬 공을 친다']], at: (m) => (m.ball?.from === 'opp' && m.ball.floated ? 1 : 0), ok: fired('float') },
  corner: { say: '막차는 구석까지 갑니다.', done: '종점입니다.', chips: () => [['side', '옆으로 튕긴다'], ['tap', '딱 맞게']], at: () => 0, ok: fired('corner') },
  chain: { say: '하나, 둘, 셋. 끊지 마요.', done: '안 끊겼다!', need: 1, chips: () => [['tap', '딱'], ['tap', '딱'], ['tap', '딱']], at: (m) => Math.min(2, m.streak), ok: (e) => e.type === 'hit' && e.streak >= 3 },
  rush: { say: '빨라지죠? 다섯 개만 받아 봐요.', done: '…어, 되네요.', need: 5, chips: () => [['in', '빨라진 공을 받는다']], at: () => 0, ok: (e) => e.type === 'hit' && e.grade < 2 },
  beat: { say: '같은 걸 또 치면 읽혀요.', done: '박자를 섞었네요.', chips: (s) => [['tap', '친다'], ['down', '커트'], ...(drive(s) ? [['up', '드라이브']] : [])], note: '바로 앞과 다른 타구면 된다', at: (m, s) => ({ wall: 1, cut: drive(s) ? 2 : 0, drive: 0 }[m.last?.shot] ?? 0), ok: fired('beat') },
  jab: { say: '과녁이 상대 배다. 거길 쳐.', done: '산이 흔들렸다.', target: () => [50, 14, 86], chips: () => [['aim', '과녁으로 정타']], at: () => 0, ok: (e) => e.type === 'mark' && e.on && e.grade === 0 },
  shake: { say: '왔던 쪽 말고, 먼 쪽으로요.', done: '바람 같았어요.', far: true, chips: () => [['side', '과녁은 늘 먼 쪽'], ['tap', '거기로 보낸다']], at: () => 1, ok: fired('shake') },
  serve: { say: '토스는 박자입니다. 공이 내려올 때.', done: '박자를 뺏겼군요.', chips: () => [['hold', '대면 토스'], ['tap', '딱 맞춰 뗀다']], at: (m) => (m.toss > 0 ? 1 : 0), tune: () => ({ serve: true }), ok: (e) => e.type === 'serve' && e.grade === 0 },
  finish: { say: '한 점은 짧을수록 좋아요.', done: '짧고 좋았어요.', chips: () => [['in', '찬스 공이 뜬다'], ['tap', '딱 맞춰 끝낸다']], at: (m) => (m.chance ? 1 : 0), tune: () => ({ gift: 3 }), ok: (e) => e.type === 'hit' && e.finish },
  feint: { say: '두 번 쌓고, 반대로.', done: '…노트에 없는 공이네요.', chips: () => [['side', '한쪽으로'], ['side', '같은 쪽 또'], ['back', '반대쪽으로']], at: (m) => same(m), ok: fired('feint') },
};
/** 다음에 베낄 응용기. 봤지만 아직 안 따라 친 것 */
export const toLearn = (s) => (s.saw ?? []).find((id) => !s.kit.includes(id)) ?? null;
/** 경기 중 길잡이: 첫 걸음을 밟았으면 다음 손놀림 [그림, 글]. 아니면 null */
export function cue(m, id) {
  const b = m.ball, inn = m.phase === 'in' && b, last = m.last?.shot, has = (t) => m.techs.has(t); if (m.R.wall || m.over) return null;
  if (id === 'finish') return inn && m.chance ? ['tap', '딱 맞춰 끝낸다'] : null; if (inn && m.chance) return null;
  if (id === 'serve') return m.phase === 'myServe' && m.toss > 0 ? ['tap', '딱 맞춰 뗀다'] : null; if (!inn) return null;
  if (id === 'float') return b.floated ? [has('drive') && b.kind === 'cut' ? 'up' : 'tap', '뜬 공이다'] : null;
  if (id === 'riposte') return b.veil && !b.bounced ? null : b.kind === 'kill' ? ['tap', '강타다. 딱 맞춰'] : b.kind === 'drive' ? ['tap', '빠르다. 딱 맞춰'] : null;
  if (id === 'color') return b.veil && !b.bounced ? null : b.kind === 'cut' && has('drive') ? ['up', '보라 공이다'] : ['drive', 'kill'].includes(b.kind) && has('cut') ? ['down', '파란 공이다'] : null;
  if (id === 'chain') return m.streak >= HANDK.chainAt - 1 ? ['tap', '정타를 잇는다'] : null;
  if (id === 'beat') return last ? [last === 'cut' ? 'tap' : has('cut') ? 'down' : 'up', '타구를 바꾼다'] : null;
  if (id === 'feint') { const [a, c] = m.mine.slice(-2); return c != null && a === c && c !== 1 ? [c ? 'left' : 'right', '둘 쌓았다. 반대로'] : null; }
  if (id === 'shake') return Math.abs(m.oppX - 50) > 12 ? [m.oppX > 50 ? 'left' : 'right', '먼 쪽이 비었다'] : null;
  if (id === 'jab') return b.kind === 'jam' ? null : [m.oppX < 32 ? 'left' : m.oppX > 68 ? 'right' : 'tap', '몸쪽으로'];
  return null;
}
/** 랠리가 끝날 때마다 적는다. end 는 그 판의 마지막. bursts 응용기가 터진 횟수, fuses 합체기가 터진 횟수. 처음 찾은 합체기를 돌려준다 */
export function record(s, { bursts = {}, fuses = {}, hands = [], base = 'wall', foe = null, end = false } = {}) {
  s.skill ??= {}; s.fuse ??= {}; s.news ??= []; s.odd ??= []; s.wait ??= {}; const fresh = [];
  for (const [id, n] of Object.entries(bursts)) { const was = s.skill[id] ?? 0; s.skill[id] = was + n; }
  for (const [id, n] of Object.entries(fuses)) { if (!s.fuse[id]) { s.fuse[id] = { n: 0, foes: [] }; s.news.push(id); fresh.push(id); } const F = s.fuse[id]; F.n += n; if (foe && !F.foes.includes(foe)) F.foes.push(foe); }
  if (!end) return fresh; // 아래는 한 판에 한 번
  for (const i of oddOf(hands, base)) if (!s.odd.includes(i)) s.odd.push(i);
  for (const id of FUSE_IDS) if (!s.fuse[id] && FUSE[id].every((h) => s.kit.includes(h))) s.wait[id] = (s.wait[id] ?? 0) + 1;
  return fresh;
}
export const mastered = (s, id) => (s.skill?.[id] ?? 0) >= MASTER;
/** 재료 둘을 가진 지 세 판이 지나도록 못 찾은 합체기. 오순자가 한 번 귀띔한다 */
export const nudge = (s) => FUSE_IDS.find((id) => !s.fuse?.[id] && !s.told?.includes(id) && (s.wait?.[id] ?? 0) >= 3) ?? null;
/** 조합표 한 칸의 재료 둘. 모르는 쪽은 null: 베낀 것만 이름이 보이고, 둘 다 베꼈어도 찾거나 귀띔을 듣기 전에는 하나만 보인다 */
export function clue(s, id) {
  const P = FUSE[id], has = P.map((h) => s.kit.includes(h)); if (s.fuse?.[id] || s.told?.includes(id)) return P;
  return has[0] && has[1] ? [P[0], null] : P.map((h, i) => (has[i] ? h : null));
}
export const found = (s) => Object.keys(s.fuse ?? {}).length;
/** 끼웠는데 한 번도 안 터진 까닭 한 줄 */
export const MISSED = { float: '커트로 받은 공이 없다', riposte: '빠른 공을 정타로 못 받았다', color: '색에 맞춘 타구가 없다', chain: '정타 둘이 안 이어졌다', corner: '구석 정타가 없다', rush: '긴 랠리가 없었다', beat: '같은 타구만 이어 쳤다', jab: '몸쪽 정타가 없다', serve: '서브를 딱 못 맞췄다', shake: '먼 쪽으로 뛰게 못 했다', feint: '같은 쪽 둘이 안 쌓였다', finish: '찬스까지 못 갔다' };
