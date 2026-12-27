// 경기 중 표시 한 벌: 테두리 없는 얇은 띠, 작은 아이콘, 작은 글자. 전조와 날씨, 예고, 흔들림이 모두 이 모양을 쓴다. docs/flat-design.md
// 아이콘은 제미나이 그림(flat/signs.png, 묶는 도구 tools/pack_signs.py). 못 받으면 아이콘 없이 띠와 글자만 나온다
import { AT } from './flat/signs.js?v=40';
export const DARK = '#3a2540', INK = '#3a2540', CREAM = '#f3ead6', DIM = '#d8cdbd', OFF = '#8f7c97', HOT = '#f0705f', SUN = '#f4d38e', BLUE = '#a9c6e6', MINT = '#b5d3ba';
export const H = 12; // 띠의 높이(칸)
const half = (v) => Math.round(v * 2) / 2; let SET = null;
export const load = () => { const i = new Image(); i.onload = () => { SET = i; }; i.src = `flat/signs.png${new URL(import.meta.url).search}`; };
export const wide = (n) => (SET && AT[n] ? AT[n][2] / 2 : 0);
/** 아이콘 하나. x, y: 한가운데 */
export function pic(q, n, x, y) { if (!wide(n)) return; const [a, b, w, h] = AT[n]; q.save(); q.imageSmoothingEnabled = false; q.drawImage(SET, a, b, w, h, half(x - w / 4), half(y - h / 4), w / 2, h / 2); q.restore(); }
/** 모서리를 두 단으로 깎은 얇은 띠. tint: 밑에 긋는 가는 줄의 색 */
export function strip(q, x, y, w, { h = H, tint = null, lay = null, a = 0.86 } = {}) {
  x = half(x); y = half(y); w = half(w); q.save(); q.globalAlpha *= a; q.fillStyle = DARK; q.fillRect(x + 1, y, w - 2, 0.5); q.fillRect(x + 0.5, y + 0.5, w - 1, 0.5); q.fillRect(x, y + 1, w, h - 2); q.fillRect(x + 0.5, y + h - 1, w - 1, 0.5); q.fillRect(x + 1, y + h - 0.5, w - 2, 0.5); q.restore();
  if (tint) { q.fillStyle = tint; q.fillRect(x + 1.5, y + h - 1.5, w - 3, 0.5); } lay?.(x, y, w, h, DARK);
}
/** 띠 하나에 아이콘과 글을 넣는다. bits: [글, 색] 들. extra: 글 뒤에 더 그릴 폭. 돌려주는 값은 덧그릴 자리 */
export function tag(X, x, y, bits, { icon = null, align = 0, tint = null, extra = 0, font = 's', min = 0, pad = 3 } = {}) {
  const { q, text, textW } = X, iw = icon ? wide(icon) : 0, w0 = bits.reduce((s, [t], i) => s + textW(t, font) + (i ? 5 : 0), 0), w = half(Math.max(min, (iw ? iw + 3 : 5) + w0 + (w0 && extra ? 4 : 0) + extra + 5)); x = half(Math.max(pad, Math.min(X.W - w - pad, x - w * align)));
  strip(q, x, y, w, { tint, lay: X.lay }); if (iw) pic(q, icon, x + iw / 2 - 1, y + H / 2); let a = x + (iw ? iw + 2.5 : 5); for (const [t, c = CREAM] of bits) { text(q, t, a, y + (font === 's' ? 1.5 : 0.5), { font, color: c }); a += textW(t, font) + 5; }
  return { x, w, at: w0 ? a - 1 : a };
}
/** 켜지는 작은 등. x, y: 한가운데 */
export function lamp(q, x, y, c, on) { x = half(x); y = half(y); q.fillStyle = on ? c : OFF; q.fillRect(x - 1, y - 2, 2, 4); q.fillRect(x - 2, y - 1, 4, 2); q.fillRect(x - 1.5, y - 1.5, 3, 3); if (on) { q.fillStyle = '#fffaf0'; q.fillRect(x - 1, y - 1.5, 1, 0.5); } }
/** 가는 꺾쇠. x: 왼쪽 끝, y: 한가운데 */
export function chev(q, x, y, dir, c) { q.fillStyle = c; for (let i = 0; i < 6; i++) q.fillRect(half(x) + (dir > 0 ? 0 : 2.5) + dir * (i < 3 ? i : 5 - i) * 0.5 + dir * (i < 3 ? 0 : 0.5), half(y) - 3 + i, 1.5, 1); }
/** 가는 화살. x, y: 한가운데 */
export function arrow(q, x, y, dir, c, L = 12) { x = half(x); y = half(y); q.fillStyle = c; q.fillRect(x - L / 2, y - 0.5, L, 1); for (let i = 1; i < 5; i++) q.fillRect(x + dir * (L / 2 - i * 0.5) - 0.5, y - 0.5 - i * 0.5, 1, 1 + i); }
/** 위아래 화살. 공을 올려 쳤나 깎아 쳤나 */
export function updown(q, x, y, up, c) { x = half(x); y = half(y); const d = up ? 1 : -1; q.fillStyle = c; q.fillRect(x - 0.5, y - 3.5, 1, 7); for (let i = 0; i < 6; i++) q.fillRect(x - (i + 1) / 2, y + d * (i * 0.5 - 3.5) - (up ? 0 : 0.5), i + 1, 0.5); }
/** 네 갈래로 뻗는 가는 반짝임 */
export function glint(q, x, y, s) { x = half(x); y = half(y); const D = (e, c) => { q.fillStyle = c; for (let i = 0; i < s * 2; i++) { const d = i / 2, w = half(Math.max(0.5, (1 - d / s) ** 2 * 3)) + e; q.fillRect(x - w / 2, y - d - 0.5, w, 0.5); q.fillRect(x - w / 2, y + d, w, 0.5); q.fillRect(x - d - 0.5, y - w / 2, 0.5, w); q.fillRect(x + d, y - w / 2, 0.5, w); } }; q.globalAlpha = 0.55; D(1, INK); q.globalAlpha = 1; D(0, '#fffaf0'); }
/** 구르는 돌 하나. x, y: 바닥 가운데 */
export function rock(q, x, y, c, lit, dark) {
  x = half(x); y = half(y); const R = [[-1.5, 2], [-3, 3], [-3.5, 4], [-4.5, 4.5], [-5, 4.5], [-5, 5], [-5, 5], [-4.5, 5], [-4.5, 4.5], [-4, 4], [-3, 3.5]], n = R.length, at = (i) => y - (n - i) * 0.75, B = (i, a, b, k) => { q.fillStyle = k; q.fillRect(x + a, half(at(i)), b - a, 1); };
  for (let i = 0; i < n; i++) { const [a, b] = R[i]; q.fillStyle = INK; q.fillRect(x + a - 0.5, half(at(i)) - 0.5, b - a + 1, 2); } R.forEach(([a, b], i) => { B(i, a, b, c); if (i > 6) B(i, a, b, dark); if (i > 2) B(i, b - 1.5, b, dark); if (i > 0 && i < 4) B(i, a + 0.5, a + 3 - i * 0.5, lit); });
  q.fillStyle = INK; for (const [a, b] of [[0.5, -5.5], [0, -5], [0.5, -4.5], [1, -4]]) q.fillRect(x + a, y + b, 0.5, 0.5);
}
