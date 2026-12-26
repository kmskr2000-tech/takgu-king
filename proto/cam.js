// 카메라: 옆으로 미끄러지고(가까울수록 많이 움직인다) 다가간다. 화면 도트 단위. 값마다 용수철 하나씩.
const NEAR = 310, HORIZON = 80; // scene.js 의 원근과 같다
const KEYS = ['z', 'x', 'y', 't'];
export class Cam {
  constructor() { this.v = { z: 0, x: 0, y: 0, t: 0 }; this.punch = 0; this.set(240, 320, 0, 2); this.cut(); }
  /** 화면 크기, 원점 높이, 뒷벽 깊이 */
  set(W, H, oy, dw) { const moved = W !== this.W || H !== this.H || oy !== this.oy; Object.assign(this, { W, H, oy, dw }); if (moved) this.cut(); }
  /** 곧바로 자리를 잡는다. 값이 없으면 정면 */
  cut(g = {}) { this.p = { z: 1, x: this.W / 2, y: this.H / 2, t: 0, ...g }; for (const k of KEYS) this.v[k] = 0; this.punch = 0; }
  /** g 로 부드럽게 다가간다. w: 빠르기 */
  to(g, w, dt) {
    const G = { z: 1, x: this.W / 2, y: this.H / 2, t: 0, ...g }; dt = Math.min(dt, 0.05); this.punch *= Math.exp(-dt * 9);
    for (const k of KEYS) { const e = this.p[k] - G[k], a = this.v[k] + w * e, f = Math.exp(-w * dt); this.p[k] = G[k] + (e + a * dt) * f; this.v[k] = (this.v[k] - w * a * dt) * f; const near = k === 'z' ? 0.003 : 0.2; if (Math.abs(this.p[k] - G[k]) < near && Math.abs(this.v[k]) < near) { this.p[k] = G[k]; this.v[k] = 0; } } // 다 왔으면 딱 맞춘다. 도트가 번지지 않게
  }
  /** 방 밖이 보이지 않게 잡은 지금 모습 */
  get view() {
    const z = Math.max(1, this.p.z + this.punch), hw = this.W / 2 / z, hh = this.H / 2 / z, room = (this.W / 2 - hw) * 0.7, t = Math.max(-room, Math.min(room, this.p.t)), pad = Math.abs(t) / 0.7;
    const lim = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))); return { z, x: lim(this.p.x, hw + pad, this.W - hw - pad), y: lim(this.p.y, hh, this.H - hh + (this.low ?? 0)), t }; // low: 아래를 판으로 가린 화면에서 그만큼 더 내려가 본다
  }
  depth(y) { if (this.flat) return 1.2; const k = y - this.oy + HORIZON; return k > 0 ? Math.max(0.7, Math.min(this.dw, NEAR / k)) : this.dw; }
  /** 방의 자리 → 화면의 자리 */
  at(x, y) { const c = this.view; return [(x - c.t / this.depth(y) - c.x) * c.z + this.W / 2, (y - c.y) * c.z + this.H / 2]; }
}
