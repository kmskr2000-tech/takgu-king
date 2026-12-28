// 커리어의 화면: 상대 고르기, 순위표, 대회, 라켓과 응용기, 수첩, 기술, 길, 결과. 규칙은 career.js, 그리는 도구는 main.js 가 X 로 넘긴다. docs/career-design.md 9절
import { levelOf, soften } from './warm.js?v=42';
import * as CR from './career.js?v=42';
import { DIVS, FOES, HABITS, habitsOf, matchFor, trickOf, TYPES } from './foes.js?v=42';
import { aims, FUSE_IDS, FUSES, HAND_IDS, HANDS, nameOf, ODD, oddOf, SHORT } from './hands.js?v=42';
import { clue, found, giver, MASTER, mastered, MISSED } from './learn.js?v=42';
import { COMICS, ENDS, HINT, mark, OLD, OLD_AT, PAGES, progress } from './story.js?v=42';
import * as PZ from './prize.js?v=42';
import { GOODS, present } from './closet.js?v=42';
import { pic } from './sign.js?v=42';
import { ball as celBall, tri as celTri, TOON } from './toon.js?v=42';

const RED = '#ff8f78'; // 남색 판 위에서 읽히는 붉은 글자
const JOSA = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
export const lookOf = (id) => (TOON.on ? id : FOES[id]?.look ?? id); // 카툰 화면은 사람마다 제 그림이 있다
export function makeSeason(X) {
  const { save, store, go, btn, push, text, textW, rect, board, gold, big, bust, drawFigure, handIcon, ballIcon, racketIcon, RACKET, sfx } = X;
  const Cn = () => save.career, slots = () => CR.slotsOf(save.hung), rackets = () => ['minku', ...save.hung.filter((r) => RACKET[r])];
  let sel = null, since = 0, tuck = false, face = null, page = null, tab = 0, heardAt = null, pickEnd = null, hand = null, home = 'pick', rows0 = 0, toast = null, sure = null;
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
  const know = (id) => (Cn() ? Math.max(CR.known(Cn(), id), !FOES[id].rival && X.gearOf('band')?.scout ? 1 : 0) : 0), knew = (id) => CR.known(Cn(), id); // 벙거지를 쓰면 처음 볼 상대도 반은 안다. 적히는 것은 겪은 것뿐이다
  /** 최종 보고서에 새로 고를 수 있는 마지막 줄이 있나 */
  const fresh = () => ENDS.some((e) => e.ok(save) && !save.ends?.includes(e.id));
  /** 버릇 한 줄. 반쯤 알면 순서와 횟수가 비어 있다. 겪어야 채워진다 */
  const habit = (f) => { const H_ = habitsOf(f.id, Cn()?.div ?? 0), k = know(f.id); return !k ? '버릇: 아직 모른다' : !H_.length ? (k > 1 ? '버릇: 없다. 기본기다' : '버릇: 아직 모른다') : k < 2 ? `${HABITS[H_[0]].name}… 몇 번인지 모른다` : `버릇: ${H_.length > 1 ? H_.map((h) => HABITS[h].tag).join(', ') : HABITS[H_[0]].name}`; };
  /** 첫 시즌의 처음 몇 판. 아직 안 가르친 것은 화면에도 안 적는다 */
  const young = (n) => { const C = Cn(); return !C.div && C.no === 1 && C.season.r < n; };
  /** 합체기를 하나 찾았거나 귀띔을 들었나. 그 전에는 말도 안 꺼낸다 */
  const fusing = () => found(save) > 0 || save.told?.length > 0;
  /** 이번에 이 사람과 치면 어떤 판인가. away: 리그에서 만난 그 부 사람의 야외 경기장, plain: 그 방식을 처음 만나 한 수는 다음에 본다 */
  const ground = (id, kind) => { const C = Cn(), f = FOES[id]; return { away: !!f.sky && !f.rival && (kind === 'spar' || kind === 'league' && f.div === C.div), plain: !!f.move && !Object.keys(C?.book ?? {}).some((k) => FOES[k]?.type === f.type) }; };
  const trick = (id, kind) => trickOf(FOES[id], ground(id, kind));
  const say = (s) => { toast = { s, t: V().now }; };
  const tip = ({ q, ox, H }) => { if (!toast || V().now - toast.t > 2) return; const w = textW(toast.s, 's') + 14; board(q, ox - w / 2, H - 66, w, 17, 'dark'); text(q, toast.s, ox, H - 62, { font: 's', align: 0.5 }); };

  /** 이 판을 이기면 얻는 것 */
  const prizes = (id, kind, deep, last = false) => PZ.prizes(save, id, { kind, div: Cn().div, deep, last, goods: TOON.flat });
  const prizeName = (p) => (p.k === 'hand' ? HANDS[p.id].name : X.TECH[p.id].name);
  /** 얻을 것의 그림. x, y: 한가운데. got 이 거짓이면 물건은 그림자만 보인다 */
  function prizeIcon(q, p, x, y, got = false) {
    if (p.k === 'hand') handIcon(p.id, x - 6, y - 6, 'y', 1); else if (p.k === 'tech') racketIcon(x, y - 4, RACKET[save.racket].c, true, 0.55); else if (p.k === 'peg') racketIcon(x, y - 4, X.PEG[p.id], true, 0.55); else if (p.k === 'goods') present(q, p.id, x, y, got); else if (TOON.flat) pic(q, 'note', x, y); else text(q, '?', x, y - 6, { font: 'b', align: 0.5, color: 'y' });
  }

  // ── 경기 시작 ──
  function play(id, kind, quick = false, hard = false) {
    const C = Cn(), f = FOES[id], final = kind === 'cup' && C.cup.i === 2, deep = kind === 'spar' ? hard : kind !== 'show' && CR.isDeep(C, id, final), k = matchFor(f, { div: C.div, form: kind === 'league' ? CR.formOf(C.season, id) : 0, deep, host: final && f.div === C.div, k: kind === 'spar' ? 1 : CR.fastOf(C), ...ground(id, kind) }), R = RACKET[save.racket], own = save.slot.slice(0, slots()), S = CR.SHOW[C.div], G = trick(id, kind);
    X.start(k.rival, { foe: f, kind, deep, div: C.div, won: {}, quick, look: (TOON.on ? id : k.look) ?? undefined, tune: ['show', 'spar'].includes(kind) ? k.tune : soften(k.tune, levelOf(save)), base: R.base, hands: R.hand && !own.includes(R.hand) ? [...own, R.hand] : own, place: G?.place && TOON.flat ? G.place : kind === 'show' || kind === 'spar' ? 'gym' : DIVS[C.div].place, trick: G, score: kind === 'spar' ? null : C.cur?.score ?? null, first: !met(id) || !!G && !C.book[id].k, ...(kind === 'show' ? { to: S[0], cap: S[1] } : {}), ...(kind === 'spar' ? { spar: true } : {}) });
  }
  const resume = () => { const C = Cn(); play(C.cur.id, C.phase === 'cup' ? 'cup' : 'league', true); };
  function reopen() { const C = Cn(); CR.openSeason(C, C.phase === 'miss'); store(); open('table'); }
  function open(id) { sel = null; since = V().now; if (id === 'table') { tuck = false; rows0 = Cn().season.r; sfx.chalk(); } sure = null; if (id === 'kit') home = X.screen() === 'cup' ? 'cup' : 'pick'; X.show(id); }

  /** 경기를 적는다. main.js 의 settle 이 부른다. 돌려주는 것은 회비 계산에 쓸 값 */
  function settle(win, score) {
    const C = Cn(), M = X.mode(), id = M.foe.id, f = M.foe; M.wasTitle = !!C.title; M.fresh = !met(id); M.knew = knew(id); M.prize = prizes(id, M.kind, M.deep, M.kind === 'cup' && C.cup.i === 2); if (win) PZ.grant(save, M.prize); const first = CR.note(C, id, win, M.deep); if (M.trick && C.book[id] && !C.book[id].k) { C.book[id].k = 1; if (M.kind !== 'spar') mark(save); } // 처음 본 한 수나 날씨가 그 판에서 배운 하나다
    M.got = []; M.learned = knew(id) > M.knew ? knew(id) : 0;
    const gain = (h) => { save.saw ??= []; if (!h || save.kit.includes(h) || save.saw.includes(h)) return; save.saw.push(h); M.got.push(h); }; // 본 것은 벽에서 따라 쳐야 내 것이 된다
    if (win && (M.kind === 'league' || (M.kind === 'cup' && f.rival)) && f.gives) gain(f.gives); if (win && M.deep) gain(f.deepGives);
    if (M.kind === 'league') { M.move = CR.record(C, win); if (C.phase === 'cup' && C.season.end === 1 && !save.firsts.includes('top')) save.firsts.push('top'); return { kind: 'league' }; }
    if (M.kind === 'cup') {
      C.cup.base = [...save.slot]; M.round = C.cup.i; M.end = CR.recordCup(C, win); M.balls = C.cup.balls; if (M.end !== 'champ') return { kind: 'night' };
      const again = save.hung.includes(id); if (!again) save.hung.push(id); if (C.cup.balls === C.cup.all && !save.firsts.includes('clean')) save.firsts.push('clean'); M.guest = again ? null : id; if (!CR.SHOW[C.div] && !(C.div === CR.TOP && fresh())) CR.promote(C); // 시범전이나 최종 보고서가 남았으면 그 뒤에 올라간다
      return { kind: 'night', clear: true, firstClear: !again };
    }
    if (C.div) save.showTwo = score; else save.showBest = score; CR.promote(C); return { kind: 'ladder', first: true };
  }

  // ── 상대 고르기 ──
  function card(v, id, y, h, on) {
    const { q, ox } = v, C = Cn(), S = C.season, f = FOES[id], T = TYPES[f.type], x = ox - 86, R = S.rows[id], deep = CR.isDeep(C, id), P = prizes(id, 'league', deep)[0], roomy = h > 62, form = young(3) ? 0 : CR.formOf(S, id);
    push({ id: `f_${id}`, x, y, w: 172, h, go: () => { sel = id; } }); board(q, x, y, 172, h, on ? 'card' : 'dark'); if (on) frame(q, x, y, 172, h);
    bust(lookOf(id), x + 5, y + 5, 38, h - 11, f.c, on ? { anim: 'ready', f: Math.floor(v.now * 3) % 2 } : {});
    const X0 = x + 50, low = h < 52, T1 = y + (low ? 20 : 23), T2 = y + (low ? 32 : 37); text(q, f.name, X0, y + 6, { font: 'b' }); text(q, f.team, X0 + textW(f.name, 'b') + 6, y + 7, { font: 's', color: 'l' }); text(q, S.r ? `${CR.rank(S).indexOf(id) + 1}위 ${R.w}승 ${R.l}패` : '', x + 166, y + 7, { font: 's', align: 1, color: 'l' });
    const G = trick(id, 'league'); let w = typeTag(q, f, X0, T1); if (G) { const s = `「${G.name}」`; text(q, s, X0 + w + 4, T1, { font: 's', color: 'y' }); w += 4 + textW(s, 's'); } if (form) { arrow(q, X0 + w + 13, T1 + 2, form); if (w < 70) text(q, form > 0 ? '물올랐다' : '지쳤다', X0 + w + 20, T1, { font: 's', color: form > 0 ? 'M' : RED }); }
    const quiet = young(1); if (T2 + 9 < y + h) text(q, quiet ? `“${f.line}”` : habit(f), X0, T2, { font: 's', color: quiet ? 'l' : know(id) > 1 ? 'c' : know(id) ? 'y' : 'l' });
    if (deep && !quiet) text(q, '진심', x + 166 - (P && !roomy ? 30 : 0), T1, { font: 's', align: 1, color: RED });
    if (P && roomy) { text(q, `이기면 ${PZ.tease(P, prizeName)}`, X0, y + 53, { font: 's', color: 'y' }); prizeIcon(q, P, x + 154, y + h - 14); } else if (P) { if (h > 53) text(q, '이기면', x + 166, T1, { font: 's', align: 1, color: 'y' }); prizeIcon(q, P, x + 155, y + h - (h > 53 ? 14 : 13)); } else if (roomy && !quiet) text(q, `“${f.line}”`, X0, y + 53, { font: 's', color: 'l' });
  }
  /** 라켓과 끼운 응용기 한 줄. 누르면 고르는 화면 */
  function gearRow(v, y) {
    const { q, ox } = v; if (!save.kit.length && rackets().length < 2) return; push({ id: 'kit', x: ox - 86, y, w: 172, h: 24, go: () => open('kit') }); board(q, ox - 86, y, 172, 24, 'dark'); racketIcon(ox - 74, y + 8, RACKET[save.racket].c, true, 0.55); let x = ox - 60;
    for (let i = 0; i < slots(); i++) { const id = save.slot[i]; rect(q, x, y + 4, 15, 15, 'k'); rect(q, x + 1, y + 5, 13, 13, id ? '#3d456b' : '#1a1c33'); if (id) handIcon(id, x + 3, y + 7, 'y'); x += 18; } const one = save.slot[0]; text(q, one ? (save.slot.length > 1 ? `응용기 ${save.slot.length}개` : HANDS[one].name) : '빈 칸. 응용기를 끼운다', x + 3, y + 7, { font: 's' }); text(q, '바꾼다', ox + 80, y + 7, { font: 's', align: 1, color: 'y' });
  }
  function pick() {
    const C = Cn(), S = C.season; if (C.phase !== 'league') return X.toGym(); const v = head(`${S.r + 1}R 상대`, `${DIVS[C.div].name} ${S.r + 1}/${S.rounds}`), { q, ox, H, y } = v; if (sel && !S.offer.includes(sel)) sel = null; if (S.offer.length === 1) sel = S.offer[0];
    text(q, S.offer.length < 2 ? '마지막 한 사람이 남았다' : S.r === 0 && C.no === 1 && !C.div ? '한 사람을 고른다. 남은 사람은 다음에' : S.back ? '1위로 마치면 공을 더 받는다' : S.rounds - S.r <= 2 && !C.title ? `4위 안이면 ${DIVS[C.div].cup}` : X.own('chair') ? '미룬 사람은 앉아서 다 적는다' : '미룬 사람은 옆에서 본다', ox - 86, y + 2, { font: 's', color: 'l' });
    if (X.own('coffee') && CR.canRedraw(C)) { push({ id: 'redraw', x: ox + 28, y: y - 6, w: 60, h: 24, go: () => { if (CR.redraw(C)) { sel = null; store(); sfx.page(); } } }); board(q, ox + 34, y - 1, 52, 16, 'dark'); text(q, '다시 뽑기', ox + 60, y + 2, { font: 's', align: 0.5, color: 'y' }); }
    const h = Math.min(H > 370 ? 78 : 70, Math.floor((H - 50 - 64 - y - 18) / S.offer.length) - 5); S.offer.forEach((id, i) => card(v, id, y + 18 + i * (h + 5), h, sel === id)); const Y = y + 18 + S.offer.length * (h + 5);
    if (sel) { board(q, ox - 86, Y, 172, 34, 'dark', { plain: true }); (trick(sel, 'league') ?? TYPES[FOES[sel].type]).rule.forEach((t, i) => text(q, t, ox, Y + 5 + i * 13, { font: 's', align: 0.5, color: i ? 'y' : 'c' })); }
    if (Y + 64 < H - 50) gearRow(v, Y + 39); else gearRow(v, sel ? Y + 36 : Y + 4);
    if (sel) btn('go', ox - 86, H - 44, 112, 34, `${JOSA(FOES[sel].name, '과', '와')} 친다`, () => go(() => { CR.choose(C, sel, X.own('chair')); store(); play(sel, 'league'); }), { main: true }); else { board(q, ox - 86, H - 40, 112, 26, 'dark', { plain: true }); text(q, '위에서 고른다', ox - 30, H - 32, { font: 's', align: 0.5, color: 'l' }); }
    btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 순위표 ──
  function rows(v, y, h, list, order, was, k) {
    const { q, ox } = v, C = Cn(), S = C.season, gap = 13, at = (i) => y + i * h + (i >= CR.CUT ? gap : 0);
    const cy = at(CR.CUT) - gap + 2; for (let x = ox - 86; x < ox + 86; x += 6) rect(q, x, cy + 4, 3, 1, 'r'); const t = C.title ? '챔피언은 순위와 상관없다' : S.back ? '모두 나간다. 순위대로 공' : `여기까지 ${DIVS[C.div].cup}`, tw = textW(t, 's') + 10; board(q, ox - tw / 2, cy - 2, tw, 13, 'dark', { plain: true }); text(q, t, ox, cy, { font: 's', align: 0.5, color: RED });
    for (const id of [...list].sort((a, b) => (a === 'me') - (b === 'me'))) {
      const me = id === 'me', f = me ? null : FOES[id], i = order.indexOf(id), a = at(was.indexOf(id)), Y = a + (at(i) - a) * k, R = S.rows[id]; board(q, ox - 86, Y, 172, h - 1, me ? 'red' : 'dark', { plain: !me });
      const T = Y + Math.round((h - 12) / 2); text(q, `${k > 0.5 ? i + 1 : was.indexOf(id) + 1}`, ox - 76, T, { font: 'b', align: 0.5, color: me ? 'c' : i < CR.CUT ? 'y' : 'l' }); if (me) racketIcon(ox - 62, T + 4, RACKET[save.racket].c, true, 0.45); else dot(q, ox - 65, T + 3, f.c);
      text(q, me ? '도민구' : f.name, ox - 52, T, { font: 'b' }); text(q, me ? '새마을' : f.team, ox - 10, T + 1, { font: 's', color: me ? '#ffe3b0' : 'l' }); if (S.r) text(q, `${R.w}승 ${R.l}패`, ox + 68, T + 1, { font: 's', align: 1 }); if (S.r && !young(3)) arrow(q, ox + 77, T + 3, CR.formOf(S, id));
    }
  }
  function table() {
    const C = Cn(), S = C.season, D = DIVS[C.div], v = head(D.name, S.r ? (S.r >= S.rounds ? '끝' : `${S.r}R 끝`) : `${S.rounds}판`), { q, ox, H, y, now } = v, order = CR.rank(S), was = S.old && S.r ? S.old : order, t = now - since, n = order.length;
    const h = Math.min(23, Math.floor((H - 50 - 34 - 13 - y - 4) / n)), k = was === order ? 1 : Math.min(1, Math.max(0, (t - 0.5) / 0.45)), e = 1 - (1 - k) ** 3; if (k > 0 && !tuck && was !== order) { tuck = true; if (was.indexOf('me') !== order.indexOf('me')) (order.indexOf('me') < was.indexOf('me') ? sfx.win : sfx.whiff)(); }
    rows(v, y + 4, h, order, order, was, e); const Y = y + 4 + n * h + 13 + 4, me = order.indexOf('me') + 1;
    const L = !S.r ? [C.title ? '챔피언의 시즌. 끝에 방어전이 있다.' : C.no === 1 ? '도민구, 맨 아랫줄에서 시작.' : '새 시즌. 모두 0승 0패다.', S.back ? `세 판 치면 바로 ${CR.ROUNDS[S.back.i]}이다.` : S.short ? '졌던 사람과 새 얼굴이 섞였다.' : C.title && CR.fastOf(C) < 1 ? `모두가 연구했다. 공이 ${Math.round((1 - CR.fastOf(C)) * 100)}% 빠르다.` : `한 사람과 한 판씩, ${S.rounds}판.`] : S.r >= S.rounds ? [`${me}위로 마쳤다.`, C.title ? `${FOES[CR.cupIds(C)[2]].name}, 도전자로 나온다.` : S.back ? `바로 ${CR.ROUNDS[S.back.i]}이다. 공 ${C.cup?.all ?? 1}개.` : me <= CR.CUT ? `${D.cup}에 나간다. 공 ${C.cup?.all ?? 1}개.` : '네 자리 안에 못 들었다.'] : CR.news(S);
    L.forEach((s, i) => text(q, s, ox - 82, Y + 2 + i * 14, { font: 's', color: i ? 'l' : 'c' }));
    const nx = X.next(); const hub = nx.run === X.toGym; btn('next', ox - 86, H - 44, hub ? 172 : 112, 34, nx.label, nx.run, { main: true }); if (!hub) btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 대회 ──
  function cup() {
    const C = Cn(), K = C.cup; if (C.phase !== 'cup') return X.toGym(); const D = DIVS[C.div], ids = CR.cupIds(C), def = !!C.title, v = head(def ? '타이틀 방어전' : D.cup, ''), { q, ox, H, y, now } = v; for (let i = 0; i < K.all; i++) ballIcon(ox + 80 - i * 15, y - 14, i < K.balls, 1.25);
    text(q, def ? '공은 하나. 지면 도전자로 내려간다' : `지면 공 하나. ${K.balls === 1 ? '하나 남았다' : `${K.balls}개 남았다`}`, ox - 86, y + 2, { font: 's', color: 'l' }); if (K.more) text(q, '재도전 공 +1', ox + 86, y + 2, { font: 's', align: 1, color: 'M' });
    const h = Math.min(64, Math.floor((H - 50 - 28 - y - 18) / 3)) - 4, foe = FOES[ids[K.i]];
    (def ? [2] : [2, 1, 0]).forEach((i, j) => {
      const f = FOES[ids[i]], Y = y + 18 + j * (h + 4), on = i === K.i, done = i < K.i, hid = false, deep = CR.isDeep(C, f.id, i === 2), x = ox - 86; board(q, x, Y, 172, h, on ? 'card' : 'dark', { plain: !on }); if (on) frame(q, x, Y, 172, h);
      bust(lookOf(f.id), x + 5, Y + 4, 34, h - 9, hid ? 'g' : f.c, { ink: hid, face: done ? 'down' : null, ...(on ? { anim: 'ready', f: Math.floor(now * 3) % 2 } : {}) }); const X0 = x + 46; text(q, CR.ROUNDS[i], X0, Y + 5, { font: 's', color: i === 2 ? 'y' : 'l' }); text(q, f.name, X0 + 26, Y + 4, { font: 'b', color: done ? 'l' : 'c' }); const P = on && prizes(f.id, 'cup', deep, i === 2)[0], left = 90 - textW(f.name, 'b'), W = P && [`이기면 ${PZ.tease(P, prizeName)}`, PZ.tease(P, prizeName)].find((t) => textW(t, 's') < left); if (W) text(q, W, x + 166, Y + 5, { font: 's', align: 1, color: 'y' });
      if (done) { text(q, '이겼다', x + 166, Y + 5, { font: 's', align: 1, color: 'M' }); } else if (!hid) { const w = typeTag(q, f, X0, Y + 19); if (on || save.hung.length) text(q, def ? '리그 1위. 도전자다' : on && C.season.back && i < 2 ? '나를 이긴 사람이다' : i === 2 ? '지난 우승자. 진심이다' : deep ? '진심으로 나온다' : f.rival ? '윗부에서 왔다' : i ? '리그 1위' : '초청 선수', X0 + w + 6, Y + 19, { font: 's', color: deep ? RED : 'l' }); }
      if (h > 42) text(q, done ? `“${f.win}”` : f.move && trick(f.id, 'cup') ? `「${trick(f.id, 'cup').name}」 ${trick(f.id, 'cup').tell}` : know(f.id) ? habit(f) : `“${f.line}”`, X0, Y + 33, { font: 's', color: !done && know(f.id) ? 'c' : 'l' });
    });
    gearRow(v, y + 18 + (def ? 1 : 3) * (h + 4) + 1); btn('go', ox - 86, H - 44, 112, 34, def ? '지구를 지킨다' : `${CR.ROUNDS[K.i]}: ${foe.name}`, () => go(() => { CR.beginCup(C); store(); play(C.cur.id, 'cup'); }), { main: true }); btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 라켓과 응용기 ──
  /** 지금 끼운 것으로 노릴 수 있는 합체기 한 줄. 안 맞는 짝은 겪은 뒤에 붉은 글로 뜬다 */
  function aimRow({ q, ox }, Y) {
    const R = RACKET[save.racket], on = [...new Set([...save.slot, ...(R.hand ? [R.hand] : [])])], L = aims(on), bad = oddOf(on, R.base).find((i) => save.odd?.includes(i));
    if (L.length && fusing()) { text(q, `합체기: ${L.map((id) => (save.fuse?.[id] ? FUSES[id].name : '?')).join(', ')}`, ox - 86, Y, { font: 's', color: 'y' }); if (L.some((id) => !save.fuse?.[id])) text(q, '이어 치면 찾는다', ox + 86, Y, { font: 's', align: 1, color: 'l' }); Y += 15; }
    const G = X.gearOf('rubber'); if (G) { text(q, `${X.batName()}: ${G.tell}`, ox - 86, Y, { font: 's', color: 'M' }); Y += 15; }
    if (bad != null) { text(q, ODD[bad][2], ox - 86, Y, { font: 's', color: RED }); Y += 15; } return Y;
  }
  function kit() {
    const C = Cn(), lock = C?.phase === 'cup' && C.cup.base, v = head('장비'), { q, ox, H, y } = v, R = rackets(), n = Math.min(3, R.length); let Y = y + 4; if (!R.includes(save.racket)) save.racket = 'minku';
    R.forEach((id, i) => { const w = R.length > 2 ? 55.5 : 84, x = ox - 86 + i % n * (w + 2.75), Y0 = Y, on = save.racket === id; push({ id: `r_${id}`, x, y: Y, w, h: 30, go: () => { if (lock && !on) { const bag = X.own('bag') && !C.cup.swap; if (!bag || sure !== id) { sure = id; say(bag ? '한 번 더 누르면 바꾼다. 대회에 한 번' : X.own('bag') ? '가방은 이번 대회에 이미 열었다' : '대회 중에는 라켓을 못 바꾼다'); sfx.whiff(); return; } C.cup.swap = true; sure = null; say('가방에서 꺼냈다'); sfx.knock(); } save.racket = id; store(); } }); board(q, x, Y, w, 30, on ? 'card' : 'dark'); if (on) frame(q, x, Y, w, 30); racketIcon(x + 14, Y + 12, RACKET[id].c, true, 0.75); text(q, RACKET[id].name.split('의')[0], x + 27, Y + 9, { font: 'b', color: on ? 'y' : lock && !(X.own('bag') && !C.cup.swap) ? 'l' : 'c' }); if (i % 3 === 2 && i < R.length - 1) Y += 33; }); if (R.length < 2) text(q, '대회에서 이기면 라켓이 는다', ox + 4, Y + 10, { font: 's', color: 'l', align: 0 });
    Y += 34; if (R.length > 1) { text(q, RACKET[save.racket].say.join(' '), ox - 84, Y, { font: 's' }); Y += 16; }
    text(q, '응용기', ox - 86, Y + 3, { font: 'b', color: 'y' }); text(q, `${save.slot.length}/${slots()}칸`, ox - 48, Y + 4, { font: 's' }); text(q, lock ? '대회 중에는 한 칸만 바꾼다' : '이기고, 벽에서 베낀다', ox + 86, Y + 4, { font: 's', align: 1, color: 'l' }); Y += 19; Y = aimRow(v, Y);
    const todo = (save.saw ?? []).find((id) => !save.kit.includes(id)); if (todo && !C?.cur) { push({ id: 'todo', x: ox - 86, y: Y, w: 172, h: 24, go: () => X.lesson(todo) }); board(q, ox - 86, Y, 172, 22, 'dark'); handIcon(todo, ox - 79, Y + 6, 'l', 1); text(q, HANDS[todo].name, ox - 65, Y + 5, { font: 'b', color: 'l' }); text(q, '벽에서 베낀다', ox + 80, Y + 6, { font: 's', align: 1, color: 'y' }); Y += 25; }
    const many = save.kit.length > 4, tight = many && (H - 82 - Y) / Math.ceil(save.kit.length / 2) < 18, cols = tight ? 3 : many ? 2 : 1, cw = [172, 85, 56][cols - 1], rows_ = Math.ceil(save.kit.length / cols), h = Math.min(many ? 36 : 48, Math.floor((H - 50 - Y - (many ? 32 : 0)) / Math.max(1, rows_))); if (!save.kit.length && !todo) { board(q, ox - 86, Y, 172, 34, 'dark', { plain: true }); text(q, '아직 베낀 응용기가 없다', ox, Y + 11, { font: 's', align: 0.5, color: 'l' }); }
    const put = (id) => { if (save.slot.includes(id)) save.slot = save.slot.filter((k) => k !== id); else { const next = save.slot.length < slots() ? [...save.slot, id] : slots() === 1 ? [id] : null; if (!next) { say('칸이 찼다. 하나를 먼저 뺀다'); sfx.whiff(); return; } if (lock && next.filter((k) => !lock.includes(k)).length > 1) { say('대회 중에는 한 칸만 바꾼다'); sfx.whiff(); return; } save.slot = next; } store(); };
    if (many) { // 여섯부터는 두 줄로 놓고, 누른 것의 설명을 아래에 적는다
      save.kit.forEach((id, i) => { const D = HANDS[id], on = save.slot.includes(id), x = ox - 86 + i % cols * (cw + 2), y1 = Y + Math.floor(i / cols) * h; push({ id: `h_${id}`, x, y: y1, w: cw, h, go: () => { hand = id; put(id); } }); board(q, x, y1, cw, h - 2, on ? 'card' : 'dark'); if (on) frame(q, x, y1, cw, h - 2); handIcon(id, x + 5, y1 + h / 2 - 6, on ? 'y' : 'l', 1); text(q, tight ? SHORT[id] : D.name, x + 19, y1 + h / 2 - 7, { font: 'b', color: on ? 'y' : 'c' }); });
      const D = HANDS[hand ?? save.slot[0] ?? save.kit[0]], y2 = Y + rows_ * h; board(q, ox - 86, y2, 172, 31, 'dark', { plain: true }); text(q, D.plus, ox, y2 + 4, { font: 's', align: 0.5, color: 'M' }); text(q, D.minus, ox, y2 + 17, { font: 's', align: 0.5, color: RED });
    } else save.kit.forEach((id, i) => { const D = HANDS[id], on = save.slot.includes(id); push({ id: `h_${id}`, x: ox - 86, y: Y, w: 172, h, go: () => put(id) }); board(q, ox - 86, Y, 172, h - 2, on ? 'card' : 'dark'); if (on) frame(q, ox - 86, Y, 172, h - 2); handIcon(id, ox - 79, Y + 13, on ? 'y' : 'l', 2);
      text(q, D.name, ox - 52, Y + 4, { font: 'b', color: on ? 'y' : 'c' }); text(q, on ? '끼웠다' : '끼운다', ox + 80, Y + 5, { font: 's', align: 1, color: on ? 'M' : 'l' }); text(q, D.plus, ox - 52, Y + 19, { font: 's', color: 'M' }); text(q, D.minus, ox - 52, Y + 32, { font: 's', color: RED }); Y += h; });
    tip(v); btn('back', ox - 50, H - 44, 100, 34, '다 됐다', () => { const C = Cn(); if (C?.phase === home || (home === 'pick' && C?.phase === 'league')) X.show(home); else X.toGym(); }, { main: true });
  }

  // ── 수첩 ──
  const PEOPLE = PAGES.flat(), full = () => progress(save);
  /** 주인공이 사람마다 적은 관찰 한 줄 */
  const SEEN = { lee: '점심마다 온다. 급여와 무관.', byeol: '이기고 사과함. 순서가 반대.', bae: '생선과 공을 같은 손으로 뒤집음.', eunha: '가르치면서 배움. 구조 불명.', jihun: '2군이라고 먼저 밝힘. 이유 불명.', yuseong: '기다리는 것도 공격. 기록함.', malja: '같은 일을 삼십 년. 이유 조사 중.', jo: '상사의 복수. 지시는 없었음.', gyesan: '계산이 틀리면 웃음. 재확인.', han: '늘 보고하는 지구인. 동업자인가.', sunja: '분류 불가. 칸을 새로 만듦.', haneul: '약속 미이행 상태. 전부 내 책임.', docheol: '커피를 식기 전에 마시라 함.', yuna: '나를 3%로 봄. 정확함.', xeno: '가장 강한 지구인. 벽을 안다.',
    namgu: '정류장마다 인사함. 대가 없음.', seori: '지고도 일기를 씀. 기록 동지.', bulja: '불을 끄고 와서 땀을 식힘.', noh: '틀린 답에 기뻐함. 학자의 특징.', kwon: '모든 일정에 탁구가 있음.', tak: '음식을 두고 감. 통행료인가.',
    gangto: '산은 비켜 주지 않는다고 함. 사실.', miso: '바람의 방향을 먼저 알려 줌.', ryu: '사람을 숫자로 적음. 나와 같음.', oh: '진 사람에게 국수를 줌.', jang: '이기면 현수막을 건다고 함.', seol: '긴장하면 못 침. 고장 아님.',
    ren: '짧게 말함. 짧게 이김.', priya: '숨소리를 셈. 나는 숨이 두 개.', mali: '내 동작을 웃으며 따라 함.', nguyen: '비를 싫어하지 않음. 별난 별.', bat: '집이 이동함. 함선과 유사.', mei: '사탕을 줌. 독 검사 음성.', arif: '심장 박자로 침. 측정 완료.',
    clara: '오차를 사과함. 2밀리미터.', amara: '나를 보고 놀라지 않음.', ole: '겨울이 길다. 본국과 닮음.', pedro: '점수를 잃고 춤을 춤.', marco: '식사가 두 시간. 임무인가.', nina: '진 경기에도 제목을 붙임.' };
  const TABS = [['상대', 42], ['기록', 42], ['기술', 42], ['장비', 42]];
  function book() {
    const C = Cn(), v = head('수첩', `조사 진척 ${full()}%`), { q, ox, H, y } = v; let x = ox - 86;
    TABS.forEach(([s, w], i) => { push({ id: `t${i}`, x, y: y + 2, w, h: 20, go: [() => { tab = 0; }, () => { tab = 1; heardAt = null; }, () => { tab = 2; pickT = null; }, () => open('kit')][i] }); board(q, x, y + 2, w, 19, i === tab ? 'red' : 'dark', { plain: true }); text(q, s, x + w / 2, y + 6, { font: 'b', align: 0.5, color: i === tab ? 'c' : 'l' }); x += w + 1.3; });
    if (tab === 2) skills(v, C); else if (tab) records(v); else people(v, C); if (tab === 2) btn('know', ox + 30, H - 44, 56, 34, '알아 둘 것', X.know); btn('back', tab === 2 ? ox - 86 : ox - 50, H - 44, tab === 2 ? 112 : 100, 34, '탁구장으로', X.toGym, { main: true });
  }
  let pickT = null;
  const star = (q, x, y, c = 'y') => { rect(q, x - 0.5, y - 3, 1, 6, c); rect(q, x - 3, y - 1, 6, 1.5, c); rect(q, x - 1.5, y - 1.5, 3, 3, c); rect(q, x - 2, y + 1.5, 1, 1.5, c); rect(q, x + 1, y + 1.5, 1, 1.5, c); };
  /** 기술: 기본기 넷, 응용기 열둘, 합체기 조합표 열. 하나를 누르면 아래에 설명이 나온다 */
  function skills(v, C) {
    const { q, ox, H, y } = v, base = Object.entries(X.TECH), room = H - 50 - y - 25, D = room > 226 ? 60 : 47, h = Math.min(19, Math.floor((room - D - 3 * 13 - 6) / 9)); let Y = y + 25; const sel = (k, id) => () => { pickT = pickT?.[0] === k && pickT[1] === id ? null : [k, id]; }, is = (k, id) => pickT?.[0] === k && pickT[1] === id;
    const title = (s, r) => { text(q, s, ox - 86, Y, { font: 'b', color: 'y' }); text(q, r, ox + 86, Y + 1, { font: 's', align: 1, color: 'l' }); Y += 13; }, tile = (k, id, x, w, on, s, c, b = 'card') => { push({ id: `${k}_${id}`, x, y: Y, w, h, go: sel(k, id) }); board(q, x, Y, w, h - 1, on ? b : 'dark', { plain: true }); if (is(k, id)) frame(q, x, Y, w, h - 1); text(q, s, x + w / 2, Y + (h - 13) / 2, { font: 's', align: 0.5, color: c }); };
    title('기본기', `${save.tech.length}/4`); base.forEach(([t, d], i) => { const on = save.tech.includes(t); tile('t', t, ox - 86 + i * 43.3, 42, on, on || save.note[t] ? d.name : '?', on ? 'c' : 'l'); }); Y += h + 2;
    if (save.kit.length || save.saw?.length) { title('응용기', `${save.kit.length}/12`); HAND_IDS.forEach((id, i) => { const on = save.kit.includes(id), saw = on || save.saw?.includes(id), x = ox - 86 + i % 4 * 43.3; tile('h', id, x, 42, on, saw ? SHORT[id] : '?', on ? 'c' : 'l'); if (mastered(save, id)) star(q, x + 38, Y + 4); if (i % 4 === 3) Y += h; }); Y += 2; }
    if (fusing()) { title('합체기', `${found(save)}/10`); FUSE_IDS.forEach((id, i) => { const on = !!save.fuse?.[id], P = clue(save, id).map((p) => (p ? SHORT[p] : '?')).join(' + '); tile('f', id, ox - 86 + i % 2 * 87, 85, on, on ? FUSES[id].name : P, on ? 'c' : 'l', 'red'); if (i % 2) Y += h; }); Y += 2; }
    const d = Math.min(110, H - 50 - Y), T = (s, i, c = 'c') => text(q, s, ox - 80, Y + 5 + i * 14, { font: i ? 's' : 'b', color: c }); board(q, ox - 86, Y, 172, d, 'card'); if (!pickT) { T('기술을 누르면 설명이 나온다', 0, 'l'); const L = save.odd ?? [], o = L[Math.floor(v.now / 3) % L.length]; if (fusing() || L.length) T(L.length ? `안 맞는 짝: ${ODD[o].slice(0, 2).map((k) => (k === 'drive' ? '드라이브 라켓' : SHORT[k])).join(', ')}` : '응용기 둘이 이어지면 합체기다', 1, L.length ? RED : 'c'); if (L.length) T(ODD[o][2], 2, 'l'); return; }
    const [k, id] = pickT, far = d > 56;
    if (k === 't') { const t = X.TECH[id], on = save.tech.includes(id), n = save.note[id] ?? 0; T(on || n ? t.name : '아직 못 본 기본기', 0, 'y'); T(on ? t.how : `${Object.values(TYPES).find((z) => z.tech === id)?.name ?? ''} 상대에게서 배운다`, 1); T(on ? '내 기술이다' : n >= X.NEED ? '벽에서 베끼면 된다' : `잘 받아내기 ${n}/${X.NEED}`, 2, on ? 'M' : 'l'); return; }
    if (k === 'f') { const F = FUSES[id], R = save.fuse?.[id], P = clue(save, id).map((p) => (p ? HANDS[p].name : '?')).join(' + '); T(R ? F.name : '못 찾은 합체기', 0, 'y'); if (R) text(q, `${R.n}번`, ox + 80, Y + 6, { font: 's', align: 1, color: 'l' }); T(R && !far ? F.how : P, 1); T(R ? (far ? F.how : F.gain) : '둘을 같이 끼우고 이어 친다', 2, R ? (far ? 'c' : 'M') : 'l'); if (R && far) T(F.gain, 3, 'M'); return; }
    const E = HANDS[id], own = save.kit.includes(id), saw = own || save.saw?.includes(id), n = save.skill?.[id] ?? 0, fx = X.fx.list(), g = FOES[giver(id)]; T(saw ? E.name : '아직 못 본 응용기', 0, 'y'); if (!saw) { T(met(g.id) ? `${JOSA(g.name, '을', '를')} 이기면 보여 준다` : '새 상대를 이기면 본다', 1, 'l'); return; }
    T(E.plus, 1, 'M'); T(E.minus, 2, RED); if (own) text(q, n >= MASTER ? '손에 익었다' : `${n}/${MASTER}번`, ox + 80 - (n >= MASTER ? 9 : 0), Y + 6, { font: 's', align: 1, color: n >= MASTER ? 'y' : 'l' }); if (n >= MASTER) star(q, ox + 77, Y + 11);
    if (!C?.cur) { push({ id: 'wall', x: ox + 24, y: Y + d - 30, w: 62, h: 30, go: () => X.lesson(id) }); board(q, ox + 28, Y + d - 21, 54, 17, own ? 'dark' : 'red', { plain: true }); text(q, own ? '따라 치기' : '베끼기', ox + 55, Y + d - 18, { font: 's', align: 0.5, color: own ? 'l' : 'c' }); }
    if (far && n >= MASTER && fx.length) { const at = save.skillFx?.[id]; push({ id: 'fx', x: ox - 86, y: Y + d - 18, w: 108, h: 20, go: () => { const L = [null, ...fx], k = L[(L.indexOf(at ?? null) + 1) % L.length]; save.skillFx ??= {}; if (k) save.skillFx[id] = k; else delete save.skillFx[id]; store(); sfx.page(); } }); text(q, `효과: ${at ? X.fx.name(at) : '따로 없음'} (바꾼다)`, ox - 80, Y + 47, { font: 's', color: 'y' }); }
  }
  function people(v, C) {
    const { q, ox, H, y } = v; page ??= Math.min(DIVS.length - 1, C?.div ?? 0); const L = PAGES[page], n = L.length > 6 ? 5 : L.length > 5 ? 6 : 5, two = L.length > n, cw = 173 / n, Y0 = y + 45, ch = Math.max(26, Math.min(two ? 42 : 56, Math.floor((H - 50 - 111 - Y0) / (two ? 2 : 1)) - 2));
    const name = page < DIVS.length ? DIVS[page].name : '라이벌', got = L.filter((id) => C?.book[id]?.w).length, turn = (d) => { page = (page + d + PAGES.length) % PAGES.length; face = PAGES[page].find(met) ?? PAGES[page][0]; };
    push({ id: 'prev', x: ox - 86, y: y + 23, w: 40, h: 21, go: () => turn(-1) }); push({ id: 'nextp', x: ox + 46, y: y + 23, w: 40, h: 21, go: () => turn(1) }); for (const e of [-1, 1]) for (let i = 0; i < 5; i++) rect(q, ox + e * (76 + i) - (e < 0 ? 0 : 1), y + 29 + i, 1, 9 - i * 2, 'y'); text(q, name, ox - 4, y + 28, { font: 'b', align: 1 }); text(q, `${got}/${L.length}명`, ox + 4, y + 29, { font: 's', color: 'l' });
    if (!L.includes(face)) face = L.find(met) ?? L[0];
    L.forEach((id, i) => { const X0 = ox - 86 + i % n * cw, Y = Y0 + Math.floor(i / n) * (ch + 2), k = met(id) || (id === 'sunja' && save.wins.sunja), f = FOES[id]; push({ id: `p_${id}`, x: X0, y: Y, w: cw - 2, h: ch, go: () => { face = id; } }); bust(lookOf(id), X0, Y, cw - 2, ch, k ? f.c : 'n', { ink: !k }); if (face === id) frame(q, X0, Y, cw - 2, ch); if (C?.book[id]?.w) { rect(q, X0 + cw - 14, Y + ch - 13, 12, 12, 'k'); rect(q, X0 + cw - 13, Y + ch - 12, 10, 10, 'r'); text(q, '승', X0 + cw - 8, Y + ch - 12, { font: 's', align: 0.5 }); } });
    const Y = Y0 + (two ? 2 : 1) * (ch + 2) + 2, f = FOES[face], k = met(face) || (face === 'sunja' && save.wins.sunja), b = C?.book[face], kn = know(face), G = b && trickOf(f, { away: true }), e = G ? 13 : 0; board(q, ox - 86, Y, 172, 93 + e, 'card');
    if (!k) { text(q, kn ? f.name : '아직 못 만난 상대', ox, Y + 22, { font: 'b', align: 0.5, color: kn ? 'c' : 'l' }); if (kn) text(q, `옆에서 봤다. ${habit(f)}`, ox, Y + 38, { font: 's', align: 0.5, color: 'y' }); text(q, f.rival ? '더 높은 곳에 있다' : f.guest ? '대회에 초청받아 온다' : f.bench ? '다음 시즌에 올라온다' : `${DIVS[f.div].name}에서 만난다`, ox, Y + (kn ? 54 : 42), { font: 's', align: 0.5, color: 'l' }); return; }
    const no = `표본 ${String(PEOPLE.indexOf(face) + 1).padStart(2, '0')} ${f.name}`; text(q, no, ox - 80, Y + 6, { font: 'b' }); if (textW(no, 'b') + textW(f.team, 's') < 118) text(q, f.team, ox - 74 + textW(no, 'b'), Y + 7, { font: 's', color: 'l' }); if (b) text(q, `${b.w}승 ${b.l}패`, ox + 80, Y + 7, { font: 's', align: 1, color: 'y' }); const w = typeTag(q, f, ox - 80, Y + 22); text(q, TYPES[f.type].tip, ox - 74 + w, Y + 22, { font: 's', color: 'M' });
    text(q, f.rival ? (kn > 1 ? '버릇을 다 안다. 더 없다' : `진심으로 이긴 횟수 ${b?.d ?? 0}/${face === 'xeno' ? 1 : 2}`) : habit(f), ox - 80, Y + 36, { font: 's', color: kn > 1 ? 'c' : 'y' }); if (!f.rival && kn > 1) text(q, '다 안다', ox + 80, Y + 36, { font: 's', align: 1, color: 'M' }); if (G) text(q, `「${G.name}」 ${b.k ? G.tell : '아직 못 봤다'}`, ox - 80, Y + 50, { font: 's', color: b.k ? 'c' : 'l' }); text(q, `관찰: ${SEEN[face]}`, ox - 80, Y + 50 + e, { font: 's', color: 'y' });
    if (b && !C.cur) btn('spar', ox + 2, Y + 63 + e, 80, 26, '재조사', () => go(() => play(face, 'spar'))); if (b && !C.cur && f.rival && X.own('lamp')) btn('hard', ox - 82, Y + 63 + e, 80, 26, '진심 재조사', () => go(() => play(face, 'spar', false, true))); else if (b) { const L = FUSE_IDS.filter((id) => save.fuse?.[id]?.foes.includes(face)); if (L.length) { text(q, '먹힌 합체기', ox - 80, Y + 63 + e, { font: 's', color: 'l' }); text(q, L.slice(0, 2).map((id) => FUSES[id].name).join(', ') + (L.length > 2 ? ` +${L.length - 2}` : ''), ox - 80, Y + 76 + e, { font: 's', color: 'y' }); } else if (!C.cur) text(q, '연습 한 판', ox - 80, Y + 70 + e, { font: 's', color: 'l' }); }
  }
  /** 다시 보기: 만화 일곱 쪽, 제노의 낡은 수첩 다섯 장, 결말 넷 */
  function records(v) {
    const { q, ox, H, y } = v; if (heardAt != null) return hearsay(v); const seen = (id) => save.seen.includes(id), again = (lines) => () => go(() => X.replay(lines, () => open('book'))), h = Math.min(30, Math.floor((H - 50 - y - 26 - 56) / 8)); let Y = y + 27;
    const tile = (id, x, w, on, s, run, c = 'card') => { if (on) push({ id, x, y: Y, w, h: h - 2, go: run }); board(q, x, Y, w, h - 2, on ? c : 'dark', { plain: !on }); text(q, on ? s : '? ? ?', x + w / 2, Y + h / 2 - 7, { font: 's', align: 0.5, color: on ? 'c' : 'l' }); }, title = (s, r) => { text(q, s, ox - 86, Y, { font: 'b', color: 'y' }); text(q, r, ox + 86, Y + 1, { font: 's', align: 1, color: 'l' }); Y += 14; };
    const L = Object.entries(COMICS); title('만화', `${L.filter(([, c]) => seen(c[1])).length}/${L.length}`); L.forEach(([id, [s, at]], i) => { tile(`c_${id}`, ox - 86 + i % 2 * 87, 85, seen(at), s, again([['#comic', id]])); if (i % 2 || i === L.length - 1) Y += h; });
    title('제노의 낡은 수첩', `${OLD_AT.filter(seen).length}/5장`); OLD.forEach((_, i) => tile(`o_${i}`, ox - 86 + i * 34.7, 33.2, seen(OLD_AT[i]), `${i + 1}장`, again([['#old', i]]))); Y += h;
    const n = PZ.CLUES.map((_, d) => PZ.heard(save, d)); title('제노 목격담', `${n.reduce((a, b) => a + b, 0)}/${PZ.CLUES.reduce((a, c) => a + c.say.length, 0)}`); PZ.CLUES.forEach((c, d) => tile(`q_${d}`, ox - 86 + d * 34.7, 33.2, n[d] > 0 || d <= (Cn()?.div ?? -1), `${n[d]}/${c.say.length}`, () => { heardAt = d; sfx.page(); })); Y += h;
    title('최종 보고서', `${(save.ends ?? []).length}/4`); ENDS.forEach((e, i) => { tile(`e_${e.id}`, ox - 86 + i % 2 * 87, 85, save.ends?.includes(e.id), e.name, again([['#comic', `e_${e.id}`]]), 'red'); if (i % 2) Y += h; });
  }
  /** 목격담 한 부: 의문 하나와 들은 말. 못 들은 줄은 비어 있다 */
  function hearsay({ q, ox, H, y }) {
    const d = heardAt, K = PZ.CLUES[d], n = PZ.heard(save, d), Y = y + 28, h = Math.min(24, Math.floor((H - 56 - Y - 46) / 7)); board(q, ox - 86, Y, 172, 42 + K.say.length * h, 'card'); text(q, `${d + 1}부 · ${n}/${K.say.length}`, ox - 78, Y + 7, { font: 's', color: 'l' }); text(q, K.ask, ox - 78, Y + 20, { font: 'b', color: 'y' });
    K.say.forEach((t, i) => text(q, i < n ? `“${t}”` : '? ? ?', ox - 78, Y + 40 + i * h, { font: 's', color: i < n ? 'c' : 'l' })); push({ id: 'hear', x: ox - 86, y: Y, w: 172, h: H - 50 - Y, go: () => { heardAt = null; sfx.page(); } }); text(q, n < K.say.length ? '이기면 하나씩 듣는다' : '다 들었다', ox, Y + 48 + K.say.length * h, { font: 's', align: 0.5, color: 'l' });
  }
  /** 최종 보고서: 마지막 줄을 고른다. 지구인을 얼마나 들여다봤느냐에 따라 열린다 */
  function final() {
    const C = Cn(); if (C.phase !== 'champ' || C.div !== CR.TOP) return X.toGym(); const v = head(C.title ? '보고서 정정' : '최종 보고서'), { q, ox, H, y } = v, h = Math.min(56, Math.floor((H - 50 - y - 22) / 4)); text(q, C.title ? '작년의 마지막 줄을 고쳐 쓴다' : '마지막 줄은 내가 고른다. 내년에 고칠 수 있다', ox - 86, y + 2, { font: 's', color: 'l' });
    ENDS.forEach((e, i) => { const Y = y + 18 + i * h, ok = e.ok(save), on = pickEnd === e.id, had = save.ends?.includes(e.id); if (ok) push({ id: `e_${e.id}`, x: ox - 86, y: Y, w: 172, h: h - 3, go: () => { pickEnd = e.id; } }); board(q, ox - 86, Y, 172, h - 3, on ? 'card' : 'dark', { plain: !ok }); if (on) frame(q, ox - 86, Y, 172, h - 3); text(q, ok ? e.line[0] : '조사 부족', ox - 78, Y + h / 2 - 16, { font: 'b', color: ok ? 'c' : 'l' }); text(q, ok ? e.line[1] : e.need(save), ox - 78, Y + h / 2 - 1, { font: ok ? 'b' : 's', color: ok ? 'y' : 'l' }); if (had) text(q, '보낸 적 있다', ox + 80, Y + 6, { font: 's', align: 1, color: 'M' }); });
    if (pickEnd) btn('send', ox - 86, H - 44, 112, 34, '송신한다', () => go(() => { const id = pickEnd; pickEnd = null; save.ends ??= []; if (!save.ends.includes(id)) save.ends.push(id); save.lastEnd = id; CR.promote(C); store(); X.ending(id); }), { main: true }); else { board(q, ox - 86, H - 40, 112, 26, 'dark', { plain: true }); text(q, '위에서 고른다', ox - 30, H - 32, { font: 's', align: 0.5, color: 'l' }); } btn('back', ox + 30, H - 44, 56, 34, '탁구장으로', X.toGym);
  }

  // ── 길: 다섯 부 ──
  function path() {
    const C = Cn(), at = C?.title ? DIVS.length : C ? C.div : 0, v = head('지구 정복까지', C?.title ? '정복 완료' : `5분의 ${at}`), { q, ox, H, y } = v, h = Math.min(50, Math.floor((H - 50 - y - 22) / 5)); text(q, C?.title ? `세계 챔피언. 방어 ${C.title.n}번` : '리그 4위 안, 대회 우승, 그러면 윗부다', ox - 86, y + 2, { font: 's', color: 'l' });
    [4, 3, 2, 1, 0].forEach((i, j) => { const D = DIVS[i], Y = y + 18 + j * h, on = i === at, done = i < at, seen = save.hung.includes(D.host) || met(D.host) || D.host === 'sunja'; board(q, ox - 86, Y, 172, h - 3, on ? 'red' : done ? 'card' : 'dark', { plain: !on }); bust(D.host, ox - 82, Y + 3, 28, h - 10, seen ? FOES[D.host].c : 'n', { ink: !seen, face: done ? 'down' : null }); const T = Y + Math.round((h - 30) / 2); text(q, D.name, ox - 46, T, { font: 'b', color: on || done ? 'c' : 'l' }); text(q, done ? `${D.cup} 우승` : on ? S_(C) : `${D.cup}. ${seen ? FOES[D.host].name : '누군가'}의 대회`, ox - 46, T + 14, { font: 's', color: on ? '#ffe3b0' : 'l' }); racketIcon(ox + 74, Y + h / 2 - 5, X.PEG[D.host], done, 0.6); });
    btn('back', ox - 50, H - 44, 100, 34, '탁구장으로', X.toGym, { main: true });
  }
  const S_ = (C) => (!C ? '아직 신청 전이다' : C.season.r ? `지금 ${CR.place(C.season)}위` : '맨 아랫줄에서 시작한다');

  // ── 결과 ──
  /** 끼운 것이 통했나: 합체기나 응용기가 터진 랠리에서 딴 점수로 말한다. 한 번도 안 터졌으면 까닭을 적는다 */
  function triedLine(M, w) {
    if (M.kind === 'show') return null; const top = (L) => L.map((h) => [h, M.won?.[h] ?? 0]).sort((a, b) => b[1] - a[1])[0], F = top(FUSE_IDS), L = (M.hands ?? []).filter((h) => !['corner', 'rush'].includes(h)), best = top(L);
    if (F[1]) return [`합체기 「${nameOf(F[0])}」로 ${F[1]}점`, 'y']; if (best?.[1]) return [`가설 적중. 「${nameOf(best[0])}」로 ${best[1]}점`, 'M']; const cold = L.find((h) => !M.tot?.[h]); if (cold && M.kind !== 'spar') return [`${SHORT[cold]}: ${MISSED[cold]}`, RED];
    return best && !w ? [`정정. 「${nameOf(best[0])}」, 효과 없음`, RED] : null;
  }
  function end() {
    if (X.overT() < 1.1) return; const M = X.mode(), m = X.m(), C = Cn(), f = M.foe, w = m.winner === 'me'; X.dim(); const { q, ox, oy, H, now } = V(), champ = M.end === 'champ', low = H < 350, y = TOON.on ? Math.max(oy + 6, 24) : Math.max(oy + 30, 46), D = TOON.on ? 26 : 0, BIG = TOON.on ? 92 : 0;
    (w ? gold : big)(champ ? (C.title && M.wasTitle ? '방어 성공' : `${DIVS[M.div].cup} 우승`) : w ? '이겼다' : M.end === 'out' ? (M.wasTitle ? '타이틀 상실' : '탈락') : '졌다', ox, y, champ ? 2 : 3, 0.5);
    drawFigure(q, X.heroKey(), w ? 'fist' : 'again', w ? 1 + Math.floor(now * 3) % 2 : Math.min(3, Math.floor((X.overT() - 0.7) * 3.2)), ox - (TOON.on ? 42 : 38), y + 106 + D, { size: BIG }); drawFigure(q, lookOf(f.id), w ? 'kneel' : 'fist', w ? 2 : 1 + Math.floor(now * 3) % 2, ox + 42, y + 106 + D, { flip: true, face: w ? 'down' : 'happy', size: BIG });
    const Y = y + 114 + D, L = []; if (M.move) { const { from, to } = M.move; L.push([C.season.r === 1 ? `${to}위로 출발` : from === to ? `순위 그대로 ${to}위` : `${from}위에서 ${to}위로`, to < from ? 'M' : to > from ? RED : 'c']); } if (M.kind === 'show') L.push([w ? '세계 1위를 이겼다' : m.score.me ? `세계 1위에게 ${m.score.me}점` : '한 점도 못 땄다. 아직은', 'y']);
    if (M.end === 'out' && !M.wasTitle) L.push(['세 판 치면 다시 붙는다', 'y']); const T = triedLine(M, w), PR = (M.prize ?? []).filter((p) => p.k !== 'peg'), slim = low && w && PR.length; if (T && !slim) L.push(T); if (slim) L.push([PR[0].k === 'goods' ? `${GOODS[PR[0].id].name}, 옷장에 넣었다` : PR[0].k === 'clue' ? `“${PZ.CLUES[PR[0].d].say[PR[0].n]}”` : `「${prizeName(PR[0])}」 봤다. 벽에서 베낀다`, 'y']); if (low && !w && PR.length) L.splice(1, 9, [`이겼으면 ${PZ.tease(PR[0], prizeName)}`, 'y']); if (M.eased) L.push(['다음 판은 공이 더 느리다', 'M']); if (!w) L.push([(C.book[f.id]?.l ?? 0) > 2 && !low ? `오순자: ${HINT[f.type]}` : TYPES[f.type].tip, 'M']); if (M.learned && !M.fresh && !f.rival && !low) L.push(['버릇을 수첩에 다 적었다', 'c']); if (M.fresh && !f.rival && !low) L.push([`버릇: ${f.habits.length ? (w ? HABITS[f.habits[0]].name : '반만 적었다') : '없다'}`, 'c']); if (!w && PR.length) L.length = Math.min(L.length, 3); const rowsH = L.length * 15 + 23; board(q, ox - 84, Y, 168, rowsH, 'card'); text(q, `${f.name}: ${w ? f.win : f.loss}`, ox, Y + 6, { font: 's', align: 0.5, color: 'l' }); L.forEach(([s, c], i) => text(q, s, ox, Y + 21 + i * 15, { font: i || M.kind === 'spar' ? 's' : 'b', align: 0.5, color: c }));
    let Z = Y + rowsH + 4; if (!low) for (const p of w ? PR : PR.slice(0, 1)) { const G = p.k === 'goods' ? GOODS[p.id] : null, K = p.k === 'clue' ? PZ.CLUES[p.d] : null, x = ox - 84; board(q, x, Z, 168, w ? 32 : 24, w ? 'red' : 'dark', { plain: !w });
      if (!w) { prizeIcon(q, p, x + 17, Z + 12); text(q, `이겼으면 ${PZ.tease(p, prizeName)}`, x + 33, Z + 7, { font: 's', color: 'y' }); Z += 27; continue; }
      if (p.k === 'hand') handIcon(p.id, x + 7, Z + 6, 'y', 2); else prizeIcon(q, p, x + 17, Z + 16, true); text(q, G ? G.name : K ? K.ask : `「${prizeName(p)}」`, x + 33, Z + 4, { font: 'b', color: 'y' }); text(q, G ? `“${PZ.HAND_OVER[p.id]}”` : K ? `“${K.say[p.n]}”` : '봤다. 벽에서 베낄 수 있다', x + 33, Z + 18, { font: 's' }); if (K) text(q, `${p.n + 1}/${K.say.length}`, x + 162, Z + 5, { font: 's', align: 1 });
      if (G) { const on = save.wear[G.slot] === p.id; push({ id: 'try', x: x + 116, y: Z, w: 52, h: 32, go: () => { save.wear = { ...save.wear, [G.slot]: on ? undefined : p.id }; store(); sfx.page(); } }); board(q, x + 124, Z + 3, 39, 14, on ? 'dark' : 'card', { plain: true }); text(q, on ? '썼다' : '써 본다', x + 143.5, Z + 5, { font: 's', align: 0.5 }); } Z += 35; } if (!w && !(low && M.kind === 'cup')) X.whyLine(Z + 3);
    if (M.kind === 'cup' && !champ && !M.wasTitle) for (let i = 0; i < C.cup.all; i++) ballIcon(ox + (i - (C.cup.all - 1) / 2) * 26, H - 103, i < M.balls || (!w && i === M.balls && X.overT() < 1.9 && Math.floor(X.overT() * 10) % 2 === 0), 1.5);
    const go2 = (label, run) => btn('next', ox - 74, H - 84, 148, 36, label, () => go(run), { main: true });
    if (M.kind === 'league') go2('순위표', () => open('table')); else if (M.kind === 'show') go2('탁구장으로', X.enterGym); else if (M.end === 'next' && ['lesson', 'drill'].includes(X.next().kind)) btn('next', ox - 74, H - 84, 148, 36, X.next().label, X.next().run, { main: true }); // 대회 사이에도 배울 것이 하나 있으면 먼저 배운다
    else if (M.end === 'next') go2(`${CR.ROUNDS[M.round + 1]}으로`, () => (C.cup.i === 2 && !save.seen.includes(['promise', 0, 0, 0, 'cup4'][M.div] || 'promise') && [0, CR.TOP].includes(M.div) ? X.enterGym() : open('cup'))); else if (M.end === 'again') go2('…다시.', () => { CR.beginCup(C); store(); play(C.cur.id, 'cup', true); }); else if (M.end === 'champ') go2(M.guest ? `${JOSA(f.name, '이', '가')} 온다` : '탁구장으로', M.guest ? X.visit : X.enterGym); else go2('탁구장으로', X.enterGym);
    if (['next', 'again'].includes(M.end)) { btn('kit', ox - 74, H - 44, 72, 28, '장비', () => { open('kit'); home = 'cup'; }); btn('hub', ox + 2, H - 44, 72, 28, '탁구장으로', X.toGym); } else if (M.kind === 'league') btn('hub', ox - 74, H - 44, 148, 28, '탁구장으로', X.toGym);
  }
  /** 경기 앞 카드의 글: [위의 작은 글, 큰 제목, 한마디, 규칙 두 줄] */
  function card0() {
    const M = X.mode(), f = M.foe, C = Cn(), S = C.season, T = TYPES[f.type], D = DIVS[C.div]; const what = M.kind === 'league' ? `${D.name} ${S.r + 1}/${S.rounds}${M.trick?.at ? ` · ${M.trick.at}` : ''}` : M.kind === 'cup' && C.title ? `타이틀 방어전 · ${C.title.n + 1}번째` : M.kind === 'cup' ? `${D.cup} ${CR.ROUNDS[C.cup.i]} · 공 ${C.cup.balls}개` : M.kind === 'show' ? `시범전 · ${CR.SHOW[C.div]?.[0] ?? 3}점 먼저` : `연습 한 판${M.trick?.at ? ` · ${M.trick.at}` : ''}`;
    return { what, title: `${f.team} · ${T.name}${M.trick?.tell && !M.trick.at ? ` · 「${M.trick.name}」` : ''}`, say: f.line, rule: M.deep && FOES[f.id].div === C.div ? null : (M.trick ?? T).rule };
  }
  /** 벤치에 놀러 온 사람의 한마디 */
  const word = (id) => (id === 'sunja' ? ['시 리그는 공이 다르다.', '전국은 멀다. 밥 먹고 가.', '비행기는 처음이다.', '지면 집에 가자. 이기고.', '회비는 냈냐.'][Math.max(0, (Cn()?.div ?? 0) - 1)] ?? FOES[id].win : FOES[id].win);
  return { word, screens: { pick, table, cup, kit, book, path, final }, open, play, resume, reopen, settle, end, card0, full, show3: () => play('xeno', 'show') };
}
