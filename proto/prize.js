// 이기면 무엇을 얻나: 기술, 상대의 물건, 제노의 목격담. 치기 전에 알려 주고, 지면 놓친 것을 보여 준다. 숫자는 하나도 올려 주지 않는다. docs/career-design.md 22절
import { FOES, TYPES } from './foes.js?v=39';
import { GOODS } from './closet.js?v=39';

/** 이 사람을 이기면 받는 물건(closet.js 의 GOODS). 기술을 주는 사람은 물건이 없다 */
export const DROP = {
  lee: 'tie', bae: 'fish', jihun: 'hanbit', jo: 'clip', gyesan: 'calc',
  han: 'cap', bulja: 'helmet', noh: 'scholar', kwon: 'phone', tak: 'rider',
  ryu: 'watch', oh: 'ladle', jang: 'gat', seol: 'snow',
  mali: 'coco', nguyen: 'cone', bat: 'fur', mei: 'steam', arif: 'drum', priya: 'lotus',
  clara: 'rule', amara: 'wrap', ole: 'horn', pedro: 'tambo', marco: 'pizza', nina: 'beret', xeno: 'saucer',
};
/** 물건을 건네며 하는 말 */
export const HAND_OVER = {
  tie: '회식 때 매던 거야.', fish: '오늘 들어온 거다.', hanbit: '우리 팀 옷이에요.', clip: '결재 올렸습니다.', calc: '이제 네가 계산해.',
  cap: '마을 일꾼은 이걸 쓴다.', helmet: '불나면 쓰고 뛰어요.', scholar: '자네, 졸업일세.', phone: '급한 전화만 받으세요.', rider: '안전 운전요.',
  watch: '네 기록은 네가 재.', ladle: '국은 네가 떠라.', gat: '이긴 사람이 쓰는 거다.', snow: '이제 안 떨려요.',
  coco: '마시고 치면 더 좋아.', cone: '비 올 때 써요.', fur: '겨울은 길다.', steam: '배고프면 쪄 먹어.', drum: '박자는 네 심장에 있어.', lotus: '숨부터 쉬어요.',
  rule: '2밀리미터 오차 있음.', wrap: '색이 많을수록 강해.', horn: '바다도 건넌 거야.', tambo: '이겼으면 흔들어!', pizza: '식기 전에 쳐.', beret: '제목은 「진 날」.', saucer: '이제 안 타도 돼요.',
};
/** 제노의 이십 년. 부마다 의문 하나, 답이 될 말 몇 줄. 앞에서 못 들은 것은 윗부에서 마저 듣는다 */
export const CLUES = [
  { ask: '벽 앞에 먼저 선 사람은?', say: ['너 말고도 벽이랑 친 애가 있었어.', '머리띠를 꼭 눌러쓰고 다녔지.', '사흘 만에 탁구를 배우더라고.', '어느 날 안 왔어. 이십 년 됐지.', '지금도 탁구를 치려나.'] },
  { ask: '세계 1위는 어디서 왔나?', say: ['세계 1위 고향이 빈칸이더라.', '아이가 져 달래도 안 져 줬대.', '시상대에서 늘 하늘을 봐.', '사인이 할 때마다 다르게 생겼어.'] },
  { ask: '왜 한 번도 안 졌나?', say: ['손목을 다치고도 결승에 나왔대.', '왜 그러냐니까 지면 안 된대.', '지구가 걸렸대. 다들 웃었지.', '머리띠 벗은 걸 본 사람이 없어.'] },
  { ask: '이기고 왜 울었나?', say: ['우승한 날 혼자 울고 있더래.', '밥은 이 인분. 하나는 꼭 남겨.', '해마다 한국에 며칠 다녀와.', '불 꺼진 탁구장 앞에 서 있더래.', '전화번호 하나를 못 걸고 있대.'] },
  { ask: '제노는 무엇을 기다리나?', say: ['대진표에서 네 이름 보고 웃었어.', '라켓 뒤에 남의 글씨가 있대.', '벽 옆에 의자를 하나 더 뒀더라.', '져 본 적 있냐고 나한테 묻더라.', '올해는 짐을 안 풀었대.', '심판한테 지는 법을 물었대.', '결승 표를 샀대. 새마을 앞으로.'] },
];
export const heard = (s, d) => Math.min(CLUES[d].say.length, s.clue?.[d] ?? 0);
/** 지금 부까지에서 다음에 들을 말의 부. 다 들었으면 -1 */
export const nextClue = (s, div) => CLUES.findIndex((c, d) => d <= div && heard(s, d) < c.say.length);
export const took = (s, id) => !!GOODS[id].when[0](s);
/** 이 판을 이기면 얻는 것. 앞의 것이 큰 것이다. goods: 물건을 그릴 수 있는 화면풍인가 */
export function prizes(s, id, { kind, div, deep = false, last = false, goods = true }) {
  const f = FOES[id], L = [], hand = (h) => h && !s.kit.includes(h) && !s.saw?.includes(h) && !L.some((p) => p.id === h) && L.push({ k: 'hand', id: h }); if (kind === 'spar' || kind === 'show') return L;
  if (kind === 'league' || f.rival) hand(f.gives); if (deep) hand(f.deepGives);
  const t = TYPES[f.type].tech; if (t && !s.tech.includes(t)) L.push({ k: 'tech', id: t }); if (last && f.div === div && f.rival && !s.hung.includes(id)) L.push({ k: 'peg', id });
  if (!L.length && goods && DROP[id] && !took(s, DROP[id])) L.push({ k: 'goods', id: DROP[id] });
  if (!L.length && id !== 'xeno') { const d = nextClue(s, div); if (d >= 0) L.push({ k: 'clue', d, n: heard(s, d) }); }
  return L;
}
/** 이긴 뒤: 물건과 목격담을 저장한다. 기술과 라켓은 season.js 와 main.js 가 적는다 */
export function grant(s, L) { for (const p of L) if (p.k === 'goods') s.loot = [...(s.loot ?? []), p.id]; else if (p.k === 'clue') { s.clue ??= [0, 0, 0, 0, 0]; s.clue[p.d] = p.n + 1; } }
/** 물건이 생기기 전의 저장: 이미 이긴 사람의 것은 가진 것으로 친다 */
export function backfill(s) { s.loot ??= Object.entries(DROP).filter(([id]) => s.career?.book?.[id]?.w).map(([, g]) => g); }
export const KIND = { bat: '탁구채', top: '윗옷', pants: '바지', head: '모자', fx: '효과' };
/** 치기 전의 한마디. 물건은 이름을 숨긴다 */
export function tease(p, name) { return p.k === 'hand' || p.k === 'tech' ? `「${name(p)}」` : p.k === 'peg' ? '라켓' : p.k === 'goods' ? `새 ${KIND[GOODS[p.id].kind]}` : `목격담 ${p.n + 1}/${CLUES[p.d].say.length}`; }
