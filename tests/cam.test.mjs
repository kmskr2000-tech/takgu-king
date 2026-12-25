import test from 'node:test';
import assert from 'node:assert/strict';
import { Cam } from '../proto/cam.js';

const make = () => { const c = new Cam(); c.set(195, 390, 35, 1.924); return c; };
test('정면이면 자리가 그대로다', () => { const c = make(); for (const [x, y] of [[0, 0], [97, 160], [195, 390]]) { const p = c.at(x, y); assert.ok(Math.abs(p[0] - x) < 1e-6 && Math.abs(p[1] - y) < 1e-6); } });
test('어떤 값을 줘도 방 밖이 보이지 않는다', () => {
  const c = make(); for (const z of [0.5, 1, 1.06, 1.3, 1.75]) for (const x of [-50, 97, 300]) for (const y of [-50, 200, 600]) for (const t of [-20, 0, 20]) {
    c.cut({ z, x, y, t }); const v = c.view; for (const sx of [0, 195]) for (const sy of [0, 390]) { const wy = (sy - 195) / v.z + v.y, wx = (sx - 97.5) / v.z + v.x + v.t / c.depth(wy); assert.ok(wx > -1.5 && wx < 196.5 && wy > -1e-6 && wy < 390.001, `${z} ${x} ${y} ${t}: ${wx} ${wy}`); }
  } });
test('목표에 다가가 멈춘다', () => { const c = make(); for (let i = 0; i < 180; i++) c.to({ z: 1.3, x: 110, y: 200 }, 5, 1 / 60); assert.ok(Math.abs(c.p.z - 1.3) < 0.01 && Math.abs(c.p.x - 110) < 0.1); });
