// 화풍 필터: 게임이 다 그린 화면(#g 배경·인물, #c 글자)을 받아 한 번 더 칠한다. 게임 규칙과 판정에는 닿지 않는다.
export const LOOK0 = { light: 0, contrast: 0, sat: 0, hue: 0, warm: 0, brush: 0, ink: 0, px: 1, levels: 0, pal: 'none', dither: 0.5, scan: 0, curve: 0, split: 0, glow: 0, vig: 0, grain: 0, paper: 0, dots: 0, ui: 0 };
export const PALETTES = {
  none: null,
  gameboy: ['#0f380f', '#306230', '#8bac0f', '#c4d84a'],
  ink: ['#17151a', '#4a464b', '#8c867f', '#cfc6b4', '#f3ead6'],
  mono: ['#0a0a0c', '#3a3a40', '#74747c', '#b4b4ba', '#f4f4f2'],
  sepia: ['#1f120a', '#573420', '#95643c', '#cf9f68', '#f6dfb4'],
  pico: ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'],
  neon: ['#0b0420', '#2a0a52', '#5b1396', '#c01fb0', '#ff4fa3', '#ff9e6b', '#ffe98a', '#1b3fae', '#22b8e8', '#b6fff2'],
  dusk: ['#1a1030', '#43204f', '#7d2f57', '#bd4b4b', '#e88350', '#f8bd6c', '#ffeab0', '#2f4a78', '#6d8fa8'],
  candy: ['#43395c', '#7d6a9c', '#b79ac8', '#e8b9cf', '#f9dcd6', '#fff6ea', '#f6c89a', '#a8d8c8', '#7fb3d0', '#d97f8f'],
};
const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a; gl_Position = vec4(a * 2.0 - 1.0, 0.0, 1.0); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uG, uC; uniform vec2 uRes, uDot; uniform float uTime, uUi, uHasG;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;
// 첫 칠: 도트 크기로 줄인 판에서 붓질, 먹선, 빛깔, 정해진 색
const PAINT = HEAD + `
uniform float light, contrast, sat, hue, warm, brush, ink, levels, dither; uniform vec3 uPal[16]; uniform int uN;
vec3 src(vec2 u){ u = clamp(u, vec2(0.), vec2(1.)); vec3 g = uHasG > .5 ? texture(uG, u).rgb : vec3(0.); vec4 c = texture(uC, u); return mix(g, c.a > 0. ? c.rgb / c.a : g, c.a * max(uUi, 1. - uHasG)); }
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
const float BAY[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
void main(){
  vec2 px = 1. / uRes; vec3 c;
  if (brush > .5) { int r = int(brush); float best = 1e9; c = vec3(0.); float n = float((r + 1) * (r + 1));
    for (int k = 0; k < 4; k++) { vec2 s = vec2(k == 0 || k == 2 ? -1. : 1., k < 2 ? -1. : 1.); vec3 m = vec3(0.), q = vec3(0.); for (int j = 0; j <= r; j++) for (int i = 0; i <= r; i++) { vec3 t = src(v + vec2(i, j) * s * px); m += t; q += t * t; } m /= n; q = abs(q / n - m * m); float d = q.r + q.g + q.b; if (d < best) { best = d; c = m; } } }
  else c = src(v);
  if (ink > 0.) { float a = lum(src(v + vec2(px.x, 0.))), b = lum(src(v - vec2(px.x, 0.))), d = lum(src(v + vec2(0., px.y))), e = lum(src(v - vec2(0., px.y))); float g = length(vec2(a - b, d - e)); c *= 1. - ink * smoothstep(.10, .34, g); }
  if (hue != 0.) { float h = hue * 3.14159; vec3 k = vec3(.57735); c = c * cos(h) + cross(k, c) * sin(h) + k * dot(k, c) * (1. - cos(h)); }
  c = mix(vec3(lum(c)), c, 1. + sat); c *= vec3(1. + warm * .22, 1. + warm * .03, 1. - warm * .24); c = (c - .5) * (1. + contrast) + .5; c = clamp(c, 0., 1.); c = pow(c, vec3(exp2(-light * 1.4)));
  ivec2 b4 = ivec2(gl_FragCoord.xy) & 3; float by = (BAY[b4.y * 4 + b4.x] + .5) / 16. - .5;
  if (uN > 0) { vec3 t = c + by * dither * .22, best = uPal[0]; float bd = 1e9; for (int i = 0; i < uN; i++) { vec3 e = (t - uPal[i]) * vec3(.9, 1.15, .7); float l = lum(t) - lum(uPal[i]), d = dot(e, e) + l * l * 1.5; if (d < bd) { bd = d; best = uPal[i]; } } c = best; }
  else if (levels > 1.) { float m = max(c.r, max(c.g, c.b)), n = floor(m * levels + .5 + by * dither) / levels; c *= n / max(m, .001); } // 밝기만 끊는다. 빛깔까지 끊으면 얼룩이 진다
  o = vec4(clamp(c, 0., 1.), 1.); }`;
// 끝 칠: 화면 전체 크기에서 화면 질감. uC 는 첫 칠의 결과
const GLASS = HEAD + `
uniform float scan, curve, split, glow, vig, grain, paper, dots;
vec3 T(vec2 u){ return texture(uC, u).rgb; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 u = v, e = v - .5; if (curve > 0.) { u = .5 + e * (1. + curve * vec2(e.y * e.y * .55, e.x * e.x * .30) * 1.6); if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) { o = vec4(0., 0., 0., 1.); return; } }
  vec2 d = 1. / uDot; vec3 c = T(u); if (split > 0.) { float s = split * 1.6; c.r = T(u + vec2(d.x * s, 0.)).r; c.b = T(u - vec2(d.x * s, 0.)).b; }
  if (glow > 0.) { vec3 g = vec3(0.); float w = 0.; for (int i = 1; i <= 20; i++) { float a = float(i) * 2.39996, r = sqrt(float(i)) * 2.2; vec3 t = T(u + vec2(cos(a), sin(a)) * r * d); g += t * smoothstep(.45, 1., max(t.r, max(t.g, t.b))); w += 1.; } c = 1. - (1. - c) * (1. - g / w * glow * 1.3); }
  vec2 p = u * uDot;
  if (dots > 0.) { vec2 r = mat2(.707, -.707, .707, .707) * p / 3.; float l = dot(c, vec3(.3, .59, .11)), k = length(fract(r) - .5); c *= 1. - dots * .5 * smoothstep(.06, -.06, k - (.62 - l) * .75); }
  if (scan > 0.) { float s = .5 + .5 * cos(p.y * 3.14159); c *= 1. - scan * .55 * (1. - s); float m = mod(gl_FragCoord.x, 3.); c *= mix(vec3(1.), vec3(m < 1. ? 1.12 : .92, m >= 1. && m < 2. ? 1.12 : .92, m >= 2. ? 1.12 : .92), scan * .7); c *= 1. + scan * .22; }
  if (paper > 0.) { float n = noise(p * .55) * .5 + noise(p * 1.7) * .3 + noise(p * vec2(.12, 1.1)) * .2; c = mix(c, c * mix(vec3(1.), vec3(1.02, .985, .92), 1.) + vec3(.05, .045, .03), paper * .8); c *= 1. + paper * (n - .5) * .38; }
  if (grain > 0.) c += (hash(floor(p) + floor(uTime * 18.) * 7.) - .5) * grain * .30;
  if (vig > 0.) c *= 1. - vig * smoothstep(.16, .62, dot(e, e) * 1.5);
  o = vec4(clamp(c, 0., 1.), 1.); }`;
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

export function makeFx() {
  const cv = document.getElementById('fx'), G = document.getElementById('g'), C = document.getElementById('c'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: false }); if (!gl) return null;
  const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; };
  const vs = sh(gl.VERTEX_SHADER, VS), prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = new Map(); return { p, at: (k) => { if (!u.has(k)) u.set(k, gl.getUniformLocation(p, k)); return u.get(k); } }; };
  const P = prog(PAINT), Z = prog(GLASS), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  const tg = tex(gl.LINEAR), tc = tex(gl.NEAREST), tm = tex(gl.NEAREST), fb = gl.createFramebuffer(); let mw = 0, mh = 0;
  const self = { look: { ...LOOK0 }, off: false, draw, shot };
  const plain = (L) => Object.keys(LOOK0).every((k) => k === 'ui' || k === 'dither' || L[k] === LOOK0[k]);
  function draw(t) {
    const L = self.look; if (self.off || plain(L)) { if (cv.style.display !== 'none') { cv.style.display = 'none'; C.style.opacity = ''; } return; }
    const hasG = G.style.display !== 'none' && G.width > 0, w = hasG ? G.width : C.width * 2, h = hasG ? G.height : C.height * 2; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.display = 'block'; cv.style.width = C.style.width; cv.style.height = C.style.height; C.style.opacity = L.ui || !hasG ? '0' : '';
    const dw = C.width, dh = C.height, small = L.brush || L.ink || L.px > 1 || L.pal !== 'none' || L.levels, nw = Math.round(small ? dw / L.px : w), nh = Math.round(small ? dh / L.px : h);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tg); if (hasG) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, G);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tc); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, C); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (nw !== mw || nh !== mh) { mw = nw; mh = nh; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tm); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nw, nh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tm, 0); }
    const pal = PALETTES[L.pal], flat = (pal ?? []).flatMap(rgb); while (flat.length < 48) flat.push(0);
    const common = (Q, W, H) => { gl.useProgram(Q.p); gl.viewport(0, 0, W, H); gl.uniform2f(Q.at('uRes'), W, H); gl.uniform2f(Q.at('uDot'), dw, dh); gl.uniform1f(Q.at('uTime'), t % 1000); gl.uniform1f(Q.at('uUi'), L.ui ? 1 : 0); gl.uniform1f(Q.at('uHasG'), hasG ? 1 : 0); for (const [k, x] of Object.entries(L)) if (typeof x === 'number') { const l = Q.at(k); if (l) gl.uniform1f(l, x); } };
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); common(P, nw, nh); gl.uniform1i(P.at('uG'), 0); gl.uniform1i(P.at('uC'), 1); gl.uniform3fv(P.at('uPal'), new Float32Array(flat)); gl.uniform1i(P.at('uN'), pal?.length ?? 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tm); common(Z, w, h); gl.uniform1i(Z.at('uC'), 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (self.want) take();
  }
  function take() { const f = self.want, on = cv.style.display !== 'none', c = document.createElement('canvas'); self.want = null; c.width = on ? cv.width : G.width || C.width; c.height = on ? cv.height : G.height || C.height; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; if (on) q.drawImage(cv, 0, 0); else if (G.style.display !== 'none') q.drawImage(G, 0, 0); if (!on || C.style.opacity !== '0') q.drawImage(C, 0, 0, c.width, c.height); c.toBlob(f, 'image/png'); }
  /** 지금 화면을 그림 파일로 */
  function shot() { return new Promise((ok) => { self.want = ok; }); }
  const d0 = draw; self.draw = (t) => { d0(t); if (self.want) take(); };
  return self;
}
