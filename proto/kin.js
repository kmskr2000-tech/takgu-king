// 시 리그 위의 상대 25명. 구 리그 사람들의 동작표에서 머리, 옷, 살빛을 바꿔 새 얼굴을 만든다. 파일은 늘지 않는다.
// 누구 하나를 새로 그리면 cel/<id>.webp 를 넣고 toon.js 의 SIZE 에 적은 뒤 여기서 지운다. docs/career-design.md 16절
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; let h = 0; if (d) h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
/** 살: 넓게 잡되 옷으로 먼저 걸린 것은 뺀다 */
const skin = (H, S, L) => H > 8 && H < 42 && S > 0.28 && L > 0.36;
/** 원본마다 [부위, 원본의 가운데 밝기, 그 부위인가(색상, 채도, 밝기, 머리끝 0에서 발 1까지의 자리)]. 먼저 걸린 것이 이긴다 */
const RULE = {
  lee: [['hair', 0.14, (H, S, L, t) => t < 0.27 && L < 0.3 && S < 0.35], ['bot', 0.33, (H, S, L, t) => t > 0.52 && S < 0.16 && L > 0.12 && L < 0.55], ['top', 0.84, (H, S, L, t) => t > 0.22 && t < 0.66 && L > 0.55 && S < 0.4 && !(H < 42 && S > 0.3)], ['acc', 0.22, (H, S, L, t) => t > 0.22 && t < 0.62 && H > 205 && H < 245 && S > 0.3 && L < 0.5]],
  jo: [['hair', 0.16, (H, S, L, t) => t < 0.3 && L < 0.32 && S < 0.35], ['bot', 0.33, (H, S, L, t) => t > 0.5 && S < 0.16 && L > 0.14 && L < 0.52], ['top', 0.68, (H, S, L, t) => t > 0.28 && t < 0.64 && S < 0.2 && L > 0.4]],
  bae: [['hair', 0.52, (H, S, L, t) => t < 0.24 && S < 0.14 && L > 0.2], ['shoe', 0.28, (H, S, L, t) => t > 0.72 && H > 90 && H < 170 && S > 0.15], ['top', 0.25, (H, S, L, t) => t > 0.2 && t < 0.72 && H > 68 && H < 190 && S > 0.1], ['bot', 0.21, (H, S, L, t) => t > 0.36 && H > 190 && H < 250 && L > 0.1 && L < 0.45]],
  gyesan: [['hair', 0.12, (H, S, L, t) => t < 0.26 && L < 0.28 && S < 0.35], ['top', 0.2, (H, S, L, t) => t > 0.22 && t < 0.7 && H > 120 && H < 185 && S > 0.12], ['bot', 0.62, (H, S, L, t) => t > 0.54 && H > 26 && H < 48 && S < 0.5 && L > 0.3]],
  eunha: [['hair', 0.3, (H, S, L, t) => t < 0.42 && (H > 345 || H < 16) && S > 0.28 && S < 0.62 && L < 0.5], ['top', 0.55, (H, S, L, t) => t > 0.2 && t < 0.7 && H > 38 && H < 56 && S > 0.5], ['bot', 0.21, (H, S, L, t) => t > 0.48 && S < 0.16 && L > 0.1 && L < 0.4]],
  jihun: [['hair', 0.62, (H, S, L, t) => t < 0.24 && H > 36 && H < 56 && S > 0.35], ['top', 0.55, (H, S, L, t) => t > 0.16 && t < 0.62 && H > 14 && H < 33 && S > 0.8], ['shoe', 0.52, (H, S, L, t) => t > 0.86 && H > 12 && H < 36 && S > 0.75], ['bot', 0.17, (H, S, L, t) => t > 0.44 && t < 0.86 && S < 0.2 && L > 0.08 && L < 0.36]],
  malja: [['acc', 0.2, (H, S, L, t) => t < 0.34 && H > 120 && H < 180 && S > 0.25], ['hair', 0.52, (H, S, L, t) => t < 0.42 && S < 0.14 && L > 0.25], ['top', 0.26, (H, S, L, t) => t > 0.28 && t < 0.78 && H > 80 && H < 185 && S > 0.12], ['bot', 0.17, (H, S, L, t) => t > 0.6 && S < 0.2 && L > 0.09 && L < 0.36]],
  han: [['hair', 0.55, (H, S, L, t) => t < 0.2 && S < 0.14 && L > 0.25], ['bot', 0.25, (H, S, L, t) => t > 0.5 && H > 195 && H < 262 && S > 0.08 && L < 0.5], ['top', 0.29, (H, S, L, t) => t > 0.16 && t < 0.66 && S < 0.22 && L > 0.14 && L < 0.5]],
  yuseong: [['hair', 0.28, (H, S, L, t) => t < 0.24 && H > 8 && H < 36 && S < 0.6 && L < 0.4], ['top', 0.5, (H, S, L, t) => t > 0.14 && t < 0.62 && H > 34 && H < 52 && S > 0.5], ['bot', 0.18, (H, S, L, t) => t > 0.46 && H > 8 && H < 40 && L > 0.08 && L < 0.34]],
  byeol: [['acc', 0.6, (H, S, L, t) => t < 0.3 && H > 40 && H < 56 && S > 0.75 && L > 0.45], ['hair', 0.3, (H, S, L, t) => t < 0.45 && H > 6 && H < 34 && S < 0.62 && L < 0.46], ['top', 0.63, (H, S, L, t) => t > 0.3 && H > 40 && H < 58 && S > 0.55], ['bot', 0.2, (H, S, L, t) => t > 0.52 && t < 0.86 && S < 0.2 && L > 0.1 && L < 0.4]],
};
const TAN = [0.9, 0.82, 0.74], BROWN = [0.7, 0.58, 0.5], DEEP = [0.52, 0.42, 0.38];
/** 사람마다: 원본, 키(칸), 바꿀 색 */
export const KIN = {
  namgu: { of: 'lee', h: 70, hair: '#3a2a22', top: '#5b93e0', bot: '#24345c', acc: '#e8e2d2' }, seori: { of: 'jo', h: 65, hair: '#8a4a2c', top: '#d8433b', bot: '#e8e2d2' }, bulja: { of: 'bae', h: 70, hair: '#26262c', top: '#a8341f', bot: '#3a3f52', shoe: '#2b2b33' }, noh: { of: 'gyesan', h: 64, hair: '#c9c9cf', top: '#e8e2d2', bot: '#59627a' }, kwon: { of: 'eunha', h: 66, hair: '#2a2230', top: '#7b4bb7', bot: '#d9d2c4' }, tak: { of: 'jihun', h: 68, hair: '#1f1d24', top: '#2fa36c', bot: '#59627a', shoe: '#e8e2d2' },
  gangto: { of: 'bae', h: 73, hair: '#2a2320', top: '#4f7a3a', bot: '#6b4a2c', shoe: '#4a3324', skin: TAN }, miso: { of: 'eunha', h: 64, hair: '#6b4326', top: '#4fa6de', bot: '#f0e9d8' }, ryu: { of: 'gyesan', h: 68, hair: '#8c8c96', top: '#6d7890', bot: '#33384a' }, oh: { of: 'malja', h: 57, hair: '#2a2628', top: '#d8433b', acc: '#f0e9d8', bot: '#33507c' }, jang: { of: 'han', h: 67, hair: '#5a4030', top: '#3f7a4c', bot: '#cbb88e' }, seol: { of: 'yuseong', h: 68, hair: '#1f1d2a', top: '#8a5cc4', bot: '#d6d0de' },
  ren: { of: 'gyesan', h: 69, hair: '#d9662c', top: '#c23a3a', bot: '#22232c' }, priya: { of: 'jo', h: 66, hair: '#17141a', top: '#8a4cc0', bot: '#e2b23c', skin: BROWN }, mali: { of: 'byeol', h: 56, hair: '#17141a', top: '#33a06a', bot: '#f0e9d8', acc: '#ff8ab0', skin: TAN }, nguyen: { of: 'jihun', h: 66, hair: '#17171c', top: '#d23a3a', bot: '#e8d24a', shoe: '#e8e2d2', skin: TAN }, bat: { of: 'han', h: 74, hair: '#1d1a1c', top: '#2f62b8', bot: '#8a4a26', skin: TAN }, mei: { of: 'malja', h: 53, hair: '#e6e2e6', top: '#e87aa0', acc: '#8a4cc0', bot: '#5c4470' }, arif: { of: 'yuseong', h: 69, hair: '#1f1a18', top: '#2f9a5c', bot: '#e8e2d2', skin: BROWN },
  clara: { of: 'eunha', h: 72, hair: '#e6bd52', top: '#e8e6e2', bot: '#33384a' }, amara: { of: 'jo', h: 70, hair: '#141116', top: '#2fa36c', bot: '#f0e9d8', skin: DEEP }, ole: { of: 'jihun', h: 74, hair: '#efd98a', top: '#2f6fd0', bot: '#e8c83c', shoe: '#e8e2d2' }, pedro: { of: 'yuseong', h: 71, hair: '#1a1512', top: '#f2c22e', bot: '#2a8a50', skin: DEEP }, marco: { of: 'han', h: 70, hair: '#2a1f1a', top: '#2e8a58', bot: '#e8e2d2', skin: TAN }, nina: { of: 'byeol', h: 58, hair: '#eccb68', top: '#3a5fc0', bot: '#d8433b', acc: '#f0e9d8' },
};
/** 가는 눈: 경기 크기로 줄이면 사라지는 두 원본의 눈 자리. 칸마다 [x, y, x, y] */
export const EYE = { jihun: [[172, 77, 188, 77], [146, 100, 159, 100], [211, 96, 221, 97], [181, 86, 199, 86], [154, 87, 165, 85], [153, 169, 171, 167], [146, 150, 164, 146], [190, 97, 204, 99], [123, 89, 137, 84], [144, 74, 161, 67], null, [177, 66, 193, 66]],
  xeno: [[194, 69, 211, 69], [169, 104, 185, 104], [224, 103, 236, 105], [145, 88, 164, 88], [172, 81, 185, 78], [162, 162, 179, 162], [160, 120, 176, 119], [161, 100, 179, 102], [178, 85, 196, 84], [175, 60, 189, 59], null, [160, 62, 174, 61]] };
/** 한 칸을 그 사람의 색으로 바꾼다. 밝기의 결은 두고 빛깔만 옮긴다 */
export function kin(q, w, h, foot, who) {
  const K = KIN[who], R = RULE[K.of], im = q.getImageData(0, 0, w, h), d = im.data; let y0 = 0; while (y0 < h && !d.subarray(y0 * w * 4, (y0 + 1) * w * 4).some((v, i) => i % 4 === 3 && v > 60)) y0++;
  const C = R.map(([part]) => K[part] && hex(K[part]));
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue; const t = ((i >> 2) / w - y0) / (foot - y0), [H, S, L] = hsl(d[i], d[i + 1], d[i + 2]); if (L < 0.055) continue; const n = R.findIndex((r) => r[2](H, S, L, t));
    if (n >= 0) { const c = C[n]; if (!c) continue; const k = L / R[n][1]; for (let j = 0; j < 3; j++) d[i + j] = k < 1 ? c[j] * Math.max(0.3, k) : c[j] + (255 - c[j]) * Math.min(0.45, (k - 1) * 0.35); } else if (K.skin && skin(H, S, L)) for (let j = 0; j < 3; j++) d[i + j] *= K.skin[j];
  }
  q.putImageData(im, 0, 0);
}
