// 벽치기 코어: 화면과 분리된 결정적 시뮬레이션. 단위 u = 탁자 폭의 1/100, 시간은 초.
// 득점 판정에는 난수가 없다. 난수(시드 고정)는 상대가 고르는 공의 순서에만 쓴다.
export const DT = 1 / 120;
export const HERO_SPEED = 220;
export const REACH = 18;
export const PACE = { from: 2, rate: 0.93, floor: 0.68, runK: 1.2, runRegen: 0 }; // 랠리 빨라짐, 멀리 뛰게 했을 때의 추가 피해·회복 비율
export const RUN = 34; // 상대가 이만큼 뛰면 흔들린다
export const STOP_BEFORE = 0.30; // 공이 이보다 멀면 떼도 스윙하지 않는다
export const LANES = [14, 50, 86];

// 상성: 커트 공에는 드라이브, 드라이브 공에는 커트가 강하다. 같은 기술끼리는 먹히지 않는다. 벽 리턴은 늘 보통.
export const MATCH = { strong: { win: 1.2, dmg: 1.5 }, even: { win: 1, dmg: 1 }, weak: { win: 0.85, dmg: 0.6 } };
export const COUNTER = { cut: 'drive', drive: 'cut', kill: 'cut' };
export const matchOf = (shot, kind) => (shot === 'wall' || !COUNTER[kind] ? 'even' : COUNTER[kind] === shot ? 'strong' : 'weak');

export const SHOTS = {
  wall: { win: [0.05, 0.11, 0.15], dmg: [14, 7, 0], fly: [0.60, 0.72, 1.0] },
  drive: { win: [0.035, 0.08, 0.08], dmg: [22, 11, 0], fly: [0.48, 0.58, 0.58] },
  cut: { win: [0.06, 0.14, 0.20], dmg: [6, 6, 0], fly: [0.95, 0.95, 1.0] },
};

export function rngOf(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * balls: 상대가 섞어 치는 공. { kind, T(타구선까지 비행), w(비중), wide(가운데에서 벗어나는 폭 u) }
 * seq 는 라이벌의 버릇이다. 플레이어가 외워서 이길 수 있게 순서가 있다.
 */
export const RIVALS = {
  sunja: {
    name: '오순자', title: '철벽', poise: 100, regen: 8, speed: 55, sig: 'cut',
    seq: ['cut', 'cut', 'push', 'cut', 'push', 'cut', 'cut', 'push'],
    balls: { cut: { T: 1.03, wide: 32 }, push: { T: 0.83, wide: 36 } },
  },
  haneul: {
    name: '차하늘', title: '광속', poise: 75, regen: 4, speed: 120, sig: 'drive',
    seq: ['drive', 'drive', 'push', 'drive', 'drive', 'drive', 'push'],
    balls: { drive: { T: 0.62, wide: 44 }, push: { T: 0.80, wide: 30 } },
  },
  wall: {
    name: '벽', title: '', poise: Infinity, regen: 0, speed: 9999, sig: null, wall: true,
    seq: ['push'], balls: { push: { T: 0.95, wide: 26 } },
  },
};

export function createMatch({ rival = 'sunja', seed = 1, techs = [], to = 7, cap = 9, first = 'me', tune = null } = {}) {
  const R = { ...RIVALS[rival], ...(tune || {}) };
  const rnd = rngOf(seed);
  const s = {
    rival, R, t: 0, phase: 'ready', timer: 0.6, score: { me: 0, opp: 0 }, points: 0, server: first,
    heroX: 50, heroV: 0, held: false, lane: 1,
    oppX: 50, oppTo: 50, poise: R.poise, chance: false,
    ball: null, streak: 0, best: 0, shots: 0, myHits: 0, rallyHits: [], slow: 1, accelFrom: 0, seqI: 0, side: 1,
    toss: 0, over: false, winner: null, cause: null, sigLost: 0, cuts: 0, events: [], techs: new Set(techs),
  };
  const emit = (type, o = {}) => s.events.push({ type, t: s.t, ...o });
  const accel = () => Math.max(PACE.floor, PACE.rate ** Math.max(0, Math.floor((s.shots - s.accelFrom - PACE.from) / 2)));

  function point(who, cause) {
    s.score[who] += 1; s.points += 1; s.cause = { who, ...cause };
    s.rallyHits.push(s.myHits);
    if (who === 'opp') { if (s.ball?.kind && s.ball.kind === R.sig && s.ball.from === 'opp') s.sigLost += 1; }
    s.streak = 0; s.phase = 'point'; s.timer = 1.5;
    const a = s.score.me, b = s.score.opp, hi = Math.max(a, b);
    if ((hi >= to && Math.abs(a - b) >= 2) || hi >= cap) { s.over = true; s.winner = a > b ? 'me' : 'opp'; }
    emit('point', { who, cause: s.cause, over: s.over });
  }

  function nextRally() {
    s.server = Math.floor(s.points / 2) % 2 === 0 ? first : (first === 'me' ? 'opp' : 'me');
    s.shots = 0; s.myHits = 0; s.accelFrom = 0; s.slow = 1; s.poise = R.poise; s.chance = false; s.ball = null; s.toss = 0;
    s.oppTo = 50; s.phase = R.wall || s.server === 'opp' ? 'oppServe' : 'myServe'; s.timer = s.phase === 'oppServe' ? 0.75 : 5;
    emit('ready', { server: s.server });
  }

  // 상대가 친다. x 는 타구선에서의 공 위치
  function oppShot({ kill = false } = {}) {
    let kind = R.seq[s.seqI++ % R.seq.length];
    let { T, wide } = R.balls[kind];
    let x;
    if (s.chance) { kind = 'chance'; T = 1.2; x = 50 + (s.oppX - 50) * 0.3; } else if (kill) {
      kind = 'kill'; T = R.balls[R.sig].T * 0.8; x = s.heroX > 50 ? 12 : 88;
    } else {
      // 좌우를 오가되 세 번에 한 번은 같은 쪽을 다시 노린다
      if (rnd() < 0.68) s.side = -s.side;
      x = 50 + s.side * wide * (0.55 + 0.45 * rnd());
    }
    const floated = s.slow > 1 && !s.chance;
    T *= s.slow * (s.chance ? 1 : accel()); s.slow = 1;
    T = Math.max(T, (Math.abs(x - s.heroX) - REACH) / (HERO_SPEED * 0.7)); // 받을 수 없는 공은 없다
    s.shots += 1;
    s.ball = { from: 'opp', kind, floated, x0: s.oppX, x1: x, t: 0, T, bounced: false };
    s.oppTo = 50 + (s.oppX - 50) * 0.15;
    s.phase = 'in';
    emit('oppHit', { kind, x });
  }

  function heroShot(shot, gi, land, x0, floated = false) {
    const S = SHOTS[shot];
    s.shots += 1; s.myHits += 1;
    const T = S.fly[gi] * accel();
    s.ball = { from: 'me', kind: shot, grade: gi, floated, x0, x1: land, t: 0, T, bounced: false };
    s.oppTo = land; s.phase = 'out';
  }

  // fromX: 튕기기 시작한 자리. 튕기는 손놀림에 민구가 딸려가 공을 놓치지 않게, 공에 더 가까운 쪽을 쓴다
  function swing(tech, fromX) {
    const shot = tech !== 'wall' && s.techs.has(tech) ? tech : 'wall';
    const b = s.ball, off = b.t - b.T, S = SHOTS[shot];
    if (off < -STOP_BEFORE) { emit('stop'); return; }
    if (fromX != null && Math.abs(b.x1 - fromX) < Math.abs(b.x1 - s.heroX)) s.heroX = fromX;
    const d = b.x1 - s.heroX, late = Math.abs(off);
    const mu = matchOf(shot, b.kind);
    const wk = clamp(b.T / 0.9, 0.72, 1.12); // 빠른 공일수록 판정이 좁다
    const gi = S.win.findIndex((w) => late <= w * wk * MATCH[mu].win + 1e-9);
    if (Math.abs(d) > REACH) { emit('whiff', { shot }); return point('opp', { why: 'reach', v: Math.abs(d) - REACH }); }
    if (gi < 0) { emit('whiff', { shot }); return point('opp', { why: off < 0 ? 'early' : 'late', v: Math.round(late * 1000) }); }
    if (s.chance && gi <= 1) {
      emit('hit', { shot, grade: gi, off, finish: true, x: b.x1 });
      s.ball = { from: 'me', kind: 'finish', grade: gi, x0: b.x1, x1: LANES[s.lane], t: 0, T: 0.34, bounced: false };
      s.shots += 1; s.myHits += 1; s.phase = 'finish'; return;
    }
    if (s.chance) { s.chance = false; s.poise = R.poise * 0.4; }
    const land = LANES[s.lane];
    s.streak = gi === 0 ? s.streak + 1 : 0; s.best = Math.max(s.best, s.streak);
    if (shot === 'cut' && mu !== 'weak') { s.slow = 1.35; s.accelFrom = s.shots; s.cuts += 1; }
    emit('hit', { shot, grade: gi, off, streak: s.streak, x: b.x1, land, mu });
    heroShot(shot, gi, land, b.x1, b.floated && shot !== 'cut');
    s.ball.mu = mu;
  }

  // 내 공이 상대에게 닿았다
  function arrive() {
    const b = s.ball, dist = b.dist;
    if (!R.wall && dist > REACH + R.speed * b.T) return point('me', { why: 'noTouch' });
    s.oppX = clamp(b.x1, 6, 94);
    if (R.wall) return oppShot();
    if (b.grade === 2) return oppShot({ kill: true });
    const dmg = (SHOTS[b.kind]?.dmg[b.grade] ?? 0) * MATCH[b.mu ?? 'even'].dmg;
    const k = Math.min(1.7, 1 + dist / 60) * Math.min(2, 1 + 0.1 * s.streak) * (b.floated ? 1.8 : 1); // 커트로 띄운 공을 치면 크게 무너진다
    const run = dmg > 0 && dist >= RUN;
    s.poise = Math.max(0, s.poise - dmg * k * (run ? PACE.runK : 1));
    emit('poise', { v: s.poise, dmg: dmg * k, run });
    if (s.poise <= 0) { s.chance = true; emit('chance'); } else s.poise = Math.min(R.poise, s.poise + R.regen * (run ? PACE.runRegen : 1));
    oppShot();
  }

  /** input: { held, target(u) 또는 move(-1..1), lane(0 왼쪽·1 가운데·2 오른쪽, 떼는 순간의 방향), fromX, release: null|'wall'|'drive'|'cut' } */
  s.step = (input = {}) => {
    s.t += DT;
    if (s.phase !== 'point' || !s.over) {
      // 자리는 플레이어가 직접 잡는다: 터치는 target(절대 위치), 키보드는 move(-1..1)
      const to = input.move ? s.heroX + input.move * 99 : input.held && input.target != null ? clamp(input.target, -8, 108) : s.heroX;
      const v = HERO_SPEED * (input.move ? 0.75 : 1) * DT, dx = clamp(to - s.heroX, -v, v);
      if (input.lane != null) s.lane = input.lane;
      s.heroX = clamp(s.heroX + dx, -8, 108); s.heroV = dx / DT;
    }
    s.held = !!input.held;
    const ob = clamp(s.oppTo - s.oppX, -R.speed * DT, R.speed * DT);
    if (s.phase !== 'point' && !R.wall) s.oppX += ob;

    if (s.phase === 'ready') { if ((s.timer -= DT) <= 0) nextRally(); return; }
    if (s.phase === 'point') { if ((s.timer -= DT) <= 0 && !s.over) nextRally(); return; }
    if (s.phase === 'oppServe') { if ((s.timer -= DT) <= 0) oppShot(); return; }
    if (s.phase === 'myServe') {
      s.timer -= DT;
      const tossing = input.held || s.toss > 0 || s.timer <= 0;
      if (tossing) s.toss += DT;
      const off = Math.abs(s.toss - 0.55);
      const auto = s.timer <= -0.8;
      if (input.release || auto) {
        const gi = auto ? 1 : off <= 0.06 ? 0 : off <= 0.2 ? 1 : -1;
        if (gi >= 0) { emit('serve', { grade: gi }); s.streak = gi === 0 ? 1 : 0; heroShot('wall', gi, LANES[s.lane], s.heroX); s.ball.dist = Math.abs(s.ball.x1 - s.oppX); } else { s.toss = 0; emit('retoss'); }
      } else if (s.toss > 1.1) s.toss = 0;
      return;
    }
    const b = s.ball; b.t += DT;
    if (!b.bounced && b.t >= b.T * 0.66) { b.bounced = true; emit('bounce', { x: b.x0 + (b.x1 - b.x0) * 0.66, from: b.from }); }
    if (s.phase === 'in') {
      if (input.release) { swing(input.release, input.fromX); if (s.phase === 'out' && s.ball.dist == null) s.ball.dist = Math.abs(s.ball.x1 - s.oppX); return; }
      if (b.t > b.T + 0.2) point('opp', { why: Math.abs(b.x1 - s.heroX) > REACH ? 'reach' : 'none', v: Math.max(0, Math.abs(b.x1 - s.heroX) - REACH) });
    } else if (s.phase === 'out') { if (b.t >= b.T) arrive(); } else if (s.phase === 'finish' && b.t >= b.T) point('me', { why: 'finish' });
  };
  s.drain = () => { const e = s.events; s.events = []; return e; };
  return s;
}
