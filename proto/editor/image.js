// 그림 손질: 색 보정, 배경 지우기, 동작 한 칸 갈아 끼우기, 점 찍기
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const ctx = (c) => c.getContext('2d', { willReadFrequently: true });
export const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림을 열지 못했어요')); i.src = src; });
export const copy = (s) => { const c = canvas(s.width, s.height); ctx(c).drawImage(s, 0, 0); return c; };
export const toBlob = (c) => new Promise((ok) => c.toBlob(ok, 'image/png'));
export const ADJ0 = { light: 0, contrast: 0, sat: 0, hue: 0, warm: 0 };
export const flat = (a) => Object.keys(ADJ0).every((k) => !a?.[k]);
/** 색 보정. 투명한 곳은 그대로 둔다 */
export function adjust(src, a) {
  const c = copy(src); if (flat(a)) return c; const q = ctx(c), im = q.getImageData(0, 0, c.width, c.height), d = im.data, co = Math.cos(a.hue * Math.PI), si = Math.sin(a.hue * Math.PI), K = 0.57735, g = 2 ** (-a.light * 1.4);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue; let r = d[i] / 255, G = d[i + 1] / 255, b = d[i + 2] / 255;
    if (a.hue) { const s = K * K * (r + G + b) * (1 - co), x = r * co + K * (b - G) * si + s, y = G * co + K * (r - b) * si + s, z = b * co + K * (G - r) * si + s; r = x; G = y; b = z; }
    const l = r * 0.3 + G * 0.59 + b * 0.11; r = (l + (r - l) * (1 + a.sat)) * (1 + a.warm * 0.22); G = (l + (G - l) * (1 + a.sat)) * (1 + a.warm * 0.03); b = (l + (b - l) * (1 + a.sat)) * (1 - a.warm * 0.24);
    [r, G, b].forEach((v, j) => { d[i + j] = 255 * Math.min(1, Math.max(0, (v - 0.5) * (1 + a.contrast) + 0.5)) ** g; });
  }
  q.putImageData(im, 0, 0); return c;
}
/** 네 귀퉁이와 같은 색으로 이어진 바탕을 지운다. 이미 투명한 그림은 그대로 */
export function cutout(src, tol = 60) {
  const c = copy(src), q = ctx(c), w = c.width, h = c.height, im = q.getImageData(0, 0, w, h), d = im.data, corners = [0, w - 1, (h - 1) * w, h * w - 1]; if (corners.some((p) => d[p * 4 + 3] < 128)) return c;
  const k = corners.map((p) => [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]]), near = (p) => k.some((b) => Math.abs(d[p * 4] - b[0]) + Math.abs(d[p * 4 + 1] - b[1]) + Math.abs(d[p * 4 + 2] - b[2]) < tol), seen = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) { const p = st.pop(); if (seen[p] || !near(p)) continue; seen[p] = 1; d[p * 4 + 3] = 0; const x = p % w; if (x) st.push(p - 1); if (x < w - 1) st.push(p + 1); if (p >= w) st.push(p - w); if (p < w * (h - 1)) st.push(p + w); }
  q.putImageData(im, 0, 0); return c;
}
export function bounds(c) { const { data: d, width: w, height: h } = ctx(c).getImageData(0, 0, c.width, c.height); let a = w, b = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return x1 < 0 ? null : { x: a, y: b, w: x1 - a + 1, h: y1 - b + 1 }; }
/** 넓이 평균으로 줄이고 가장자리를 또렷하게 끊는다 */
export function shrink(src, b, w, h) {
  const o = canvas(w, h), q = ctx(o), s = ctx(src).getImageData(b.x, b.y, b.w, b.h).data, im = q.createImageData(w, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, l = 0, a = 0, n = 0; const x0 = Math.floor(x * b.w / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * b.w / w)), y0 = Math.floor(y * b.h / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * b.h / h)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const p = (j * b.w + i) * 4, A = s[p + 3]; r += s[p] * A; g += s[p + 1] * A; l += s[p + 2] * A; a += A; n++; } const p = (y * w + x) * 4; if (a / n > 110) { D[p] = r / a; D[p + 1] = g / a; D[p + 2] = l / a; D[p + 3] = 255; } }
  q.putImageData(im, 0, 0); return o;
}
/** 사진이나 그림 한 장을 시트의 한 칸에 맞춰 넣는다. 원래 그림의 키와 발 자리를 따른다 */
export function fitCell(sheet, box, pic) {
  const cut = cutout(pic), b = bounds(cut); if (!b) throw new Error('배경을 지우니 남는 그림이 없어요'); const [cx, cy, cw, ch] = box, old = canvas(cw, ch); ctx(old).drawImage(sheet, cx, cy, cw, ch, 0, 0, cw, ch);
  const o = bounds(old) ?? { x: cw * 0.25, y: ch * 0.1, w: cw * 0.5, h: ch * 0.8 }, k = Math.min(o.h / b.h, cw / b.w), w = Math.max(1, Math.round(b.w * k)), h = Math.max(1, Math.round(b.h * k)), out = copy(sheet), q = ctx(out);
  q.clearRect(cx, cy, cw, ch); q.drawImage(shrink(cut, b, w, h), cx + Math.max(0, Math.min(cw - w, Math.round(o.x + o.w / 2 - w / 2))), cy + Math.round(o.y + o.h - h)); return out;
}
/** 크기가 다른 시트를 원래 칸 크기에 맞춘다 */
export function fitSheet(pic, w, h) { if (pic.width === w && pic.height === h) return copy(pic); const c = canvas(w, h), q = ctx(c); q.imageSmoothingEnabled = pic.width > w; q.imageSmoothingQuality = 'high'; q.drawImage(pic, 0, 0, w, h); return c; }
/** 많이 쓰인 색부터 */
export function colors(c, box, n = 18) { const d = ctx(c).getImageData(...box).data, m = new Map(); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { const k = '#' + [0, 1, 2].map((j) => (d[i + j] & 0xf0 | d[i + j] >> 4).toString(16).padStart(2, '0')).join(''); m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]); }

/** 점 찍기 판. box: 시트에서 고칠 자리 */
export function pixelPad(cv, sheet, box, on) {
  const [bx, by, bw, bh] = box, s = ctx(sheet), undo = []; const pad = { tool: 'pen', color: '#1b1220', size: 1, zoom: 1, x: 0, y: 0, dirty: false }; let last = null;
  const view = () => Math.max(bw, bh) / pad.zoom, clamp = () => { const v = view(); pad.x = Math.max(0, Math.min(Math.max(0, bw - v), pad.x)); pad.y = Math.max(0, Math.min(Math.max(0, bh - v), pad.y)); };
  pad.paint = () => { const S = cv.width = cv.height = 640, v = view(), k = S / v, q = ctx(cv); clamp(); q.imageSmoothingEnabled = false; q.save(); q.beginPath(); q.rect(-pad.x * k, -pad.y * k, bw * k, bh * k); q.clip(); q.drawImage(sheet, bx, by, bw, bh, -pad.x * k, -pad.y * k, bw * k, bh * k); q.restore(); if (k >= 9) { q.fillStyle = 'rgba(255,255,255,.10)'; for (let i = Math.ceil(pad.x); i < pad.x + v; i++) q.fillRect((i - pad.x) * k, 0, 1, S); for (let i = Math.ceil(pad.y); i < pad.y + v; i++) q.fillRect(0, (i - pad.y) * k, S, 1); } };
  const pos = (e) => { const r = cv.getBoundingClientRect(), v = view(); return [(e.clientX - r.left) / r.width * v + pad.x, (e.clientY - r.top) / r.height * v + pad.y]; };
  const dot = (x, y) => { const n = pad.size, X = Math.floor(x - (n - 1) / 2), Y = Math.floor(y - (n - 1) / 2); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= bw || b >= bh) continue; s.clearRect(bx + a, by + b, 1, 1); if (pad.tool === 'pen') { s.fillStyle = pad.color; s.fillRect(bx + a, by + b, 1, 1); } } };
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId); const p = pos(e); if (pad.tool === 'pick') { const x = Math.floor(p[0]), y = Math.floor(p[1]); if (x >= 0 && y >= 0 && x < bw && y < bh) { const d = s.getImageData(bx + x, by + y, 1, 1).data; if (d[3]) { pad.color = '#' + [0, 1, 2].map((i) => d[i].toString(16).padStart(2, '0')).join(''); pad.tool = 'pen'; on(); } } return; }
    last = { p, c: [e.clientX, e.clientY], v: [pad.x, pad.y], id: e.pointerId }; if (pad.tool !== 'move') { undo.push(s.getImageData(bx, by, bw, bh)); if (undo.length > 40) undo.shift(); dot(...p); pad.dirty = true; pad.paint(); }
  };
  cv.onpointermove = (e) => {
    if (!last || e.pointerId !== last.id) return; if (pad.tool === 'move') { const k = view() / cv.getBoundingClientRect().width; pad.x = last.v[0] - (e.clientX - last.c[0]) * k; pad.y = last.v[1] - (e.clientY - last.c[1]) * k; pad.paint(); return; }
    const p = pos(e), n = Math.max(1, Math.ceil(Math.max(Math.abs(p[0] - last.p[0]), Math.abs(p[1] - last.p[1])))); for (let i = 1; i <= n; i++) dot(last.p[0] + (p[0] - last.p[0]) * i / n, last.p[1] + (p[1] - last.p[1]) * i / n); last.p = p; pad.paint();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (last && pad.tool !== 'move') on(); last = null; };
  pad.undo = () => { const u = undo.pop(); if (u) { s.putImageData(u, bx, by); pad.paint(); } return undo.length; }; pad.canUndo = () => undo.length > 0;
  pad.focus = (z) => { const v0 = view(), cx = pad.x + v0 / 2, cy = pad.y + v0 / 2; pad.zoom = z; pad.x = cx - view() / 2; pad.y = cy - view() / 2; pad.paint(); };
  pad.paint(); return pad;
}
