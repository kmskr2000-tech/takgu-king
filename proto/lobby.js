// 카툰 화면의 로비, 점수판, 대진 카드. 그리는 도구와 상태는 main.js 가 X 로 넘긴다. docs/toon-design.md
import { ball, bust, CORAL, hero, icon, INK, lamp, NAVY, net, round, rug, slant, SUN, table, TEAL } from './toon.js?v=41';
import { RUG } from './ui.js?v=41';
import { globe } from './road.js?v=41';
import * as CR from './career.js?v=41';
import { DIVS, FOES } from './foes.js?v=41';

export const PART = ['구', '시', '전국', '아시아', '세계'], SPOT = { photo: [-62, 74], coffee: [-80, -38], lamp: [-50, -40], plant: [82, -30], stove: [60, -40], score: [44, -40], chair: [-84, 6], bag: [84, 12], basket: [-73, 14] }, SAYS = ['…벽은 응답이 없습니다.', '공이 색으로 보입니다.', '더듬이는 못 본 걸로.', '정복까지 몇 판입니까.'];
export function makeLobby(X) {
  const { save, text, textW, btn, push, col } = X; let said = null, press = null;
  const fade = (q, y, h, a, b) => { const g = q.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); q.fillStyle = g; q.fillRect(0, y, X.view().W, h); };
  const chip = (q, id, x, y, w, run) => { slant(q, x, y, w, 19, X.down(id) ? '#2b4a78' : NAVY, 0.14); push({ id, x: x - 1, y: y - 4, w: w + 2, h: 27, go: run }); };

  /** 다섯 부 가운데 어디까지 왔나. 지금 부는 치른 경기만큼 찬다 */
  const roadW = () => (Math.min(X.view().W, 200) - 24) / 5, roadY = () => place().top + 25, slot = (i) => [X.view().ox - 6 - roadW() * (2.5 - i), roadY(), roadW() - 1.2];
  function road(q, y = roadY()) {
    if (!save.career?.season) return; /* 다섯 층을 그리기 전에는 띠도 없다 */ const { ox } = X.view(), C = save.career, at = C ? C.div : 0, w = roadW(), S = C?.season, part = !C ? 0 : C.title || C.phase === 'champ' ? 1 : C.phase === 'cup' ? 0.75 + C.cup.i * 0.08 : S && C.phase === 'league' ? S.r / S.rounds * 0.75 : 0; let x = ox - 6 - w * 2.5;
    PART.forEach((s, i) => { const on = i === at; slant(q, x + 0.6, y, w - 1.2, 3.4, 'rgba(18,35,63,.34)', 0.5); const k = i < at ? 1 : on ? Math.max(0.08, part) : 0; if (k) slant(q, x + 0.6, y, (w - 1.2) * k, 3.4, i < at ? TEAL : '#ffb61f', 0.5); text(q, s, x + w / 2, y + 4, { font: 's', align: 0.5, color: on ? '#c23a20' : NAVY }); x += w; });
    globe(q, x + 6, y + 2, 5.5); push({ id: 'road', x: ox - 6 - w * 2.5, y: y - 4, w: w * 5 + 12, h: 21, go: () => X.go('path') });
  }
  /** 다음에 만날 사람: 치다 만 상대, 대회 상대, 아니면 고를 수 있는 사람들 */
  function next() { const C = save.career; if (!C) return save.tut ? ['sunja'] : []; if (C.cur) return [C.cur.id]; if (C.phase === 'cup') return [CR.cupFoe(C)]; if (C.phase === 'champ') return CR.SHOW[C.div] ? ['xeno'] : []; if (C.phase !== 'league') return []; return C.season?.offer ?? []; }
  function eyebrow() { const C = save.career; if (!C || !C.season) return '새마을 탁구장'; const D = DIVS[C.div], S = C.season; return `${CR.yearOf(C)}년차 · ${C.phase === 'cup' ? D.cup : S.r >= S.rounds ? `${D.name} 끝` : `${D.name} ${S.r + 1}/${S.rounds}`}`; }

  const place = () => { const { W, H, ox, oy } = X.view(), top = Math.max(5, Math.min(24, oy - 14)), cy = H - 36 - 8 - 80, fy = Math.min(cy - 14, oy + 206), hy = top + 47; return { W, H, ox, oy, top, cy, fy, hy, hh: Math.min(205, H - 36 - hy - 24) }; };
  /** 물건 자리 [왼쪽, 위, 폭, 높이]. 벽 물건은 방 그림을, 바닥 물건은 사람이 선 줄을 기준으로 */
  function at(id) { const { ox, oy, fy } = place(), [x, y] = SPOT[id], [w, h] = X.propSize(id); return [ox + x - w / 2, (y > 50 ? oy : fy) + y - h, w, h]; }
  /** 로비와 꾸미기가 같이 쓰는 방: 벽의 라켓, 깔개, 탁구대, 물건, 놀러 온 사람, 앞에 선 민구 */
  function scene(decor = false) {
    X.go0('room'); const { q, now } = X.view(), { W, H, ox, oy, cy, fy, hy, hh } = place(), C = RUG[X.look('rug')];
    X.pegs([-68, -54, -40, 40, 54, 68].map((x) => ox + x), oy + 98);
    rug(q, ox, fy - 22, 58, H - 40, 88, C, X.look('rug') === 'stripe'); X.put('photo'); for (const id of ['lamp', 'coffee', 'stove', 'plant']) X.put(id);
    table(q, ox, fy - 40, 43, fy - 16, 52, 20, X.look('table')); net(q, ox, fy - 29, 49, 6);
    const who = X.guests(), L = [...who.sit, who.door].filter(Boolean).slice(0, 2), spot = [[ox - 66, 0], [ox + 66, 1]]; for (const id of ['score', 'chair']) X.put(id);
    if (decor) L.length = 0; else if (X.kids() > 0) X.child(0, ox + (L.length > 1 ? 38 : 66), fy - 42); if (!decor && X.kids() > 4) X.child(1, ox - 38, fy - 42);
    L.forEach((id, i) => { const [x, f] = spot[i]; X.figure(id, x, fy + 4, !f); if (!decor) push({ id: i ? 'folk2' : 'folk', x: x - 22, y: fy - 58, w: 44, h: 60, go: () => { said = { x, y: fy - 58, s: X.word(id), t: now }; } }); }); for (const id of ['bag', 'basket']) X.put(id);
    if (decor && decor !== 'wear') { lamp(q, X.look('light'), W, H); return; } // 방을 꾸밀 때는 민구가 비켜선다
    const squash = press != null && now - press < 0.25 ? 1 - Math.sin((now - press) / 0.25 * Math.PI) * 0.018 : 1; q.fillStyle = 'rgba(8,28,48,.34)'; q.beginPath(); q.ellipse(ox + 6, hy + hh - 3, 46, 6, 0, 0, 7); q.fill(); hero(q, X.heroKey(), ox, hy + hh * (1 - squash), hh * squash, now); lamp(q, X.look('light'), W, H);
    if (!decor) push({ id: 'hero', x: ox - 34, y: hy + 6, w: 68, h: cy - hy - 26, go: () => { press = now; said = { x: ox + 12, y: hy + 12, s: SAYS[Math.floor(now) % SAYS.length], t: now }; } });
  }
  function lobby(task, run, menu) {
    const { W, H, ox, cy, top } = place(), cardH = 80, now = X.view().now; let q;
    X.front(); q = X.view().q; fade(q, 0, 46, 'rgba(255,246,226,.72)', 'rgba(255,246,226,0)'); fade(q, cy - 46, 60, 'rgba(10,27,51,0)', 'rgba(10,27,51,.72)'); q.fillStyle = 'rgba(10,27,51,.72)'; q.fillRect(0, cy + 14, W, H - cy);
    // 위: 지금 자리, 회비, 설정
    const C = save.career, at = C ? C.div : 0, name = !C?.season ? '' : C.phase === 'cup' ? DIVS[C.div].cup : C.season.r ? `${CR.place(C.season)}위` : '새 시즌', bw = 19 + textW(PART[at], 'b'), w = bw + textW(name, 'b') + 11;
    if (name) { chip(q, 'goalR', 5, top, w, X.goal); q.fillStyle = CORAL; round(q, 8.5, top + 2.5, bw - 8, 14, 2); q.fill(); text(q, PART[at], 8.5 + (bw - 8) / 2, top + 4, { font: 'b', align: 0.5 }); text(q, name, bw + 5, top + 4, { font: 'b' }); }
    chip(q, 'gear', W - 27, top, 22, X.setup); icon(q, 'gear', W - 16, top + 9.5, 0.95); if (menu.ledger.open()) { const s = `${X.dues()}`, k = textW(s, 'b') + 23; chip(q, 'duesR', W - 30 - k, top, k, menu.ledger.go); icon(q, 'coin', W - 30 - k + 10.5, top + 9.5, 0.85); text(q, s, W - 30 - k + 18, top + 4, { font: 'b', color: SUN }); }
    road(q);
    // 다음 경기: 까닭, 얼굴, 큰 단추 하나
    const x = Math.max(6, ox - 96), cw = Math.min(W - 12, 192), faces = next().slice(0, 3), d = X.down('next'); q.fillStyle = NAVY; round(q, x, cy, cw, cardH - 8, 3.5); q.fill();
    text(q, eyebrow(), x + 8, cy + 5, { font: 's', color: '#8fd8e6' }); const room = cw - 16 - faces.length * 27 - 4, big = textW(task.why, 'b') * 1.15 < room; text(q, task.why, x + 8, cy + 16, { font: textW(task.why, 'b') < room ? 'b' : 's', k: big ? 1.15 : 1 });
    faces.forEach((id, i) => bust(q, id, x + cw - 5 - (faces.length - i) * 27, cy - 9, 25, 37, col(FOES[id].c), { now: now + i }));
    btn('next', x, cy + 32, cw, 46, null, run, { main: true }); const k = Math.min(1.9, (cw - 20) / textW(task.label, 'b')); text(q, task.label, ox, cy + 32 + (d ? 1.6 : 0) + (44 - 11 * k) / 2, { font: 'b', k, align: 0.5, color: '#1c2440' });
    tabs(q, 'gym', menu);
    if (said && now - said.t < 2.2) X.balloon(said.s, said.x, said.y);
  }
  /** 첫 화면: 민구와 큰 제목, 단추 하나 */
  function title(where, run) {
    X.go0('room'); let { q, W, H, ox, oy, now } = X.view(); const y = Math.max(20, oy + 6), hy = y + 62, hh = Math.min(290, H - hy + 60);
    table(q, ox, oy + 178, 50, oy + 206, 62, 26, X.look('table')); net(q, ox, oy + 191, 58, 8); hero(q, X.heroKey(), ox, hy, hh, now);
    X.front(); q = X.view().q; fade(q, 0, 70, 'rgba(255,240,210,.8)', 'rgba(255,240,210,0)'); fade(q, H - 150, 90, 'rgba(10,27,51,0)', 'rgba(10,27,51,.86)'); q.fillStyle = 'rgba(10,27,51,.86)'; q.fillRect(0, H - 60, W, 60);
    q.save(); q.translate(ox, y + 24); q.transform(1, -0.07, -0.12, 1, 0, 0); q.scale(1.02 + Math.sin(now * 2) * 0.006, 1.02); for (const [dy, c] of [[2, '#ffffff'], [0, SUN]]) { text(q, '탁구로', -30, -32 + dy, { font: 'b', k: 2.8, align: 0.5, color: c, line: 'k' }); text(q, '지구 정복', 0, 2 + dy, { font: 'b', k: 4.2, align: 0.5, color: c, line: 'k' }); } q.restore(); ball(q, ox + 34, y + 8 + Math.abs(Math.sin(now * 3)) * -8, 5);
    const s = where ?? '지구 정복, 십 년째 미착수.', w = textW(s, 'b') + 24; slant(q, ox - w / 2, H - 94, w, 18, where ? TEAL : NAVY, 0.2); text(q, s, ox, H - 90, { font: 'b', align: 0.5 });
    btn('go', ox - 80, H - 68, 160, 44, null, run, { main: true }); text(q, where ? '이어 친다' : '시작한다', ox, H - 68 + (X.down('go') ? 1.6 : 0) + 12, { font: 'b', k: 1.8, align: 0.5, color: '#1c2440' }); chip(q, 'gear', W - 27, Math.max(5, Math.min(24, oy - 14)), 22, X.setup); icon(q, 'gear', W - 16, Math.max(5, Math.min(24, oy - 14)) + 9.5, 0.95);
  }
  /** 아래 메뉴 셋. 지금 있는 곳이 청록이다 */
  function tabs(q, here, menu) {
    const { W, H } = X.view(), T = 36, Y = H - T, w = W / 3, n = X.news(); q.fillStyle = '#0c1a31'; q.fillRect(0, Y, W, T);
    [['note', '수첩', 'note'], ['gym', '탁구장', 'bat'], ['ledger', '꾸미기', 'ledger']].forEach(([id, name, ic], i) => {
      const on = id === here, M = menu[id], ok = on || M.open(), cx = w * (i + 0.5), d = X.down(`m_${id}`) ? 1 : 0; if (on) slant(q, w * i - 3, Y, w + 6, T, TEAL, 0.16);
      icon(q, ok ? ic : 'lock', cx, Y + 12 + d, 1.15, ok ? '#ffffff' : '#6d81a3'); text(q, name, cx, Y + 22 + d, { font: 's', align: 0.5, color: on ? '#ffffff' : ok ? '#b9c9e2' : '#6d81a3' });
      if (!on) push({ id: `m_${id}`, x: w * i, y: Y, w, h: T, go: () => { if (ok) { if (id === 'note') X.sfx.page(); M.go(); } else X.say(M.lock); } }); if (ok && n[id]) { q.fillStyle = INK; q.beginPath(); q.arc(cx + 11, Y + 7, 3.4, 0, 7); q.fill(); q.fillStyle = CORAL; q.beginPath(); q.arc(cx + 11, Y + 7, 2.6, 0, 7); q.fill(); }
    });
  }

  // ── 점수판 ──
  let last = 1, bump = [0, 0, 0, 0];
  function score(top) {
    const { q, W, ox, now } = X.view(), m = X.m(), y = top, h = 24, L = 5, R = W - 5, c = 27; if (m.score.me !== bump[0]) bump = [m.score.me, m.score.opp, now, 0]; if (m.score.opp !== bump[1]) bump = [m.score.me, m.score.opp, now, 1];
    slant(q, L, y, ox - c - L + 5, h, NAVY); slant(q, ox + c - 5, y, R - ox - c + 5, h, NAVY); slant(q, L, y, 7, h, CORAL, 0.16); slant(q, R - 7, y, 7, h, col(X.mode().foe?.c ?? 'P'), 0.16); slant(q, ox - c, y - 1, c * 2, h + 2, '#ffffff');
    const pop = (i) => { const t = now - bump[2]; return bump[3] === i && t < 0.3 && m.score.me + m.score.opp ? 2.1 + Math.sin(t / 0.3 * Math.PI) * 0.7 : 2.1; }; [m.score.me, m.score.opp].forEach((n, i) => { const k = pop(i); text(q, `${n}`, ox + (i ? 13 : -13), y + (h - 11 * k) / 2, { font: 'b', k, align: 0.5, color: INK }); }); q.fillStyle = INK; q.fillRect(ox - 1, y + 7.5, 2, 2.4); q.fillRect(ox - 1, y + 14, 2, 2.4);
    const mid = (a, b) => (a + b) / 2, st = m.streak; text(q, '도민구', mid(L + 7, ox - c), y + 6.5, { font: 'b', align: 0.5 }); const nm = m.R.name, room = R - 9 - ox - c, k = Math.min(1, room / textW(nm, 'b')); text(q, nm, mid(ox + c, R - 7), y + 6.5, { font: 'b', align: 0.5, k: k < 1 ? k : 1 });
    if (st) { const s = `벽 ×${st}`, w = textW(s, 'b') + 12; slant(q, L + 1, y + h + 2, w, 13, st >= 3 ? SUN : NAVY); text(q, s, L + 1 + w / 2, y + h + 3, { font: 'b', align: 0.5, color: st >= 3 ? INK : '#ffffff' }); }
    const mirror = m.R.rule === 'mirror', p = Math.max(0, mirror ? 1 - m.poise / m.R.poise : m.poise / m.R.poise), bx = ox + c + 1, bw = R - bx - 1, C = mirror ? SUN : p < 0.3 ? CORAL : p < 0.6 ? '#ff9f2e' : SUN; last += (p - last) * 0.12; slant(q, bx, y + h + 3, bw, 5, NAVY, 0.4); if (last > p) slant(q, bx + 0.9, y + h + 3.8, (bw - 1.8) * last, 3.4, '#ffffff', 0.4); if (p > 0.02) slant(q, bx + 0.9, y + h + 3.8, (bw - 1.8) * p, 3.4, C, 0.4);
    if (mirror) for (let i = 1; i < m.R.poise; i++) { q.fillStyle = NAVY; q.fillRect(bx + bw * i / m.R.poise, y + h + 3, 0.9, 5); }
  }

  // ── 경기 앞 대진 카드: 둘이 비스듬히 맞선다 ──
  function versus(k, foe, { what, title, say, rule, to, name, c }) {
    const { q, W, H, ox, oy, now } = X.view(), s = 1 - (1 - Math.min(1, k / 0.22)) ** 3, y = Math.round(oy + 52), h = 132, D = 26, slide = (1 - s) * W;
    const half = (side, color, id, nm) => { q.save(); q.beginPath(); if (side < 0) { q.moveTo(-slide, y); q.lineTo(ox + D / 2 - 1.5 - slide, y); q.lineTo(ox - D / 2 - 1.5 - slide, y + h); q.lineTo(-slide, y + h); } else { q.moveTo(ox + D / 2 + 1.5 + slide, y); q.lineTo(W + slide, y); q.lineTo(W + slide, y + h); q.lineTo(ox - D / 2 + 1.5 + slide, y + h); } q.closePath(); q.fillStyle = color; q.fill(); q.clip();
      const cx = ox + side * 46 + side * slide; q.fillStyle = 'rgba(255,255,255,.24)'; for (let i = 0; i < 7; i++) { const X0 = ((i * 31 + now * 60 * -side) % 140 + 140) % 140 - 25 + (side < 0 ? 0 : ox) + side * slide; q.beginPath(); q.moveTo(X0 + 14, y); q.lineTo(X0 + 20 + (i % 3) * 4, y); q.lineTo(X0 - 6 + (i % 3) * 4, y + h); q.lineTo(X0 - 12, y + h); q.fill(); }
      X.big(id, cx, y + h + 52, 168); q.fillStyle = 'rgba(18,35,63,.86)'; q.fillRect(side < 0 ? -slide : ox - 20 + slide, y + h - 19, W, 19); text(q, nm, cx + side * 2, y + h - 17, { font: 'b', k: 1.3, align: 0.5 }); q.restore(); };
    half(-1, '#ff8a5c', X.heroKey(), '도민구'); half(1, c, foe, name); q.fillStyle = '#fff'; q.fillRect(0, y - 2, W * s, 2); q.fillRect(W * (1 - s), y + h, W * s, 2);
    if (k > 0.16) { const z = 3.2 + Math.max(0, 0.34 - k) * 14; text(q, 'VS', ox, y + h / 2 - 5.5 * z, { font: 'b', k: z, align: 0.5, color: '#ffffff', line: 'k' }); }
    const ww = textW(what, 'b') + 22; slant(q, ox - ww / 2, y - 25, ww, 17, TEAL); text(q, what, ox, y - 22, { font: 'b', align: 0.5 });
    text(q, title, ox, y + h + 9, { font: 'b', k: 1.3, align: 0.5, color: SUN }); text(q, `“${say}”`, ox, y + h + 26, { align: 0.5 }); text(q, to, ox, y + h + 40, { font: 's', align: 0.5, color: '#9fb4d4' });
    if (rule?.length) { const w = Math.max(...rule.map((l) => textW(l, 's'))) + 20, Y = Math.min(H - 42, y + h + 56); q.fillStyle = '#1b3560'; round(q, ox - w / 2, Y, w, rule.length * 14 + 8, 3); q.fill(); rule.forEach((l, i) => text(q, l, ox, Y + 6 + i * 14, { font: 's', align: 0.5, color: i ? SUN : '#ffffff' })); }
  }
  return { at, road, slot, scene, lobby, title, score, versus, next, eyebrow };
}
