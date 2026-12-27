// 납작한 도트 화면의 로비, 첫 화면, 점수판, 대진 카드. 무엇을 보여 줄지는 lobby.js 와 같고 놓는 자리와 그림만 다르다. docs/flat-design.md
import { lay, ball, CREAM, cutOf, icon, INK, MAUVE, NAVY, oval, PAL, PAPER, plate, poly, SUN, CORAL } from './flat.js?v=32';
import { bust as bust_, lamp, net, rug, table } from './toon.js?v=32';
import { RUG } from './ui.js?v=32';
import * as CR from './career.js?v=32';
import { DIVS, FOES } from './foes.js?v=32';
import { makeLobby, PART } from './lobby.js?v=32';
import { levelOf } from './base.js?v=32';

const SAYS = ['…벽은 응답이 없습니다.', '공이 색으로 보입니다.', '더듬이는 못 본 걸로.', '정복까지 몇 판입니까.'];
/** 건물 안 물건 자리 [가운데, 발끝(보도 줄에서 위로)] */
const SHOP = { photo: [45, 49], lamp: [-27, 24], stove: [26, 24], score: [41, 24], coffee: [54, 23], plant: [54, 9], chair: [-26, 9], bag: [38, 9], basket: [-12, 9] }, SMALL = 0.6;
export function makeFlatLobby(X) {
  const base = makeLobby(X), { save, text, textW, btn, push, col } = X; let said = null, press = null, inside = false;
  const F = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.round(w * 2) / 2, Math.round(h * 2) / 2); };
  const place = () => { const { W, H, ox, oy } = X.view(), top = Math.max(5, Math.min(24, oy - 14)), tab = H - 40, go = tab - 41, card = go - 30, g = Math.min(card - 25, top + 246); return { W, H, ox, oy, top, tab, go, card, g, cut: cutOf(g - top - 40) }; };
  /** 간판 글씨. 2층을 덜어 낸 만큼 내려온다 */
  const sign = (q, ox, g, cut) => text(q, '새마을 탁구장', ox - 4, g + 1 - (354 - cut) / 2 + 4, { font: 'b', k: 1.4, align: 0.5, color: CREAM });
  /** 정찰 기지: 관원이 모일수록 건물에 하나씩 붙는다(base.js). 새로 선 것은 위에서 내려앉는다 */
  let grown = -9;
  function base_(q, ox, g, cut, now) {
    const G = save.gym, lv = levelOf(G?.mem); if (!lv) return; if (lv > (G.saw ?? 0)) { G.saw = lv; grown = now; X.grew(); } const Y = g + 1 - (354 - cut) / 2, t = Math.min(1, (now - grown) / 0.45), fall = (n) => (n === lv ? Math.round((1 - t) * (1 - t) * -24) : 0), blink = Math.floor(now * 1.5) % 2;
    if (cut < 100) for (const x of [-28.5, -3, 22.5]) { const y = g + 1 - (179 - cut) / 2; oval(q, ox + x, y, 7.5, 7.5, '#f4d38e'); oval(q, ox + x - 2, y - 2, 3, 3, '#fbeac0'); F(q, ox + x - 0.75, y - 7.5, 1.5, 15, PAL.green2); F(q, ox + x - 7.5, y - 0.75, 15, 1.5, PAL.green2); } // 불 켜진 창
    for (let i = 0; i < 11; i++) for (const y of [1.5, 17.5]) { const on = (i + (y > 9 ? 1 : 0)) % 2 === blink; F(q, ox - 52 + i * 9.7, Y + y, 2, 2, on ? '#fbeac0' : '#e0a95f'); } // 간판 전구
    if (lv > 1) { const x = ox - 40, y = Y + fall(2); F(q, x - 0.5, y - 17, 1.5, 17, INK); for (const [d, w] of [[-16, 15], [-12, 19], [-8, 13]]) { F(q, x - w / 2, y + d, w, 1.5, INK); for (let i = 0; i <= 3; i++) F(q, x - w / 2 + i * (w - 1) / 3, y + d - 1.5, 1, 4, INK); } F(q, x - 1, y - 19, 2.5, 2.5, blink ? CORAL : INK); } // 빨래 건조대라고 부르는 안테나
    if (lv > 2) { const x = ox + 36, y = Y + fall(3); poly(q, [[x - 4, y], [x - 1, y - 7], [x + 1, y - 7], [x + 4, y]], INK); for (const [r, c] of [[9.5, INK], [8.5, CREAM]]) { q.save(); q.beginPath(); q.moveTo(x - 13, y - 20); q.lineTo(x + 13, y - 2); q.lineTo(x - 13, y + 2); q.clip(); oval(q, x, y - 11, r, r, c); q.restore(); } poly(q, [[x - 8, y - 17], [x - 7.2, y - 18], [x + 8.2, y - 6], [x + 7.5, y - 5]], INK); poly(q, [[x, y - 11], [x + 1, y - 11], [x + 6, y - 17], [x + 5, y - 17]], INK); oval(q, x + 5.5, y - 17.5, 2, 2, INK); oval(q, x + 5.5, y - 17.5, 1.2, 1.2, blink ? SUN : CORAL); } // 접시
    if (lv > 3) { const x = ox - 3, y = Y + fall(4); q.save(); q.beginPath(); q.rect(x - 15, y - 20, 30, 17); q.clip(); oval(q, x, y - 4, 13, 13, INK); oval(q, x, y - 4, 12, 12, PAL.lav); oval(q, x - 3, y - 7, 5, 5, '#beb1cf'); F(q, x + 1, y - 17, 4, 13, INK); F(q, x + 1.5, y - 16, 3, 12, SUN); q.restore(); F(q, x - 14, y - 4, 28, 4, INK); F(q, x - 13.5, y - 3.5, 27, 3, NAVY); poly(q, [[x + 2, y - 12], [x + 4, y - 9.5], [x + 13, y - 16], [x + 11.5, y - 18.5]], INK); } // 관측 돔
    if (lv > 4) { const x = ox + 72, y = Y + 34 + Math.round(Math.sin(now * 1.6) * 2) + fall(5) * 2; q.globalAlpha = 0.28; poly(q, [[x - 5, y + 4], [x + 5, y + 4], [x + 11, y + 30], [x - 11, y + 30]], '#f4d38e'); q.globalAlpha = 1; oval(q, x, y - 3, 7.5, 7, INK); oval(q, x, y - 3, 6.5, 6, '#a9cbd0'); oval(q, x - 2, y - 5, 2, 2, '#e4f1ee'); oval(q, x, y + 1, 15.5, 5, INK); oval(q, x, y + 0.5, 14.5, 4, PAL.green); oval(q, x, y - 0.5, 12, 1.5, '#a9c4ac'); for (let i = -2; i < 3; i++) F(q, x + i * 5 - 1, y + 1.5 - Math.abs(i) * 0.5, 2, 1.5, (i + blink) % 2 ? SUN : CORAL); } // 비행접시
  }
  const pill = (q, id, x, y, w, run) => { plate(q, x, y, w, 18, X.down(id) ? PAL.cream2 : CREAM, { n: 5 }); push({ id, x: x - 2, y: y - 5, w: w + 4, h: 28, go: run }); };
  function at(id) { if (inside) return base.at(id); const { ox, g } = place(), [x, y] = SHOP[id], [w, h] = X.propSize(id).map((v) => v * SMALL); return [ox + x - w / 2, g - y - h, w, h]; }

  /** 거리에서 본 탁구장. 꾸밀 때는 안으로 들어간다 */
  function scene(decor = false) {
    inside = !!decor; if (decor) { base.scene(decor); return; }
    const { W, H, ox, g } = place(); X.go0(`street${g}_${place().cut}`); const { q, now } = X.view(), C = RUG[X.look('rug')], who = X.guests(), L = [...who.sit, who.door].filter(Boolean).slice(0, 2);
    const cut = place().cut; base_(q, ox, g, cut, now); push({ id: 'sign', x: ox - 56, y: g - (354 - cut) / 2, w: 104, h: 24, go: X.build }); sign(q, ox, g, cut); X.pegs([-36, -22, -8, 7, 21, 35].map((x) => ox - 4 + x), g - (cut > 99 ? 61 : 108), 0.5); for (const id of ['photo', 'lamp', 'stove', 'score', 'coffee']) X.put(id);
    if (C) rug(q, ox + 6, g - 21, 36, g - 9, 42, C, false); table(q, ox + 6, g - 40, 27, g - 30, 34, 17, X.look('table')); net(q, ox + 6, g - 34, 31, 4); for (const id of ['plant', 'chair', 'bag', 'basket']) X.put(id);
    const spot = [[ox - 58, 0], [ox + 60, 1]], fy = g + 17; if (X.kids() > 0) X.child(0, ox - 34, g + 10); if (X.kids() > 4) X.child(1, ox + 36, g + 10);
    L.forEach((id, i) => { const [x, f] = spot[i]; X.figure(id, x, fy, !f); push({ id: i ? 'folk2' : 'folk', x: x - 20, y: fy - 58, w: 40, h: 60, go: () => { said = { x, y: fy - 60, s: X.word(id), t: now }; } }); });
    const hop = press != null && now - press < 0.2 ? 2 : 0; X.big(X.heroKey(), ox, g + 22 - hop, 74); lamp(q, X.look('light'), W, H);
    push({ id: 'hero', x: ox - 20, y: g - 52, w: 40, h: 74, go: () => { press = now; said = { x: ox + 4, y: g - 54, s: SAYS[Math.floor(now) % SAYS.length], t: now, me: true }; } });
  }
  /** 다섯 부 가운데 어디까지 왔나 */
  function road(q, y) {
    const { ox } = X.view(), C = save.career, now_ = C ? C.div : 0, w = 32, S = C?.season, part = !C ? 0 : C.title || C.phase === 'champ' ? 1 : C.phase === 'cup' ? 0.75 + C.cup.i * 0.08 : S && C.phase === 'league' ? S.r / S.rounds * 0.75 : 0;
    PART.forEach((s, i) => { const x = ox - w * 2.5 + i * w, on = i === now_, k = i < now_ ? 1 : on ? Math.max(0.08, part) : 0; F(q, x + 1, y, w - 2, 2.5, '#c3bcbd'); if (k) F(q, x + 1, y, (w - 2) * k, 2.5, i < now_ ? PAL.sage : MAUVE); text(q, s, x + w / 2, y + 4, { font: 's', align: 0.5, color: on ? PAL.mauve2 : i < now_ ? PAL.green2 : '#8f8796' }); });
    push({ id: 'road', x: ox - w * 2.5, y: y - 3, w: w * 5, h: 20, go: () => X.go('path') });
  }
  function pills(q, menu) {
    const { W, top } = place(), C = save.career, D = C ? C.div : 0, s = !C?.season ? '첫걸음' : C.title && C.phase !== 'cup' ? `챔피언 ${C.season.r ? `${CR.place(C.season)}위` : '방어 시즌'}` : C.phase === 'cup' ? DIVS[C.div].cup : `${DIVS[D].name} ${C.season.r ? `${CR.place(C.season)}위` : '새 시즌'}`;
    pill(q, 'goalR', 6, top, textW(s, 'b') + 16, X.goal); text(q, s, 14, top + 3.5, { font: 'b', color: INK });
    if (menu?.ledger.open()) { const n = `${X.dues()}`, k = textW(n, 'b') + 25; pill(q, 'duesR', W - 29 - k, top, k, menu.ledger.go); icon(q, 'coin', W - 29 - k + 10, top + 9, 1.2); text(q, n, W - 29 - 8, top + 3.5, { font: 'b', color: INK, align: 1 }); }
    icon(q, 'gear', W - 15, top + 9, 1.35, X.down('gear') ? MAUVE : INK); push({ id: 'gear', x: W - 27, y: top - 6, w: 26, h: 30, go: X.setup });
  }
  function lobby(task, run, menu) {
    const { W, ox, g, card, go } = place(); X.front(); const { q, now } = X.view(); pills(q, menu); road(q, place().top + 23);
    const x = Math.max(6, ox - 88), cw = Math.min(W - 12, 176), ids = base.next().slice(0, 3), n = ids.length; plate(q, x, card, cw, 26, CREAM, { n: 4 });
    text(q, base.eyebrow(), x + 7, card + 3, { font: 's', color: PAL.mauve2 }); text(q, task.why, x + 7, card + 14, { font: 's', color: INK });
    ids.forEach((id, i) => bust_(q, id, x + cw - 4 - (n - i) * 24, card - 8, 22, 32, col(FOES[id].c), { now: now + i }));
    btn('next', x, go, cw, 37, null, run, { main: true }); const d = X.down('next') ? 1 : 0, k = textW(task.label, 'b', 2) < cw - 16 ? 2 : textW(task.label, 'b', 1.4) < cw - 12 ? 1.4 : 1; text(q, task.label, ox, go + 18.5 + d - 5.5 * k, { font: 'b', k, align: 0.5, color: CREAM });
    tabs(q, 'gym', menu); if (said && now - said.t < (said.me ? 3.5 : 2.2)) { X.balloon(said.s, said.x, said.y); if (said.me) btn('closet', ox - 27, g + 1, 54, 19, '갈아입기', () => { said = null; X.go('shelf'); }, { font: 'r' }); }
  }
  function tabs(q, here, menu) {
    const { ox, W, tab } = place(), w = Math.min(W - 12, 176), x = ox - w / 2, u = w / 3, n = X.news(); plate(q, x, tab, w, 34, CREAM, { n: 4 }); for (const i of [1, 2]) F(q, x + u * i, tab + 9, 0.5, 16, INK);
    [['note', '수첩', 'note'], ['gym', '탁구장', 'bat'], ['ledger', '꾸미기', 'ledger']].forEach(([id, name, ic], i) => {
      const on = id === here, M = menu[id], ok = on || M.open(), cx = x + u * (i + 0.5), c = on ? MAUVE : ok ? INK : '#b3a9ad', d = X.down(`m_${id}`) ? 1 : 0; icon(q, ok ? ic : 'lock', cx, tab + 12 + d, 1.2, c); text(q, name, cx, tab + 22 + d, { font: 's', align: 0.5, color: c });
      if (!on) push({ id: `m_${id}`, x: x + u * i, y: tab - 2, w: u, h: 40, go: () => { if (ok) { if (id === 'note') X.sfx.page(); M.go(); } else X.say(M.lock); } }); if (ok && n[id]) { oval(q, cx + 11, tab + 6, 3, 3, INK); oval(q, cx + 11, tab + 6, 2.5, 2.5, CORAL); }
    });
  }
  function title(where, run) {
    const { W, H, ox, top } = place(), go = H - 62, g = Math.min(go - 54, top + 262); inside = false; X.go0(`street${g}_${cutOf(g - top - 62)}`); const { q, now } = X.view(); sign(q, ox, g, cutOf(g - top - 62)); table(q, ox + 6, g - 40, 27, g - 30, 34, 17, X.look('table')); net(q, ox + 6, g - 34, 31, 4); X.big(X.heroKey(), ox, g + 22, 74);
    X.front(); const p = X.view().q, y = top + 14, L = (dx, dy, c) => { text(p, '탁구로', ox + dx - 34, y - 8 + dy, { font: 'b', k: 2.8, align: 0.5, color: c }); text(p, '지구 정복', ox + dx, y + 25 + dy, { font: 'b', k: 4, align: 0.5, color: c }); }; for (const [a, b] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5], [-1, -1], [1, -1], [-1, 1], [1, 1], [-1.5, 3], [1.5, 3], [0, 4.5], [-1, 4], [1, 4]]) L(a, b, INK); L(0, 2.5, PAL.mauve2); L(0, 0, CREAM); ball(p, ox + 30, y + 14 - Math.round(Math.abs(Math.sin(now * 3)) * 9), 4);
    const s = where ?? '지구 정복, 십 년째 미착수.', w = textW(s, 'b') + 20; plate(p, ox - w / 2, go - 26, w, 18, where ? CREAM : NAVY, { n: 5 }); text(p, s, ox, go - 22.5, { font: 'b', align: 0.5, color: where ? INK : CREAM }); btn('go', ox - 82, go, 164, 42, null, run, { main: true }); text(p, where ? '이어 친다' : '시작한다', ox, go + 10 + (X.down('go') ? 1 : 0), { font: 'b', k: 2, align: 0.5, color: CREAM });
    icon(p, 'gear', W - 15, top + 9, 1.35, INK); push({ id: 'gear', x: W - 27, y: top - 6, w: 26, h: 30, go: X.setup });
  }

  // ── 점수판 ──
  let last = 1, bump = [0, 0, 0, 0];
  function score(top) {
    const { q, W, ox, now } = X.view(), m = X.m(), y = top, h = 20, L = 4, R = W - 4; if (m.score.me !== bump[0]) bump = [m.score.me, m.score.opp, now, 0]; if (m.score.opp !== bump[1]) bump = [m.score.me, m.score.opp, now, 1];
    plate(q, L, y, R - L, h, NAVY, { n: 2 }); [m.score.me, m.score.opp].forEach((n, i) => { const up = bump[3] === i && now - bump[2] < 0.25 && m.score.me + m.score.opp ? 2 : 0; text(q, `${n}`, ox + (i ? 14 : -14), y - 1 - up, { font: 'b', k: 2.1, align: 0.5, color: up ? SUN : CREAM }); }); F(q, ox - 1, y + 6, 2, 2, CREAM); F(q, ox - 1, y + 12, 2, 2, CREAM);
    text(q, '도민구', L + 8, y + 4.5, { font: 'b' }); text(q, m.R.name, R - 8, y + 4.5, { font: 'b', align: 1 });
    if (m.streak) { const s = `벽 ×${m.streak}`, w = textW(s, 'b') + 10; plate(q, L, y + h + 2, w, 13, m.streak >= 3 ? SUN : NAVY, { n: 2 }); text(q, s, L + w / 2, y + h + 3, { font: 'b', align: 0.5, color: m.streak >= 3 ? INK : CREAM }); }
    const mirror = m.R.rule === 'mirror', p = Math.max(0, mirror ? 1 - m.poise / m.R.poise : m.poise / m.R.poise), bw = Math.min(62, R - ox - 24), bx = R - bw, C = mirror ? SUN : p < 0.3 ? PAL.red : p < 0.6 ? PAL.orange : SUN; last += (p - last) * 0.12; F(q, bx, y + h + 2, bw, 5, INK); F(q, bx + 0.5, y + h + 2.5, bw - 1, 4, '#7f7690'); F(q, bx + 0.5, y + h + 2.5, (bw - 1) * Math.max(last, p), 4, CREAM); F(q, bx + 0.5, y + h + 2.5, (bw - 1) * p, 4, C); if (mirror) for (let i = 1; i < m.R.poise; i++) F(q, bx + bw * i / m.R.poise, y + h + 2, 0.5, 5, INK);
  }

  // ── 대진 카드 ──
  function versus(k, foe, { what, title, say, rule, to, name, c }) {
    const { q, W, H, ox, oy } = X.view(), s = 1 - (1 - Math.min(1, k / 0.22)) ** 3, y = Math.round(oy + 50), h = 136, D = 20, out = Math.round((1 - s) * W); X.view().q.fillStyle = PAPER; q.fillRect(0, 0, W, H); lay(0, 0, W, H, PAPER);
    const half = (e, color, id, nm) => { const m = e * out, P = e < 0 ? [[m, y], [ox + D / 2 + m, y], [ox - D / 2 + m, y + h], [m, y + h]] : [[ox + D / 2 + m, y], [W + m, y], [W + m, y + h], [ox - D / 2 + m, y + h]]; poly(q, P, color); const cx = ox + e * 47 + m; for (let i = 0; i < 5; i++) { const X0 = (e < 0 ? 4 : ox + 16) + i * 19 + m; poly(q, [[X0 + 8, y], [X0 + 13, y], [X0 - 3, y + h], [X0 - 8, y + h]], 'rgba(243,234,214,.16)'); }
      q.save(); q.beginPath(); for (const [a, b] of P) q.lineTo(a, b); q.clip(); X.big(id, cx, y + h + 34, 148); F(q, e < 0 ? m : ox - 12 + m, y + h - 17, W, 17, NAVY); lay(0, y + h - 17, W, 17, NAVY); q.restore(); text(q, nm, cx, y + h - 13.5, { font: 'b', align: 0.5 }); };
    half(-1, PAL.peach, X.heroKey(), '도민구'); half(1, c, foe, name); poly(q, [[ox + D / 2 - 1, y], [ox + D / 2 + 1, y], [ox - D / 2 + 1, y + h], [ox - D / 2 - 1, y + h]], INK); F(q, 0, y - 1, W, 1, INK); F(q, 0, y + h, W, 1, INK);
    if (k > 0.16) text(q, 'VS', ox, y + h / 2 - 16, { font: 'b', k: 3, align: 0.5, color: CREAM, line: 'k' });
    const w = textW(what, 'b') + 20; plate(q, ox - w / 2, y - 25, w, 18, MAUVE, { n: 5 }); text(q, what, ox, y - 21.5, { font: 'b', align: 0.5 }); text(q, title, ox, y + h + 9, { font: 'b', align: 0.5, color: PAL.mauve2 }); text(q, `“${say}”`, ox, y + h + 24, { align: 0.5, color: INK }); text(q, to, ox, y + h + 39, { font: 's', align: 0.5, color: PAL.gray2 });
    if (rule?.length) { const b = Math.max(...rule.map((l) => textW(l, 's'))) + 20, Y = Math.min(H - 42, y + h + 56); plate(q, ox - b / 2, Y, b, rule.length * 14 + 8, NAVY, { n: 3 }); rule.forEach((l, i) => text(q, l, ox, Y + 6 + i * 14, { font: 's', align: 0.5, color: i ? SUN : CREAM })); }
  }
  return { ...base, at, scene, lobby, title, score, versus };
}
