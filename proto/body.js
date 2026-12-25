// 2배 도트 인물의 몸: 관절을 부드러운 띠로 잇고, 어깨에서 손목까지 굵기가 변하는 옷감으로 감싼다.
// 무늬(지퍼, 줄, 밑단, 주름)는 띠의 좌표(길이 a, 옆 s)로 칠해서 몸이 굽으면 같이 굽는다. sprites.js 의 figure() 만 부른다.
const LX = -0.6, LY = -0.8; // 빛: 왼쪽 위
const lerp = (a, b, k) => a + (b - a) * k;

/** 점 [x, y, 반폭] 들을 매끈하게 잇는다 */
function smooth(P, n = 7) {
  const out = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
  out.push(P[P.length - 1].slice()); return out;
}

export function makeBody({ g, z, at, MAT, ramp, mix, PAL }) {
  const tone = (M, li) => ramp(M)[li > 0.6 ? 4 : li > 0.24 ? 3 : li > -0.2 ? 2 : li > -0.58 ? 1 : 0];
  /** 띠를 얹는다. fuse: 이 둘레에서는 경계선을 긋지 않는다(어깨처럼 이어진 옷) */
  function lay(L, box, fuse, edge = 0.42) {
    const [x0, y0, x1, y1] = box, has = (x, y) => L.has(y * g.w + x);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (has(x, y)) continue; const c = g.get(x, y); if (c === '.') continue; const up = has(x, y - 1) || has(x - 1, y), dn = has(x + 1, y) || has(x, y + 1); if (!up && !dn) continue; if (fuse && Math.hypot(x - fuse[0], y - fuse[1]) < fuse[2]) continue; g.put(x, y, mix(c, '#120e22', up ? edge + 0.12 : edge * 0.6)); } // 오른쪽 아래로 그늘이 더 진다
    for (const [k, c] of L) g.d[k] = c;
  }
  /** pts: 몸 좌표 [x, y, 반폭]. o: {round 끝을 둥글게, flat 시작도 자르기, bow 둥근 정도, li 밝기, paint(a, s, w, A) → 재질, 'line' 또는 밝기 숫자, folds 주름 자리} */
  function band(pts, mat, o = {}) {
    const P = smooth(pts.map(([x, y, r]) => at([x, y], r))), n = P.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const A = len[n - 1] / z, box = [1e9, 1e9, -1e9, -1e9]; for (const [x, y, r] of P) { box[0] = Math.min(box[0], x - r - 2); box[1] = Math.min(box[1], y - r - 2); box[2] = Math.max(box[2], x + r + 2); box[3] = Math.max(box[3], y + r + 2); }
    for (let i = 0; i < 4; i++) box[i] = Math.max(0, Math.min((i % 2 ? g.h : g.w) - 1, Math.round(box[i]))); const L = new Map(), M = MAT[mat];
    for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
      let best = 1e9, bi = 0, bt = 0, bs = 0, px = 0, py = 0, out = 0;
      for (let i = 0; i + 1 < n; i++) {
        const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1e-6, raw = ((x - a[0]) * dx + (y - a[1]) * dy) / q, t = Math.max(0, Math.min(1, raw)), ex = x - a[0] - dx * t, ey = y - a[1] - dy * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bi = i; bt = t; const l = Math.sqrt(q); px = -dy / l; py = dx / l; bs = ex * px + ey * py; out = i === 0 && raw < 0 ? -1 : i === n - 2 && raw > 1 ? 1 : 0; }
      }
      const w = lerp(P[bi][2], P[bi + 1][2], bt), d = Math.sqrt(best); if (d > w) continue; if (out === 1 && !o.round && d > 0.75) continue; if (out === -1 && o.flat && d > 0.75) continue;
      const a = lerp(len[bi], len[bi + 1], bt) / z, s = bs / z, ws = w / z, e = Math.max(-1, Math.min(1, bs / w)), b = Math.sign(e) * Math.abs(e) ** (o.bow ?? 1.25);
      let li = (px * LX + py * LY) * b * 1.05 + (o.li ?? 0) + (out ? ((y - (out < 0 ? P[0][1] : P[n - 1][1])) / w) * LY * 0.8 : 0), m = M;
      for (const [fa, dir, k] of o.folds ?? []) { const v = a - fa - s * dir * 0.7, u = s * dir; if (u > -ws * 0.25 && Math.abs(v) < 0.5) li -= k; else if (u > -ws * 0.1 && v < -0.5 && v > -1.2) li += k * 0.5; }
      const r = o.paint?.(a, s, ws, A); if (typeof r === 'number') li += r; else if (r === 'line') { L.set(y * g.w + x, mix(tone(m, li), '#120e22', 0.45)); continue; } else if (r) m = MAT[r];
      L.set(y * g.w + x, tone(m, li));
    }
    lay(L, box, o.fuse && [...at(o.fuse, 1).slice(0, 2), o.fuse[2] * z], o.edge); return A;
  }
  /** 운동화: 납작한 밑창, 둥근 앞코 */
  function shoe([fx, fy], side, mat, trim, back) {
    const [x, y] = at([fx + side * (back ? 0.5 : 0.9), fy + 1.2], 1), w = (back ? 3.2 : 3.6) * z, h = (back ? 4.4 : 4) * z, L = new Map(), M = MAT[mat], X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j <= h; j++) { const k = j / h, wd = w * (k < 0.5 ? 1 : Math.sqrt(Math.max(0, 1 - ((k - 0.5) / 0.62) ** 2))), sh = side * k * 0.9 * z; for (let i = -Math.round(wd); i <= Math.round(wd); i++) { const e = i / w, px = Math.round(X + i - sh), py = Y - j; if (px < 0 || px >= g.w || py < 0 || py >= g.h) continue; let c = tone(M, -e * 0.7 + k * 0.7 - 0.1); if (j < 1) c = mix(tone(M, -0.7), '#120e22', 0.35); else if (j < 2) c = tone(M, 0.5 - e * 0.5); else if (j === 2) c = mix(tone(M, -0.3), '#120e22', 0.22); else if (trim && Math.abs(i - side * 1.2 * z) < 0.8 * z && k < 0.75) c = tone(MAT[trim], -e * 0.6 + 0.2); L.set(py * g.w + px, c); } }
    lay(L, [Math.max(0, X - Math.round(w) - 3), Math.max(0, Y - Math.round(h) - 2), Math.min(g.w - 1, X + Math.round(w) + 3), Math.min(g.h - 1, Y + 2)]);
  }
  /** 주먹: 손등, 엄지, 손가락 사이 */
  function hand([hx, hy], [ex, ey], side) {
    const l = Math.hypot(hx - ex, hy - ey) || 1, ux = (hx - ex) / l, uy = (hy - ey) / l; band([[hx - ux * 1.2, hy - uy * 1.2, 1.55], [hx + ux * 0.6, hy + uy * 0.6, 2.05], [hx + ux * 1.6, hy + uy * 1.6, 1.8]], 'skin', { round: true, li: 0.1, paint: (a, s, w, A) => (a > A - 0.4 && Math.abs((s * 1.1 + 9) % 1 - 0.5) < 0.2 ? -0.55 : 0) });
    band([[hx + side * -1.3, hy - 0.6, 0.8], [hx + side * -1.7 + ux * 0.8, hy + 0.5 + uy * 0.8, 0.75]], 'skin', { round: true, li: 0.25, edge: 0.25 });
  }
  function racket(ha, deg, gold) {
    const a = (deg * Math.PI) / 180, X = Math.cos(a), Y = Math.sin(a), q = (d) => [ha[0] + X * d, ha[1] + Y * d]; band([[...q(-1.8), 0.95], [...q(3.4), 0.95]], 'brown', { paint: (t) => (t % 1.5 < 0.5 ? -0.4 : 0.1) });
    const [cx, cy] = at(q(7.8), 1), L = new Map(), R = 5.7 * z, m = gold ? 'gold' : 'rubber', x0 = Math.max(0, Math.floor(cx - R - 2)), y0 = Math.max(0, Math.floor(cy - R - 2)), x1 = Math.min(g.w - 1, Math.ceil(cx + R + 2)), y1 = Math.min(g.h - 1, Math.ceil(cy + R + 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // 판: 길쭉한 원, 손잡이 쪽 삼각은 나무
      const u = ((x - cx) * X + (y - cy) * Y) / z, v = (-(x - cx) * Y + (y - cy) * X) / z, e = Math.hypot(u / 5.3, v / 4.8); if (e > 1) continue; const lx = (x - cx) / R, ly = (y - cy) / R, li = (lx * LX + ly * LY) * 0.7;
      let c = u < -3.3 ? tone(MAT.brown, li) : tone(MAT[m], li); if (e > 0.88) c = tone(MAT.wood, li + 0.15); else if (e > 0.5 && e < 0.7 && lx * LX + ly * LY > Math.hypot(lx, ly) * 0.86) c = mix(c, '#ffffff', 0.42); L.set(y * g.w + x, c);
    }
    lay(L, [x0, y0, x1, y1]);
  }
  return { band, shoe, hand, racket };
}

/** 옷본: 사람마다 몸의 폭과 옷의 모양이 다르다 */
export const CUT = {
  minku: { sh: 8.1, chest: 7.7, waist: 6.7, hem: 7.1, arm: 1.02, leg: 1, hood: true, cuff: true, band: true, jog: 'red' },
  sunja: { sh: 7.9, chest: 8.1, waist: 7.8, hem: 8.5, arm: 1, leg: 1.04, zip: 'gold', collar: 'purple', band: true, cuff: true, flower: true, trim: 'pink' },
  haneul: { sh: 6.6, chest: 6, waist: 4.7, hem: 5, arm: 0.86, leg: 0.95, short: true, skirt: true, collar: 'white', belt: 'white', trim: 'blue' },
  docheol: { sh: 9.4, chest: 8.8, waist: 7.2, hem: 7.4, arm: 1.16, leg: 1.08, zip: 'white', stripe: 'white', collar: 'red', band: true, cuff: true, badge: 'gold', trim: 'red', side: 'white' },
  yuna: { sh: 6.7, chest: 6.2, waist: 5.3, hem: 6, arm: 0.86, leg: 0.95, short: true, shorts: true, num: true, collar: 'white', trim: 'pink' },
  xeno: { sh: 8, chest: 7.2, waist: 5.9, hem: 6.6, arm: 0.94, leg: 0.96, zip: 'gold', collar: 'white', seam: 'gold', belt: 'black', cuff: 'gold', badge: 'gold', trim: 'gold', side: 'gold' },
};
const TWO = ['###', '#..', '###', '..#', '###']; // 라이벌은 뒤집혀 그려지므로 거꾸로 찍는다

/** 몸을 그린다. 머리는 figure() 가 얹는다. k: 옷 색(LOOK + OUTFIT) */
export function drawBody(B, who, k, pose, rubber) {
  const C = CUT[who], { chest: c, hip: h } = pose, back = k.back, W = C.sh / 8, tl = (c[0] - h[0]) * 0.25, shR = [c[0] + pose.rs * W, c[1] - 2.2 + tl], shL = [c[0] - pose.rs * W, c[1] - 2.2 - tl];
  const bend = (a, b, d) => Math.sign((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0])) || 1, mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const leg = (kn, ft, side) => {
    const hp = [h[0] + side * C.hem * 0.46, h[1] - 0.5], an = [ft[0], ft[1] - 2.6], L = C.leg, D = -bend(hp, kn, an), th = Math.hypot(kn[0] - hp[0], kn[1] - hp[1]);
    if (k.skinLeg) {
      B.band([[...hp, 3.7 * L], [...mid(hp, kn, 0.6), 3.3 * L], [...kn, 2.55 * L], [...mid(kn, an, 0.4), 2.75 * L], [...an, 1.9 * L]], 'skin', { paint: (a) => (Math.abs(a - th - 0.6) < 0.5 ? -0.3 : 0) });
      B.shoe(ft, side, k.shoe, C.trim, back); B.band([[...mid(kn, an, 0.52), 2.5 * L], [...an, 2.1 * L]], 'sock', { flat: true, paint: (a) => (a > 0.7 && a < 1.5 ? C.trim : 0) });
      if (C.shorts) B.band([[...hp, 4.5], [...mid(hp, kn, 0.45), 4.6], [...mid(hp, kn, 0.8), 4.7]], k.legs, { li: 0.05, fuse: [h[0], h[1], 3.5], paint: (a, s, w, A) => (a > A - 0.8 ? 0.4 : s * side < -w + 1.3 && C.num ? C.trim : 0) });
    } else {
      B.shoe(ft, side, k.shoe, C.trim, back);
      B.band([[...hp, 4.75 * L], [...mid(hp, kn, 0.5), 4.5 * L], [...kn, 3.75 * L], [...mid(kn, an, 0.45), 3.6 * L], [an[0], an[1] - 0.6, 3.1 * L], [an[0], an[1] + 0.5, 3.35 * L]], k.legs, { fuse: [h[0], h[1] + 1, 4], folds: [[th, D, 0.4], [th + 1.8, D, 0.3], [th * 0.35, side, 0.22]], paint: (a, s, w, A) => (a > A - 1 ? 0.18 : a > A - 1.6 ? -0.4 : C.side && Math.abs(s * side + w * 0.5) < 0.55 ? C.side : 0) });
    }
  };
  const arm = (sh, el, ha, side) => {
    const A = C.arm, D = bend(sh, el, ha), up = Math.hypot(el[0] - sh[0], el[1] - sh[1]), wr = mid(el, ha, 0.86), f = { fuse: [sh[0] - side * 1.4, sh[1] + 0.6, 3.7], li: side < 0 ? 0.08 : -0.02 };
    if (side > 0) B.racket(ha, pose.racket, rubber);
    if (C.short) { B.band([[...sh, 2.6 * A], [...el, 2.1 * A], [...mid(el, ha, 0.4), 2.1 * A], [...ha, 1.5 * A]], 'skin', { round: true }); B.hand(ha, el, side); B.band([[...sh, 3.4 * A], [...mid(sh, el, 0.5), 3.5 * A], [...mid(sh, el, 0.86), 3.6 * A]], k.sleeve, { ...f, paint: (a, s, w, Q) => (a > Q - 0.8 ? C.trim : 0) }); return; }
    B.hand(ha, el, side);
    B.band([[...sh, 3.45 * A], [...mid(sh, el, 0.55), 3.25 * A], [...el, 2.85 * A], [...mid(el, wr, 0.5), 2.75 * A], [...mid(el, wr, 0.86), 2.7 * A], [...wr, 2.05 * A]], k.sleeve, { ...f, folds: [[up - 0.3, -D, 0.45], [up + 1.5, -D, 0.32], [up * 0.4, D, 0.2]], paint: (a, s, w, Q) => (C.cuff && a > Q - 1.5 ? (a < Q - 1.1 ? 'line' : C.cuff === true ? -0.25 : C.cuff) : C.stripe && Math.abs(s) < 0.62 ? C.stripe : 0) });
  };
  if (back) { arm(shR, pose.re, pose.rh, 1); arm(shL, pose.le, pose.lh, -1); }
  if (!C.skirt) B.band([[h[0], h[1] - 4, C.hem - 0.8], [h[0], h[1] + 1.4, C.hem - 0.3], [h[0], h[1] + 3.4, C.hem - 2.2]], k.legs, { bow: 2 });
  leg(pose.lk, pose.lf, -1); leg(pose.rk, pose.rf, 1);
  if (C.skirt) { const sw = (pose.rf[0] + pose.lf[0]) * 0.12; B.band([[h[0], h[1] - 3.4, C.waist], [h[0] + sw * 0.4, h[1] + 0.5, C.hem + 2], [h[0] + sw, h[1] + 5.2, C.hem + 4.2]], k.legs, { flat: true, bow: 1.8, paint: (a, s, w, A) => (a > A - 0.9 ? 'white' : Math.abs((((s / w) * 3.5 + 20) % 1) - 0.5) < 0.12 && a > 2 ? -0.5 : 0) }); }
  // 목
  B.band([[c[0], c[1] - 5, 2.7 * Math.sqrt(W)], [lerp(c[0], pose.head[0], 0.7), Math.min(c[1] - 8.4, pose.head[1] + 5), 2.5 * Math.sqrt(W)]], 'skin', { li: -0.5 });
  // 몸통: 목덜미에서 어깨로 흘러내리고, 허리에서 들어가고, 밑단에서 끊긴다
  const m = mid(c, h, 0.55), hb = h[1] + (C.skirt ? -2.4 : 1.6), t0 = c[1] - 7;
  B.band([[c[0], t0, 3 * W], [c[0], c[1] - 5.6, 5.6 * W], [c[0], c[1] - 3.4, C.sh], [c[0], c[1] + 1, C.chest], [m[0], m[1], C.waist], [h[0], hb, C.hem]], k.top, { flat: true, bow: 2.1, li: 0.06, folds: C.short ? [[10.5, 1, 0.25]] : [[12.6, 1, 0.26], [12.6, -1, 0.26]], paint: (a, s, w, A) => {
    if (C.band && a > A - 2) return a < A - 1.6 ? 'line' : (s * 1.6 + 40) % 1 < 0.3 ? -0.45 : -0.15; if (C.belt && a > A - 1.3) return Math.abs(s) < 1 && C.belt === 'black' ? 'gold' : C.belt;
    if (back) return Math.abs(s) < 0.3 && a > 8 ? -0.3 : a > 5 && a < 5.6 && Math.abs(s) < w * 0.86 ? -0.22 : 0;
    if (C.collar && a < 1.8 + Math.max(0, 1.6 - Math.abs(s)) * (C.short ? 1 : 0.4)) return Math.abs(s) < (C.short ? 1.5 - a * 0.35 : 0) ? 'skin' : a > 1.5 && !C.short ? 'line' : C.collar;
    if (C.zip && Math.abs(s) < 0.42) return (a * 1.1) % 1 < 0.5 ? C.zip : 'line'; if (C.zip && Math.abs(s) < 0.95) return -0.28; if (C.seam && Math.abs(Math.abs(s) - w * 0.62) < 0.33) return C.seam;
    if (C.badge && a > 5.2 && a < 7 && Math.abs(s + 3.4) < 1.1) return C.badge; if (C.flower) { const d = Math.hypot(a - 6.4, s + 2.9); if (d < 0.7) return 'gold'; if (d < 1.9) return 'pink'; }
    if (C.num) { const i = Math.floor((-s + 1.95) / 1.3), j = Math.floor((a - 4.6) / 1.2); if (TWO[j]?.[2 - i] === '#') return 'white'; } return 0;
  } });
  if (C.hood) { B.band([[c[0] - 5.6, c[1] - 5.2, 2], [c[0] - 3.6, c[1] - 1.7, 2.7], [c[0], c[1] - 0.3, 3.1], [c[0] + 3.6, c[1] - 1.7, 2.7], [c[0] + 5.6, c[1] - 5.2, 2]], k.top, { round: true, li: 0.16, edge: 0.5, paint: (a, s, w) => (Math.abs(s) > w - 0.6 && s * 1 < 0 ? 0.3 : 0) }); B.band([[c[0] - 4.2, c[1] - 6.4, 1.3], [c[0], c[1] - 4.2, 1.7], [c[0] + 4.2, c[1] - 6.4, 1.3]], k.top, { round: true, li: -0.75, edge: 0.3 }); }
  if (!back) { arm(shR, pose.re, pose.rh, 1); arm(shL, pose.le, pose.lh, -1); }
}
