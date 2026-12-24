// 경기 화면 Canvas 렌더러 v2: 내 선수 뒤에서 보는 원근(pseudo-3D) 시점. 도트 스타일(저해상도 버퍼 → CSS 확대).
// 물리·판정은 코트 좌표(x 0..100, y 0..200, 네트 y=100, 내 쪽이 y 큼)를 그대로 쓰고, 여기서는 화면 투영만 바꾼다.
import {
  SPRITES, PALETTES, SPRITE_W, SPRITE_H, BALL, BALL_PALETTE, drawSprite, palettesFor,
} from './sprites.js?v=1798155758';
import { arenaUrl } from './art.js?v=1798155758';
import { createEffects } from './effects.js?v=1798155758';
import { createRng } from '../core/rng.js?v=1798155758';

export const VIEW_W = 160;
export const VIEW_H = 320;

// ---- 카메라: 내 쪽 끝선(y=200) 뒤 쪽에서 코트를 내려다본다 ----
export const CAM = Object.freeze({
  CX: 80, // 화면 중앙 x
  D: 250, // 기준선(y=YN)에서 카메라까지 거리
  YN: 270, // 기준선 (내 쪽 타격 구역 끝)
  KX: 480, // 가로 배율: 1코트단위 = KX/d 픽셀
  KY: 95680, // 세로(지면) 배율
  HOR: -64, // 소실점 화면 y
  ZK: 0.8, // 높이(z) 배율
  Y_NEAR: 268, // 이보다 가까우면 컬링 (투영 폭주 방지)
  Y_FAR: -70,
});
const depth = (y) => CAM.D + CAM.YN - y;

/** 코트 좌표 → 화면. 카메라 뒤/너무 가까운 점은 null. k = 그 깊이의 픽셀/단위 배율 */
export function project(x, y, z = 0) {
  if (!(y <= CAM.Y_NEAR) || y < CAM.Y_FAR || !Number.isFinite(x + y + z)) return null;
  const d = depth(y);
  const k = CAM.KX / d;
  return { x: CAM.CX + (x - 50) * k, y: CAM.HOR + CAM.KY / d - z * k * CAM.ZK, k };
}
const groundY = (y) => CAM.HOR + CAM.KY / depth(y);
const halfWidthAtRow = (row) => (50 * CAM.KX) / (CAM.KY / (row - CAM.HOR)); // 화면 행 → 탁구대 폭의 절반
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const POP = { // 판정 글자 연출 (색·크기·머무는 시간)
  PERFECT: { color: '#ffd24a', edge: '#7a4b00', size: 15, life: 0.7, rise: 22 },
  GOOD: { color: '#7dff8a', edge: '#0d5a1a', size: 13, life: 0.55, rise: 18 },
  BAD: { color: '#ffa03a', edge: '#6a2e00', size: 13, life: 0.55, rise: 12 },
  MISS: { color: '#ff5a4a', edge: '#5a0a00', size: 13, life: 0.6, rise: 8 },
};
const REACH_FAR = 0.45; // 상대 위치와 낙구 지점이 코트 폭의 이만큼 이상 벌어지면 '방향 전환' 연출 (ai.js DIRECTION_FX 의 체감 구간)

const C = {
  tableA: '#2A63C4', tableB: '#2459B4', tableSide: '#1B4690', tableDark: '#1f4e9a', line: '#F2F8FF',
  netA: '#f2f6f8', netB: '#aab6c0', post: '#2a2f36', shadow: 'rgba(60,45,20,0.28)',
  zone: 'rgba(255,220,80,0.30)', zoneEdge: '#ffd24a', perfect: 'rgba(255,120,60,0.55)', chevron: '#ffffff',
  top: '#ff5a4a', back: '#4aa3ff', floor: '#E9D2A0', floorLine: '#D8BC84', wall: '#8A5A2E',
};
// 코스 화살표(7x7 도트): 왼쪽 탭 → 왼쪽 위로, 가운데 → 정면, 오른쪽 → 오른쪽 위로
const ARROW_UP = ['...#...', '..###..', '.#####.', '...#...', '...#...', '...#...', '...#...'];
const ARROW_UL = ['#####..', '####...', '###....', '#.##...', '#..##..', '....##.', '.....##'];
const ARROW_UR = ARROW_UL.map((r) => [...r].reverse().join(''));
const WALL_Y = 112; // 뒷벽(관중석)과 바닥의 경계 (화면 y)
const SKY = ['#4F9FEA', '#62AEF0', '#77BCF4', '#8FCBF7', '#A9D8F9', '#C4E5FB']; // 낮 하늘
// 리그별 경기장: 하늘·관중석·바닥 색과 전광 장식. 공과 탁구대의 대비가 달라지지 않게 탁구대는 모든 리그가 같다
const ARENAS = {
  amateur: { sky: SKY, clouds: true, beam: '255,233,168', lamp: '#F6D36B', wall: C.wall, plank: ['#9C6A38', '#7A4E26'], rail: '#5A3A1C', floor: C.floor, floorLine: C.floorLine, band: '#2B5FB5' },
  third: { sky: ['#F0A070', '#F3B07C', '#F6C08C', '#F8CF9E', '#FADCB2', '#FCE8C8'], clouds: true, beam: '255,240,200', lamp: '#FFE08A', wall: '#6E7F58', plank: ['#8A9C6E', '#5E6E4A'], rail: '#3F4C30', floor: '#DDE3BE', floorLine: '#C3CB9C', band: '#3F8A4A' },
  second: { sky: ['#8E86CE', '#9D95D8', '#ADA5E0', '#BDB6E8', '#CEC8F0', '#DEDAF6'], clouds: false, beam: '240,230,255', lamp: '#F3E9FF', wall: '#5B4E86', plank: ['#7568A4', '#4B3F72'], rail: '#352B56', floor: '#DCD3EA', floorLine: '#C0B4D6', band: '#6A45B8', banners: ['#8A5CE0', '#F2B01E'] },
  first: { sky: ['#5FB6B4', '#73C3BF', '#89D0CA', '#A0DBD5', '#B8E6E0', '#D0F0EB'], clouds: false, beam: '255,255,255', lamp: '#FFFFFF', wall: '#8A3A2E', plank: ['#A54C3C', '#6E2A20'], rail: '#4A1812', floor: '#F0D8C4', floorLine: '#DBBBA0', band: '#C2321F', banners: ['#E0452A', '#FFFFFF'] },
  world: { sky: ['#6C8FE0', '#86A4E8', '#A3BAEF', '#C2D0F5', '#E2E3F4', '#FBEFCF'], clouds: false, beam: '255,226,130', lamp: '#FFD24A', wall: '#2C3A6A', plank: ['#3B4C86', '#223056'], rail: '#D9A21B', floor: '#F3E6BE', floorLine: '#DDC98E', band: '#D9A21B', banners: ['#FFC93C', '#2F7FD6', '#E0452A', '#2F9E55'] },
};
const SHIRTS = ['#d94f4f', '#e8b83a', '#4a9de0', '#6fcf6f', '#c06be0', '#f0f0f0', '#ff8a3d'];

// 프레임 규칙: 타격 직후 0.12초 = 타격 프레임(2), 이어서 0.12초 = 준비 프레임(1), 이후 대기(0)
export function swingFrame(sinceHit) {
  if (sinceHit == null || sinceHit < 0) return 0;
  if (sinceHit < 0.12) return 2;
  if (sinceHit < 0.24) return 1;
  return 0;
}

/** 깊이에 따른 정수 도트 배율 (선수/공 스프라이트) */
export const spriteScale = (k, mult = 2) => Math.max(1, Math.round(k * mult));

import { tailRects, stripeRects, bounceRects, spinKind, BOUNCE_FX_S } from './ballfx.js?v=1798155758';

export function createRenderer(canvas, { rng, options, league } = {}) {
  const A = ARENAS[league] ?? ARENAS.amateur;
  // 설정(이펙트/흔들림/가이드)은 프레임마다 읽는다 → 토글 즉시 반영
  const opt = () => ({ effects: true, shake: true, guide: true, ...(options?.() ?? {}) });
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.imageSmoothingEnabled = false;
  const trail = [];
  let prevZ = 0; let bounceAt = null; // 바운드 연출 상태 (drawBall)
  const fx = createEffects(rng);
  const st = {
    reachFar: false, specialNow: false, pops: [], controlMode: 'advanced', meTarget: 50, meK: 3, lean: 0, lastAct: null, hint: null, swing: { me: null, opp: null }, meX: 50, oppX: 50, lastNow: null, lastGrade: 'GOOD', look: 'opp', skin: 'default', shake: 0, lane: 'center',
  };

  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // ---- 정적 배경: 경기장 벽(하늘·조명·관중) + 바닥 + 탁구대 + 네트 ----
  function paintStatic(g) {
    const r = createRng(11);
    // 벽/하늘
    const bandH = Math.ceil(WALL_Y / A.sky.length);
    A.sky.forEach((c, i) => R(g, 0, i * bandH, VIEW_W, bandH, c));
    for (let i = 0; i < 5; i++) { // 도트 구름 (실내 경기장은 난수만 소비해 관중 배치를 같게 유지)
      const cx = Math.floor(r.next() * (VIEW_W - 24)) + 2; const cy = 4 + Math.floor(r.next() * 38); const w = 12 + Math.floor(r.next() * 10);
      if (!A.clouds) continue;
      R(g, cx, cy + 3, w, 3, '#ffffff'); R(g, cx + 3, cy, w - 7, 3, '#ffffff'); R(g, cx + 1, cy + 6, w - 3, 1, '#dcebf7');
    }
    for (const cx of [26, 80, 134]) { // 햇살 줄기
      R(g, cx - 3, 0, 6, 3, A.lamp); R(g, cx - 1, 3, 2, 1, '#ffe9a8');
      for (let y = 4; y < WALL_Y; y++) { const half = 2 + Math.floor(y * 0.34); R(g, cx - half, y, half * 2, 1, `rgba(${A.beam},${y % 2 ? '0.10' : '0.05'})`); }
    }
    if (A.banners) for (let x = 2, i = 0; x < VIEW_W; x += 12, i++) { // 천장에 걸린 삼각 깃발
      for (let j = 0; j < 4; j++) R(g, x + j, 50 + j * 2, 8 - j * 2, 2, A.banners[i % A.banners.length]);
      R(g, x - 2, 49, 12, 1, A.rail);
    }
    // 관중 (뒤 → 앞: 점점 크고 밝게)
    R(g, 0, 62, VIEW_W, WALL_Y - 62, A.wall);
    for (let y = 62; y < WALL_Y; y += 4) R(g, 0, y, VIEW_W, 1, y % 8 ? A.plank[0] : A.plank[1]); // 나무 널빤지
    [{ y: 66, step: 8, head: 3, body: 4, a: 0.55 }, { y: 80, step: 10, head: 4, body: 5, a: 0.75 }, { y: 95, step: 13, head: 5, body: 6, a: 1 }].forEach((row, ri) => {
      for (let x = (ri * 3) % row.step - 2; x < VIEW_W + row.step; x += row.step) {
        const px = x + Math.floor(r.signed() * 1.5);
        const sh = SHIRTS[Math.floor(r.next() * SHIRTS.length)];
        R(g, px - 1, row.y + row.head, row.body + 2, row.body, sh);
        R(g, px, row.y, row.head, row.head, '#e0a97a'); R(g, px, row.y, row.head, Math.max(1, row.head >> 1), '#3a2a1a');
        R(g, px - 1, row.y + row.head, row.body + 2, row.body, `rgba(90,58,28,${((1 - row.a) * 0.4).toFixed(2)})`); // 먼 줄은 살짝 흐리게
      }
      R(g, 0, row.y + row.head + row.body, VIEW_W, 2, A.rail);
    });
    // 바닥 + 원근선
    R(g, 0, WALL_Y, VIEW_W, VIEW_H - WALL_Y, A.floor);
    R(g, 0, WALL_Y, VIEW_W, 3, A.band); // 관중석 아래 띠
    for (let i = -9; i <= 9; i++) {
      const xb = CAM.CX + i * 34;
      for (let row = WALL_Y + 2; row < VIEW_H; row += 2) {
        R(g, Math.round(CAM.CX + ((xb - CAM.CX) * (row - CAM.HOR)) / (VIEW_H - CAM.HOR)), row, 1, 1, A.floorLine);
      }
    }
    // 탁구대 (사다리꼴: 화면 행마다 폭 계산)
    const top = Math.round(groundY(0)); const bot = Math.round(groundY(200));
    R(g, 0, bot + 1, VIEW_W, 0, C.shadow);
    for (let row = top; row <= bot; row++) { // 그림자
      const hw = halfWidthAtRow(row); R(g, Math.round(CAM.CX - hw + 4), row + 3, Math.round(hw * 2), 1, 'rgba(100,70,20,0.30)');
    }
    for (let row = top; row <= bot; row++) {
      const hw = halfWidthAtRow(row); const x0 = Math.round(CAM.CX - hw); const w = Math.round(hw * 2);
      R(g, x0, row, w, 1, Math.floor((row - top) / 6) % 2 ? C.tableB : C.tableA); // 가로 줄무늬 질감
      R(g, x0, row, 1, 1, C.line); R(g, x0 + w - 1, row, 1, 1, C.line); // 좌우 흰 테두리
    }
    const hwTop = Math.round(halfWidthAtRow(top)); const hwBot = Math.round(halfWidthAtRow(bot));
    R(g, CAM.CX - hwTop, top, hwTop * 2, 1, C.line); R(g, CAM.CX - hwBot, bot, hwBot * 2, 1, C.line); // 끝선
    R(g, CAM.CX, top, 1, bot - top, '#C9DDF7'); // 중앙선
    // 가까운 쪽 옆면(두께)과 다리
    R(g, CAM.CX - hwBot, bot + 1, hwBot * 2, 6, C.tableSide); R(g, CAM.CX - hwBot, bot + 7, hwBot * 2, 1, '#143a78');
    R(g, CAM.CX - hwBot + 6, bot + 8, 6, 22, '#2a3550'); R(g, CAM.CX + hwBot - 12, bot + 8, 6, 22, '#2a3550');
    // 네트
    const dN = depth(100); const kN = CAM.KX / dN; const nBase = Math.round(groundY(100)); const nTop = Math.round(nBase - 20 * kN * CAM.ZK);
    const hwN = Math.round(50 * kN);
    R(g, CAM.CX - hwN - 3, nTop - 3, 3, nBase - nTop + 6, C.post); R(g, CAM.CX + hwN, nTop - 3, 3, nBase - nTop + 6, C.post); // 기둥
    for (let row = nTop; row <= nBase; row++) for (let x = CAM.CX - hwN; x < CAM.CX + hwN; x++) {
      if ((x + row) % 2 === 0) R(g, x, row, 1, 1, (Math.floor(x / 3) + row) % 2 ? C.netA : C.netB);
    }
    R(g, CAM.CX - hwN, nTop, hwN * 2, 2, C.netA); // 상단 테이프
  }

  // 정적 배경은 오프스크린에 한 번만 그리고 프레임마다 drawImage (모바일 비용 절감)
  let layer = null;
  try {
    const off = globalThis.document?.createElement?.('canvas');
    const g = off?.getContext?.('2d');
    if (off && g && typeof ctx?.drawImage === 'function') {
      off.width = VIEW_W; off.height = VIEW_H;
      g.imageSmoothingEnabled = false;
      layer = off;
      paintStatic(g);
      const url = arenaUrl(league);
      if (url) { // 그린 경기장: 다 받으면 벽(하늘·관중석) 부분만 덮는다. 바닥과 탁구대는 코드 그림 그대로 (공 궤적·원근과 맞물려 있다)
        const img = new Image();
        img.onload = () => g.drawImage(img, 0, 0, VIEW_W, WALL_Y);
        img.src = url;
      }
    }
  } catch { layer = null; }
  function drawStatic() { if (layer) ctx.drawImage(layer, 0, 0); else paintStatic(ctx); }

  // 스캔라인 디더(원근 띠): 행마다 폭이 다르다
  function band(yA, yB, color, step = 2) {
    const r0 = Math.round(groundY(Math.min(yA, yB))); const r1 = Math.round(groundY(Math.min(CAM.Y_NEAR, Math.max(yA, yB))));
    ctx.fillStyle = color;
    for (let row = Math.max(0, r0); row <= Math.min(VIEW_H - 1, r1); row += step) {
      const hw = halfWidthAtRow(row); ctx.fillRect(Math.round(CAM.CX - hw), row, Math.round(hw * 2), 1);
    }
    return [r0, r1];
  }

  // 구질별 리듬 밴드 색 (버튼 색과 같다): 탑스핀 빨강 / 일반 노랑 / 커트 파랑
  // 구질별 리듬 밴드 색 (버튼 색과 같다): [채움, 테두리, PERFECT 심지]. 탑스핀 빨강 / 일반 노랑 / 커트 파랑
  // 세 밴드가 겹쳐도 읽히도록: 넓은 것(커트)부터 깔고, 각자 굵은 테두리 선과 밝고 불투명한 PERFECT 심지를 따로 그린다
  // [채움, 테두리, PERFECT 심지(진하고 불투명), PERFECT 발광(심지 둘레 후광)]
  const BAND_COLORS = {
    cut: ['rgba(74,163,255,0.24)', '#4aa3ff', '#2a8bff', 'rgba(74,163,255,0.38)'],
    normal: ['rgba(255,220,80,0.24)', '#ffd24a', '#ffe033', 'rgba(255,224,51,0.40)'],
    topspin: ['rgba(255,90,74,0.24)', '#ff5a4a', '#ff2a1a', 'rgba(255,60,40,0.38)'],
  };
  const CORE_DARK = '#14110f'; const CORE_LINE = '#ffffff';
  /** PERFECT 줄: 후광(±3행) → 어두운 윤곽선 → 진한 불투명 심지 → 흰 중심선. 원근으로 멀리 있을 땐 얇아지므로 최소 4행은 확보 */
  function coreBand(yA, yB, k) {
    let r0 = Math.round(groundY(Math.min(yA, yB))); let r1 = Math.round(groundY(Math.min(CAM.Y_NEAR, Math.max(yA, yB))));
    if (r1 - r0 < 3) { const c = Math.round((r0 + r1) / 2); r0 = c - 2; r1 = c + 2; }
    const row = (y, color) => { if (y < 0 || y >= VIEW_H) return; const hw = halfWidthAtRow(y); ctx.fillStyle = color; ctx.fillRect(Math.round(CAM.CX - hw), y, Math.round(hw * 2), 1); };
    const [, , solid, glow] = BAND_COLORS[k];
    for (let y = r0 - 3; y <= r1 + 3; y++) row(y, glow);
    row(r0 - 1, CORE_DARK); row(r1 + 1, CORE_DARK);
    for (let y = r0; y <= r1; y++) row(y, solid);
    row(Math.round((r0 + r1) / 2), CORE_LINE);
  }
  const BAND_ORDER = ['cut', 'normal', 'topspin']; // 넓은 순(커트 > 일반 > 탑스핀)으로 그려야 좁은 밴드가 위에 보인다
  function edgeLines(r0, r1, color, w = 2) {
    ctx.fillStyle = color;
    for (const row of [r0, r1]) { const hw = halfWidthAtRow(row); ctx.fillRect(Math.round(CAM.CX - hw), row, Math.round(hw * 2), w); }
  }
  function drawZone(ctl, now) {
    const timing = ctl.timing; const t0 = ctl.t0;
    if (!timing?.zone) return;
    // 밴드는 바운드 뒤에 나타난다 (바운드가 읽기의 기준점 — 설계안 §1.1). 구버전 시험 데이터(flight 없음)는 항상 표시
    if (ctl.flight?.tLand != null && now - t0 < ctl.flight.tLand) return;
    const z = timing.zone;
    // 실제로 탭을 받아주는 범위(난이도 완화 포함)를 그린다. 구버전 데이터는 ±half 로 대체
    const yA = z.yStart ?? z.y - z.half; const yB = z.yEnd ?? z.y + z.half;
    if (ctl.bands) { // 간단 조작: 구질별 리듬 밴드 3색 (자기 구질의 타이밍을 버튼 색으로 읽는다)
      for (const k of BAND_ORDER) { const b = ctl.bands[k]; band(b.zone.yStart, b.zone.yEnd, BAND_COLORS[k][0], 1); }
      for (const k of BAND_ORDER) { const b = ctl.bands[k]; const [r0, r1] = [Math.round(groundY(Math.min(b.zone.yStart, b.zone.yEnd))), Math.round(groundY(Math.min(CAM.Y_NEAR, Math.max(b.zone.yStart, b.zone.yEnd))))]; edgeLines(r0, r1, BAND_COLORS[k][1]); }
      for (const k of BAND_ORDER) { const b = ctl.bands[k]; coreBand(b.zone.yPerfectStart, b.zone.yPerfectEnd, k); }
    } else {
      const [r0, r1] = band(yA, yB, C.zone);
      ctx.fillStyle = C.zoneEdge;
      for (const row of [r0, r1]) { const hw = halfWidthAtRow(row); ctx.fillRect(Math.round(CAM.CX - hw), row, Math.round(hw * 2), 1); }
      if (z.yPerfectStart != null) band(z.yPerfectStart, z.yPerfectEnd, C.perfect, 1);
      else { const ph = (timing.perfectHalf / timing.halfTime) * z.half; band(z.y - ph, z.y + ph, C.perfect, 1); }
    }
    const cy = Math.round(groundY(Math.min(z.y, CAM.Y_NEAR)));
    ctx.fillStyle = C.chevron; // 중앙 화살표 (>>)
    for (let i = 0; i < 3; i++) {
      const cx = CAM.CX - 40 + i * 40;
      ctx.fillRect(cx, cy - 3, 2, 2); ctx.fillRect(cx + 2, cy - 1, 2, 2); ctx.fillRect(cx + 4, cy + 1, 2, 2);
      ctx.fillRect(cx + 2, cy + 3, 2, 2); ctx.fillRect(cx, cy + 5, 2, 2);
    }
    // 타이밍 신호: 중심 시각 직전/직후 0.14초 동안 중앙선이 반짝이고 양끝에 표시가 켜진다 ("지금!"). 구질별 밴드가 있으면 각 밴드 중심에서
    const centers = ctl.bands ? Object.values(ctl.bands).map((b) => ({ c: b.center, y: b.zone.y })) : [{ c: timing.center, y: z.y }];
    if (t0 != null) for (const cc of centers) {
      const rem = cc.c - (now - t0);
      if (Math.abs(rem) < 0.07) {
        const row = Math.round(groundY(Math.min(cc.y, CAM.Y_NEAR))); const hw = Math.round(halfWidthAtRow(row));
        ctx.fillStyle = Math.floor(now * 20) % 2 ? '#ffffff' : '#ffd24a';
        ctx.fillRect(CAM.CX - hw - 3, row, hw * 2 + 6, 3);
        ctx.fillRect(CAM.CX - hw - 7, row - 5, 5, 13); ctx.fillRect(CAM.CX + hw + 2, row - 5, 5, 13);
      }
    }
  }

  // 간단 조작: 탭 위치 = 코스. 존 위에 구분선과 세 방향 화살표(↖ ↑ ↗)를 선수 앞에 그려 "왼쪽을 탭하면 왼쪽으로"를 보여준다
  function drawLaneArrows(timing) {
    if (st.controlMode !== 'simple' || !timing?.zone) return;
    const z = timing.zone; const rowC = Math.round(groundY(Math.min(z.y, CAM.Y_NEAR))); const hwC = halfWidthAtRow(rowC);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (const f of [-1 / 6, 1 / 6]) ctx.fillRect(Math.round(CAM.CX + f * hwC * 2), rowC - 10, 1, 20); // 3등분 구분선
    for (const [i, art] of [[-1, ARROW_UL], [0, ARROW_UP], [1, ARROW_UR]]) {
      const ax = Math.round(CAM.CX + i * hwC * 0.66) - 7; const ay = rowC - 34; // 2배 도트(폰에서도 잘 보이게)
      drawSprite(ctx, art, { '#': '#14110f' }, ax + 2, ay + 2, { scale: 2 }); // 그림자
      drawSprite(ctx, art, { '#': '#ffd24a' }, ax, ay, { scale: 2 });
    }
  }

  function drawPlayers(ctl, now) {
    const meFrame = (() => {
      const f = swingFrame(st.swing.me == null ? null : now - st.swing.me);
      if (f) return f;
      if (ctl.phase === 'awaitServe' && ctl.match?.server === 'me') return 1; // 서브 준비 자세(공을 든)
      return ctl.timing && now - ctl.t0 > ctl.timing.start - 0.12 ? 1 : 0; // 존이 열리기 직전 준비 자세
    })();
    const oppFrame = (() => {
      const f = swingFrame(st.swing.opp == null ? null : now - st.swing.opp);
      if (f) return f;
      if (ctl.phase === 'oppServeWait' && ctl.match?.server === 'opp') return 1;
      return ctl.aiAt != null && now > ctl.aiAt - 0.15 ? 1 : 0;
    })();
    const po = project(st.oppX, -12); const pm = project(st.meX, 250);
    const so = spriteScale(po.k); const sm = spriteScale(pm.k); // 상대 2배, 나 4배 도트
    drawSprite(ctx, SPRITES.opp[oppFrame], PALETTES[st.look], Math.round(po.x - (SPRITE_W * so) / 2), Math.round(po.y - SPRITE_H * so), { scale: so });
    R(ctx, Math.round(pm.x - (SPRITE_W * sm) / 2), Math.round(pm.y - 2), SPRITE_W * sm, 3, C.shadow); // 발 그림자
    drawSprite(ctx, SPRITES.me[meFrame], palettesFor(st.skin), Math.round(pm.x - (SPRITE_W * sm) / 2), Math.round(pm.y - SPRITE_H * sm), { scale: sm });
  }

  // 판정 글자: 떠오르며 사라진다. 처음 0.12초는 크게 튀어 오른다 (외곽선으로 어떤 배경에서도 읽힌다)
  function drawPops(now) {
    st.pops = st.pops.filter((q) => now - q.t0 < q.life);
    if (typeof ctx.fillText !== 'function') return; // 글자를 못 그리는 환경(테스트 스텁)
    for (const q of st.pops) {
      const age = now - q.t0; const k = age / q.life;
      const pop = age < 0.12 ? 1 + 0.5 * (1 - age / 0.12) : 1;
      ctx.save?.();
      ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      ctx.font = `bold ${Math.round(q.size * pop)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const y = q.y - q.rise * k;
      ctx.lineWidth = 3; ctx.strokeStyle = q.edge; ctx.strokeText(q.text, q.x, y);
      ctx.fillStyle = q.color; ctx.fillText(q.text, q.x, y);
      ctx.restore?.();
    }
  }

  // 필살기 게이지: 연속 PERFECT 3칸(내 선수 왼쪽). 다 차면(필살기 준비) 금빛 오라가 펄스로 선수를 감싼다
  function drawSpecialGauge(ctl, now) {
    const n = ctl.special ? 3 : Math.min(2, ctl.perfectStreak ?? 0);
    if (!n && !ctl.special) return;
    const pm = project(st.meX, 250); const sm = spriteScale(pm.k);
    const x0 = Math.round(pm.x - (SPRITE_W * sm) / 2 - 12); const y0 = Math.round(pm.y - 4);
    const pulse = 0.5 + 0.5 * Math.sin(now * 10);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < n ? (ctl.special ? `rgba(${Math.round(180 + 60 * pulse)},${Math.round(90 + 40 * pulse)},255,1)` : '#d9a0ff') : 'rgba(255,255,255,0.25)';
      ctx.fillRect(x0, y0 - i * 5, 4, 4);
    }
    if (ctl.special) {
      const rx = Math.round(SPRITE_W * sm * 0.8 + pulse * 3); const ry = Math.max(2, Math.round(rx * 0.27));
      ctx.fillStyle = `rgba(196,107,255,${(0.55 + 0.4 * pulse).toFixed(2)})`;
      for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2 + now * 2; ctx.fillRect(Math.round(pm.x + Math.cos(a) * rx), Math.round(pm.y + Math.sin(a) * ry), 2, 2); }
    }
  }

  // 서브 차례 표시: 서버 발밑에만 펄스 링 + 공을 든 준비 자세 (서브 대기 구간에만)
  const isServePhase = (ctl) => ctl.phase === 'awaitServe' || ctl.phase === 'oppServeWait';
  function drawServeCue(ctl, now) {
    if (!isServePhase(ctl) || !ctl.match) return;
    const side = ctl.match.server;
    const pos = side === 'me' ? project(st.meX, 250) : project(st.oppX, -12);
    const sc = spriteScale(pos.k);
    const pulse = 0.5 + 0.5 * Math.sin(now * 6);
    const rx = Math.round(SPRITE_W * sc * 0.75 + pulse * 3); const ry = Math.max(2, Math.round(rx * 0.27));
    ctx.fillStyle = `rgba(255,210,74,${(0.45 + 0.4 * pulse).toFixed(2)})`;
    for (let i = 0; i < 28; i++) { // 발밑 타원 링
      const a = (i / 28) * Math.PI * 2;
      ctx.fillRect(Math.round(pos.x + Math.cos(a) * rx), Math.round(pos.y + Math.sin(a) * ry), 2, 2);
    }
    const bob = Math.round(Math.sin(now * 5) * 2); // 머리 위 ▼ (까딱까딱)
    // 라켓 든 손 위로 공을 들고 있다 (공은 서브하는 순간 비행으로 이어진다)
    const hx = Math.round(pos.x - (SPRITE_W * sc) / 2 + 10.5 * sc); const hy = Math.round(pos.y - SPRITE_H * sc + 6 * sc - 4 * sc + bob);
    const bs = Math.max(1, Math.round(sc / 2));
    drawSprite(ctx, BALL, BALL_PALETTE, hx - Math.floor((5 * bs) / 2), hy - 5 * bs, { scale: bs });
  }

  // 공 색 = 스핀 종류 (상대 공을 보는 그 자리에서 읽는다): 탑스핀 빨강 / 커트 파랑 / 일반 흰색
  const BALL_PAL = { top: { k: '#7a1a10', w: '#ff5a4a', l: '#ffc2ba' }, cut: { k: '#10407a', w: '#4aa3ff', l: '#c4e0ff' } };
  const ballPalette = (spin) => (spin > 0.5 ? BALL_PAL.top : spin < -0.5 ? BALL_PAL.cut : BALL_PALETTE);
  function drawBall(ball, spin = 0, special = false, now0 = 0) {
    const p = ball?.visible ? project(ball.x, ball.y, ball.z ?? 0) : null;
    if (!p) { trail.length = 0; return; } // 화면 밖(컬링)이면 그리지 않음
    const g0 = project(ball.x, ball.y, 0);
    const sc = spriteScale(p.k, 0.95);
    const bx = Math.round(p.x); const by = Math.round(p.y);
    trail.push({ x: bx, y: by, s: sc });
    if (trail.length > (special ? 14 : 7)) trail.shift();
    if (special) { // 필살기 공: 보라·분홍으로 번쩍이는 긴 꼬리 + 흰 핵 + 후광, 불꽃이 튄다
      const cols = ['#c46bff', '#ff5ad8', '#ffffff'];
      trail.forEach((q, i) => { ctx.fillStyle = cols[(i + Math.floor(now0 * 20)) % 3]; ctx.fillRect(q.x - 1, q.y - 1, q.s + 2, q.s + 2); });
      ctx.fillStyle = 'rgba(233,179,255,0.35)'; ctx.fillRect(bx - 5 * sc, by - 5 * sc, 10 * sc, 10 * sc);
      if (opt().effects) fx.ember(bx, by, sc);
    } else if (spinKind(spin) !== 'normal') { // 구질 단서: 색(C.top/C.back) + 색 없이도 보이는 꼬리 모양(ballfx.js). 위장·멀티는 spin 0 이라 일반 취급
      ctx.fillStyle = spin > 0 ? C.top : C.back;
      for (const r of tailRects(spin, trail)) ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    // 바운드 연출: 공이 바닥에 닿는 순간 구질별 선 (탑스핀=앞으로 뻗는 속도선, 커트=납작하게 깔림)
    if (!special && prevZ > 1 && (ball.z ?? 0) <= 1 && spinKind(spin) !== 'normal') bounceAt = { t: now0, x: bx, y: Math.round(g0.y), spin, sc, dir: trail.length > 1 && trail[trail.length - 1].y < trail[trail.length - 2].y ? -1 : 1 };
    prevZ = ball.z ?? 0;
    if (bounceAt && !special) {
      ctx.fillStyle = bounceAt.spin > 0 ? C.top : C.back;
      for (const r of bounceRects(bounceAt.spin, now0 - bounceAt.t, bounceAt.x, bounceAt.y, bounceAt.sc, bounceAt.dir)) ctx.fillRect(r.x, r.y, r.w, r.h);
      if (now0 - bounceAt.t > BOUNCE_FX_S) bounceAt = null;
    }
    R(ctx, bx - 2 * sc, Math.round(g0.y), 5 * sc, Math.max(1, sc), C.shadow); // 지면 그림자
    drawSprite(ctx, BALL, special ? ballPalette(0) : ballPalette(spin), bx - Math.floor((5 * sc) / 2), by - Math.floor((5 * sc) / 2), { scale: sc });
    if (!special) { // 공 안의 회전 점: 탑스핀=빠르게 두 점, 커트=반대로 천천히 한 점
      ctx.fillStyle = '#1a1a1a';
      for (const r of stripeRects(spin, now0, bx, by, sc)) ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    if (special) { ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 1, by - 1, 3 * sc, 3 * sc); }
  }

  // 간단 조작: 코스 마커 — 상대 쪽 코트에서 내 샷이 갈 3분의 1 구역을 은은하게 표시
  function drawHintLane(now) {
    if (st.controlMode !== 'simple' || !st.hintLane) return;
    const r0 = Math.round(groundY(10)); const r1 = Math.round(groundY(96));
    const a = (0.12 + 0.08 * Math.sin(now * 6)).toFixed(2);
    for (let row = r0; row <= r1; row++) {
      const hw = halfWidthAtRow(row); const third = (hw * 2) / 3;
      const x0 = st.hintLane === 'left' ? CAM.CX - hw : st.hintLane === 'right' ? CAM.CX + hw - third : CAM.CX - third / 2;
      ctx.fillStyle = `rgba(90,220,255,${a})`; ctx.fillRect(Math.round(x0), row, Math.round(third), 1);
    }
  }
  function drawLane(now) {
    if (st.controlMode !== 'simple' || !st.lane) return;
    const r0 = Math.round(groundY(10)); const r1 = Math.round(groundY(96));
    const a = (0.13 + 0.07 * Math.sin(now * 5)).toFixed(2);
    for (let row = r0; row <= r1; row++) {
      const hw = halfWidthAtRow(row); const third = (hw * 2) / 3;
      const x0 = st.lane === 'left' ? CAM.CX - hw : st.lane === 'right' ? CAM.CX + hw - third : CAM.CX - third / 2;
      ctx.fillStyle = `rgba(255,210,74,${a})`; ctx.fillRect(Math.round(x0), row, Math.round(third), 1);
    }
  }

  // 튜토리얼 안내: 코스 레인 반짝임 + 스와이프 방향 화살표(파워 단계는 긴 화살표)
  function drawCoachHint(now) {
    const hn = st.hint; if (!hn) return;
    const pulse = 0.5 + 0.5 * Math.sin(now * 7);
    if (hn.lane) { // 가까운 쪽 코트의 왼쪽/오른쪽 3분의 1을 밝게
      const r0 = Math.round(groundY(150)); const r1 = Math.round(groundY(262));
      for (let row = r0; row <= r1; row++) {
        const hw = halfWidthAtRow(row); const third = (hw * 2) / 3;
        const x0 = hn.lane === 'left' ? CAM.CX - hw : CAM.CX + hw - third;
        ctx.fillStyle = `rgba(255,210,74,${(0.16 + 0.2 * pulse).toFixed(2)})`; ctx.fillRect(Math.round(x0), row, Math.round(third), 1);
      }
    }
    if (hn.arrow) { // 위/아래 화살표가 위아래로 움직여 "이렇게 쓸어요"를 보여준다
      const dir = hn.arrow === 'up' ? -1 : 1; const len = hn.power ? 34 : 20;
      const cx = CAM.CX; const base = 252 + (hn.arrow === 'up' ? 24 : -24); const move = Math.round(((now * 1.6) % 1) * len);
      const y = base + dir * move;
      ctx.fillStyle = '#14110f'; ctx.fillRect(cx - 3, Math.min(base, y) - 1, 6, Math.abs(y - base) + 3); // 자취(테두리)
      ctx.fillStyle = hn.power ? '#ff5a1a' : '#ffd24a'; ctx.fillRect(cx - 2, Math.min(base, y), 4, Math.abs(y - base) + 1);
      for (let j = 0; j < 5; j++) { // 화살촉
        ctx.fillStyle = '#14110f'; ctx.fillRect(cx - 5 + j, y + (hn.arrow === 'up' ? j : -j) - 1, 11 - 2 * j, 3);
        ctx.fillStyle = hn.power ? '#ff5a1a' : '#ffd24a'; ctx.fillRect(cx - 4 + j, y + (hn.arrow === 'up' ? j : -j), 9 - 2 * j, 2);
      }
    }
  }

  /**
   * 선수 이동. 내 선수는 "입력의 결과"로만 움직인다 (자동으로 먼저 움직이지 않는다 → 조작 효능감):
   *  - 평소엔 중앙에 서 있고, 공이 어디로 오든 미리 따라가지 않는다
   *  - 탭하는 순간(grade 이벤트) 공의 위치로 재빨리 스텝하며 스윙 (헛탭이어도 닿으려는 동작)
   *  - 샷이 나가면(hit) 고른 코스 방향으로 몸이 살짝 기운다
   *  - 입력이 끝나고 잠시 뒤 중앙으로 복귀. 아예 안 누르면 움직이지 않는다
   * 상대(AI)는 내 샷이 떨어질 곳으로 움직인다 (내 입력 이후이므로 입력을 앞서지 않는다)
   */
  function follow(ctl, dt, now) {
    const land = ctl.flight?.land?.x;
    const k = Math.min(1, dt * 8);
    // 공이 내게 오는 동안(timing 있음) 상대는 자기가 친 자리에 서 있다 — 방향 전환 효과(AI 가 그 자리에서 먼 공을 더 못 받는다)가 눈에 보이게
    const holdX = ctl.timing != null && ctl.flight?.pos ? ctl.flight.pos(0).x : null;
    st.oppX += (((land != null && ctl.timing == null) ? clamp(land, 8, 92) : holdX != null ? clamp(holdX, 8, 92) : 50) - st.oppX) * k;
    if (st.lastAct != null && !ctl.pendingDown && now - st.lastAct > 0.35) { st.meTarget = 50; st.meK = 4; st.lean = 0; } // 복귀
    st.meX += (clamp(st.meTarget + st.lean, 4, 96) - st.meX) * Math.min(1, dt * st.meK);
  }

  return {
    effects: fx,
    state: st,
    project,
    /** 튜토리얼 안내: { lane: 'left'|'right', arrow: 'up'|'down', power: bool } (없으면 null) */
    setHint(h) { st.hint = h && (h.lane || h.arrow) ? h : null; },
    setControlMode(m) { st.controlMode = m; },
    /** 코스 마커: 'left' | 'center' | 'right' */
    setLane(lane) { st.lane = lane; },
    /** 코스 읽기 특성: 상대가 닿기 어려운 코스를 하늘색으로 은은하게 표시 (null 이면 끔) */
    setHintLane(lane) { st.hintLane = lane ?? null; },
    /** 내 선수 스킨(우승 특전). 없거나 모르는 값이면 기본 */
    setSkin(skin) { st.skin = skin; },
    setOpponentLook(look) { st.look = look === 'rival' ? 'rival' : 'opp'; },
    /** 컨트롤러 이벤트 수신: 스윙 애니메이션 + 이펙트 */
    notify(e, now) {
      if (e.type === 'grade' || (e.type === 'missed' && e.noTap)) { // 판정 글자(영어)를 내 선수 머리 위에 띄운다 — 샷마다 확실히 보이게
        const g = e.type === 'grade' ? e.grade : 'MISS';
        const pm = project(clamp(Number.isFinite(e.x) ? e.x : st.meX, 8, 92), 235);
        if (pm && opt().effects !== false) st.pops.push({ text: g, x: pm.x, y: pm.y - 34, t0: now, ...POP[g] });
      }
      if (e.type === 'special') st.pops.push({ text: '필살기!', x: VIEW_W / 2, y: 120, t0: now, color: '#e9b3ff', edge: '#4a0f7a', size: 22, life: 1.1, rise: 10, big: true });
      if (e.type === 'gap' && opt().effects !== false) st.pops.push({ text: '빈틈!', x: VIEW_W / 2, y: 150, t0: now, color: '#ffb06a', edge: '#6a2e00', size: 14, life: 0.8, rise: 12 });
      if (e.type === 'specialReady') st.pops.push({ text: '필살기 준비!', x: VIEW_W / 2, y: 130, t0: now, color: '#e9b3ff', edge: '#4a0f7a', size: 14, life: 1.0, rise: 14 });
      if (e.type === 'grade') {
        st.lastGrade = e.grade; st.lastMatchup = e.matchup ?? 'even';
        // 탭 순간: 스윙 시작 + 공이 있는 곳으로 스텝 (입력이 먼저, 움직임은 그 결과)
        st.swing.me = now; st.lastAct = now; st.meK = 16;
        if (Number.isFinite(e.x)) st.meTarget = clamp(e.x, 8, 92);
      }
      if (e.type === 'special') st.specialNow = true; // 이어지는 hit(내 필살기 발사)에서 연출
      if (e.type === 'hit') {
        trail.length = 0; // 새 공: 이전 궤적과 이어지지 않게
        if (e.side === 'me') { // 서브/리턴 발사: 고른 코스 쪽으로 기울기 (리턴 스윙은 탭 시점에 이미 시작됨)
          if (st.swing.me == null || now - st.swing.me > 0.3) st.swing.me = now;
          st.lastAct = now; const lx = e.flight?.land?.x; st.lean = lx != null ? clamp((lx - 50) * 0.14, -7, 7) : 0;
        } else st.swing[e.side] = now;
        // 방향 전환 효과 시각화: 내 공이 상대가 서 있는 자리에서 멀리 떨어지면(코트 폭 45%+) 그 간격을 금빛 흐름으로 보여준다. 가까우면 표시 없음
        st.reachFar = false;
        if (e.side === 'me') {
          const lx = e.flight?.land?.x; const gap = lx != null ? Math.abs(lx - st.oppX) / 100 : 0;
          if (gap >= REACH_FAR) {
            st.reachFar = true;
            const p1 = project(st.oppX, -12); const p2 = project(clamp(lx, 8, 92), -12);
            if (p1 && p2 && opt().effects) fx.reach(p1.x, p2.x, p1.y - 6, spriteScale(p1.k, 1));
          }
        }
        const c0 = e.flight?.pos ? e.flight.pos(0) : { x: 50, y: e.side === 'me' ? 200 : 0, z: 12 };
        const p = project(c0.x, c0.y, c0.z ?? 0);
        if (p && opt().effects) {
          const sc = spriteScale(p.k, 1); // 깊이에 맞춰 스파크 크기
          if (e.side === 'me' && st.specialNow) fx.special(p.x, p.y, sc);
          fx.hit(p.x, p.y, e.side === 'me' ? st.lastGrade : 'GOOD', { scale: sc }); // 실제 판정 등급 그대로 (PERFECT 연출은 PERFECT 에서만)
          if (e.side === 'me' && st.lastMatchup === 'win') fx.counter(p.x, p.y, sc * 1.4); // 카운터는 작은 금빛 악센트만 (번쩍임 없음)
        }
        if (e.side === 'me' && st.specialNow) { if (opt().effects && opt().shake) st.shake = 0.3; st.specialNow = false; }
        if (e.side === 'me' && st.lastMatchup === 'lose' && opt().effects && opt().shake) st.shake = 0.12; // 상성 불리: 둔탁하게 밀리는 느낌 // 깊이에 맞춰 스파크 크기
      }
      if (e.type === 'aiReturn' && e.kind === 'miss' && st.reachFar) { // 먼 공을 못 받았다: 뻗는 스윙 + 먼지
        st.swing.opp = now;
        const p = project(st.oppX, -12);
        if (p && opt().effects) fx.dust(p.x, p.y, spriteScale(p.k, 1));
      }
      if (e.type === 'point') {
        st.meTarget = 50; st.meK = 4; st.lean = 0;
        const p = project(st.meX, e.winner === 'me' ? 215 : 5);
        if (p && opt().effects) fx.score(p.x, p.y, e.winner === 'me');
        st.shake = e.winner !== 'me' && opt().effects && opt().shake ? 0.25 : 0;
      }
      if (e.type === 'end' && e.winner === 'me' && opt().effects) fx.cheer(VIEW_W, VIEW_H);
    },
    draw(ctl, now) {
      if (!ctx) return;
      const dt = st.lastNow == null ? 0 : clamp(now - st.lastNow, 0, 0.1);
      st.lastNow = now;
      follow(ctl, dt, now);
      if (!opt().effects) fx.clear();
      fx.update(dt);
      st.shake = Math.max(0, st.shake - dt);
      ctx.save?.();
      if (st.shake > 0) ctx.translate?.(Math.round((Math.random() - 0.5) * 3), 0); // 실점 시 짧은 흔들림
      drawStatic();
      if (opt().guide) drawZone(ctl, now);
      drawPlayers(ctl, now);
      if (opt().guide) drawLaneArrows(ctl.timing); // 선수 앞(위)에
      drawServeCue(ctl, now);
      if (opt().effects) drawSpecialGauge(ctl, now);
      drawCoachHint(now);
      drawHintLane(now);
      drawLane(now);
      const sp = !!ctl.flight?.special && ctl.flight.dir < 0 && opt().effects;
      if (sp) { ctx.fillStyle = 'rgba(24,0,48,0.38)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); } // 필살기 비행 중엔 화면이 어두워지고 공만 빛난다
      drawBall(ctl.ballAt(now), (ctl.ballNeutral ?? ctl.spinHidden)?.(now) ? 0 : (ctl.flight?.spin ?? 0), sp, now); // 구질 위장 중엔 중립색 // 공은 선수 뒤에 가려지지 않게 선수 다음에 그린다
      fx.draw(ctx);
      drawPops(now);
      if (fx.flashAlpha > 0 && opt().effects) { ctx.fillStyle = fx.flashKind === 'special' ? `rgba(214,150,255,${(0.5 * fx.flashAlpha).toFixed(3)})` : `rgba(255,240,170,${(0.28 * fx.flashAlpha).toFixed(3)})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); } // PERFECT 번쩍임
      ctx.restore?.();
    },
  };
}
