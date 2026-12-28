// 옷장: 탁구채, 윗옷, 바지, 머리, 기술 효과. 거의 다 겉모습만 바꾼다. 일곱 가지에만 작은 효과가 하나씩 있다(GEAR).
// 얻는 길은 둘: 누군가를 이기거나(when), 회비로 산다(cost). 뽑기는 없다. 상대에게 받는 것(loot)은 누가 무엇을 주는지가 prize.js 에 있다.
import { AT } from './flat/wear.js?v=42';
const beat = (id) => (s) => (s.career?.book[id]?.w ?? 0) > 0, champion = (s) => !!s.career?.title || !!s.career?.trophies?.some((t) => t.div === 4);
const it = (kind, slot, name, cost, say, when) => ({ kind, slot, name, cost, say, when });
const SLOT = { bat: 'rubber', top: 'top', head: 'band', fx: 'fx' }, loot = (id, kind, name, say, who) => [id, it(kind, SLOT[kind], name, 0, say, [(s) => !!s.loot?.includes(id), `${who}에게 이긴다`])];
export const KINDS = [['bat', '탁구채'], ['top', '윗옷'], ['pants', '바지'], ['head', '머리'], ['fx', '효과']];
/** 새로 더한 것. 이름이 곧 save.wear 에 들어가는 값이다. 예전 것(BALLS)은 main.js 에 그대로 있다 */
export const GOODS = {
  scoop: it('bat', 'rubber', '밥주걱', 80, '밥심으로 친다.'), pan: it('bat', 'rubber', '프라이팬', 120, '계란이 안 떨어진다.'), slipper: it('bat', 'rubber', '고무 슬리퍼', 150, '탁구장 화장실에서.'), lid: it('bat', 'rubber', '냄비 뚜껑', 150, '라면 덮던 것.'), fan: it('bat', 'rubber', '둥근 부채', 200, '시원하게 넘긴다.'), melon: it('bat', 'rubber', '수박 반 통', 200, '씨는 그대로 있다.'), bun: it('bat', 'rubber', '붕어빵', 300, '꼬리를 잡고 친다.'), saucer: it('bat', 'rubber', '비행접시', 0, '제노가 타고 온 것.', [beat('xeno'), '제노에게 이긴다']),
  stripe: it('top', 'top', '줄무늬 티', 100, '바다 근처에도 안 갔다.'), cow: it('top', 'top', '젖소 무늬', 150, '지구 동물 위장복.'), rainbow: it('top', 'top', '색동 저고리', 250, '지구의 명절 옷.'), space: it('top', 'top', '밤하늘 후드', 300, '고향이 보인다.'),
  black: it('pants', 'pants', '검은 바지', 60, '때가 안 탄다.'), wine: it('pants', 'pants', '빨간 바지', 80, '빨라 보인다.'), sage: it('pants', 'pants', '초록 추리닝', 80, '동네 형의 바지.'), sky: it('pants', 'pants', '하늘색 바지', 80, '가볍다.'), white: it('pants', 'pants', '흰 바지', 120, '넘어지면 끝이다.'), sun: it('pants', 'pants', '금색 바지', 200, '눈에 띈다.'),
  bucket: it('head', 'band', '벙거지', 80, '더듬이 자리가 있다.'), beanie: it('head', 'band', '방울 털모자', 120, '겨울 정찰용.'), straw: it('head', 'band', '밀짚모자', 120, '논에서 빌렸다.'), phones: it('head', 'band', '헤드폰', 180, '본국 신호는 안 잡힌다.'), duck: it('head', 'band', '고무 오리', 250, '떨어진 적이 없다.'), crown: it('head', 'band', '왕관', 0, '지구에서 가장 강한 자.', [champion, '세계 챔피언이 된다']),
  petal: it('fx', 'fx', '벚꽃', 100, '칠 때마다 꽃잎이 날린다.'), star: it('fx', 'fx', '별똥별', 100, '공이 별을 끌고 간다.'), water: it('fx', 'fx', '물보라', 150, '시원하게 튄다.'), fire: it('fx', 'fx', '불꽃', 200, '공에 불이 붙는다.'), bolt: it('fx', 'fx', '번개', 200, '결정타에 벼락이 친다.'), ufo: it('fx', 'fx', '외계 신호', 300, '본국에서 보고 있다.'),
  ...Object.fromEntries([
    ['tie', 'head', '회식 넥타이', '밤 열 시의 이과장.', '이과장'], ['fish', 'bat', '고등어', '중앙시장 새벽 물건.', '최영배'], ['hanbit', 'top', '한빛 유니폼', '2군의 등번호.', '오지훈'], ['clip', 'bat', '결재판', '아직 결재 중이다.', '조주임'], ['calc', 'bat', '계산기', '이길 확률은 안 나온다.', '김계산'],
    ['cap', 'head', '마을 모자', '새벽종이 울리면 쓴다.', '한국장'], ['helmet', 'head', '소방 헬멧', '머리에 불이 나도 된다.', '강반장'], ['scholar', 'head', '학사모', '지구 학위 하나.', '노교수'], ['phone', 'bat', '전화기', '받으면 비서실이다.', '권비서'], ['rider', 'head', '배달 헬멧', '식기 전에 도착한다.', '탁배달'],
    ['watch', 'bat', '초시계', '랠리를 잰다.', '류기록'], ['ladle', 'bat', '국자', '부산 앞바다를 뜬다.', '오분식'], ['gat', 'head', '갓', '체면이 먼저다.', '장군수'], ['snow', 'fx', '첫눈', '떨리던 손에서 내린다.', '설하나'],
    ['coco', 'bat', '코코넛', '치면 물소리가 난다.', '말리'], ['cone', 'head', '고깔 모자', '골목 비를 가린다.', '응우옌 안'], ['fur', 'head', '초원 털모자', '말도 부러워한다.', '바트'], ['steam', 'bat', '만두 찜통', '뚜껑은 열지 마시오.', '린 할머니'], ['drum', 'fx', '북소리', '심장이 박자를 친다.', '아리프'], ['lotus', 'fx', '연꽃', '숨을 쉬면 핀다.', '프리야'],
    ['rule', 'bat', '나무 자', '2밀리미터까지 잰다.', '클라라'], ['wrap', 'head', '색 두건', '색이 많을수록 강하다.', '아마라'], ['horn', 'head', '뿔 투구', '바다를 건너온 것.', '올레'], ['tambo', 'bat', '탬버린', '잃은 점수도 박수다.', '페드로'], ['pizza', 'bat', '피자 한 조각', '치즈가 회전을 먹는다.', '마르코'], ['beret', 'head', '화가 모자', '진 경기에도 제목이 있다.', '니나'],
  ].map((a) => loot(...a))),
};
/** 쓰면 생기는 작은 효과. 하나에 하나뿐이고, 박자와 판정 폭은 건드리지 않는다. 앞의 다섯은 경기에(sim.js 의 gear), 뒤의 둘은 경기 밖에 듣는다 */
export const GEAR = {
  lid: { lid: true, tell: '지기 직전 헛친 공 하나를 막는다' }, slipper: { fly: 0.96, tell: '내 공이 조금 빠르다' }, fan: { fly: 1.1, tell: '내 공이 천천히 가서 시간을 번다' }, pan: { soft: 1.15, tell: '빗맞은 공도 세다' }, saucer: { serve: 1.08, tell: '딱 맞은 서브 뒤 공이 느리다' },
  sun: { dues: 1.15, tell: '이기면 회비를 더 받는다' }, bucket: { scout: true, tell: '처음 볼 상대의 버릇이 반쯤 보인다' },
};
export const GOOD_IDS = Object.keys(GOODS);
export const owned = (s, id) => (GOODS[id].when ? !!GOODS[id].when[0](s) : !!s.gym?.got?.includes(`wear:${id}`));
/** 회비로 산다. 모자라거나 이미 있으면 false */
export function buyWear(s, id) { const g = s.gym, d = GOODS[id]; if (!g || !d || d.when || owned(s, id) || g.dues < d.cost) return false; g.dues -= d.cost; g.got = [...(g.got ?? []), `wear:${id}`]; return true; }

// ── 옷감 ────────────────────────────────────────────
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const cream = rgb('#f3ead6'), navy = rgb('#454a6d'), ink = rgb('#3a2540'), deep = rgb('#574274'), moon = rgb('#e9bf62'), teal = rgb('#3f7f86'), BAND = ['#d8434a', '#e9bf62', '#5b8a6b', '#f3ead6', '#5b80b8', '#e093a8'].map(rgb);
const SPOT = [[132, 128, 17], [176, 118, 13], [208, 140, 18], [160, 160, 15], [196, 176, 14], [140, 190, 16], [228, 172, 15], [110, 156, 15], [178, 204, 13], [250, 130, 15], [90, 190, 14], [230, 204, 13]], DOT = [[128, 120], [150, 142], [178, 124], [204, 146], [168, 170], [138, 176], [196, 188], [224, 126], [226, 168], [112, 148], [158, 200], [250, 146], [98, 178], [212, 206]];
/** 무늬 있는 윗옷: 칸 안의 자리에 따라 색이 정해진다 */
export const CLOTH = {
  hanbit: (x, y) => (y % 60 < 9 ? cream : y % 60 < 14 ? moon : teal),
  stripe: (x, y) => (y % 22 < 11 ? cream : navy), rainbow: (x, y) => BAND[Math.floor(y / 11) % 6],
  cow: (x, y) => (SPOT.some(([a, b, r]) => (x - a) ** 2 / 1.3 + (y - b) ** 2 < r * r) ? ink : cream), space: (x, y) => (DOT.some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < 5) ? moon : deep),
};
export const LEGS = { black: rgb('#3a3448'), wine: rgb('#c0404a'), sage: rgb('#5b8a6b'), sky: rgb('#7fa3d0'), white: rgb('#efe6d4'), sun: rgb('#e9bf62') };

// ── 그림 자리. 동작표의 칸마다 [가로, 세로, 크기, 기울기] ─────────
export const HEAD = [[171, 67, 43, 0], [156, 91, 42, 0.06], [172, 104, 43, 0.1], [166, 82, 43, 0.06], [181, 79, 43, 0.03], [162, 144, 43, 0.07], [194, 102, 43, 0.1], [229, 133, 43, 0.42], [122, 103, 43, -0.29], [167, 71, 42, 0], [197, 130, 42, 1.07], [170, 68, 40, 0]];
const FACE = [[170, 71, 29, 0], [155, 94, 29, 0.06], [172, 108, 29, 0.1], [167, 85, 29, 0.06], [183, 83, 29, 0.03], [163, 147, 29, 0.07], [197, 105, 29, 0.1], [229, 134, 29, 0.42], [134, 108, 29, -0.2], [167, 75, 29, 0], [178, 134, 27, 0.75], [170, 48, 31, 0]]; // 사람 가면을 썼을 때
/** 라켓 가운데와 뻗은 쪽. 10은 손이 가려져 없다 */
export const PAD = [[222, 222, 2.58], [234, 158, 0.75], [272, 227, 2.05], [282, 75, 0.9], [113, 57, -0.67], [269, 266, 1.83], [260, 186, 1.0], [322, 138, 0.84], [246, 66, 0.24], [225, 212, 2.26], null, [104, 92, -0.55]];
export const headAt = (n, mask) => (mask ? FACE : HEAD)[n];

const L = '#3a2540';
const blob = (q, c, w, f) => { q.beginPath(); f(q); q.closePath?.(); q.fillStyle = c; q.fill(); if (w) { q.lineWidth = w; q.strokeStyle = L; q.lineJoin = 'round'; q.stroke(); } };
const oval = (q, x, y, a, b, c, w = 0) => blob(q, c, w, (p) => p.ellipse(x, y, a, b, 0, 0, 7)), path = (q, P, c, w = 0) => blob(q, c, w, (p) => P.forEach((v) => p.lineTo(...v)));
const HILT = (q, c = '#c69a6e', from = 12) => path(q, [[-3.5, from], [3.5, from], [4.5, 34], [-4.5, 34]], c, 3);
/** 탁구채. 원점은 채 가운데, 위가 손의 반대쪽 */
export const BATS = {
  pan: (q) => { HILT(q, '#574274'); oval(q, 0, -3, 21, 21, '#454a6d', 3); oval(q, 0, -3, 15.5, 15.5, '#383b59'); oval(q, -1, -3, 11.5, 10, '#f3ead6'); oval(q, 1, -4, 5, 5, '#e9bf62'); },
  scoop: (q) => { HILT(q, '#c69a6e', 8); blob(q, '#c69a6e', 3, (p) => { p.moveTo(-5, 14); p.quadraticCurveTo(-19, 2, -14, -16); p.quadraticCurveTo(0, -30, 14, -16); p.quadraticCurveTo(19, 2, 5, 14); }); oval(q, 0, -10, 9.5, 9, '#f3ead6'); oval(q, -5, -3, 4, 4, '#f3ead6'); },
  slipper: (q) => { blob(q, '#5b80b8', 3, (p) => { p.moveTo(-9, 28); p.quadraticCurveTo(-13, 6, -15, -12); p.quadraticCurveTo(-12, -30, 1, -30); p.quadraticCurveTo(15, -28, 14, -10); p.quadraticCurveTo(10, 8, 10, 28); }); oval(q, 0, 14, 5.5, 8, '#47659a'); path(q, [[-16, -16], [16, -16], [14, 3], [-14, 3]], '#f3ead6', 2.5); path(q, [[-14, -9], [14, -9], [14, -4], [-14, -4]], '#d8434a'); },
  lid: (q) => { HILT(q, '#7d5a52'); oval(q, 0, -3, 21, 21, '#e9bf62', 3); oval(q, 0, -3, 16, 16, '#c79547'); oval(q, 0, -3, 12.5, 12.5, '#e9bf62'); oval(q, 0, -3, 5.5, 5.5, '#3a2540'); },
  fan: (q) => { HILT(q, '#7d5a52', 8); oval(q, 0, -5, 22, 20, '#f3ead6', 3); q.save(); q.translate(0, -5); q.rotate(-0.4); blob(q, '#d8434a', 0, (p) => { p.arc(0, 0, 12, Math.PI, 0); p.arc(6, 0, 6, 0, Math.PI); p.arc(-6, 0, 6, 0, Math.PI, true); }); blob(q, '#5b80b8', 0, (p) => { p.arc(0, 0, 12, 0, Math.PI); p.arc(-6, 0, 6, Math.PI, 0); p.arc(6, 0, 6, Math.PI, 0, true); }); q.restore(); },
  melon: (q) => { HILT(q, '#c69a6e'); oval(q, 0, -3, 22, 22, '#46705a', 3); oval(q, 0, -3, 17.5, 17.5, '#f3ead6'); oval(q, 0, -3, 15, 15, '#d8434a'); for (const [x, y] of [[-7, -8], [4, -11], [8, -1], [-3, 1], [-8, 4], [4, 7]]) oval(q, x, y, 2, 2.6, '#241a2e'); },
  bun: (q) => { path(q, [[-3, 12], [-13, 31], [0, 26], [13, 31], [3, 12]], '#c79547', 3); oval(q, 0, -6, 15, 22, '#c69a6e', 3); oval(q, 0, -5, 10, 15, '#e08a52'); for (const y of [-6, 1, 8]) path(q, [[-8, y], [0, y + 4], [8, y], [8, y + 2.5], [0, y + 6.5], [-8, y + 2.5]], '#7d5a52'); oval(q, -5, -16, 2.6, 2.6, '#241a2e'); oval(q, 5, -16, 2.6, 2.6, '#241a2e'); },
  saucer: (q) => { HILT(q, '#74738a', 6); oval(q, 0, -9, 12, 13, '#7fa088', 3); oval(q, 0, 0, 25, 10.5, '#8d8c9c', 3); oval(q, 0, -2, 19, 5, '#d8cdbd'); for (const x of [-16, 0, 16]) oval(q, x, 4, 3.2, 3, '#e9bf62'); },
};
/** 상대에게 받은 것. 제미나이 그림 한 장(flat/wear.png)에서 떼어 쓴다. [원점에서 왼쪽 위까지 x, y, 도트 하나의 크기] */
let gifts = null; export const setGifts = (i) => { gifts = i; };
const PUT = {};
const gift = (id) => (q) => { if (!gifts) return; const [x, y, w, h] = AT[id], [a, b, k] = PUT[id]; q.imageSmoothingEnabled = false; q.drawImage(gifts, x, y, w, h, a * k, b * k, w * k, h * k); q.imageSmoothingEnabled = true; };
for (const id of ['fish', 'clip', 'calc', 'phone', 'watch', 'ladle', 'coco', 'steam', 'rule', 'pizza', 'tambo']) if (AT[id]) { const [, , w, h] = AT[id], k = 62 / h; PUT[id] = [-w / 2, -28 / k, k]; BATS[id] = gift(id); }
const inks = new Map();
/** 받은 것 하나를 원래 점 크기로 그린다. x, y: 한가운데. got 이 거짓이면 그림자만 보인다. docs/career-design.md 22절 */
export function present(q, id, x, y, got = true) {
  const g = GOODS[id], a = q.globalAlpha; if (g.kind === 'fx') { flare(q, id, x, y, 0.5, got ? 1 : 0.4); q.globalAlpha = a; return; }
  let c = inks.get(`${id}${got}`); if (!c) { if (AT[id] && !gifts) return; const [sx, sy, w, h] = AT[id] ?? [0, 0, 32, 30]; c = document.createElement('canvas'); c.width = w; c.height = h; const p = c.getContext('2d'); if (AT[id]) p.drawImage(gifts, sx, sy, w, h, 0, 0, w, h); else { const T = [[6, 1], [12, 1], [14, 4], [18, 4], [20, 1], [26, 1], [31, 9], [26, 14], [25, 12], [25, 29], [7, 29], [7, 12], [6, 14], [1, 9]], at = (X, Y) => { let k = false; for (let i = 0, j = T.length - 1; i < T.length; j = i++) if ((T[i][1] > Y) !== (T[j][1] > Y) && X < (T[j][0] - T[i][0]) * (Y - T[i][1]) / (T[j][1] - T[i][1]) + T[i][0]) k = !k; return k; }; for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (at(X + 0.5, Y + 0.5)) { const e = !at(X - 0.5, Y + 0.5) || !at(X + 1.5, Y + 0.5) || !at(X + 0.5, Y - 0.5) || !at(X + 0.5, Y + 1.5); p.fillStyle = e ? L : `rgb(${CLOTH[id](X * 4, Y * 4 + 20).join(',')})`; p.fillRect(X, Y, 1, 1); } }
    if (!got) { p.globalCompositeOperation = 'source-in'; p.fillStyle = '#8f7c97'; p.fillRect(0, 0, w, h); } inks.set(`${id}${got}`, c); }
  q.imageSmoothingEnabled = false; q.drawImage(c, Math.round((x - c.width / 4) * 2) / 2, Math.round((y - c.height / 4) * 2) / 2, c.width / 2, c.height / 2); q.imageSmoothingEnabled = true;
}
let duck = null; 
/** 창고의 오리(Tiny Treats, CC0)를 게임 색으로 */
export const setDuck = (i) => { duck = document.createElement('canvas'); duck.width = i.width; duck.height = i.height; const g = duck.getContext('2d'); g.drawImage(i, 0, 0); const im = g.getImageData(0, 0, i.width, i.height), d = im.data; for (let k = 0; k < d.length; k += 4) if (d[k + 3]) { const r = d[k], l = r + d[k + 1] + d[k + 2]; d.set(l < 200 ? rgb(L) : r > 150 && d[k + 1] < 110 ? rgb('#d8434a') : l > 520 ? rgb('#f4d38e') : l > 380 ? rgb('#e9bf62') : rgb('#c79547'), k); d[k + 3] = 255; } g.putImageData(im, 0, 0); };
/** 머리에 쓰는 것. 원점은 외계인 머리 가운데, 반지름 43 */
export const HATS = {
  bucket: (q) => { blob(q, '#7fa088', 4, (p) => { p.moveTo(-31, -14); p.quadraticCurveTo(-30, -48, -20, -50); p.lineTo(20, -50); p.quadraticCurveTo(30, -48, 31, -14); }); path(q, [[-31, -26], [31, -26], [32, -18], [-32, -18]], '#46705a'); path(q, [[-31, -19], [31, -19], [52, -3], [-52, -3]], '#7fa088', 4); },
  beanie: (q) => { blob(q, '#d8434a', 4, (p) => { p.moveTo(-41, -12); p.quadraticCurveTo(-38, -52, 0, -53); p.quadraticCurveTo(38, -52, 41, -12); }); for (const x of [-20, 0, 20]) path(q, [[x - 3, -48 + Math.abs(x) * 0.3], [x + 3, -48 + Math.abs(x) * 0.3], [x * 1.2 + 3, -22], [x * 1.2 - 3, -22]], '#a8364a'); path(q, [[-45, -23], [45, -23], [46, -6], [-46, -6]], '#f3ead6', 4); oval(q, 0, -56, 11, 9, '#f3ead6', 4); },
  straw: (q) => { oval(q, 0, -13, 66, 13, '#c69a6e', 4); blob(q, '#e9bf62', 4, (p) => { p.moveTo(-32, -15); p.quadraticCurveTo(-32, -52, 0, -53); p.quadraticCurveTo(32, -52, 32, -15); }); path(q, [[-33, -27], [33, -27], [33, -17], [-33, -17]], '#d8434a'); oval(q, 0, -9, 60, 5.5, '#e9bf62'); },
  phones: (q) => { q.lineCap = 'round'; for (const [w, c] of [[15, L], [8, '#5b80b8']]) { q.beginPath(); q.arc(0, 0, 48, Math.PI, 0); q.lineWidth = w; q.strokeStyle = c; q.stroke(); } for (const s of [-1, 1]) { oval(q, s * 47, 6, 12, 18, '#5b80b8', 4); oval(q, s * 49, 6, 6, 11, '#f3ead6'); } },
  crown: (q) => { path(q, [[-34, -20], [-40, -58], [-20, -42], [0, -66], [20, -42], [40, -58], [34, -20]], '#e9bf62', 4); path(q, [[-34, -31], [34, -31], [34, -21], [-34, -21]], '#c79547'); for (const [x, c] of [[-19, '#5b80b8'], [0, '#d8434a'], [19, '#5b80b8']]) oval(q, x, -27, 4.5, 4.5, c); },
  duck: (q) => { if (!duck) return; q.imageSmoothingEnabled = false; q.drawImage(duck, -22, -71, 44, 46); q.imageSmoothingEnabled = true; },
};
for (const [id, drop] of Object.entries({ tie: 22, cap: 0, helmet: -3, scholar: -2, rider: 12, gat: -2, cone: -4, fur: 14, horn: -8, beret: -14, wrap: 18 })) if (AT[id]) { const [, , w, h] = AT[id], k = ['cone', 'scholar', 'cap', 'helmet', 'gat', 'wrap'].includes(id) ? 2.45 : 2.7; PUT[id] = [-w / 2, drop / k - h, k]; HATS[id] = gift(id); }
export function feelers(q) { for (const s of [-1, 1]) { path(q, [[s * 13, -30], [s * 20, -32], [s * 31, -58], [s * 26, -60]], '#7fa088', 4); oval(q, s * 31, -64, 8.5, 8.5, '#f2b189', 4); } }
/** 한 칸에 모자, 더듬이, 탁구채를 얹는다 */
export function dress(q, n, { band, rubber, face }) {
  const [hx, hy, R, a] = headAt(n, face), put = (x, y, a, k, f) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(k, k); f(q); q.restore(); };
  if (face) { q.globalCompositeOperation = 'destination-over'; put(hx, hy, a, n === 11 ? 0.68 : R / 40, feelers); q.globalCompositeOperation = 'source-over'; }
  if (HATS[band]) put(hx, hy, a, R / 43, HATS[band]);
  if (BATS[rubber] && PAD[n]) { const [x, y, b] = PAD[n]; put(x, y, b, 1.12, BATS[rubber]); }
}

// ── 기술 효과. 맞은 자리의 조각, 공의 꼬리, 결정타의 큰 그림 하나. 조각 수와 시간은 그대로다 ───────
const C = { pink: '#e093a8', cream: '#f3ead6', yellow: '#e9bf62', sun: '#f4d38e', blue: '#5b80b8', ice: '#a9c4e6', red: '#d8434a', orange: '#e08a52', sage: '#7fa088', lime: '#b9e08a' };
export const FX = {
  petal: { c: [C.pink, C.cream, C.pink], big: 0, sway: 1 }, star: { c: [C.yellow, C.cream, C.sun], big: 1 }, bolt: { c: [C.sun, C.cream, C.yellow], big: 2 }, water: { c: [C.ice, C.cream, C.blue], big: 3 }, fire: { c: [C.orange, C.yellow, C.red], big: 4 }, ufo: { c: [C.lime, C.sage, C.cream], big: 5 },
  snow: { c: [C.cream, C.ice, C.cream], big: 1, sway: 1 }, drum: { c: [C.orange, C.cream, C.red], big: 5 }, lotus: { c: [C.pink, C.sun, C.lime], big: 0, sway: 1 },
};
let sheet = null; const tint = new Map(); export const setSheet = (i) => { sheet = i; tint.clear(); };
/** 결정타와 옷장 그림. 창고의 CC0 입자 그림(Kenney)을 두 색 도트로 굳힌 것 */
export function flare(q, id, x, y, k, alpha = 1) {
  const f = FX[id]; if (!f || !sheet) return; let c = tint.get(id); if (!c) { c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d'); g.drawImage(sheet, f.big * 40, 0, 40, 40, 0, 0, 40, 40); const im = g.getImageData(0, 0, 40, 40), d = im.data, A = rgb(f.c[0]), B = rgb(f.c[1]); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d.set(d[i] > 200 ? B : A, i); d[i + 3] = 255; } g.putImageData(im, 0, 0); tint.set(id, c); }
  const s = Math.round(20 * k) * 2; q.globalAlpha = alpha; q.imageSmoothingEnabled = false; q.drawImage(c, Math.round(x - s / 2), Math.round(y - s / 2), s, s); q.imageSmoothingEnabled = true; q.globalAlpha = 1;
}
const D = { // 점 하나는 반 칸
  petal: ['.11.', '1112', '.12.'], star: ['..1..', '..1..', '11211', '..1..', '..1..'], bolt: ['..11', '.11.', '1111', '.11.', '11..'], water: ['.1.', '111', '121', '.1.'], fire: ['..1.', '.11.', '1121', '1221', '.11.'], ufo: ['.11.', '1..1', '1..1', '.11.'],
  snow: ['1.1.1', '.121.', '12221', '.121.', '1.1.1'], drum: ['.111.', '1...1', '1.2.1', '1...1', '.111.'], lotus: ['..1..', '1.1.1', '11211', '.111.'],
};
/** 조각 하나. s: 1이 보통 크기 */
export function bit(q, id, x, y, s, i = 0) {
  const m = D[id], cs = FX[id].c, u = s > 1.6 ? 1 : 0.5, X = Math.round((x - m[0].length * u / 2) * 2) / 2, Y = Math.round((y - m.length * u / 2) * 2) / 2;
  m.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] !== '.') { q.fillStyle = r[k] === '1' ? cs[i % 2 ? 2 : 0] : cs[1]; q.fillRect(X + k * u, Y + j * u, u, u); } });
}
/** 내가 친 공의 꼬리. pts: [x, y, 크기] 오래된 것부터. 드라이브는 굵게, 커트는 흔들리며 */
export function tail(q, id, pts, kind, hot) {
  const n = pts.length, cs = FX[id].c; pts.forEach(([x, y, f], i) => {
    const [a, b] = pts[i - 1] ?? [x, y], k = (i + 1) / n, w = Math.max(0.5, Math.round(k * (hot || kind === 'drive' ? 5 : 3) * f) / 2), s = kind === 'cut' || FX[id].sway ? Math.sin(i * 1.9) * 2 : 0;
    q.fillStyle = cs[i % 3]; for (let j = 0; j < 3; j++) q.fillRect(Math.round((a + (x - a) * j / 3 - w / 2 + s) * 2) / 2, Math.round((b + (y - b) * j / 3 - w / 2) * 2) / 2, w, w); if (i % 2 === 0 && i < n - 1) bit(q, id, x + (i % 4 ? 3 : -3), y + s, hot || i > n / 2 ? 1.7 : 1, i);
  });
}
