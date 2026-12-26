// 입체 도트 화면(WebGL2): 도트 재질을 입힌 방에 등불을 켜고, 인물 층에 빛과 그림자를 얹고, 초점과 빛 번짐을 준다.
// 방은 물체 몇 개라 화소마다 광선을 계산한다. 움직이지 않는 방은 한 번만 굽고, 매 장면에는 인물과 빛만 더한다.
import { ART } from './art.js?v=23';
import { canvasOf } from './gfx.js?v=23';
import { floorTex, wallTex, WALL_W, WALL_H } from './rooms.js?v=23';

const WALL_END = '.4833'; // 그려 온 방에서 벽이 끝나는 높이
const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = vec2(a.x, 1.0 - a.y); gl_Position = vec4(a * 2.0 - 1.0, 0.0, 1.0); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 uRes, uO; `;
// 화면 → 방. 카메라 높이 310, 지평선 -80 은 scene.js 의 project() 와 같다
const ROOM = HEAD + `
uniform float uDw, uTable, uLook, uGloss; uniform sampler2D uWall, uFloor; uniform vec3 uTop, uAmb, uL[3], uC[3];
const float DZ = 445.0;
vec3 tx(sampler2D t, vec2 uv, out vec2 bump){ ivec2 s = textureSize(t, 0), i = clamp(ivec2(uv * vec2(s)), ivec2(1), s - 2); vec3 c = texelFetch(t, i, 0).rgb;
  vec3 l = vec3(.3,.6,.1); bump = vec2(dot(texelFetch(t, i + ivec2(1,0), 0).rgb - texelFetch(t, i - ivec2(1,0), 0).rgb, l), dot(texelFetch(t, i + ivec2(0,1), 0).rgb - texelFetch(t, i - ivec2(0,1), 0).rgb, l)); return c * c; }
void main(){
  vec2 s = v * uRes - uO; float k = s.y + 80.0, d; vec3 al, n, P; float gl = 0.0, id = 0.0, em = 0.0; vec2 b;
  float dt = 310.0 / max(k, 1.0), df = 354.0 / max(k, 1.0);
  float X = s.x * dt, F = 310.0 - k;
  if (uTable > .5 && k > 0. && dt >= 1. && dt <= 1.535 && abs(X) < 66.) { d = dt; P = vec3(X, 0., d * DZ); n = vec3(0,1,0); id = .75; gl = .5;
    float u = (d - 1.) / .535, ln = step(63.8, abs(X)) + step(u, .012) + step(.985, u) + step(abs(X), .7) * .55; vec2 g = floor(vec2(X, d * DZ * .5) * 2.); float ns = fract(sin(dot(g, vec2(12.9, 78.2))) * 43758.5);
    al = mix(uTop * (.94 + .12 * ns), vec3(.80, .80, .72), clamp(ln, 0., 1.)); }
  else if (uTable > .5 && F <= 0. && F > -5. && abs(s.x) < 66.) { d = 1.; P = vec3(s.x, F, DZ); n = vec3(0,0,-1); id = .2; al = F > -1.2 ? vec3(.62,.62,.56) : uTop * .35; }
  else {
    float d1 = 1.03, d2 = 1.49, z1 = 310. - k * d1, z2 = 310. - k * d2, x1 = abs(s.x * d1), x2 = abs(s.x * d2);
    if (uTable > .5 && z1 > -44. && z1 < -4. && abs(x1 - 57.) < 2.6) { d = d1; P = vec3(s.x * d1, z1, d * DZ); n = normalize(vec3((x1 - 57.) * sign(s.x) * .5, 0., -1.)); al = vec3(.10,.12,.17); id = .2; }
    else if (uTable > .5 && z2 > -44. && z2 < -4. && abs(x2 - 57.) < 2.6) { d = d2; P = vec3(s.x * d2, z2, d * DZ); n = vec3(0,0,-1); al = vec3(.05,.06,.09); id = .2; }
    else if (k > 0. && df < uDw) { d = df; P = vec3(s.x * d, -44., d * DZ); al = tx(uFloor, vec2(P.x / 512. + .5, (P.z - 300.) / 640.), b); n = normalize(vec3(-b.x * 1.6, 1., -b.y * 1.6)); id = .5; gl = uGloss; }
    else { d = uDw; float z = 310. - (k - uLook) * d; P = vec3(s.x * d, z, d * DZ); al = tx(uWall, vec2(P.x / ${WALL_W}. + .5, 1. - (z + 44.) / ${WALL_H}.), b); n = normalize(vec3(-b.x * 1.8, b.y * 1.8, -1.)); gl = .05; em = smoothstep(.62, .95, max(al.r, max(al.g, al.b))); }
  }
  vec3 c = al * uAmb, V = normalize(vec3(0., 310., 0.) - P);
  for (int i = 0; i < 3; i++) { vec3 L = uL[i] - P; float r = length(L); L /= r; float at = 1. / (1. + r * r / 26000.), cone = smoothstep(.18, .72, L.y), sh = 1.;
    if (id == .5 && uTable > .5) { vec3 q = P + (uL[i] - P) * (44. / (uL[i].y + 44.)); vec2 e = vec2(66. - abs(q.x), min(q.z - DZ, 1.535 * DZ - q.z)); sh = 1. - smoothstep(-7., 7., e.x) * smoothstep(-9., 9., e.y); }
    if (id > .15 && id < .3) sh = .35;
    float di = max(dot(n, L), 0.), sp = pow(max(dot(n, normalize(L + V)), 0.), id == .75 ? 26. : 38.) * gl;
    if (id == 0.) { di = .25 + .75 * di; cone = mix(.35, 1., cone); }
    c += uC[i] * at * cone * sh * (al * di + sp * (id == .75 ? .30 : .55)); }
  if (id == 0.) c *= .55 + .45 * smoothstep(-44., 10., P.y); if (id == .5) c *= .45 + .55 * smoothstep(0., .22, uDw - d);
  c += al * em * .5;
  o = vec4(sqrt(clamp(c * .5, 0., 1.)), id);
}`;
// 그려 온 방(img/room.png). 벽과 바닥의 경계(uB)를 게임 자리에 맞추고, 벽은 위로 바닥은 아래로 늘려 화면을 채운다
const PAINT = HEAD + `
uniform sampler2D uImg; uniform float uB, uGain;
void main(){ vec2 p = v * uRes, ts = vec2(textureSize(uImg, 0)); const float B = ${WALL_END}; float s = uRes.x / ts.x, wall = max(B * ts.y * s, uB), low = max((1. - B) * ts.y * s, uRes.y - uB);
  vec2 uv = vec2(p.x / uRes.x, p.y < uB ? B * (1. - (uB - p.y) / wall) : B + (1. - B) * (p.y - uB) / low), t = uv * ts, i = floor(t), f = clamp((fract(t) - .5) * max(1., uGain * s) + .5, 0., 1.);
  vec3 c = texture(uImg, (i + f) / ts).rgb; o = vec4(c * .74, p.y > uB && uv.x < .985 - .22 * smoothstep(.62, .48, uv.y) ? .5 : 0.); }`;
const FOCUS = HEAD + `
uniform sampler2D uT; uniform float uDw, uTable, uSoft; uniform vec2 uPx;
void main(){ vec4 c = texture(uT, vec2(v.x, 1. - v.y)); float k = v.y * uRes.y - uO.y + 80., d = min(354. / max(k, 1.), uDw);
  float r = c.a > .6 || (c.a > .15 && c.a < .3) ? 0. : (smoothstep(1.45, uDw, d) * 1.0 + smoothstep(.93, .76, d) * 1.5) * uSoft;
  if (r < .05) { o = c; return; } vec3 s = c.rgb * c.rgb; float w = 1.;
  for (int i = 1; i < 40; i++) { float a = float(i) * 2.39996, q = sqrt(float(i) / 40.) * r; vec4 t = texture(uT, vec2(v.x, 1. - v.y) + vec2(cos(a), sin(a)) * q / uRes); float g = t.a > .6 || (t.a > .15 && t.a < .3) ? 0. : 1. + 3. * dot(t.rgb, vec3(.33)); s += t.rgb * t.rgb * g; w += g; }
  o = vec4(sqrt(s / w), c.a); }`;
const MIX = HEAD + `
uniform sampler2D uT, uA, uB; uniform float uTime, uInk, uExp, uHaze, uSpot; uniform vec2 uShift, uLamp[2]; uniform vec3 uTint, uKey, uFill, uBallC; uniform vec3 uBall; uniform vec4 uFig[10]; uniform int uN;
vec4 A(vec2 p){ if (p.x < 0. || p.y < 0. || p.x >= uRes.x || p.y >= uRes.y) return vec4(0.); return texelFetch(uA, ivec2(p * 2.), 0); }
vec4 As(vec2 p, float l){ return textureLod(uA, p / uRes, l); }
const float BY[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); uniform float uStep;
float st(float x, float n){ if (uStep < .5) return x; ivec2 i = ivec2(v * uRes * 2.) & 3; return floor(x * n + .5 + ((BY[i.y * 4 + i.x] + .5) / 16. - .5) * .3) / n; } // 빛과 그림자를 몇 단으로 끊는다
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mote(vec2 p, float s, float t){ p.y += t * (2. + s * .2); p.x += sin(t * .3 + p.y * .02) * 5.; vec2 g = floor(p / s), f = fract(p / s), c = .2 + .6 * vec2(h(g), h(g + 7.)); float d = length(f - c) * s; return smoothstep(.75, .15, d) * step(.62, h(g + 3.)) * (.5 + .5 * sin(t * .9 + h(g) * 20.)); }
void main(){
  vec2 p = v * uRes; if (uInk > .5) { vec4 a = A(p); o = vec4(mix(vec3(.98, .92, .78), a.rgb, a.a), 1.); return; }
  vec4 b = texture(uT, vec2(v.x, 1. - v.y) - vec2(uShift.x, -uShift.y) / uRes); vec3 c = b.rgb * b.rgb * 2.; float fl = step(.4, b.a) * step(b.a, .6), tb = step(.6, b.a), dark = 0.; vec3 rf = vec3(0.);
  for (int i = 0; i < uN; i++) { vec4 f = uFig[i]; vec2 q = p - f.xy; if (abs(q.x) > 60. || q.y < -8. || q.y > 74.) continue;
    if (f.w < .5) { if (fl < .5) continue; float w = f.z; dark = max(dark, .72 * smoothstep(1., .25, length(q / vec2(w, w * .24)))); if (w > 15. || q.y < 0.) continue; 
      float hh = q.y / .55; dark = max(dark, As(vec2(p.x - q.y * .16, f.y - hh), 1.2 + q.y * .06).a * .62 * smoothstep(44., 2., q.y)); vec4 m = As(vec2(p.x, f.y - q.y - 1.), .8 + q.y * .05); rf += m.rgb * m.rgb * .30 * smoothstep(46., 0., q.y); }
    else if (tb > .5) { float ln = f.z; vec4 m = As(vec2(p.x, 2. * ln - p.y), 1.6); rf += m.rgb * m.rgb * .26 * smoothstep(40., 0., p.y - ln); } }
  dark = st(dark, 4.); if (uStep > .5) rf *= .4; c = c * (1. - dark) + rf;
  vec2 bd = (p - uBall.xy) / vec2(1., .75); c += uBallC * uBall.z * exp(-dot(bd, bd) / 260.) * (.10 + c * 1.6);
  vec4 a = A(p); float lk = 0.; for (int i = 0; i < 2; i++) { vec2 e = (p - uLamp[i]) / vec2(78., 128.); lk += exp(-dot(e, e)); }
  vec2 bl = p - uBall.xy; if (a.a > .01 && uBall.z > 0. && dot(bl, bl) < 20.) { vec3 s = a.rgb / a.a; c = mix(c, s * s * 1.55, a.a); }
  else if (a.a > .01) { vec3 s = a.rgb / a.a; s *= s; vec2 t = vec2(.5, 0.); float up = 1. - A(p - t.yx).a, up2 = 1. - A(p - t.yx * 2.).a, le = 1. - A(p - t).a, ri = 1. - A(p + t).a, dn = 1. - A(p + t.yx).a, le2 = 1. - A(p - t * 2.).a;
    vec3 lit = s * (uFill + uKey * (.42 + .62 * min(lk, 1.3))); lit += (s * .9 + .05) * uKey * clamp(max(up, up2 * .55), 0., 1.) * (.45 + lk * .8); lit += (s * .5 + .04) * vec3(.35, .55, 1.) * max(le, le2 * .5) * .8; lit *= 1. - .28 * max(dn, ri * .5);
    c = mix(c, lit, a.a); }
  float sh = 0.; for (int i = 0; i < 2; i++) { vec2 e = p - uLamp[i] + vec2(0., 128.); float y = max(e.y, 0.), w = 12. + y * .42; sh += smoothstep(1., 0., abs(e.x + sin(uTime * .2) * 1.5) / w) * exp(-y / 130.) * step(0., e.y); }
  sh = st(min(sh, 1.2) * 1.2, 3.); c += uKey * sh * uHaze; float mt = mote(p, 26., uTime) + mote(p + 90., 41., uTime * .7); c += uKey * mt * (.05 + sh * .55) * (uHaze > 0. ? 1. : 0.);
  if (uSpot > 0.) { vec2 e = (p - uLamp[0] - vec2(0., 0.)) / 74.; c *= mix(1., .10 + 1.1 * st(exp(-dot(e, e) * 1.1), 4.), uSpot); }
  o = vec4(sqrt(clamp(c * uTint * uExp * .5, 0., 1.)), 1. - a.a); }`;
const DOWN = HEAD + `uniform sampler2D uT; uniform vec2 uPx; uniform float uCut; void main(){ vec2 u = vec2(v.x, 1. - v.y); vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 t = texture(uT, u + (vec2(i & 1, i >> 1) - .5) * uPx * 2.).rgb; c += t * t * 2.; } c *= .25; float l = max(c.r, max(c.g, c.b)); o = vec4(sqrt(c * mix(1., smoothstep(uCut, uCut + .7, l), step(.001, uCut)) * .5), 1.); }`;
const BLUR = HEAD + `uniform sampler2D uT; uniform vec2 uDir; void main(){ vec2 u = vec2(v.x, 1. - v.y); vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.); vec3 t = texture(uT, u + uDir * float(i)).rgb; c += t * t * g; w += g; } o = vec4(sqrt(c / w), 1.); }`;
const LAST = HEAD + `uniform sampler2D uT, uG, uS; uniform float uDim, uInk, uVig, uDw, uGrid, uTop1; uniform vec4 uCam;
const float BAY[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); float bayer(vec2 p){ ivec2 i = ivec2(p) & 3; return (BAY[i.y * 4 + i.x] + .5) / 16. - .5; }
void main(){ vec2 w = (v - .5) * uRes / uCam.x + uCam.yz; float k = w.y - uO.y + 80.; w.x += uCam.w / (k > 0. ? clamp(310. / k, .7, uDw) : uDw); vec2 cell = floor(w * 2.), vv = v; if (uGrid > 0.) { vec2 f = fract(w * 2.); float g = uGrid * uCam.x; f = clamp(f * g, 0., .5) + clamp((f - 1.) * g + .5, 0., .5); w = (cell + f) * .5; }
  vec2 u = vec2(w.x / uRes.x, 1. - w.y / uRes.y); vec4 full = texture(uT, u); vec3 c = full.rgb; if (uGrid > 0.) { w = (cell + .5) * .5; u = vec2(w.x / uRes.x, 1. - w.y / uRes.y); vv = floor(v * uRes * 2.) / uRes / 2.; } if (uInk > .5) { o = vec4(c, 1.); return; } c = c * c * 2.; vec3 g = texture(uG, u).rgb, s = texture(uS, u).rgb; g = g * g * 2.; s = s * s * 2.; if (uGrid > 0.) { s = c; float gl = dot(s, vec3(.3, .59, .11)); s = mix(s, vec3(gl) * vec3(1.05, .9, .95), .35 * uDim); }
  c = mix(c, s, uDim); c = c * mix(1., .34, uDim) + g * .55 * (1. - uDim * .6); vec2 e = (vv - vec2(.5, .47)) * vec2(1.05, .92); float vg = smoothstep(.12, .62, dot(e, e) * 1.7); if (uGrid > 0.) vg = floor(vg * 4. + .5 + bayer(cell) * .35) / 4.; c *= 1. - uVig * vg;
  c = c * (1. + c * .18) / (1. + c * .62); c = pow(max(c, 0.), vec3(1. / 2.1)); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.08); c = mix(c, c * c * (3. - 2. * c), .42); c += mix(vec3(-.004, .008, .032), vec3(.022, .006, -.022), smoothstep(.1, .8, l)); 
  if (uGrid > 0.) { float n = uTop1; vec3 qz = floor(c * n + .5 + bayer(cell) * .85) / n; o = vec4(mix(qz, c, (1. - full.a) * (1. - uDim)), 1.); return; }
  o = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 160., 1.); }`;

/** 방마다: 벽까지의 깊이, 탁자색, 등 셋(X, 높이, 깊이)과 빛깔, 바탕빛, 바닥 윤기, 화면에서 등이 비추는 자리 */
const W1 = [2.5, 1.95, 1.2], W2 = [1.9, 1.5, .95];
const ROOMS = {
  hall: { dw: 1.924, top: [.030, .115, .125], L: [[-44, 205, 1.2], [44, 205, 1.2], [0, 230, 1.75]], C: [W1, W1, [.75, .62, .44]], amb: [.13, .17, .25], gloss: .30, key: [1.15, .93, .66], fill: [.20, .25, .36], haze: .050 },
  gym: { dw: 1.924, top: [.030, .085, .24], L: [[-60, 230, 1.15], [60, 230, 1.3], [0, 230, 1.75]], C: [[2.1, 1.95, 1.6], [2.1, 1.95, 1.6], [.8, .72, .56]], amb: [.17, .18, .22], gloss: .55, key: [1.08, .98, .80], fill: [.24, .26, .33], haze: .035 },
  arena: { dw: 1.924, top: [.035, .075, .19], L: [[-70, 230, 1.1], [70, 230, 1.35], [0, 210, 1.8]], C: [[1.8, 1.2, 2.6], [2.6, 1.5, 1.9], [.45, .3, .8]], amb: [.13, .10, .22], gloss: .22, key: [1.02, .74, 1.02], fill: [.22, .13, .40], haze: .060 },
  world: { dw: 1.924, top: [.030, .038, .065], L: [[-40, 240, 1.15], [40, 240, 1.3], [0, 250, 1.7]], C: [[2.8, 2.5, 1.9], [2.8, 2.5, 1.9], [.5, .55, .8]], amb: [.07, .08, .14], gloss: .8, key: [1.08, 1.0, .88], fill: [.13, .18, .40], haze: .080 },
  brick: { dw: 1.752, top: [.030, .115, .125], L: [[-44, 205, 1.2], [44, 205, 1.2], [0, 220, 1.55]], C: [W1, W1, [.7, .52, .34]], amb: [.13, .15, .22], gloss: .26, key: [1.15, .93, .66], fill: [.20, .24, .34], haze: .050 },
  room: { dw: 1.752, table: 0, top: [0, 0, 0], L: [[-70, 185, 1.32], [62, 185, 1.32], [0, 230, 1.0]], C: [W1, W2, [.9, .75, .55]], amb: [.15, .17, .25], gloss: .28, key: [1.12, .90, .64], fill: [.22, .26, .37], haze: .055 },
};
const VEIL = { off: { tint: [.62, .74, 1.05], exp: .85, spot: 1, haze: 1.4 }, half: { tint: [.86, .92, 1.05], exp: .72 }, title: { tint: [.95, .96, 1.05], exp: .62 }, night: { tint: [.44, .60, 1.28], exp: .74 }, dusk: { tint: [1.25, .84, .62], exp: .95 } };
/** 꾸미기에서 고른 조명. 탁구장(room)에만 쓴다 */
const GLOW = { white: { tint: [.88, 1.02, 1.22], exp: 1.06 }, dusk: { tint: [1.22, .84, .74] }, moon: { tint: [.62, .80, 1.42], exp: 1.02 }, neon: { tint: [1.14, .74, 1.44], exp: 1.02 } };

export class HD {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2');
    this.cv = cv; const vs = this.sh(gl.VERTEX_SHADER, VS); this.p = {};
    for (const [k, f] of Object.entries({ room: ROOM, paint: PAINT, focus: FOCUS, mix: MIX, down: DOWN, blur: BLUR, last: LAST })) { const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, this.sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + gl.getProgramInfoLog(p)); this.p[k] = { p, u: new Map() }; }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tex = new Map(); this.rooms = new Map(); this.figs = []; this.begin();
  }
  sh(t, s) { const gl = this.gl, h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }
  target(w, h) { const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); this.param(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  param(f, min = f) { const gl = this.gl; for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); }
  image(key, make) { let t = this.tex.get(key); if (t) return t; const gl = this.gl; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, make()); this.param(gl.NEAREST); this.tex.set(key, t); return t; }
  /** W, H: 도트 화면 크기. k: 도트 하나를 몇 화소로 */
  size(W, H, ox, oy, k) {
    const gl = this.gl; Object.assign(this, { W, H, ox, oy, k }); this.cv.width = Math.round(W * k); this.cv.height = Math.round(H * k); for (const r of this.rooms.values()) this.free(r); this.rooms.clear(); for (const t of this.fb ?? []) this.free(t);
    const w = this.cv.width, h = this.cv.height, g = ART.on ? [W * 2, H * 2] : [w, h], q = (n) => this.target(Math.ceil(g[0] / n), Math.ceil(g[1] / n)); this.grid = g; this.fb = [this.full = q(1), this.a4 = q(4), this.b4 = q(4), this.a8 = q(8), this.b8 = q(8)];
    this.layer = canvasOf(W * 2, H * 2); this.q = this.layer.getContext('2d'); this.q.imageSmoothingEnabled = false; if (this.at) gl.deleteTexture(this.at);
    this.at = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.texStorage2D(gl.TEXTURE_2D, 6, gl.RGBA8, W * 2, H * 2); this.param(gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
  }
  free(t) { this.gl.deleteTexture(t.t); this.gl.deleteFramebuffer(t.f); }
  pass(name, to, tex, u) {
    const gl = this.gl, P = this.p[name]; gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to?.f ?? null); gl.viewport(0, 0, to?.w ?? this.cv.width, to?.h ?? this.cv.height);
    const loc = (k) => { if (!P.u.has(k)) P.u.set(k, gl.getUniformLocation(P.p, k)); return P.u.get(k); }; let i = 0;
    for (const [k, t] of Object.entries(tex)) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc(k), i++); }
    for (const [k, x] of Object.entries({ uRes: [this.W, this.H], uO: [this.ox, this.oy], ...u })) { const l = loc(k); if (l == null) continue; if (typeof x === 'number') gl.uniform1f(l, x); else if (Array.isArray(x[0])) gl[`uniform${x[0].length}fv`](l, new Float32Array(x.flat())); else gl[`uniform${x.length}f`](l, ...x); }
    if (u.n != null) gl.uniform1i(loc('uN'), u.n); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** 방 하나를 굽는다 */
  room(kind, look) {
    const key = kind + look; let r = this.rooms.get(key); if (r) return r; const R = ROOMS[kind], t = this.target(...this.grid); r = this.target(...this.grid);
    if (kind === 'room' && ART.on) { this.free(t); let i = this.tex.get('paint'); if (!i) { const gl = this.gl; i = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ART.img.room); this.param(gl.LINEAR); this.tex.set('paint', i); } this.pass('paint', r, { uImg: i }, { uB: this.oy + 142 + look, uGain: ART.on ? 2 : this.k }); this.rooms.set(key, r); return r; }
    this.pass('room', t, { uWall: this.image('w' + kind, () => wallTex(kind)), uFloor: this.image('f' + kind, () => floorTex(kind)) }, { uDw: R.dw, uTable: R.table ?? 1, uLook: look, uGloss: R.gloss, uTop: R.top, uAmb: R.amb, uL: R.L.map(([x, y, d]) => [x, y, d * 445]), uC: R.C });
    this.pass('focus', r, { uT: t.t }, { uDw: R.dw, uTable: R.table ?? 1, uSoft: ART.on ? 0 : kind === 'room' || kind === 'brick' ? 0.35 : kind === 'hall' ? 0.9 : 1.25 }); this.free(t);
    if (look && this.last) { this.free(this.rooms.get(this.last)); this.rooms.delete(this.last); } if (look) this.last = key; else if (kind !== 'room') for (const [k2, v] of this.rooms) if (k2 !== 'room0' && k2 !== this.last) { this.free(v); this.rooms.delete(k2); } this.rooms.set(key, r); return r;
  }
  /** 장면 시작: 지난 장면의 설정을 비운다 */
  begin() { Object.assign(this, { kind: null, look: 0, dim: 0, cam: { z: 1, x: this.W / 2, y: this.H / 2, t: 0 }, ink: false, mood: null, shift: [0, 0], ball: null }); this.figs.length = 0; }
  draw(t) {
    if (!this.kind) return; const gl = this.gl, R = ROOMS[this.kind], V = VEIL[this.mood] ?? {}, G = this.kind === 'room' && GLOW[this.glow] || {}, tint = (V.tint ?? [1, 1, 1]).map((v, i) => v * (this.mood === 'night' ? 1 : G.tint?.[i] ?? 1)), room = this.room(this.kind, this.look), n = Math.min(10, this.figs.length), f = this.figs.slice(0, 10); while (f.length < 10) f.push([0, 0, 0, 0]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.layer); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    const lamps = this.kind === 'room' ? [[this.ox - 44, this.oy + 150], [this.ox + 40, this.oy + 150]] : [[this.ox - 38, this.oy + 170], [this.ox + 38, this.oy + 170]];
    this.pass('mix', this.full, { uT: room.t, uA: this.at }, { uStep: ART.on ? 1 : 0, uTime: t % 1000, uInk: this.ink ? 1 : 0, uExp: (V.exp ?? 1) * (G.exp ?? 1), uTint: tint, uSpot: V.spot ?? 0, uHaze: R.haze * (V.haze ?? 1), uShift: this.shift, uLamp: lamps, uKey: R.key, uFill: R.fill, uBall: this.ball ? [this.ball.x, this.ball.y, 1] : [0, 0, 0], uBallC: this.ball?.c ?? [0, 0, 0], uFig: f, n });
    this.pass('down', this.a4, { uT: this.full.t }, { uPx: [1 / this.full.w, 1 / this.full.h], uCut: this.dim ? 0 : .62 }); const bl = (a, b, k) => { this.pass('blur', b, { uT: a.t }, { uDir: [k / a.w, 0] }); this.pass('blur', a, { uT: b.t }, { uDir: [0, k / a.h] }); };
    bl(this.a4, this.b4, 1); this.pass('down', this.a8, { uT: this.a4.t }, { uPx: [1 / this.a4.w, 1 / this.a4.h], uCut: 0 }); bl(this.a8, this.b8, 1.4);
    this.pass('last', null, { uT: this.full.t, uG: this.a8.t, uS: this.a4.t }, { uTop1: this.kind === 'room' ? 24 : 18, uGrid: ART.on ? this.k / 2 : 0, uDim: this.dim, uInk: this.ink ? 1 : 0, uVig: .75, uDw: R.dw, uCam: [this.cam.z, this.cam.x, this.cam.y, this.cam.t] });
  }
}
