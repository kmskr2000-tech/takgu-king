// 그려 온 도트(proto/img). tools/make_sprites.py 가 원본 시트에서 뽑는다. 입체 도트 화면(?hd)에서만 쓴다.
// 한 점 = 인물 층의 한 점(화면 도트의 절반). 못 불러오면 null 이고, 코드로 그린 인물이 대신 나온다.
import { TOON, prop as celProp, propSize as celSize, child as celChild } from './toon.js?v=26';
import { PAL, OUTFIT } from './sprites.js?v=26';
const CELL = 176, FOOT = 148; // 인물 한 칸과 발 기준선
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const PROPS = { coffee: [0, 54, 89], chair: [56, 50, 73], lamp: [108, 32, 89], stove: [142, 46, 84], plant: [190, 49, 72], basket: [241, 46, 52], bag: [289, 58, 69], desk: [349, 72, 60], bench: [423, 126, 41], board: [551, 92, 60], score: [645, 68, 48], photo: [715, 69, 59] };
// 동작 → 시트의 칸. 0 서기 1 준비 2 달리기 3 휘두르기 4 낮은 커트 5 휘청 6 주먹 7 무릎(민구는 숙이기). 8번부터는 tools/make_swings.py 가 만든 치는 동작
const POSE = { idle: [0, 0], ready: [8, 8], back: [9], step: [8, 15, 8, 15], wall: [10, 11, 11], drive: [10, 11, 14, 14], cut: [10, 13, 13, 13], whiff: [10, 13, 5], again: [7, 7, 7, 0], fist: [6, 6, 6], shake: [5, 5, 5], flail: [5, 5, 5, 5], kneel: [1, 7, 7] };
const DIP = { idle: [0, 1], ready: [0, 1], fist: [1, 0, 1] }; // 숨 쉬듯 윗몸이 한 점 내려가는 프레임
export const ART = { on: false, img: {} };
export async function loadArt(v) {
  const get = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok([n, i]); i.onerror = () => no(new Error(n)); i.src = `img/${n}.png?v=${v}`; });
  ART.img = Object.fromEntries(await Promise.all(['minku', 'sunja', 'haneul', 'docheol', 'yuna', 'xeno', 'kids', 'props', 'room'].map(get))); ART.on = true;
}
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; let h = 0; if (d) h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const rgb = (k) => { const s = PAL[k] ?? k; return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); };
// 사람마다 어느 점이 옷이고 머리인지. t: 머리끝 0, 발 1
const CLOTH = {
  minku: (h, s, l, t) => t > 0.2 && t < 0.66 && s < 0.2 && l > 0.2 && l < 0.72, sunja: (h, s) => h > 255 && h < 305 && s > 0.2, haneul: (h, s, l, t) => t > 0.24 && h > 195 && h < 235 && s > 0.35,
  docheol: (h, s, l, t) => (h > 345 || h < 12) && s > 0.45 && t > 0.2, yuna: (h, s, l, t) => h > 318 && h < 352 && s > 0.4 && t > 0.24, xeno: (h, s, l, t) => t > 0.23 && t < 0.93 && s < 0.35 && l > 0.45,
};
const MANE = {
  sunja: (h, s, l, t) => t < 0.27 && h > 15 && h < 42 && s > 0.2 && l < 0.62 && s < 0.6, haneul: (h, s, l, t) => t < 0.45 && l < 0.24, docheol: (h, s, l, t) => t < 0.15 && l < 0.3, yuna: (h, s, l, t) => t < 0.27 && l < 0.4 && h > 5 && h < 40, xeno: (h, s, l, t) => t < 0.17 && s < 0.3 && l > 0.35,
};
const HAIR = { brown: '#7a4a2c', black: '#2a2d3d', grey: '#a9adb8', red: '#a8402c', gold: '#d9a441' };
const DYE = { purple: 'p', blue: 'u', red: 'r', pink: 'q', white: 'c', gold: 'y', green: 'm', hood: 'G', orange: 'O' }; // 옷감 이름 → 가운데 색
/** 밝기는 두고 빛깔만 바꾼다. mid: 원래 옷의 가운데 밝기 */
const tint = (d, i, l, c, mid) => { const k = l / mid; for (let j = 0; j < 3; j++) d[i + j] = k < 1 ? c[j] * Math.max(0.28, k) : c[j] + (255 - c[j]) * Math.min(0.75, (k - 1) * 0.55); };
const MID = { minku: 0.45, sunja: 0.38, haneul: 0.38, docheol: 0.42, yuna: 0.6, xeno: 0.84 }, HMID = { sunja: 0.45, haneul: 0.12, docheol: 0.12, yuna: 0.25, xeno: 0.68 };
const bank = new Map();
/** key 는 figure() 와 같다: 사람:옷:머리띠:고무:머리색 */
export function person(key, anim, f, variant) {
  const id = `${key}|${anim}|${f}|${variant}`; let c = bank.get(id); if (c) return c;
  const [who, top, band, rubber, hair] = key.split(':'), n = POSE[anim][f] ?? 0, dip = DIP[anim]?.[f]; c = canvas(CELL, CELL); const q = c.getContext('2d', { willReadFrequently: true }), S = ART.img[who], sx = (n % 4) * CELL, sy = (n >> 2) * CELL;
  if (dip) { const cut = FOOT - (n === 7 ? 30 : 46); q.drawImage(S, sx, sy + cut, CELL, CELL - cut, 0, cut, CELL, CELL - cut); q.drawImage(S, sx, sy, CELL, cut, 0, 1, CELL, cut); } else q.drawImage(S, sx, sy, CELL, CELL, 0, 0, CELL, CELL);
  if (top || band || rubber || hair || variant) {
    const im = q.getImageData(0, 0, CELL, CELL), d = im.data; let y0 = 0; while (y0 < CELL && !d.subarray(y0 * CELL * 4, (y0 + 1) * CELL * 4).some((v) => v)) y0++;
    const O = OUTFIT[top], C = O && rgb(DYE[O.top]), M = hair && rgb(HAIR[hair] ?? HAIR.black), G = rgb('y');
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; if (variant) { const v = rgb(variant === 'ink' ? 'k' : 'c'); d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; continue; }
      const y = (i >> 2) / CELL | 0, t = (y - y0) / (FOOT - y0), [h, s, l] = hsl(d[i], d[i + 1], d[i + 2]); if (l < 0.07) continue;
      const red = (h > 345 || h < 14) && s > 0.55 && l < 0.6;
      if (who === 'minku' && red) { const isBand = t < 0.3 && n !== 3 || t < 0.3 && n === 3 && (i >> 2) % CELL < 112; if (isBand ? band : rubber) tint(d, i, l, G, 0.42); continue; }
      if (C && CLOTH[who](h, s, l, t)) tint(d, i, l, C, MID[who]); else if (M && MANE[who]?.(h, s, l, t)) tint(d, i, Math.max(l, 0.06), M, HMID[who]);
    }
    q.putImageData(im, 0, 0);
  }
  bank.set(id, c); return c;
}
const minis = new WeakMap();
/** 뒤에 선 사람: 같은 도트 격자에서 0.86배로 다시 뽑는다. 점을 넷으로 다듬어 늘린 뒤 고르게 집는다 */
export function small(src) {
  let c = minis.get(src); if (c) return c; const N = CELL, K = 0.86, s = new Uint32Array(src.getContext('2d').getImageData(0, 0, N, N).data.buffer), at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : s[y * N + x]);
  c = canvas(N, N); const q = c.getContext('2d'), im = q.createImageData(N, N), d = new Uint32Array(im.data.buffer);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = (x + 0.5 - N / 2) / K + N / 2, Y = (y + 0.5 - FOOT) / K + FOOT, i = Math.floor(X), j = Math.floor(Y), u = at(i, j - 1), v = at(i, j + 1), l = at(i - 1, j), r = at(i + 1, j), L = X - i < 0.5, T = Y - j < 0.5;
    d[y * N + x] = l !== r && u !== v && (L ? l : r) === (T ? u : v) ? (L ? l : r) : at(i, j);
  }
  q.putImageData(im, 0, 0); minis.set(src, c); return c;
}
/** 소품. x, y 는 아래 가운데 */
export function prop(q, name, x, y, k = 1) { if (TOON.on) { celProp(q, name, x, y, k); return; } const [sx, w, h] = PROPS[name]; q.drawImage(ART.img.props, sx, 0, w, h, Math.round((x - w * k / 4) * 2) / 2, Math.round((y - h * k / 2) * 2) / 2, w * k / 2, h * k / 2); }
export const propSize = (name) => TOON.on ? celSize(name) : [PROPS[name][1] / 2, PROPS[name][2] / 2];
/** 관원 아이. f: 0 서기, 1 걷기 */
export function child(q, i, f, x, y, flip) { if (TOON.on) { celChild(q, i, f, x, y, flip); return; } q.save(); q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); q.drawImage(ART.img.kids, i * 84, f * 104, 84, 104, -21, -48, 42, 52); q.restore(); }
