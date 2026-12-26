// 커리어의 화면: 상대 고르기, 순위표, 대회, 라켓과 수, 수첩, 길, 결과. 규칙은 career.js, 그리는 도구는 main.js 가 X 로 넘긴다. docs/career-design.md 9절
import * as CR from './career.js?v=25';
import { DIVS, FOES, HABITS, matchFor, TYPES } from './foes.js?v=25';
import { HANDS } from './hands.js?v=25';
import { LADDER } from './flow.js?v=25';
import { ball as celBall, tri as celTri, TOON } from './toon.js?v=25';

const RED = '#ff8f78'; // 남색 판 위에서 읽히는 붉은 글자
const JOSA = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
export const lookOf = (id) => (TOON.on ? id : FOES[id]?.look ?? id); // 카툰 화면은 사람마다 제 그림이 있다
export function makeSeason(X) {
  const { save, store, go, btn, push, text, textW, rect, board, gold, big, bust, drawFigure, handIcon, ballIcon, racketIcon, RACKET, sfx } = X;
  const Cn = () => save.career, slots = () => Math.min(3, 1 + save.hung.length), rackets = () => ['minku', ...save.hung.filter((r) => RACKET[r])];
  let sel = null, since = 0, tuck = false, face = null, home = 'pick', rows0 = 0, toast = null;
  const V = () => X.view();
  /** 뒤를 어둡게 깔고 제목을 쓴다 */
  function head(title, right = '', k = 2) { X.back(); const v = V(), y = Math.max(8, v.oy - 4); gold(title, v.ox - 86, y, k); if (right) text(v.q, right, v.ox + 86, y + 10, { font: 'b', align: 1, color: 'y' }); return { ...v, y: y + 28 }; }
  const line = (q, s, x, y, w, color = 'c') => { text(q, s, x, y, { font: 's', color }); return w; };
  const dot = (q, x, y, c) => { if (TOON.on) { celBall(q, x + 3, y + 3, 2.5, X.col(c)); return; } rect(q, x, y, 6, 6, 'k'); rect(q, x + 1, y + 1, 4, 4, c); };
  const typeTag = (q, f, x, y) => { const T = TYPES[f.type]; dot(q, x, y + 3, T.c); text(q, T.name, x + 9, y, { font: 's' }); return 9 + textW(T.name, 's'); };
  /** 기세: 위로 두 칸, 아래로 두 칸 */
  const arrow = (q, x, y, f) => { if (!f) return; if (TOON.on) { celTri(q, x, y + 3, 3, f > 0, f > 0 ? '#5fd6a4' : RED); return; } for (let i = 0; i < 4; i++) rect(q, x - i, f > 0 ? y + i : y + 6 - i, i * 2 + 1, 1, f > 0 ? 'M' : 'r'); };
  const frame = (q, x, y, w, h, c = '#ffd65a') => { for (const [a, b, W, H] of [[0, 0, w, 1], [0, h - 1, w, 1], [0, 0, 1, h], [w - 1, 0, 1, h]]) rect(q, x + a, y + b, W, H, c); };
  const met = (id) => !!Cn()?.book[id];
  const habit = (f) => (f.rival ? '' : !met(f.id) ? '버릇: 미확인' : f.habits.length ? `버릇: ${HABITS[f.habits[0]].name}` : '버릇: 없다. 기본기다');
  const say = (s) => { toast = { s, t: V().now }; };
  const tip = ({ q, ox, H }) => { if (!toast || V().now - toast.t > 2) return; const w = textW(toast.s, 's') + 14; board(q, ox - w / 2, H - 66, w, 17, 'dark'); text(q, toast.s, ox, H - 62, { font: 's', align: 0.5 }); };

  // ── 경기 시작 ──
  function play(id, kind, quick = false) {
    const C = Cn(), f = FOES[id], deep = kind === 'cup' && C.cup.i === 2, k = matchFor(f, { form: kind === 'league' ? CR.formOf(C.season, id) : 0, deep });
    X.start(k.rival, { foe: f, kind, deep, quick, look: (TOON.on ? id : k.look) ?? undefined, tune: k.tune, base: RACKET[save.racket].base, hands: save.slot.slice(0, slots()), place: 'gym', score: kind === 'spar' ? null : C.cur?.score ?? null, first: !met(id), ...(kind === 'show' ? { to: 3, cap: 4 } : {}), ...(kind === 'spar' ? { spar: true } : {}) });
  }
  const resume = () => { const C = Cn(); play(C.cur.id, C.phase === 'cup' ? 'cup' : 'league', true); };
  function reopen() { const C = Cn(); CR.openSeason(C, C.phase === 'miss'); store(); open('table'); }
  function open(id) { sel = null; since = V().now; if (id === 'table') { tuck = false; rows0 = Cn().season.r; sfx.chalk(); } if (id === 'kit') home = X.screen() === 'cup' ? 'cup' : 'pick'; X.show(id); }

  /** 경기를 적는다. main.js 의 settle 이 부른다. 돌려주는 것은 회비 계산에 쓸 값 */
  function settle(win, score) {
    const C = Cn(), M = X.mode(), id = M.foe.id, f = M.foe; M.fresh = !met(id); const first = CR.note(C, id, win); M.got = [];
    if (win && first && f.gives && (M.kind !== 'league' || f.cast) && (M.kind !== 'cup' || f.rival) && !save.kit.includes(f.gives)) { save.kit.push(f.gives); M.got.push(f.gives); if (save.slot.length < slots()) save.slot.push(f.gives); }
    if (M.kind === 'league') { M.move = CR.record(C, win); if (C.phase === 'cup' && C.season.end === 1 && !save.firsts.includes('top')) save.firsts.push('top'); return { kind: 'league' }; }
    if (M.kind === 'cup') {
      M.round = C.cup.i; M.end = CR.recordCup(C, win); M.balls = C.cup.balls; if (M.end !== 'champ') return { kind: 'night' };
      const again = save.hung.includes(id); if (!again) save.hung.push(id); if (C.cup.balls === C.cup.all && !save.firsts.includes('clean')) save.firsts.push('clean'); M.guest = again ? null : id; if (again) CR.promote(C); return { kind: 'night', clear: true, firstClear: !again };
    }
    const b = save.showBest; if (!b || score[0] > b[0]) save.showBest = score; CR.promote(C); return { kind: 'ladder', first: true };
  }

  // ── 상대 고르기 ──
  function card(v, id, y, h, on) {
    const { q, ox } = v, C = Cn(), S = C.season, f = FOES[id], T = TYPES[f.type], x = ox - 86, R = S.rows[id], gift = f.gives && f.cast && !save.kit.includes(f.gives), form = CR.formOf(S, id);
    push({ id: `f_${id}`, x, y, w: 172, h, go: () => { sel = id; } }); board(q, x, y, 172, h, on ? 'card' : 'dark'); if (on) frame(q, x, y, 172, h);
    bust(lookOf(id), x + 5, y + 5, 38, h - 11, f.c, on ? { anim: 'ready', f: Math.floor(v.now * 3) % 2 } : {});
    const X0 = x + 50; text(q, f.name, X0, y + 6, { font: 'b' }); text(q, f.team, X0 + textW(f.name, 'b') + 6, y + 7, { font: 's', color: 'l' }); text(q, S.r ? `${CR.rank(S).indexOf(id) + 1}위 ${R.w}승 ${R.l}패` : '', x + 166, y + 7, { font: 's', align: 1, color: 'l' });
    const w = typeTag(q, f, X0, y + 23); if (form) { arrow(q, X0 + w + 13, y + 25, form); text(q, form > 0 ? '물올랐다' : '지쳤다', X0 + w + 20, y + 23, { font: 's', color: form > 0 ? 'M' : RED }); }
    text(q, habit(f), X0, y + 37, { font: 's', color: met(id) ? 'c' : 'l' });
    if (gift) { handIcon(f.gives, X0, y + 52, 'y'); text(q, `이기면 「${HANDS[f.gives].name}」`, X0 + 13, y + 51, { font: 's', color: 'y' }); } else text(q, `“${f.line}”`, X0, y + 51, { font: 's', color: 'l' });
  }
  /** 라켓과 끼운 수 한 줄. 누르면 고르는 화면 */
  function gearRow(v, y) {
    const { q, ox } = v; if (!save.kit.length && rackets().length < 2) return; push({ id: 'kit', x: ox - 86, y, w: 172, h: 24, go: () => open('kit') }); board(q, ox - 86, y, 172, 24, 'dark'); racketIcon(ox - 74, y + 8, RACKET[save.racket].c, true, 0.55); let x = ox - 60;
    for (let i = 0; i < slots(); i++) { const id = save.slot[i]; rect(q, x, y + 4, 15, 15, 'k'); rect(q, x + 1, y + 5, 13, 13, id ? '#3d456b' : '#1a1c33'); if (id) handIcon(id, x + 3, y + 7, 'y'); x += 18; } const one = save.slot[0]; text(q, one ? (save.slot.length > 1 ? '수 둘을 끼웠다' : HANDS[one].name) : '빈 칸. 수를 끼운다', x + 3, y + 7, { font: 's' }); text(q, '바꾼다', ox + 80, y + 7, { font: 's', align: 1, color: 'y' });
  }
  function pick() {
    const C = Cn(), S = C.season; if (C.phase !== 'league') return X.toGym(); const v = head(`${S.r + 1}R 상대`, `${DIVS[C.div].name} ${S.r + 1}/${S.rounds}`), { q, ox, H, y } = v; if (sel && !S.offer.includes(sel)) sel = null; if (S.offer.length === 1) sel = S.offer[0];
    text(q, S.offer.length < 2 ? '마지막 한 사람이 남았다' : S.r === 0 && C.no === 1 ? '한 사람을 고른다. 남은 사람은 다음에' : S.rounds - S.r <= 2 ? '4위 안이면 구청장배에 나간다' : '누구와 먼저 칠까', ox - 86, y + 2, { font: 's', color: 'l' });
    const h = H > 370 ? 78 : 70; S.offer.forEach((id, i) => card(v, id, y + 18 + i * (h + 5), h, sel === id)); const Y = y + 18 + S.offer.length * (h + 5);
    if (sel) { board(q, ox - 86, Y, 172, 34, 'dark', { plain: true }); TYPES[FOES[sel].type].rule.forEach((t, i) => text(q, t, ox, Y + 5 + i * 13, { font: 's', align: 0.5, color: i ? 'y' : 'c' })); }
    if (Y + 64 < H - 50) gearRow(v, Y + 39); else gearRow(v, sel ? Y + 36 : Y + 4);
    if (sel) btn('go', ox - 86, H - 44, 112, 34, `${JOSA(FOES[sel].name, '과', '와')} 친다`, () => go(() => { CR.choose(C, sel); store(); play(sel, 'league'); }), { main: true }); else { board(q, ox - 86, H - 40, 112, 26, 'dark', { plain: true }); text(q, '위에서 고른다', ox - 30, H - 32, { font: 's', align: 0.5, color: 'l' }); }
    btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 순위표 ──
  function rows(v, y, h, list, order, was, k) {
    const { q, ox } = v, C = Cn(), S = C.season, gap = 13, at = (i) => y + i * h + (i >= CR.CUT ? gap : 0);
    const cy = at(CR.CUT) - gap + 2; for (let x = ox - 86; x < ox + 86; x += 6) rect(q, x, cy + 4, 3, 1, 'r'); const t = `여기까지 ${DIVS[C.div].cup}`, tw = textW(t, 's') + 10; board(q, ox - tw / 2, cy - 2, tw, 13, 'dark', { plain: true }); text(q, t, ox, cy, { font: 's', align: 0.5, color: RED });
    for (const id of [...list].sort((a, b) => (a === 'me') - (b === 'me'))) {
      const me = id === 'me', f = me ? null : FOES[id], i = order.indexOf(id), a = at(was.indexOf(id)), Y = a + (at(i) - a) * k, R = S.rows[id]; board(q, ox - 86, Y, 172, h - 1, me ? 'red' : 'dark', { plain: !me });
      const T = Y + Math.round((h - 12) / 2); text(q, `${k > 0.5 ? i + 1 : was.indexOf(id) + 1}`, ox - 76, T, { font: 'b', align: 0.5, color: me ? 'c' : i < CR.CUT ? 'y' : 'l' }); if (me) racketIcon(ox - 62, T + 4, RACKET[save.racket].c, true, 0.45); else dot(q, ox - 65, T + 3, f.c);
      text(q, me ? '도민구' : f.name, ox - 52, T, { font: 'b' }); text(q, me ? '새마을' : f.team, ox - 10, T + 1, { font: 's', color: me ? '#ffe3b0' : 'l' }); if (S.r) text(q, `${R.w}승 ${R.l}패`, ox + 68, T + 1, { font: 's', align: 1 }); if (S.r) arrow(q, ox + 77, T + 3, CR.formOf(S, id));
    }
  }
  function table() {
    const C = Cn(), S = C.season, D = DIVS[C.div], v = head(D.name, S.r ? (S.r >= S.rounds ? '끝' : `${S.r}R 끝`) : S.short ? '다섯 판' : '일곱 판'), { q, ox, H, y, now } = v, order = CR.rank(S), was = S.old && S.r ? S.old : order, t = now - since, n = order.length;
    const h = Math.min(23, Math.floor((H - 50 - 34 - 13 - y - 4) / n)), k = was === order ? 1 : Math.min(1, Math.max(0, (t - 0.5) / 0.45)), e = 1 - (1 - k) ** 3; if (k > 0 && !tuck && was !== order) { tuck = true; if (was.indexOf('me') !== order.indexOf('me')) (order.indexOf('me') < was.indexOf('me') ? sfx.win : sfx.whiff)(); }
    rows(v, y + 4, h, order, order, was, e); const Y = y + 4 + n * h + 13 + 4, me = order.indexOf('me') + 1;
    const L = !S.r ? [C.no === 1 ? '도민구, 맨 아랫줄에서 시작.' : '새 시즌. 모두 0승 0패다.', S.short ? '졌던 사람과 새 얼굴이 섞였다.' : '한 사람과 한 판씩, 일곱 판.'] : S.r >= S.rounds ? [`${me}위로 마쳤다.`, me <= CR.CUT ? `${D.cup}에 나간다. 공 ${C.cup?.all ?? 1}개.` : '네 자리 안에 못 들었다.'] : CR.news(S);
    L.forEach((s, i) => text(q, s, ox - 82, Y + 2 + i * 14, { font: 's', color: i ? 'l' : 'c' }));
    const nx = X.next(); const hub = nx.run === X.toGym; btn('next', ox - 86, H - 44, hub ? 172 : 112, 34, nx.label, nx.run, { main: true }); if (!hub) btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 대회 ──
  function cup() {
    const C = Cn(), K = C.cup; if (C.phase !== 'cup') return X.toGym(); const D = DIVS[C.div], ids = CR.cupFoes(C.div), v = head(D.cup, ''), { q, ox, H, y, now } = v; for (let i = 0; i < K.all; i++) ballIcon(ox + 80 - i * 15, y - 14, i < K.balls, 1.25);
    text(q, `지면 공 하나. ${K.balls === 1 ? '하나 남았다' : `${K.balls}개 남았다`}`, ox - 86, y + 2, { font: 's', color: 'l' }); if (K.more) text(q, '재도전 공 +1', ox + 86, y + 2, { font: 's', align: 1, color: 'M' });
    const h = Math.min(64, Math.floor((H - 50 - 28 - y - 18) / 3)) - 4, foe = FOES[ids[K.i]];
    [2, 1, 0].forEach((i, j) => {
      const f = FOES[ids[i]], Y = y + 18 + j * (h + 4), on = i === K.i, done = i < K.i, hid = i === 1 && K.i < 1 && !met(f.id), x = ox - 86; board(q, x, Y, 172, h, on ? 'card' : 'dark', { plain: !on }); if (on) frame(q, x, Y, 172, h);
      bust(lookOf(f.id), x + 5, Y + 4, 34, h - 9, hid ? 'g' : f.c, { ink: hid, face: done ? 'down' : null, ...(on ? { anim: 'ready', f: Math.floor(now * 3) % 2 } : {}) }); const X0 = x + 46; text(q, CR.ROUNDS[i], X0, Y + 5, { font: 's', color: i === 2 ? 'y' : 'l' }); text(q, hid ? '시에서 온 초청 선수' : f.name, X0 + 26, Y + 4, { font: 'b', color: done ? 'l' : 'c' });
      if (done) { text(q, '이겼다', x + 166, Y + 5, { font: 's', align: 1, color: 'M' }); } else if (!hid) { const w = typeTag(q, f, X0, Y + 19); text(q, i === 2 ? '지난 우승자. 진심이다' : i ? '시 대표' : '초청 선수', X0 + w + 6, Y + 19, { font: 's', color: i === 2 ? RED : 'l' }); }
      if (!hid && h > 42) text(q, done ? `“${f.win}”` : `“${f.line}”`, X0, Y + 33, { font: 's', color: 'l' }); else if (hid && h > 42) text(q, '아직 얼굴을 모른다', X0, Y + 20, { font: 's', color: 'l' });
    });
    gearRow(v, y + 18 + 3 * (h + 4) + 1); btn('go', ox - 86, H - 44, 112, 34, `${CR.ROUNDS[K.i]}: ${foe.name}`, () => go(() => { CR.beginCup(C); store(); play(C.cur.id, 'cup'); }), { main: true }); btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 라켓과 수 ──
  function kit() {
    const v = head('라켓과 수'), { q, ox, H, y } = v, R = rackets(); let Y = y + 4;
    R.forEach((id, i) => { const w = R.length > 2 ? 56 : 84, x = ox - 86 + i * (w + 3), on = save.racket === id; push({ id: `r_${id}`, x, y: Y, w, h: 30, go: () => { save.racket = id; store(); } }); board(q, x, Y, w, 30, on ? 'card' : 'dark'); if (on) frame(q, x, Y, w, 30); racketIcon(x + 14, Y + 12, RACKET[id].c, true, 0.75); text(q, RACKET[id].name.split('의')[0], x + 27, Y + 9, { font: 'b', color: on ? 'y' : 'c' }); }); if (R.length < 2) text(q, '대회에서 이기면 라켓이 는다', ox + 4, Y + 10, { font: 's', color: 'l', align: 0 });
    Y += 34; if (R.length > 1) { text(q, RACKET[save.racket].say.join(' '), ox - 84, Y, { font: 's' }); Y += 16; }
    text(q, '수', ox - 86, Y + 3, { font: 'b', color: 'y' }); text(q, `${save.slot.length}/${slots()}칸`, ox - 70, Y + 4, { font: 's' }); text(q, '이긴 사람의 수를 베껴 끼운다', ox + 86, Y + 4, { font: 's', align: 1, color: 'l' }); Y += 19;
    const h = Math.min(48, Math.floor((H - 50 - Y) / Math.max(1, save.kit.length))); if (!save.kit.length) { board(q, ox - 86, Y, 172, 34, 'dark', { plain: true }); text(q, '아직 베낀 수가 없다', ox, Y + 11, { font: 's', align: 0.5, color: 'l' }); }
    save.kit.forEach((id, i) => { const D = HANDS[id], on = save.slot.includes(id); push({ id: `h_${id}`, x: ox - 86, y: Y, w: 172, h, go: () => { if (on) save.slot = save.slot.filter((k) => k !== id); else if (save.slot.length < slots()) save.slot.push(id); else if (slots() === 1) save.slot = [id]; else { say('칸이 찼다. 하나를 먼저 뺀다'); sfx.whiff(); } store(); } }); board(q, ox - 86, Y, 172, h - 2, on ? 'card' : 'dark'); if (on) frame(q, ox - 86, Y, 172, h - 2); handIcon(id, ox - 79, Y + 13, on ? 'y' : 'l', 2);
      text(q, D.name, ox - 52, Y + 4, { font: 'b', color: on ? 'y' : 'c' }); text(q, on ? '끼웠다' : '끼운다', ox + 80, Y + 5, { font: 's', align: 1, color: on ? 'M' : 'l' }); text(q, D.plus, ox - 52, Y + 19, { font: 's', color: 'M' }); text(q, D.minus, ox - 52, Y + 32, { font: 's', color: RED }); Y += h; });
    tip(v); btn('back', ox - 50, H - 44, 100, 34, '다 됐다', () => { const C = Cn(); if (C?.phase === home || (home === 'pick' && C?.phase === 'league')) X.show(home); else X.toGym(); }, { main: true });
  }

  // ── 수첩 ──
  const PAGE = ['lee', 'byeol', 'bae', 'eunha', 'jihun', 'yuseong', 'malja', 'jo', 'gyesan', 'han', ...LADDER];
  function full() { const C = Cn(), b = C?.book ?? {}, a = PAGE.filter((id) => b[id]?.w).length + save.tech.length + save.kit.length + save.hung.length, n = PAGE.length + 4 + 12 + 5; return Math.floor(a / n * 100); }
  /** 주인공이 사람마다 적은 관찰 한 줄 */
  const SEEN = { lee: '점심마다 온다. 급여와 무관.', byeol: '이기고 사과함. 순서가 반대.', bae: '생선과 공을 같은 손으로 뒤집음.', eunha: '가르치면서 배움. 구조 불명.', jihun: '2군이라고 먼저 밝힘. 이유 불명.', yuseong: '기다리는 것도 공격. 기록함.', malja: '같은 일을 삼십 년. 이유 조사 중.', jo: '상사의 복수. 지시는 없었음.', gyesan: '계산이 틀리면 웃음. 재확인.', han: '늘 보고하는 지구인. 동업자인가.', sunja: '분류 불가. 칸을 새로 만듦.', haneul: '약속 미이행 상태. 전부 내 책임.', docheol: '커피를 식기 전에 마시라 함.', yuna: '나를 3%로 봄. 정확함.', xeno: '가장 강한 지구인. 벽을 안다.' };
  function book() {
    const C = Cn(), v = head('수첩', `조사 진척 ${full()}%`), { q, ox, H, y, now } = v, tabs = [['상대', null], ['기술', () => X.show('note')], ['라켓과 수', () => open('kit')]]; let x = ox - 86; tabs.forEach(([s, run], i) => { const w = [50, 50, 70][i]; push({ id: `t${i}`, x, y: y + 2, w, h: 20, go: run ?? (() => {}) }); board(q, x, y + 2, w, 19, i ? 'dark' : 'red', { plain: true }); text(q, s, x + w / 2, y + 6, { font: 'b', align: 0.5, color: i ? 'l' : 'c' }); x += w + 1; });
    face ??= PAGE.find((id) => met(id)) ?? 'sunja'; const cw = 34.4, ch = Math.min(42, Math.floor((H - 50 - 100 - y - 28) / 3)); PAGE.forEach((id, i) => { const X0 = ox - 86 + (i % 5) * cw, Y = y + 26 + Math.floor(i / 5) * (ch + 2), k = met(id) || (id === 'sunja' && save.wins.sunja), f = FOES[id]; push({ id: `p_${id}`, x: X0, y: Y, w: cw - 2, h: ch, go: () => { face = id; } }); bust(lookOf(id), X0, Y, cw - 2, ch, k ? f.c : 'n', { ink: !k }); if (face === id) frame(q, X0, Y, cw - 2, ch); if (C?.book[id]?.w) { rect(q, X0 + cw - 14, Y + ch - 13, 12, 12, 'k'); rect(q, X0 + cw - 13, Y + ch - 12, 10, 10, 'r'); text(q, '승', X0 + cw - 8, Y + ch - 12, { font: 's', align: 0.5 }); } });
    const Y = y + 26 + 3 * (ch + 2) + 2, f = FOES[face], k = met(face) || (face === 'sunja' && save.wins.sunja), b = C?.book[face]; board(q, ox - 86, Y, 172, 93, 'card'); if (!k) { text(q, '아직 못 만난 상대', ox, Y + 26, { font: 'b', align: 0.5, color: 'l' }); text(q, f.rival ? '더 높은 곳에 있다' : f.guest ? '대회에 초청받아 온다' : f.bench ? '다음 시즌에 올라온다' : '구 리그에서 만난다', ox, Y + 42, { font: 's', align: 0.5, color: 'l' }); } else {
      const no = `표본 ${String(PAGE.indexOf(face) + 1).padStart(2, '0')} ${f.name}`; text(q, no, ox - 80, Y + 6, { font: 'b' }); text(q, f.team, ox - 74 + textW(no, 'b'), Y + 7, { font: 's', color: 'l' }); if (b) text(q, `${b.w}승 ${b.l}패`, ox + 80, Y + 7, { font: 's', align: 1, color: 'y' }); const w = typeTag(q, f, ox - 80, Y + 22); text(q, TYPES[f.type].tip, ox - 74 + w, Y + 22, { font: 's', color: 'M' }); text(q, `관찰: ${SEEN[face]}`, ox - 80, Y + 50, { font: 's', color: 'y' }); if (!f.rival) { text(q, habit(f), ox - 80, Y + 36, { font: 's' }); if (b?.w) text(q, '관찰 완료', ox + 80, Y + 36, { font: 's', align: 1, color: 'M' }); } else text(q, `“${f.line}”`, ox - 80, Y + 36, { font: 's', color: 'l' });
      if (b && !C.cur) btn('spar', ox + 2, Y + 63, 80, 26, '재조사', () => go(() => play(face, 'spar'))); text(q, b && !C.cur ? '연습 한 판' : '', ox - 80, Y + 70, { font: 's', color: 'l' });
    }
    btn('back', ox - 50, H - 44, 100, 34, '탁구장으로', X.toGym, { main: true });
  }

  // ── 길: 다섯 부 ──
  function path() {
    const C = Cn(), at = C ? (C.phase === 'soon' ? C.div + 1 : C.div) : 0, v = head('세계 챔피언까지'), { q, ox, H, y, now } = v, h = Math.min(50, Math.floor((H - 50 - y - 22) / 5)); text(q, '리그 4위 안, 대회 우승, 그러면 윗부다', ox - 86, y + 2, { font: 's', color: 'l' });
    [4, 3, 2, 1, 0].forEach((i, j) => { const D = DIVS[i], Y = y + 18 + j * h, on = i === at, done = i < at, know = save.hung.includes(D.host) || met(D.host) || D.host === 'sunja'; board(q, ox - 86, Y, 172, h - 3, on ? 'red' : done ? 'card' : 'dark', { plain: !on }); bust(D.host, ox - 82, Y + 3, 28, h - 10, know ? FOES[D.host].c : 'n', { ink: !know, face: done ? 'down' : null }); const T = Y + Math.round((h - 30) / 2); text(q, D.name, ox - 46, T, { font: 'b', color: on || done ? 'c' : 'l' }); text(q, done ? `${D.cup} 우승` : on ? S_(C) : `${D.cup}. ${know ? FOES[D.host].name : '누군가'}의 대회`, ox - 46, T + 14, { font: 's', color: on ? '#ffe3b0' : 'l' }); racketIcon(ox + 74, Y + h / 2 - 5, X.PEG[D.host], done, 0.6); });
    btn('back', ox - 50, H - 44, 100, 34, '탁구장으로', X.toGym, { main: true });
  }
  const S_ = (C) => (!C ? '아직 신청 전이다' : C.phase === 'soon' ? '맨 아랫줄에 이름이 있다' : C.season.r ? `지금 ${CR.place(C.season)}위` : '맨 아랫줄에서 시작한다');
  /** 시 리그 순위표의 맨 아랫줄. 여기까지가 지금 만든 데다 */
  function soon() {
    const v = head(DIVS[1].name, '8위'), { q, ox, H, y } = v, h = Math.min(22, Math.floor((H - 50 - 40 - y - 4) / 8)); for (let i = 0; i < 8; i++) { const Y = y + 4 + i * h, me = i === 7, su = i === 6; board(q, ox - 86, Y, 172, h - 1, me ? 'red' : 'dark', { plain: !me }); const T = Y + Math.round((h - 12) / 2); text(q, `${i + 1}`, ox - 76, T, { font: 'b', align: 0.5, color: me ? 'c' : 'l' }); text(q, me ? '도민구' : su ? '오순자' : '? ? ?', ox - 52, T, { font: 'b', color: me || su ? 'c' : 'l' }); text(q, me || su ? '새마을' : '', ox - 10, T + 1, { font: 's', color: me ? '#ffe3b0' : 'l' }); if (su) text(q, '같이 올라왔다', ox + 80, T + 1, { font: 's', align: 1, color: 'y' }); }
    const Y = y + 8 + 8 * h; text(q, '시 리그는 아직 만드는 중이다.', ox, Y + 2, { font: 's', align: 0.5 }); text(q, '구 리그를 한 시즌 더 칠 수 있다.', ox, Y + 16, { font: 's', align: 0.5, color: 'l' });
    btn('next', ox - 86, H - 44, 112, 34, '한 시즌 더', () => go(reopen), { main: true }); btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 결과 ──
  function end() {
    if (X.overT() < 1.1) return; const M = X.mode(), m = X.m(), C = Cn(), f = M.foe, w = m.winner === 'me'; X.dim(); const { q, ox, oy, H, now } = V(), champ = M.end === 'champ', low = H < 350, y = TOON.on ? Math.max(oy + 6, 24) : Math.max(oy + 30, 46), D = TOON.on ? 26 : 0, BIG = TOON.on ? 92 : 0;
    (w ? gold : big)(champ ? `${DIVS[C.div].cup} 우승` : w ? '이겼다' : M.end === 'out' ? '탈락' : '졌다', ox, y, champ ? 2 : 3, 0.5);
    drawFigure(q, X.heroKey(), w ? 'fist' : 'again', w ? 1 + Math.floor(now * 3) % 2 : Math.min(3, Math.floor((X.overT() - 0.7) * 3.2)), ox - (TOON.on ? 42 : 38), y + 106 + D, { size: BIG }); drawFigure(q, lookOf(f.id), w ? 'kneel' : 'fist', w ? 2 : 1 + Math.floor(now * 3) % 2, ox + 42, y + 106 + D, { flip: true, face: w ? 'down' : 'happy', size: BIG });
    const Y = y + 114 + D, L = []; if (M.move) { const { from, to } = M.move; L.push([C.season.r === 1 ? `${to}위로 출발` : from === to ? `순위 그대로 ${to}위` : `${from}위에서 ${to}위로`, to < from ? 'M' : to > from ? RED : 'c']); } if (M.kind === 'show') L.push([w ? '세계 1위를 이겼다' : m.score.me ? `세계 1위에게 ${m.score.me}점` : '한 점도 못 땄다. 아직은', 'y']);
    if (!w) L.push([TYPES[f.type].tip, 'M']); if (M.fresh && !f.rival && !low) L.push([`${w ? '위협 등급 재산정' : '관찰 기록'}. ${f.habits.length ? HABITS[f.habits[0]].name : '버릇 없음'}`, 'c']); const rowsH = L.length * 15 + 23; board(q, ox - 84, Y, 168, rowsH, 'card'); text(q, `${f.name}: ${w ? f.win : f.loss}`, ox, Y + 6, { font: 's', align: 0.5, color: 'l' }); L.forEach(([s, c], i) => text(q, s, ox, Y + 21 + i * 15, { font: i || M.kind === 'spar' ? 's' : 'b', align: 0.5, color: c }));
    let Z = Y + rowsH + 4; for (const id of M.got) { board(q, ox - 84, Z, 168, 32, 'red'); handIcon(id, ox - 77, Z + 6, 'y', 2); text(q, `「${HANDS[id].name}」`, ox - 54, Z + 4, { font: 'b', color: 'y' }); text(q, '이 수를 베꼈다', ox - 51, Z + 18, { font: 's' }); Z += 35; } if (!w && !(low && M.kind === 'cup')) X.whyLine(Z + 3);
    if (M.kind === 'cup' && !champ) for (let i = 0; i < C.cup.all; i++) ballIcon(ox + (i - (C.cup.all - 1) / 2) * 26, H - 103, i < M.balls || (!w && i === M.balls && X.overT() < 1.9 && Math.floor(X.overT() * 10) % 2 === 0), 1.5);
    const go2 = (label, run) => btn('next', ox - 74, H - 84, 148, 36, label, () => go(run), { main: true });
    if (M.kind === 'league') go2('순위표', () => open('table')); else if (M.kind === 'show') go2('탁구장으로', X.enterGym); else if (M.end === 'next') go2(`${CR.ROUNDS[M.round + 1]}으로`, () => (C.cup.i === 2 && !save.seen.includes('promise') && !save.hung.includes('sunja') ? X.enterGym() : open('cup'))); else if (M.end === 'again') go2('…다시.', () => { CR.beginCup(C); store(); play(C.cur.id, 'cup', true); }); else if (M.end === 'champ') go2(M.guest ? `${JOSA(f.name, '이', '가')} 온다` : '탁구장으로', M.guest ? X.visit : X.enterGym); else go2('탁구장으로', X.enterGym);
    if (['next', 'again'].includes(M.end)) { btn('kit', ox - 74, H - 44, 72, 28, '라켓과 수', () => { open('kit'); home = 'cup'; }); btn('hub', ox + 2, H - 44, 72, 28, '탁구장으로', X.toGym); } else if (M.kind === 'league') btn('hub', ox - 74, H - 44, 148, 28, '탁구장으로', X.toGym);
  }
  /** 경기 앞 카드의 글: [위의 작은 글, 큰 제목, 한마디, 규칙 두 줄] */
  function card0() {
    const M = X.mode(), f = M.foe, C = Cn(), S = C.season, T = TYPES[f.type], D = DIVS[C.div]; const what = M.kind === 'league' ? `${D.name} ${S.r + 1}/${S.rounds}` : M.kind === 'cup' ? `${D.cup} ${CR.ROUNDS[C.cup.i]} · 공 ${C.cup.balls}개` : M.kind === 'show' ? '시범전 · 3점 먼저' : '연습 한 판';
    return { what, title: `${f.team} · ${T.name}`, say: f.line, rule: M.deep ? null : T.rule };
  }
  /** 벤치에 놀러 온 사람의 한마디 */
  const word = (id) => (id === 'sunja' ? '시 리그는 공이 다르다.' : FOES[id].win);
  return { word, screens: { pick, table, cup, kit, book, path, soon }, open, play, resume, reopen, settle, end, card0, full, show3: () => play('xeno', 'show') };
}
