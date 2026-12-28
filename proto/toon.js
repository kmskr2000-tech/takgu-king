// 카툰 렌더링 화면(?full). 먹선, 두 단 그림자, 매끈한 글자. 인물과 방은 proto/cel 의 그림이고 판, 탁구대, 공, 아이콘은 여기서 그린다.
// 게임 규칙과 좌표(가로 180 안팎)는 그대로다. 한 칸을 화면 화소 여러 개로 그릴 뿐이다. docs/toon-design.md
import { PATHS } from './cel/icons.js?v=42';
import * as FL from './flat.js?v=42';
import { BATS, CLOTH, dress, headAt, LEGS, PAD, setDuck, setGifts, setSheet } from './closet.js?v=42';
import { EYE, KIN, kin } from './kin.js?v=42';
export { FL };
export let INK = '#14202f', NAVY = '#12233f', TEAL = '#17a3ad', SUN = '#ffd24a', CORAL = '#ff6a55', ONMAIN = '#1c2440'; // ONMAIN: 큰 단추 위의 글자
/** flat: 같은 자리와 동작을 납작한 도트(flat.js)로 그린다. 아래 그리기 도구는 모두 맨 앞에서 갈라진다 */
export const TOON = { on: false, flat: false, view: null };
const IMG = {}, CW = 360, CH = 340, FOOT = 326; // 동작표 한 칸과 발 기준선
/** [원본에서 선 키(화소), 화면에서의 키(칸)] */
const SIZE = { minku: [282, 70], sunja: [290, 60], haneul: [297, 62], docheol: [282, 70], yuna: [298, 67], xeno: [294, 69], lee: [287, 67], byeol: [291, 52], bae: [287, 66], eunha: [294, 66], jihun: [289, 70], yuseong: [295, 71], malja: [275, 56], jo: [295, 66], gyesan: [283, 65], han: [298, 71] };
const SHEETS = Object.keys(SIZE); for (const [id, k] of Object.entries(KIN)) SIZE[id] = [SIZE[k.of][0], k.h]; // 새 얼굴은 앞사람의 동작표를 같이 쓴다
const PROPS = { coffee: [0, 168, 267, 50], chair: [170, 182, 258, 33], lamp: [354, 108, 262, 50], stove: [464, 156, 283, 42], plant: [622, 218, 258, 36], basket: [842, 192, 162, 19], bag: [1036, 208, 175, 24], desk: [1246, 255, 215, 32], bench: [1503, 253, 134, 32], board: [1758, 230, 182, 32], score: [1990, 221, 174, 25], photo: [2213, 222, 191, 28] };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export async function loadToon(v, flat = false) {
  const get = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => no(new Error(n)); i.src = `${flat && n === 'minku' ? 'flat' : 'cel'}/${n === 'mask' ? 'minku' : n}.webp?v=${v}`; }); // 납작한 도트의 주인공은 외계 정찰병(tools/make_alien.py)
  const font = async (name, file) => { try { const f = new FontFace(name, `url(cel/${file}.woff2?v=${v})`); await f.load(); document.fonts.add(f); } catch { /* 기기 글꼴로 나온다 */ } };
  if (flat) { const set = new Promise((ok, no) => { const i = new Image(); i.onload = () => { FL.setImage(i); ok(); }; i.onerror = () => no(new Error('set')); i.src = `flat/set.png?v=${v}`; }); await Promise.all([...SHEETS, 'mask', 'props', 'kids'].map(get).concat(set, [['duck', setDuck], ['fx', setSheet], ['wear', setGifts], ['out', FL.setOut]].map(([n, put]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { put(i); ok(); }; i.onerror = () => no(new Error(n)); i.src = `flat/${n}.png?v=${v}`; })))); ({ INK, NAVY, TEAL, SUN, CORAL } = FL); ONMAIN = FL.CREAM; TOON.flat = TOON.on = true; return; }
  await Promise.all([...SHEETS, 'props', 'kids', 'hero', 'room', 'gym', 'arena'].map(get).concat(font('TkTitle', 'title'), font('TkBody', 'body'))); TOON.on = true;
}

// ── 글자 ─────────────────────────────────────────────
const FACE = { b: ['TkTitle', 7.7], r: ['TkBody', 6.5], s: ['TkBody', 6.3] }, CELL = { r: 11, b: 11, s: 9 }, ruler = canvas(8, 8).getContext('2d'), widths = new Map();
const face = (font, k) => (k > 1 ? FACE.b : FACE[font]), fontOf = (font, k) => { const [f, s] = face(font, k); return `${s * k}px ${f}, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`; };
export function textW(s, font, k) { const id = `${font}${k}${s}`; let w = widths.get(id); if (w == null) { ruler.font = fontOf(font, 10); w = ruler.measureText(s).width / 10 * (face(font, k)[1] / face(font, 10)[1]); ruler.font = `${face(font, k)[1] * 10}px ${face(font, k)[0]}, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`; w = ruler.measureText(s).width / 10 * k; if (widths.size > 3000) widths.clear(); widths.set(id, w); } return w; }
export function text(q, s, x, y, { color, font, align, line, k }) {
  const size = face(font, k)[1] * k; x -= textW(s, font, k) * align; y += CELL[font] * k / 2 + size * 0.36; q.font = fontOf(font, k);
  if (line) { q.lineJoin = 'round'; q.lineWidth = Math.max(1.5, size * 0.2); q.strokeStyle = line; q.strokeText(s, x, y); } q.fillStyle = color; q.fillText(s, x, y);
}

// ── 판, 단추, 아이콘 ────────────────────────────────
/** 납작한 화면의 배경 그림 한 장 [그림, x, y, 폭, 높이]. 다른 화풍이면 없다 */
export const backdrop = (n) => (TOON.flat ? FL.pieceOf(n) : null);
export function round(q, x, y, w, h, r = 2.5) { if (TOON.flat) return FL.round(q, x, y, w, h, r); r = Math.max(0, Math.min(r, w / 2, h / 2)); q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); }
/** 비스듬한 판 */
export function slant(q, x, y, w, h, c, k = 0.16) { if (TOON.flat) return FL.slant(q, x, y, w, h, c, k); const d = h * k; q.fillStyle = c; q.beginPath(); q.moveTo(x + d, y); q.lineTo(x + w, y); q.lineTo(x + w - d, y + h); q.lineTo(x, y + h); q.closePath(); q.fill(); }
const SKIN = { wood: [NAVY, 0.94], plank: [NAVY, 0.94], dark: [NAVY, 0.9], card: ['#24497a', 1], red: ['#16929f', 1], paper: ['#fbf7ec', 1] };
export function board(q, x, y, w, h, skin, { down = false, plain = false } = {}) { if (TOON.flat) return FL.board(q, x, y, w, h, skin, { down });
  const [c, a] = SKIN[skin]; if (down) y += 0.6; q.globalAlpha = plain && skin === 'dark' ? 0.86 : a; q.fillStyle = down ? '#2b4a78' : c; round(q, x, y, w, h, Math.min(3, h * 0.22)); q.fill(); q.globalAlpha = 1;
  if (skin === 'card' || skin === 'red') { q.save(); round(q, x, y, w, h, Math.min(3, h * 0.22)); q.clip(); q.fillStyle = 'rgba(255,255,255,.07)'; q.beginPath(); q.moveTo(x + w * 0.62, y); q.lineTo(x + w, y); q.lineTo(x + w, y + h); q.lineTo(x + w * 0.62 - h * 0.5, y + h); q.fill(); q.restore(); }
  if (skin === 'paper') { q.strokeStyle = INK; q.lineWidth = 0.8; q.stroke(); }
}
/** 큰 단추: 노란 두 단에 짙은 밑면. 나머지 단추는 짙은 판 */
export function button(q, x, y, w, h, main, down) { if (TOON.flat) return FL.button(q, x, y, w, h, main, down);
  const r = 3, d = down ? 1.6 : 0; if (!main) { q.fillStyle = '#0a1629'; round(q, x, y + 1.6, w, h - 1.6, r); q.fill(); q.fillStyle = down ? '#3a5e92' : '#2b4a78'; round(q, x, y + d, w, h - 1.6, r); q.fill(); return; }
  q.fillStyle = '#b8740c'; round(q, x, y + 1.8, w, h - 1.8, r); q.fill(); q.save(); round(q, x, y + d, w, h - 1.8, r); q.clip(); q.fillStyle = '#ffc21f'; q.fillRect(x, y + d, w, h); q.fillStyle = '#ffd95a'; q.beginPath(); q.moveTo(x, y + d); q.lineTo(x + w, y + d); q.lineTo(x + w, y + d + h * 0.36); q.lineTo(x, y + d + h * 0.56); q.fill(); q.restore();
}
const paths = {}, TINTS = { coin: SUN, ledger: '#ffffff', gear: '#ffffff', ball: '#ff9a3c' };
export function icon(q, id, x, y, k = 1, c = TINTS[id] ?? '#ffffff') { if (TOON.flat) return FL.icon(q, id, x, y, k, c);
  if (id === 'plus') { q.fillStyle = INK; q.beginPath(); q.arc(x, y, 6 * k, 0, 7); q.fill(); q.fillStyle = SUN; q.beginPath(); q.arc(x, y, 5.2 * k, 0, 7); q.fill(); q.fillStyle = NAVY; q.fillRect(x - 3 * k, y - 0.8 * k, 6 * k, 1.6 * k); q.fillRect(x - 0.8 * k, y - 3 * k, 1.6 * k, 6 * k); return; }
  const p = paths[id] ??= new Path2D(PATHS[id] ?? PATHS.medal), s = 12.5 * k / 512; q.save(); q.translate(x - 6.25 * k, y - 6.25 * k); q.scale(s, s); q.fillStyle = c; q.fill(p); q.restore();
}
/** 탁구채. 비스듬히 걸린다. 아직 없는 것은 옅은 자국 */
export function racket(q, x, y, [c, d], on, k = 1) { if (TOON.flat) return FL.racket(q, x, y, [c, d], on, k);
  q.save(); q.translate(x, y); q.scale(k, k); q.lineWidth = 1.1; q.strokeStyle = INK; q.lineJoin = 'round'; if (!on) q.globalAlpha = 0.28;
  const handle = () => { q.beginPath(); q.moveTo(-2, 5); q.lineTo(2, 5); q.lineTo(2.6, 14.5); q.lineTo(-2.6, 14.5); q.closePath(); }, head = (r) => { q.beginPath(); q.ellipse(0, 0, r, r * 1.08, 0, 0, 7); };
  if (!on) { q.globalAlpha = 0.75; q.strokeStyle = '#ffffff'; q.setLineDash([2.2, 1.8]); q.lineWidth = 0.9; handle(); q.stroke(); head(7.2); q.stroke(); q.setLineDash([]); q.restore(); return; }
  q.fillStyle = '#c98a50'; handle(); q.fill(); q.stroke(); q.fillStyle = '#8a552c'; q.fillRect(0.4, 7, 1.8, 7); q.fillStyle = '#e8c79a'; head(7.4); q.fill(); q.stroke(); q.save(); head(6.6); q.clip(); q.fillStyle = d; q.fillRect(-9, -9, 18, 18); q.fillStyle = c; q.beginPath(); q.ellipse(-1.6, -1.6, 7.2, 7.4, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.3)'; q.beginPath(); q.moveTo(-7, -3); q.lineTo(-2, -8); q.lineTo(0.6, -8); q.lineTo(-7, 0); q.fill(); q.restore(); q.fillStyle = '#e8c79a'; q.fillRect(-4, 5, 8, 1.8); q.restore();
}
/** 깔개: 뒤 (y0, w0), 앞 (y1, w1) */
export function rug(q, x, y0, w0, y1, w1, C, stripe) { if (TOON.flat) return FL.rug(q, x, y0, w0, y1, w1, C, stripe);
  if (!C) return; const at = (k) => [y0 + (y1 - y0) * k, w0 + (w1 - w0) * k], band = (a, b, i, c) => { const [A, W] = at(a), [B, V] = at(b); poly(q, [[x - W + i, A], [x + W - i, A], [x + V - i, B], [x - V + i, B]], c); };
  poly(q, [[x - w0 - 1, y0 - 1], [x + w0 + 1, y0 - 1], [x + w1 + 1.2, y1 + 1], [x - w1 - 1.2, y1 + 1]], INK); band(0, 1, 0, C[4]); band(0.04, 0.95, 3, C[0]); band(0.07, 0.92, 5, C[1]); if (stripe) for (let i = 0; i < 6; i++) band(0.1 + i * 0.14, 0.17 + i * 0.14, 5, C[2]); else { band(0.13, 0.86, 9, C[3]); band(0.16, 0.83, 11, C[1]); }
}
/** 닿는 범위: 양 끝 화살촉이 이어진 굵은 화살표 */
export function reach(q, x, y, w, c) { if (TOON.flat) return FL.reach(q, x, y, w, c); q.beginPath(); for (const [a, b] of [[-w - 6, 2.5], [-w - 1, -2.4], [-w - 1, 1], [w + 1, 1], [w + 1, -2.4], [w + 6, 2.5], [w + 1, 7.4], [w + 1, 4], [-w - 1, 4], [-w - 1, 7.4]]) q.lineTo(x + a, y + b); q.closePath(); q.lineJoin = 'round'; q.lineWidth = 1.8; q.strokeStyle = INK; q.stroke(); q.fillStyle = c; q.fill(); }
/** 보낸 쪽 칸. p: 네 귀퉁이 */
export function lane(q, p, c, k) { if (TOON.flat) return FL.lane(q, p, c, k); q.globalAlpha = 0.3 + k * 0.14; poly(q, p, c); q.globalAlpha = 1; q.strokeStyle = c; q.lineWidth = 1; q.beginPath(); p.forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); q.stroke(); }
/** 부딪힌 조각과 퍼지는 고리 */
export function spark(q, x, y, s, c, a) { if (TOON.flat) return FL.spark(q, x, y, s, c, a); q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = c; q.beginPath(); q.moveTo(-s * 1.7, 0); q.lineTo(0, -s * 0.6); q.lineTo(s * 1.7, 0); q.lineTo(0, s * 0.6); q.fill(); q.restore(); }
export function wave(q, x, y, r, a) { if (TOON.flat) return FL.wave(q, x, y, r, a); q.globalAlpha = Math.max(0, a); q.strokeStyle = '#ffffff'; q.lineWidth = 1.2; q.beginPath(); q.ellipse(x, y, r, r * 0.4, 0, 0, 7); q.stroke(); q.globalAlpha = 1; }
/** 말풍선. 꼬리 끝이 (x, y) */
export function bubble(q, X, Y, w, h, x, y) { if (TOON.flat) return FL.bubble(q, X, Y, w, h, x, y); const r = 4; q.beginPath(); q.moveTo(X + r, Y); q.arcTo(X + w, Y, X + w, Y + h, r); q.arcTo(X + w, Y + h, X, Y + h, r); q.lineTo(x + 5, Y + h); q.lineTo(x, y); q.lineTo(x - 4, Y + h); q.arcTo(X, Y + h, X, Y, r); q.arcTo(X, Y, X + w, Y, r); q.closePath(); q.lineJoin = 'round'; q.lineWidth = 1.8; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#ffffff'; q.fill(); }
/** 엄지 */
export function thumb(q, x, y, press) { if (TOON.flat) return FL.thumb(q, x, y, press); if (press) { q.strokeStyle = SUN; q.lineWidth = 1.4; q.beginPath(); q.arc(x, y - 4, 11, 0, 7); q.stroke(); } q.beginPath(); q.moveTo(x - 6, y + 15); q.lineTo(x - 6, y - 4); q.arc(x, y - 4, 6, Math.PI, 0); q.lineTo(x + 6, y + 15); q.closePath(); q.lineWidth = 2; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#f7bd93'; q.fill(); q.fillStyle = '#ffe2cb'; q.beginPath(); q.ellipse(x, y - 5, 3.4, 4, 0, 0, 7); q.fill(); }
export const smudge = (q, x, y, s) => { if (TOON.flat) return FL.smudge(q, x, y, s); q.fillStyle = 'rgba(122,70,44,.2)'; q.beginPath(); q.arc(x, y, s * 0.9, 0, 7); q.fill(); };
export const tri = (q, x, y, r, up, c) => { if (TOON.flat) return FL.tri(q, x, y, r, up, c); q.fillStyle = c; q.beginPath(); q.moveTo(x, y + (up ? -r : r)); q.lineTo(x + r * 1.15, y + (up ? r * 0.8 : -r * 0.8)); q.lineTo(x - r * 1.15, y + (up ? r * 0.8 : -r * 0.8)); q.closePath(); q.fill(); };
/** 옷장의 공 단추 */
export function wearBall(q, x, y, r, c, on) { if (TOON.flat) return FL.wearBall(q, x, y, r, c, on); if (on) { ball(q, x, y, r, c); return; } q.lineWidth = 0.8; q.strokeStyle = 'rgba(255,255,255,.35)'; q.setLineDash([2, 1.6]); q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.setLineDash([]); icon(q, 'lock', x, y, 0.55, 'rgba(255,255,255,.4)'); }
/** 기술 그림: 탁구대 위로 지나는 공과 엄지 방향 */
export function howto(q, x, y, id, on) { if (TOON.flat) return FL.howto(q, x, y, id, on);
  q.fillStyle = NAVY; round(q, x, y, 42, 38, 3); q.fill(); if (!on) { q.font = fontOf('b', 2); q.fillStyle = '#55709a'; q.fillText('?', x + 17.5, y + 25); return; }
  const line = (f, c) => { q.strokeStyle = c; q.lineWidth = 1.3; q.setLineDash([2.6, 2]); q.beginPath(); for (let i = 0; i <= 24; i++) q.lineTo(...f(i / 24)); q.stroke(); q.setLineDash([]); };
  q.fillStyle = TEAL; q.fillRect(x + 4, y + 28, 34, 2); q.fillStyle = '#fff'; q.fillRect(x + 4, y + 27.4, 34, 0.7); q.fillRect(x + 20.6, y + 23, 0.9, 5); q.fillStyle = '#5b6b88'; q.fillRect(x + 7, y + 30, 1.6, 4); q.fillRect(x + 33, y + 30, 1.6, 4);
  if (id === 'cut') { line((k) => [x + 6 + k * 27, y + 20 - Math.sin(k * Math.PI) * 9 + k * 5], '#c79bff'); ball(q, x + 33, y + 24.4, 2.1, '#c79bff'); } else if (id === 'drive') { line((k) => [x + 6 + k * 27, y + 24 - Math.sin(k * Math.PI) * 15], '#7db8ff'); ball(q, x + 33, y + 23.5, 2.1, '#7db8ff'); } else if (id === 'jab') { line((k) => [x + 21 + Math.sin(k * 3) * 1.5, y + 25 - k * 15], '#ff8f78'); ball(q, x + 21, y + 9, 2.4, '#ff6a55'); } else { line((k) => [x + 21 - k * 13, y + 25 - k * 14], '#ffffff'); line((k) => [x + 21 + k * 13, y + 25 - k * 14], SUN); ball(q, x + 34, y + 10.5, 2.1, SUN); }
  if (id === 'cut' || id === 'drive') { const u = id === 'drive'; tri(q, x + 36.5, u ? y + 7 : y + 11, 2.6, u, SUN); q.fillStyle = SUN; q.fillRect(x + 35.7, u ? y + 8 : y + 5, 1.6, 6); }
}
/** 꾸미기 견본. 30×24 */
export function swatch(q, x, y, kind, id, C) { if (TOON.flat) return FL.swatch(q, x, y, kind, id, C);
  if (kind === 'table') { table(q, x + 15, y + 4, 8.5, y + 14, 13, 6, id); return; } if (kind === 'rug') { if (!C) { q.fillStyle = '#e0765f'; q.fillRect(x + 2, y + 4, 26, 17); q.fillStyle = '#fff'; poly(q, [[x + 12, y + 4], [x + 14, y + 4], [x + 9, y + 21], [x + 6, y + 21]], '#fff'); return; } rug(q, x + 15, y + 5, 10, y + 21, 14, C, id === 'stripe'); return; }
  const c = LAMP[id][0]; poly(q, [[x + 11, y + 10], [x + 19, y + 10], [x + 27, y + 23], [x + 3, y + 23]], c); q.fillStyle = '#5b6b88'; q.fillRect(x + 14.4, y, 1.2, 4); poly(q, [[x + 12, y + 3], [x + 18, y + 3], [x + 21, y + 10], [x + 9, y + 10]], '#6d81a3'); q.fillStyle = '#fff'; q.fillRect(x + 11, y + 9.4, 8, 1.6);
}
/** 조명: [견본 빛, 방에 곱하는 색, 덧칠하는 빛] */
export const LAMP = { bulb: ['#ffd98a'], white: ['#eaf5ff', '#e6f1ff'], dusk: ['#ff9a62', '#ffc9a0', 'rgba(255,120,60,.16)'], moon: ['#9db8ff', '#8fa4e6'], neon: ['#ff7ad9', '#c9a4f2', 'rgba(255,70,190,.16)'] };
export function lamp(q, id, w, h) { if (TOON.flat) return FL.lamp(q, id, w, h); const [, m, a] = LAMP[id] ?? []; if (m) { q.globalCompositeOperation = 'multiply'; q.fillStyle = m; q.fillRect(-20, -20, w + 40, h + 40); q.globalCompositeOperation = 'source-over'; } if (a) { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(-20, -20, w + 40, h + 40); } }
export function ball(q, x, y, r, c = '#ff9a3c') { if (TOON.flat) return FL.ball(q, x, y, r, c); q.fillStyle = INK; q.beginPath(); q.arc(x, y, r + 0.55, 0, 7); q.fill(); q.fillStyle = shadeOf(c, 0.72); q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.save(); q.beginPath(); q.arc(x, y, r, 0, 7); q.clip(); q.fillStyle = c; q.beginPath(); q.arc(x - r * 0.25, y - r * 0.3, r * 0.95, 0, 7); q.fill(); q.restore(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, 7); q.fill(); }
const shadeOf = (c, k) => { if (c[0] !== '#') return c; const n = parseInt(c.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k)).join(',')})`; };

// ── 인물 ─────────────────────────────────────────────
// 칸: 0 서기 1 준비 2 빼기 3 맞히기 4 끝까지 5 낮은 커트 6 옆걸음 7 몸 날리기(상대는 내려치기) 8 휘청 9 주먹 10 무릎 11 앞모습
const POSE = { idle: [0, 0], ready: [1, 1], back: [2], step: [6, 1, 6, 1], wall: [3, 3, 4], drive: [3, 4, 4, 4], cut: [5, 5, 5, 5], whiff: [7, 7, 8], again: [10, 10, 10, 10], fist: [9, 9, 9], shake: [8, 8, 8], flail: [8, 8, 8, 8], kneel: [8, 10, 10], sign: [11] };
const FRONT = { idle: 11, ready: 11, fist: 11, again: 11, step: 11 }; // 결과 화면의 민구는 앞을 본다
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; let h = 0; if (d) h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const DYE = { purple: '#7b4bb7', blue: '#3d7be0', red: '#d8433b', pink: '#ff7fae', white: '#f2ede0', gold: '#f2b632', green: '#2f9a6c', hood: '#7d879c', orange: '#ff8a2a', yellow: '#f2b632', grey: '#7d879c' };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
/** 민구의 옷, 머리띠, 고무 색을 바꾼다. 밝기는 두고 빛깔만 */
function dye(q, w, h, foot, [, top, band, rubber, face, pants], n = -1) {
  const alien = n >= 0 && !face, weave = CLOTH[top], legs = n >= 0 && LEGS[pants], bat = n >= 0 && !!BATS[rubber], [hx, hy, hr] = n >= 0 ? headAt(n, face) : [0, 0, 0], pad = n === 11 ? [face ? 128 : 150, 113] : PAD[n], CR = hex('#f3ead6'); band = band === 'gold'; if (!top && !band && !rubber && !legs) return; const im = q.getImageData(0, 0, w, h), d = im.data, C = weave ? CR : DYE[top] && hex(DYE[top]), G = hex('#f2b632'); let y0 = 0; while (y0 < h && !d.subarray(y0 * w * 4, (y0 + 1) * w * 4).some((v) => v > 40)) y0++;
  const put = (i, l, c, mid) => { const k = l / mid; for (let j = 0; j < 3; j++) d[i + j] = k < 1 ? c[j] * Math.max(0.2, k) : c[j] + (255 - c[j]) * Math.min(0.6, (k - 1) * 0.5); };
  if (alien) { // 외계인 그림: 후드티는 불그스름한 밝은 회색(운동화는 순수한 회색), 머리띠는 라켓 고무보다 초록 값이 높다
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), x = (i >> 2) % w, y = (i >> 2) / w | 0; if (d[i + 3] < 8) continue; const L = (hi + lo) / 510;
      if (r > 130 && g < r * 0.56 && b < r * 0.6) { if (g > r * 0.27) { if (band) put(i, L, G, 0.5); } else if (bat) { if (n === 11) put(i, 0.8, weave ? weave(x, y) : C || hex('#cdc4c6'), 0.8); else d[i + 3] = 0; } else if (rubber) put(i, L, G, 0.5); }
      else if (C && Math.hypot(x - hx, y - hy) < 165 && r >= g + 4 && b < r + 6 && hi - lo < 30 && lo > 70 && hi < 236) put(i, L, weave ? weave(x, y) : C, 0.8); else if (legs && b > r + 10 && b > g + 4 && L < 0.5 && L > 0.12 && Math.hypot(x - hx, y - hy) > hr + 8) put(i, L, legs, 0.24);
    }
    q.putImageData(im, 0, 0); return;
  }
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue; const x = (i >> 2) % w, y = (i >> 2) / w | 0, t = (y - y0) / (foot - y0), [H, S, L] = hsl(d[i], d[i + 1], d[i + 2]); if (L < 0.1) continue;
    if ((H > 340 || H < 14) && S > 0.55 && L < 0.62) { const head = pad ? Math.hypot(x - pad[0], y - pad[1]) > 26 : t < 0.36; if (head) { if (band) put(i, L, G, 0.42); } else if (bat) d[i + 3] = 0; else if (rubber) put(i, L, G, 0.42); continue; }
    if (C && (n < 0 || Math.hypot(x - hx, y - hy) < 165) && t > 0.12 && t < 0.72 && S < 0.14 && L > 0.2 && L < 0.75) put(i, L, weave ? weave(x, y) : C, 0.56); else if (legs && H > 200 && H < 250 && S > 0.14 && L < 0.5 && Math.hypot(x - hx, y - hy) > hr + 8) put(i, L, legs, 0.22);
  }
  q.putImageData(im, 0, 0);
}
const bank = new Map();
function cell(key, n, variant) {
  const id = `${key}|${n}|${variant}`; let c = bank.get(id); if (c) return c; const P = key.split(':'), who = P[0]; c = canvas(CW, CH); const q = c.getContext('2d', { willReadFrequently: false }); const mask = who === 'minku' && P[4] && IMG.mask, X = (n % 4) * CW, Y = (n >> 2) * CH; q.drawImage(mask || IMG[KIN[who]?.of ?? who], X, Y, CW, CH, 0, 0, CW, CH);
  if (who === 'minku' && !variant) { dye(q, CW, CH, FOOT, P, TOON.flat ? n : -1); if (TOON.flat) dress(q, n, { band: P[2], rubber: P[3], face: !!mask }); } if (KIN[who] && !variant) kin(q, CW, CH, FOOT, who); const E = TOON.flat && !variant && EYE[KIN[who]?.of ?? who]?.[n]; if (E) { q.fillStyle = who === 'xeno' ? '#2a3f78' : '#241c2c'; for (const i of [0, 2]) q.fillRect(E[i] - 3.5, E[i + 1] - 4.5, 7, 9); } if (variant) { q.globalCompositeOperation = 'source-in'; q.fillStyle = variant === 'ink' ? '#101a2c' : '#ffffff'; q.fillRect(0, 0, CW, CH); } bank.set(id, c); return c;
}
/** x, y 는 발 가운데. size: 키를 바꿔 그린다(경기의 민구) */
export function figure(q, key, anim, f, x, y, { flip = false, variant = null, far = false, size = 0, front = false, cast = false, float = false, now = 0, walk = null } = {}) {
  if (TOON.flat && anim === 'step' && !front) { anim = 'ready'; walk ??= { step: Math.floor(now * 17) % 8, right: !flip }; } // 옮겨 갈 때 팔은 준비 자세 그대로, 다리만 움직인다
  const who = key.split(':')[0], hero = who === 'minku', L = POSE[anim] ?? POSE.idle, n = hero && front ? FRONT[anim] ?? L[Math.min(f, L.length - 1)] : L[Math.min(f, L.length - 1)], [px, h] = SIZE[who], k = (size || h) * (far ? 0.88 : 1) / px, S = k * px;
  if (TOON.flat) { const v = variant && variant !== 'null' ? variant : null; FL.figure(q, `${key}|${n}|${v}`, () => cell(key, n, null), x, y, k * 2, { mirror: hero ? flip : !flip, variant: v, cast: cast && !float, h: S, bob: !walk && ['idle', 'ready', 'sign'].includes(anim) && Math.sin(now * (anim === 'ready' ? 3.6 : 3) + px) > 0, walk: walk && { ...walk, at: hero ? FL.HIPS[n] : n === 1 ? FL.CREW[KIN[who]?.of ?? who] : null }, lift: anim === 'fist' && Math.sin(now * 6) > 0 ? 1.5 : anim === 'step' && f % 2 ? 1.5 : 0 }); return; }
  if (cast && !float) { q.fillStyle = 'rgba(8,28,48,.34)'; q.beginPath(); q.ellipse(x + S * 0.06, y - S * 0.012, S * 0.3, S * 0.05, 0, 0, 7); q.fill(); }
  const breath = anim === 'idle' || anim === 'ready' || anim === 'sign' ? 1 + Math.sin(now * (anim === 'ready' ? 3.6 : 3) + px) * 0.008 : anim === 'fist' ? 1 + Math.abs(Math.sin(now * 7)) * 0.03 : 1, mirror = hero ? flip : !flip; // 상대 그림은 이미 이쪽을 본다
  q.save(); q.translate(x, y - (anim === 'step' && f % 2 ? S * 0.025 : 0)); q.scale(mirror ? -k : k, k * breath); q.drawImage(cell(key, n, variant), -CW / 2, -FOOT); q.restore();
}
/** 얼굴 칸: 색 바탕에 윗몸 */
export function bust(q, key, x, y, w, h, c, { ink = false, now = 0, anim = null, down = false } = {}) {
  const who = key.split(':')[0], n = down ? 0 : anim === 'ready' ? 1 : 11, [px] = SIZE[who], z = Math.max(w / 128, h / 175), top = FOOT - px + (n === 1 ? 16 : 0) - (TOON.flat && who === 'minku' ? 26 : 0), hid = who === 'minku' ? key : who; if (TOON.flat) return FL.bust(q, `${hid}|${n}|${ink ? 'ink' : null}`, () => cell(hid, n, null), x, y, w, h, c, { z, top, ink, bob: anim === 'ready' && Math.sin(now * 6) > 0 }); round(q, x, y, w, h, 2.5); q.fillStyle = c; q.fill(); q.save(); q.clip(); q.fillStyle = 'rgba(255,255,255,.2)'; q.beginPath(); q.moveTo(x + w * 0.35, y); q.lineTo(x + w, y); q.lineTo(x + w, y + h * 0.75); q.lineTo(x, y + h); q.fill();
  q.drawImage(cell(who === 'minku' ? key : who, n, ink ? 'ink' : null), x + w / 2 - CW / 2 * z, y + h * 0.06 - top * z + (anim === 'ready' ? Math.sin(now * 6) * 0.5 : 0), CW * z, CH * z); q.restore(); round(q, x, y, w, h, 2.5); q.lineWidth = 0.9; q.strokeStyle = '#ffffff'; q.stroke();
}
let heroC = null, heroK = '';
/** 로비의 큰 민구. x: 가운데, y: 머리끝, h: 키 */
export function hero(q, key, x, y, h, now) { if (TOON.flat) return figure(q, key, 'sign', 0, x, y + h, { size: h, now });
  if (heroK !== key) { heroK = key; const I = IMG.hero; heroC = canvas(I.width, I.height); const c = heroC.getContext('2d'); c.drawImage(I, 0, 0); dye(c, I.width, I.height, I.height, key.split(':')); }
  const w = h * heroC.width / heroC.height, b = 1 + Math.sin(now * 2.2) * 0.006; q.drawImage(heroC, x - w / 2, y + h * (1 - b), w, h * b);
}
export const propSize = (n) => { if (TOON.flat) return FL.pieceSize('p_' + n); const [, w, h, H] = PROPS[n]; return [w * H / h, H]; };
export function prop(q, n, x, y, k = 1) { const [sx, w, h, H] = PROPS[n], s = H / h * k; if (TOON.flat) return FL.goods(q, n, x, y, k); q.drawImage(IMG.props, sx, 0, w, h, x - w * s / 2, y - h * s, w * s, h * s); }
export function child(q, i, f, x, y, flip) { if (TOON.flat) return FL.bit(q, `kid${i}${f}`, IMG.kids, (i * 2 + f) * 200, 0, 200, 218, 0.4, x, y, flip); q.save(); q.translate(x, y); if (flip) q.scale(-1, 1); q.drawImage(IMG.kids, (i * 2 + f) * 200, 0, 200, 220, -20, -43.6, 40, 44); q.restore(); }

// ── 탁구대, 방 ──────────────────────────────────────
const TOP = { green: ['#25a07c', '#1d8a6b', '#0f5a49'], blue: ['#3b82e6', '#2c6bd0', '#1b4690'], wine: ['#c0476a', '#a43759', '#6b1f3a'], black: ['#4a546c', '#3b4459', '#232a3b'], pink: ['#f58db2', '#e2719b', '#a84672'] };
const poly = (q, p, c) => { q.fillStyle = c; q.beginPath(); p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fill(); };
/** x: 가운데, y0·w0: 뒤 모서리와 반 폭, y1·w1: 앞, leg: 다리 길이 */
export function table(q, x, y0, w0, y1, w1, leg, tone = 'blue', net = true) { if (TOON.flat) return FL.table(q, x, y0, w0, y1, w1, leg, tone, net);
  const [a, b, d] = TOP[tone] ?? TOP.blue, t = w1 * 0.06, u = w1 / 60; q.lineJoin = 'round';
  poly(q, [[x - w1 * 1.02, y1 + leg * 0.72], [x - w0 * 1.15, y0 + leg * 0.9], [x + w1 * 1.02, y0 + leg * 0.9], [x + w1 * 1.22, y1 + leg * 0.98], [x - w1 * 0.7, y1 + leg * 1.02]], 'rgba(8,28,48,.3)');
  const L = (X, Y, w, h) => { q.fillStyle = INK; q.fillRect(X - 0.7, Y, w + 1.4, h + 0.9); q.fillStyle = '#5b6b88'; q.fillRect(X, Y, w, h); q.fillStyle = '#35425c'; q.fillRect(X + w * 0.55, Y, w * 0.45, h); }; for (const s of [-1, 1]) L(x + s * w1 * 0.62 - 1.5 * u, y1, 3 * u, leg * 0.62); L(x - w1 * 0.62, y1 + leg * 0.36, w1 * 1.24, 1.6 * u); for (const s of [-1, 1]) L(x + s * w1 * 0.86 - 2.2 * u, y1, 4.4 * u, leg);
  poly(q, [[x - w1 - 0.9, y1 - 0.5], [x + w1 + 0.9, y1 - 0.5], [x + w1 + 0.9, y1 + t + 0.9], [x - w1 - 0.9, y1 + t + 0.9]], INK); q.fillStyle = d; q.fillRect(x - w1, y1, w1 * 2, t);
  poly(q, [[x - w0 - 0.8, y0 - 0.8], [x + w0 + 0.8, y0 - 0.8], [x + w1 + 1, y1 + 0.5], [x - w1 - 1, y1 + 0.5]], INK); poly(q, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], b); poly(q, [[x - w0, y0], [x + w0 * 0.25, y0], [x - w1 * 0.42, y1], [x - w1, y1]], a);
  const W = (i, y, e) => { const k = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * k; return [x + i * w + e * (0.8 + k * 0.7) * u, y]; }; poly(q, [W(-1, y0, 0), W(1, y0, 0), W(1, y0 + 1.1 * u, 0), W(-1, y0 + 1.1 * u, 0)], '#fff'); poly(q, [W(-1, y1 - 1.8 * u, 0), W(1, y1 - 1.8 * u, 0), W(1, y1, 0), W(-1, y1, 0)], '#fff'); for (const s of [-1, 1]) poly(q, [W(s, y0, 0), W(s, y1, 0), W(s, y1, -s * 1.3), W(s, y0, -s * 1.3)], '#fff'); poly(q, [W(0, y0, -0.35), W(0, y0, 0.35), W(0, y1, 0.35), W(0, y1, -0.35)], 'rgba(255,255,255,.85)');
}
export function net(q, x, y, w, h, sway = 0) { if (TOON.flat) return FL.net(q, x, y, w, h, sway);
  const s = sway ? Math.sin(sway * 30) * sway * 2 : 0; q.fillStyle = 'rgba(16,32,54,.5)'; q.fillRect(x - w, y - h, w * 2, h); q.strokeStyle = 'rgba(230,240,250,.22)'; q.lineWidth = 0.3; q.beginPath(); for (let i = -w + 2; i < w; i += 2.4) { q.moveTo(x + i, y - h); q.lineTo(x + i, y); } for (let j = 2.4; j < h; j += 2.4) { q.moveTo(x - w, y - h + j); q.lineTo(x + w, y - h + j); } q.stroke();
  q.fillStyle = INK; q.beginPath(); q.moveTo(x - w, y - h - 1.4); q.quadraticCurveTo(x, y - h - 1.4 + s * 2, x + w, y - h - 1.4); q.lineTo(x + w, y - h + 1.6); q.quadraticCurveTo(x, y - h + 1.6 + s * 2, x - w, y - h + 1.6); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - w, y - h - 0.8); q.quadraticCurveTo(x, y - h - 0.8 + s * 2, x + w, y - h - 0.8); q.lineTo(x + w, y - h + 1); q.quadraticCurveTo(x, y - h + 1 + s * 2, x - w, y - h + 1); q.fill();
  for (const e of [-1, 1]) { q.fillStyle = INK; round(q, x + e * w - 1.7, y - h - 2.6, 3.4, h + 5, 1); q.fill(); q.fillStyle = '#8c9bb5'; round(q, x + e * w - 1, y - h - 1.9, 2, h + 3.6, 0.7); q.fill(); }
}
// 방 그림: [그림, 벽과 바닥이 만나는 줄(원본 화소), 화면에서 그 줄이 올 자리, 크기]
const ROOM = { hall: ['gym', 700, 112, 0.3], gym: ['gym', 700, 112, 0.3], arena: ['arena', 553, 112, 0.3], world: ['arena', 553, 112, 0.3], shore: ['arena', 553, 112, 0.3], alley: ['arena', 553, 112, 0.3], beach: ['arena', 553, 112, 0.3], brick: ['room', 726, 118, 0.27], room: ['room', 726, 142, 0.246] };
const DUSK = { night: ['#27346e', 'multiply'], dusk: ['#ffb27a', 'multiply'], half: ['#c9d3ea', 'multiply'], title: ['#dfe8f5', 'multiply'], off: ['#4a5788', 'multiply'] };
/** hd.js 의 판과 같은 이름을 쓴다. 다만 셰이더 없이 바로 그린다 */
export class ToonView {
  constructor(cv) { this.cv = cv; this.q = this.layer = cv.getContext('2d', { alpha: false }); this.figs = []; this.rooms = new Map(); this.begin(); }
  size(W, H, ox, oy, U) { Object.assign(this, { W, H, ox, oy, U }); this.cv.width = Math.round(W * U); this.cv.height = Math.round(H * U); this.rooms.clear(); }
  begin() { Object.assign(this, { kind: null, look: 0, dim: 0, ink: false, mood: null, shift: [0, 0], ball: null, glow: null, tone: 'blue' }); this.figs.length = 0; FL.SURF.list.length = 0; FL.SURF.base = null; }
  bake(kind, table_) {
    const id = `${kind}${table_}`; let c = this.rooms.get(id); if (c) return c; if (this.rooms.size > 3) this.rooms.delete(this.rooms.keys().next().value);
    if (TOON.flat) { c = canvas(this.cv.width, this.cv.height); const g = c.getContext('2d', { alpha: false }); g.setTransform(this.U, 0, 0, this.U, 0, 0); if (kind.startsWith('street')) FL.street(g, this, ...kind.slice(6).split('_').map(Number)); else FL.bakeRoom(g, kind, this, table_); this.rooms.set(id, c); return c; }
    const { W, H, U, ox, oy } = this, [n, row, y, k0] = ROOM[kind], I = IMG[n], Y = oy + y, k = Math.max(k0, Y / row, W / I.width), w = I.width * k, fk = Math.max(k, (H - Y) / (I.height - row)); c = canvas(this.cv.width, this.cv.height); const q = c.getContext('2d', { alpha: false }); q.setTransform(U, 0, 0, U, 0, 0); q.imageSmoothingQuality = 'high';
    q.drawImage(I, 0, row, I.width, I.height - row, ox - w / 2, Y, w, (I.height - row) * fk); q.drawImage(I, 0, 0, I.width, row, ox - w / 2, Y - row * k, w, row * k + 0.3);
    if (table_) table(q, ox, oy + 122, 39.1, oy + 230, 60, 36, table_); this.rooms.set(id, c); return c;
  }
  room(kind, table_ = null) { const c = this.bake(kind, table_), q = this.q; if (this.ink && TOON.flat) { q.fillStyle = FL.SUN; q.fillRect(-40, -40, this.W + 80, this.H + 80); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, y = this.oy + 130; FL.poly(q, [[this.ox, y], [this.ox + Math.cos(a) * 420, y + Math.sin(a) * 420], [this.ox + Math.cos(a + 0.16) * 420, y + Math.sin(a + 0.16) * 420]], FL.CREAM); } return; } if (this.ink) { q.fillStyle = '#ffe9a8'; q.fillRect(-40, -40, this.W + 80, this.H + 80); q.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + (i % 3) * 0.05, r = 500; q.beginPath(); q.moveTo(this.ox, this.oy + 130); q.lineTo(this.ox + Math.cos(a) * r, this.oy + 130 + Math.sin(a) * r); q.lineTo(this.ox + Math.cos(a + 0.1) * r, this.oy + 130 + Math.sin(a + 0.1) * r); q.fill(); } return; } q.drawImage(c, 0, 0, this.W, this.H); if (TOON.flat && !kind.startsWith('street') && !['room', 'shore', 'alley', 'beach'].includes(kind)) FL.motes(q, performance.now() / 1000, this); }
  /** 납작한 화면의 카메라: 점을 다시 그리지 않고 다 그린 판을 통째로 키우고 민다. 그래야 점 크기가 고르다 */
  look_() { const c = this.cam, k = parseFloat(this.cv.style.width) / this.W; if (!c || !k) return; const z = c.z, x = this.W / 2 - (c.x + c.t / 1.2) * z + this.shift[0], y = this.H / 2 - c.y * z + this.shift[1], P = (v) => Math.round(v * k * devicePixelRatio) / devicePixelRatio, cut = (v) => `${Math.max(0, v * k)}px`, L = -x / z, T = -y / z; this.cv.style.transformOrigin = '0 0'; this.cv.style.transform = z === 1 && !x && !y ? 'none' : `translate(${P(x)}px, ${P(y)}px) scale(${z})`; this.cv.style.clipPath = z === 1 && !x && !y ? 'none' : `inset(${cut(T)} ${cut(this.W - L - this.W / z)} ${cut(this.H - T - this.H / z)} ${cut(L)})`; }
  draw() {
    const q = this.q; if (TOON.flat) this.look_(); q.setTransform(1, 0, 0, 1, 0, 0); if (!this.kind) return; const { width: w, height: h } = this.cv, M = TOON.flat ? FL.DUSK[this.mood] && [FL.DUSK[this.mood], 'multiply'] : DUSK[this.mood];
    if (M) { q.globalCompositeOperation = M[1]; q.fillStyle = M[0]; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; }
    if (this.dim) { q.fillStyle = TOON.flat ? 'rgba(226,223,219,.94)' : 'rgba(11,28,52,.8)'; q.fillRect(0, 0, w, h); }
  }
}
/** 옷장의 물건 그림: 큰 그림을 인물과 같은 도트로 */
export const dots = (src, s, variant) => { const c = FL.flatten(src, 0, 0, src.width, src.height, s); if (variant) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5a678a'; g.fillRect(0, 0, c.width, c.height); } return c; };
