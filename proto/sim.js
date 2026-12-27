// 벽치기 코어: 화면과 분리된 결정적 시뮬레이션. 단위 u = 탁자 폭의 1/100, 시간은 초.
// 득점 판정에는 난수가 없다. 난수(시드 고정)는 상대가 고르는 공의 순서에만 쓴다.
export const DT = 1 / 120;
export const HERO_SPEED = 220;
export const REACH = 18;
export const PACE = { from: 2, rate: 0.93, floor: 0.68, runK: 1.2, runRegen: 0 }; // 랠리 빨라짐, 멀리 뛰게 했을 때의 추가 피해·회복 비율
export const RUN = 34; // 상대가 이만큼 뛰면 흔들린다
export const JAM = 5; // 몸쪽 공은 이만큼 비켜서야 한다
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
 * 벽에만 쓰는 값: serve 서브만 연습한다, gift 이만큼 주고받으면 찬스 공을 준다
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
  // 메트로놈: 커트와 드라이브를 같은 색으로 숨긴다. 치기 전 발 구르는 수(1 빠름, 2 보통, 3 느림)가 전조다. 몸쪽 공은 비켜서야 제대로 맞는다
  docheol: {
    name: '마도철', title: '메트로놈', poise: 100, regen: 6, speed: 85, sig: 'drive', tech: 'jab', rule: 'tempo',
    seq: ['push', 'cut', 'jam', 'drive', 'cut', 'jam', 'push', 'drive', 'jam'],
    balls: { drive: { T: 0.66, wide: 36 }, push: { T: 0.86, wide: 36 }, cut: { T: 1.12, wide: 32 }, jam: { T: 0.86, wide: 0 } },
  },
  // 후보: 내 최근 다섯 공에서 가장 잦았던 방향으로 미리 뛴다
  yuna: {
    name: '서유나', title: '영원한 후보', poise: 130, regen: 8, speed: 95, sig: 'drive', tech: 'read', rule: 'data',
    seq: ['push', 'drive', 'cut', 'push', 'cut', 'drive'],
    balls: { drive: { T: 0.64, wide: 40 }, push: { T: 0.77, wide: 38 }, cut: { T: 0.97, wide: 36 } },
  },
  // 황제: 내 방향과 기술을 그대로 돌려준다. 자세 대신 템포(7칸)가 있고, 내가 정확할수록 랠리가 빨라지다 끊어진다
  xeno: {
    name: '제노', title: '황제', poise: 7, regen: 0, speed: 140, sig: 'drive', tech: null, rule: 'mirror', to: 5, cap: 7,
    seq: ['push'], balls: { drive: { T: 0.74, wide: 34 }, push: { T: 0.88, wide: 34 }, cut: { T: 1.04, wide: 34 } },
  },
  wall: {
    name: '벽', title: '', poise: Infinity, regen: 0, speed: 9999, sig: null, wall: true,
    seq: ['push'], balls: { push: { T: 0.95, wide: 26 } },
  },
};

// 대회에서 "진심"으로 나오는 라이벌: 원판 값을 덮어쓴다
export const SERIOUS = {
  sunja: {
    title: '코치 오여사', poise: 120, seq: ['cut', 'drive', 'cut', 'push', 'drive', 'cut', 'cut', 'drive'],
    balls: { cut: { T: 1.03, wide: 32 }, push: { T: 0.83, wide: 36 }, drive: { T: 0.74, wide: 38 } },
  },
  haneul: { // 느린 흰 공을 섞는다. 박자로 떼면 헛친다
    title: '완급 하늘', poise: 90, regen: 6, seq: ['drive', 'slow', 'drive', 'push', 'drive', 'slow', 'drive'],
    balls: { drive: { T: 0.58, wide: 44 }, push: { T: 0.80, wide: 30 }, slow: { T: 1.15, wide: 34 } },
  },
  docheol: { title: '변박 메트로놈', poise: 120, noTap: true }, // 발을 구르지 않는다. 색은 튄 뒤에만 보인다
  yuna: { title: '비공개 데이터', poise: 160, regen: 10, histN: 3 }, // 노트를 보여 주지 않고, 최근 세 공으로 짚는다
  xeno: { title: '한 박자 뒤의 거울', poise: 8, lag: true }, // 방금 공이 아니라 그 앞 공을 돌려준다
};
// 대회(코드 이름 night): 다섯 명 연속, 공이 목숨
export const NIGHTS = [
  { name: '구청장배', serious: ['sunja'], balls: 3, guest: 'sunja' },
  { name: '시장기', serious: ['sunja', 'haneul'], balls: 3, guest: 'haneul' },
  { name: '전국 선수권', serious: ['sunja', 'haneul', 'docheol'], balls: 2, guest: 'docheol' },
  { name: '아시아 선수권', serious: ['sunja', 'haneul', 'docheol', 'yuna'], balls: 2, guest: 'yuna' },
  { name: '세계 선수권', serious: ['sunja', 'haneul', 'docheol', 'yuna', 'xeno'], balls: 1, guest: 'xeno' },
];
/** 다음에 넘을 밤: 아직 라켓을 걸지 않은 첫 사람의 밤. 다 걸렸으면 다섯째 밤 */
export const stageOf = (hung) => { const i = NIGHTS.findIndex((n) => !hung.includes(n.guest)); return i < 0 ? NIGHTS.length - 1 : i; };

// 왕 자리(무한모드): 다섯 명이 돌아가며 도전한다. 바퀴마다 상대가 앞선 채 시작하고 공이 빨라진다
export const KING = { order: ['sunja', 'haneul', 'docheol', 'yuna', 'xeno'], balls: 3, to: 3, lead: 2, rate: 0.95, floor: 0.8 };
/** i번째 도전자(0부터)의 경기 설정. hung: 벽에 라켓을 건 사람. 둘째 바퀴부터 진심으로 온다 */
export function kingMatch(i, hung = []) {
  const n = KING.order.length, lap = Math.floor(i / n), rival = KING.order[i % n], deep = lap > 0 && hung.includes(rival) ? SERIOUS[rival] : null;
  const k = Math.max(KING.floor, KING.rate ** lap), balls = { ...RIVALS[rival].balls, ...deep?.balls };
  return { rival, lap, deep: !!deep, to: KING.to, cap: KING.to, score: [0, Math.min(lap, KING.lead)], tune: { ...deep, balls: Object.fromEntries(Object.entries(balls).map(([a, b]) => [a, { ...b, T: b.T * k }])) } };
}

// 합체기: 끼운 응용기 둘이 같은 공이나 바로 다음 내 공에 연달아 터진 것. 피해를 곱하지 않고 덤 하나를 건다(랠리마다 한 번)
export const FUSE = { bolt: ['float', 'beat'], rainbow: ['float', 'color'], counter: ['riposte', 'float'], wall: ['riposte', 'color'], clash: ['color', 'beat'], drill: ['jab', 'beat'], wiper: ['shake', 'corner'], empty: ['shake', 'feint'], third: ['serve', 'chain'], stroke: ['chain', 'finish'] };
export const PLUS = { slow: 1.25, stiff: 0.55, counter: 1, wiper: 0.3, breath: 0.75, drill: 2, mid: 0.2, foot: 0.55, wide: 1.3, third: 2, reel: 3 }; // 굳은 상대의 공과 발, 흔들림에 더하는 배율 둘, 다음 랠리를 시작하는 자세, 가운데로만 오는 공 수와 그 폭의 비율, 빈집의 발, 맞불 다음 공의 판정

/** 응용기의 세기. 끼우기만 하면 듣는 넷(박자 서브, 흔들기, 이른 끝, 엇박)은 낮게, 공을 보고 맞춰 쳐야 하는 것은 높게 둔다. docs/career-design.md 19절
 *  back 강타를 되친 반격, drive 파란 공을 되친 반격, kill 강타가 오는 시간, runAt·still 흔들기의 거리와 못 흔들었을 때, early 이른 끝의 자리, chainAt 사슬로 치는 연속 정타 수, loose 그 전의 공, rush·rushIn 빨리빨리에서 내 공과 오는 공 */
export const HANDK = { float: 2.7, back: 30, drive: 24, kill: 0.9, color: 1.8, chain: 0.3, chainTop: 3, chainAt: 2, loose: 0.9, jab: 2.6, beat: 1.1, same: 0.5, rush: 0.82, rushIn: 0.985, serve: 2.6, runAt: 29, runK: 1.4, still: 0.6, feint: 3, early: 0.255 };

// 상대의 한 수. 이름 있는 상대 다섯만 갖는다(foes.js 의 move). 전조가 먼저 보이고, 받아내면 다음 내 공에 상대가 크게 흔들린다. docs/career-design.md 21절
// at 랠리의 몇째 공인가, hold 산사태 동안 상대가 덜 흔들리는 배율. 셋을 다 받아내면 자세와 상관없이 무너진다, n 같은 기술이 몇 번이면 읽히나, below 자세가 이 비율 밑일 때, every 몇 공마다, x 가운데에서 이만큼 벗어난 자리, foot 치고 난 뒤의 발, T 공이 오는 시간의 배율, hurt 받아냈을 때 내 공의 배율
export const MOVE = { third: { at: 3, T: 0.8, hurt: 1.6 }, breath: { n: 2, hurt: 1.6 }, flip: {}, edge: { below: 0.5, every: 3, x: 54, stay: 30, foot: 0.7, hurt: 1.6 }, slide: { below: 0.5, n: 3, T: [1.2, 1.1, 1], hold: 0.35, hurt: 1 } };
// 야외의 날씨. 정해진 때만 바뀌고, 바뀌기 한 점 전에 먼저 보이며, 나와 상대에게 똑같이 걸린다
// push 약한 바람과 센 바람이 공을 미는 거리, skid 젖은 칸에 튄 뒤의 시간, hurt 젖은 칸에 보낸 내 공, more 둘째 칸이 젖는 점수, slow 이보다 늦게 오는 공은 해에 가린다, swap 자리를 바꾸는 점수, cut 눈부신 상대에게 커트가 듣는 배율, open 지붕이 열리는 남은 템포
export const SKY = { push: [0, 8, 16], skid: 0.6, hurt: 1.25, more: 4, slow: 0.95, swap: 5, cut: 4, open: 2 };
/** 공이 날아온 정도 0~1. 튄 자리는 늘 0.66 이고, 젖은 칸에서 튄 공은 그 뒤가 빠르다 */
export const flown = (b) => { const t = Math.min(b.t, b.T); return !b.tb ? t / b.T : t < b.tb ? 0.66 * t / b.tb : 0.66 + 0.34 * (t - b.tb) / (b.T - b.tb); };
/** 공의 좌우 자리. 바람을 탄 공은 곧게 떠나서 휘어 들어온다 */
export const ballX = (b, k = flown(b)) => b.x0 + (b.x1 - b.x0) * k - (b.drift ?? 0) * k * (1 - k);

/** ease: 상대 공이 날아오는 시간의 배율(1.08 이면 8% 느리다). hands: 끼운 응용기(hands.js). plus: 합체기의 덤을 건다. 비어 있으면 원래 규칙 그대로다. gear: 쓴 탁구채의 효과(closet.js 의 GEAR). 비어 있으면 없다. base: 그냥 뗐을 때 나가는 타구(라켓마다 다르다). score: 이어 하기 */
export function createMatch({ base = 'wall', score = null, rival = 'sunja', seed = 1, techs = [], to = RIVALS[rival].to ?? 7, cap = RIVALS[rival].cap ?? 9, first = 'me', tune = null, hands = [], ease = 1, plus = true, gear = {} } = {}) {
  const R = { ...RIVALS[rival], ...(tune || {}) };
  const rnd = rngOf(seed), H = new Set(hands);
  const lanes = H.has('corner') ? [6, 50, 94] : LANES, pace = H.has('rush') ? { from: 0, rate: HANDK.rush, floor: 0.5 } : PACE, runAt = H.has('shake') ? HANDK.runAt : RUN, runK = H.has('shake') ? HANDK.runK : PACE.runK;
  const s = {
    rival, R, to, t: 0, phase: 'ready', timer: 0.6, score: { me: 0, opp: 0 }, points: 0, server: first,
    heroX: 50, heroV: 0, held: false, lane: 1,
    oppX: 50, oppTo: 50, poise: R.poise, chance: false,
    ball: null, streak: 0, best: 0, shots: 0, myHits: 0, rallyHits: [], slow: 1, accelFrom: 0, seqI: 0, side: 1,
    toss: 0, over: false, winner: null, cause: null, sigLost: 0, cuts: 0, events: [], techs: new Set(techs),
    next: null, taps: 0, hist: [], last: null, prev: null, soft: false, mine: [], fired: [], fused: new Set(), bind: {}, lid: !!gear.lid,
    oppN: 0, same: [], edgeN: 0, slide: 0, slid: false, sky: null,
  };
  if (score) { s.score = { me: score[0], opp: score[1] }; s.points = score[0] + score[1]; }
  const emit = (type, o = {}) => s.events.push({ type, t: s.t, ...o });
  const fast = (p) => Math.max(p.floor, p.rate ** Math.max(0, Math.floor((s.shots - s.accelFrom - p.from) / 2))), accel = () => fast(PACE) * (H.has('rush') ? HANDK.rushIn : 1);

  /** 날씨. 공 순서와 다른 난수를 써서, 날씨가 없는 판의 순서는 그대로다. 서브가 바뀌는 두 점마다 바람이 바뀐다 */
  const air = rngOf(seed ^ 0x5bd1e995), wind = () => ({ dir: air() < 0.5 ? -1 : 1, force: air() < 0.5 ? 1 : 2 });
  function weather() {
    const w = s.sky, top = Math.max(s.score.me, s.score.opp), turn = s.points % 2 === 0;
    if (!w) {
      if (R.sky === 'wind') s.sky = { kind: 'wind', ...wind(), force: 1, next: null }; else if (R.sky === 'rain') { const a = Math.floor(air() * 3), b = (a + 1 + Math.floor(air() * 2)) % 3; s.sky = { kind: 'rain', all: [a, b], wet: [a], next: null }; } else if (R.sky === 'sun') s.sky = { kind: 'sun', side: 'me', next: null }; else if (R.sky === 'roof' && s.open) { s.sky = { kind: 'roof', ...wind(), force: 1, side: 'opp', next: null }; }
      if (!s.sky || s.sky.kind !== 'rain') return;
    }
    const k = s.sky, was = JSON.stringify([k.dir, k.force, k.wet?.length, k.side]);
    if (k.kind === 'rain') { k.wet = k.all.slice(0, top >= SKY.more ? 2 : 1); k.next = top === SKY.more - 1 ? k.all[1] : null; } else if (k.kind === 'sun') { k.side = top >= SKY.swap ? 'opp' : 'me'; k.next = top === SKY.swap - 1 ? 'opp' : null; } else if (turn) { if (k.next) { const { side, ...n } = k.next; Object.assign(k, n); if (side) k.side = side; } k.next = null; } else { k.next = wind(); if (k.dir === k.next.dir && k.force === k.next.force) k.next.dir = -k.dir; if (k.kind === 'roof') k.next.side = k.side === 'me' ? 'opp' : 'me'; }
    if (was !== JSON.stringify([k.dir, k.force, k.wet?.length, k.side])) emit('weather', { kind: k.kind }); else if (k.next != null) emit('omen', { kind: k.kind });
  }
  const push = () => (s.sky?.dir ?? 0) * SKY.push[s.sky?.force ?? 0];
  /** 날씨를 태운다: 바람이 밀고, 젖은 칸에서 미끄러진다. 치는 순간의 공에 한 번 */
  function fly(b) {
    const w = s.sky; if (!w) return b; const p = push(); if (p && b.kind !== 'jam') { const x = b.from === 'me' ? clamp(b.x1 + p, 8, 92) : clamp(b.x1 + p, -4, 104); b.drift = (x - b.x1) * 1.6; b.x1 = x; }
    if (w.wet) { const x = ballX(b, 0.66), l = x < 33.3 ? 0 : x > 66.7 ? 2 : 1; if (w.wet.includes(l)) { b.wet = true; b.T0 = b.T; b.tb = b.T * 0.66; b.T = b.tb + b.T * 0.34 * SKY.skid; } }
    return b;
  }

  /** 한 점만 더 주면 지는 때인가 */
  const edge = () => { const o = s.score.opp + 1; return (o >= to && o - s.score.me >= 2) || o >= cap; };
  function point(who, cause) {
    s.score[who] += 1; s.points += 1; s.cause = { who, ...cause };
    s.rallyHits.push(s.myHits);
    if (who === 'opp') { if (s.ball?.from === 'opp' && s.ball.tag === (R.tech ?? R.sig)) s.sigLost += 1; }
    s.streak = 0; s.phase = 'point'; s.timer = 1.5;
    const a = s.score.me, b = s.score.opp, hi = Math.max(a, b);
    if ((hi >= to && Math.abs(a - b) >= 2) || hi >= cap) { s.over = true; s.winner = a > b ? 'me' : 'opp'; }
    emit('point', { who, cause: s.cause, over: s.over });
  }

  function nextRally() {
    s.server = R.serve ? 'me' : Math.floor(s.points / 2) % 2 === 0 ? first : (first === 'me' ? 'opp' : 'me');
    s.shots = 0; s.myHits = 0; s.accelFrom = 0; s.slow = 1; s.poise = R.poise; s.chance = false; s.ball = null; s.toss = 0;
    s.oppTo = 50; s.phase = R.wall && !R.serve || s.server === 'opp' ? 'oppServe' : 'myServe'; s.timer = s.phase === 'oppServe' ? 0.75 : 5;
    // 철벽, 송곳, 역습은 쓸 때까지, 무지개는 다음 랠리 첫머리까지 남는다
    s.next = null; s.last = null; s.prev = null; s.mine = []; s.soft = false; s.fired = []; s.fused.clear(); if (s.bind.breath) s.poise *= PLUS.breath; s.bind = { guard: s.bind.guard, mid: s.bind.mid, reel: s.bind.reel }; s.taps = 0; s.oppN = 0; s.same = []; s.edgeN = 0; s.slide = 0; s.slid = false; if (R.sky) weather(); if (s.phase === 'oppServe') plan();
    emit('ready', { server: s.server });
  }

  // 다음에 칠 공을 미리 정한다. 발 구르기 전조와 '읽기'가 이것을 본다
  function plan() {
    const kind = R.seq[s.seqI++ % R.seq.length];
    // 좌우를 오가되 세 번에 한 번은 같은 쪽을 다시 노린다
    if (rnd() < (R.flip ?? 0.68)) s.side = -s.side;
    s.next = { kind, x: 50 + s.side * R.balls[kind].wide * (0.55 + 0.45 * rnd()), taps: { drive: 1, cut: 3 }[kind] ?? 2 };
    s.taps = 0; if (R.move) ploy();
  }
  /** 이번에 한 수를 쓰나. 내 공이 떠나는 순간에 정해지고 그때부터 전조가 보인다. 가는 자리도 이때 못 박으니 미리 가면 받는다 */
  function ploy() {
    const M = MOVE[R.move], low = s.poise < R.poise * M.below, far = s.heroX > 50 ? -1 : 1;
    if (R.move === 'third' && s.oppN + 1 === M.at) { s.next.move = 'third'; s.next.x = 50 + far * 38; emit('ploy', { id: 'third', x: s.next.x }); }
    if (R.move === 'edge' && low && s.edgeN++ % M.every === 0) { s.next.move = 'edge'; s.next.x = 50 + far * M.x; emit('ploy', { id: 'edge', x: s.next.x }); }
    if (R.move === 'slide') { if (low && !s.slid) { s.slid = true; s.slide = M.n; s.next.taps = 3; emit('ploy', { id: 'slide' }); } if (s.slide > 0) { s.next.move = 'slide'; s.next.kind = 'jam'; } }
  }
  const tap = (t) => { if ((R.rule === 'tempo' && !R.noTap || s.next?.move === 'slide' && s.slide === MOVE.slide.n) && s.next && s.taps < s.next.taps && t >= 0.06 + s.taps * 0.14) { s.taps += 1; emit('tap', { n: s.taps }); } };
  /** 후보가 짚은 방향: 최근 다섯 공에서 가장 잦은 쪽, 같으면 나중에 친 쪽. 기록이 없으면 가운데 */
  s.predict = () => { const n = [0, 0, 0]; for (const l of s.hist) n[l] += 1; const top = Math.max(...n); return top ? s.hist.findLast((l) => n[l] === top) : 1; };

  /** 거울이 돌려줄 내 공. 진심이면 한 공 앞의 것 */
  const echo = () => (R.lag && s.prev ? s.prev : s.last);
  /** '읽기' 기술이 보여 주는 다음 공 자리. 내 공이 나쁘면(강타·역습·몸쪽) 읽을 수 없다 */
  s.peek = () => {
    const b = s.ball; if (s.phase !== 'out' || !s.next || b.read || b.grade === 2 || s.next.kind === 'jam') return null;
    const e = echo(); return (R.rule === 'mirror' && e.lane !== 1 ? 50 + (e.lane - 1) * (R.move === 'flip' ? -1 : 1) * R.balls[e.shot === 'wall' ? 'push' : e.shot].wide : s.next.x) + push();
  };

  // 상대가 친다. x 는 타구선에서의 공 위치
  function oppShot({ kill = false, read = false } = {}) {
    if (!s.next) plan();
    let { kind, x, move = null } = s.next, { T } = R.balls[kind] ?? { T: 0.9 }, tag = kind; s.oppN += 1;
    if (s.chance) { kind = tag = 'chance'; move = null; T = 1.2; x = 50 + (s.oppX - 50) * 0.3; } else if (kill || read) { move = null;
      kind = 'kill'; tag = read ? 'read' : R.sig; T = R.balls[R.sig].T * (read ? 0.95 : 0.8) * (H.has('riposte') ? HANDK.kill : 1); x = s.heroX > 50 ? 12 : 88; if (s.ball?.counted) move = 'breath';
    } else if (move === 'third') { kind = 'kill'; tag = R.sig; T = R.balls[R.sig].T * MOVE.third.T * (H.has('riposte') ? HANDK.kill : 1);
    } else if (move === 'slide') { tag = 'jab'; x = clamp(s.heroX, 14, 86); T *= MOVE.slide.T[MOVE.slide.n - s.slide]; s.slide -= 1; if (s.slide) move = 'slid';
    } else if (kind === 'jam') { tag = 'jab'; x = clamp(s.heroX, 14, 86); } else if (R.rule === 'mirror' && s.last) {
      const e = echo(); kind = tag = e.shot === 'wall' ? 'push' : e.shot; T = R.balls[kind].T;
      if (e.lane !== 1) { x = 50 + (e.lane - 1) * (R.move === 'flip' ? -1 : 1) * R.balls[kind].wide; if (R.move === 'flip') move = 'flip'; }
    }
    const veil = R.rule === 'tempo' && (kind === 'cut' || kind === 'drive');
    if (R.rule === 'mirror' && !s.chance) T *= 0.965 ** (R.poise - s.poise);
    if (s.soft && !s.chance) T *= 1.2;
    if (s.bind.dizzy && !s.chance) T *= s.bind.dizzy; s.bind.dizzy = 0;
    if (s.bind.slow && !s.chance) T *= PLUS.slow; if (s.bind.mid > 0 && !s.chance) { x = 50 + (x - 50) * PLUS.mid; T *= PLUS.slow; s.bind.mid -= 1; } s.bind.slow = false;
    s.soft = false; s.next = null;
    const floated = s.slow > 1 && !s.chance;
    T *= s.slow * (s.chance ? 1 : accel()); s.slow = 1;
    T *= ease; // 공 빠르기 설정. 판정 폭은 원래 빠르기로 잰다
    T = Math.max(T, (Math.abs(x - s.heroX) - REACH) / (HERO_SPEED * 0.7)); // 받을 수 없는 공은 없다
    s.shots += 1;
    s.ball = fly({ from: 'opp', kind, tag, veil, floated, x0: s.oppX, x1: x, t: 0, T, bounced: false, ...(move ? { move } : {}) }); if (s.sky && !s.chance) s.ball.T = Math.max(s.ball.T, (Math.abs(s.ball.x1 - s.heroX) - REACH) / (HERO_SPEED * 0.7)); x = s.ball.x1;
    if (T >= SKY.slow && s.sky?.side === 'me') s.ball.glare = true;
    s.oppTo = 50 + (s.oppX - 50) * 0.15; if (move === 'edge') s.oppTo = 50 + Math.sign(x - 50) * MOVE.edge.stay;
    s.phase = 'in';
    emit('oppHit', { kind, x, veil, ...(move ? { move } : {}) });
  }

  function heroShot(shot, gi, land, x0, floated = false) {
    const S = SHOTS[shot], met = s.ball?.from === 'opp' ? s.ball.move : null;
    s.shots += 1; s.myHits += 1;
    const T = S.fly[gi] * fast(pace) * (gear.fly ?? 1);
    s.ball = fly({ from: 'me', kind: shot, grade: gi, floated, x0, x1: land, t: 0, T, bounced: false }); land = s.ball.x1;
    if (met && gi < 2 && MOVE[met]?.hurt) { s.ball.broke = met; if (met === 'edge') s.ball.foot = MOVE.edge.foot; emit('broke', { id: met }); } // 한 수를 받아냈다
    if (shot === 'cut' && s.sky?.side === 'opp') s.ball.dazzle = true;
    if (R.move === 'breath' && x0 != null && s.last) { if (s.same.length >= MOVE.breath.n && s.same.every((k) => k === shot)) { s.ball.read = s.ball.counted = true; s.same = []; } else s.same = [...s.same, shot].slice(-MOVE.breath.n); } // 숨 세기: 같은 기술 셋째는 읽힌다. 서브는 안 센다
    if (H.has('beat') && s.last) s.ball.alt = s.last.shot !== shot;
    if (H.has('feint')) { const [a, b] = s.mine.slice(-2); s.mine.push(s.lane); if (b != null && a === b) { if (s.lane === a) s.ball.read = true; else s.ball.feint = true; } }
    s.oppTo = land; s.phase = 'out'; s.prev = s.last; s.last = { shot, lane: s.lane };
    if (!R.wall || s.techs.has('read')) plan();
    if (R.rule === 'data' && x0 != null && s.ball && s.shots > 1) {
      const p = s.predict(), off = shot === 'wall' && s.streak >= 5; // 벽 연속 5부터는 노트에 없는 공
      s.hist.push(s.lane); if (s.hist.length > (R.histN ?? 5)) s.hist.shift();
      if (!off) { s.ball.lure = LANES[p]; s.ball.read ||= p === s.lane && !s.ball.feint; s.ball.dist = Math.abs(land - LANES[p]); }
      emit('guess', { lane: p, hit: s.ball.read, off });
    }
  }

  // fromX: 튕기기 시작한 자리. 튕기는 손놀림에 민구가 딸려가 공을 놓치지 않게, 공에 더 가까운 쪽을 쓴다
  function swing(tech, fromX) {
    const shot = tech !== 'wall' && s.techs.has(tech) ? tech : base;
    const b = s.ball, off = b.t - b.T, S = SHOTS[shot];
    if (off < -STOP_BEFORE) { emit('stop'); return; }
    if (fromX != null && b.kind !== 'jam' && Math.abs(b.x1 - fromX) < Math.abs(b.x1 - s.heroX)) s.heroX = fromX;
    const d = b.x1 - s.heroX, late = Math.abs(off);
    const mu = matchOf(shot, b.kind);
    const wk = clamp((b.T0 ?? b.T) / ease / 0.9, 0.72, 1.12); // 빠른 공일수록 판정이 좁다
    const narrow = (mu === 'weak' && H.has('color') ? 0.65 : MATCH[mu].win) * (H.has('corner') && s.lane !== 1 ? 0.97 : 1) * (s.bind.wide ? PLUS.wide : 1); s.bind.wide = false;
    let gi = S.win.findIndex((w) => late <= w * wk * narrow + 1e-9);
    if (Math.abs(d) > REACH) { emit('whiff', { shot }); return point('opp', { why: 'reach', v: Math.abs(d) - REACH }); }
    if (gi < 0 && s.bind.guard && off > -0.2) { s.bind.guard = false; gi = 2; b.saved = true; emit('guard'); } // 철벽: 한 번은 헛쳐도 넘어간다
    if (gi < 0 && s.lid && off > -0.2 && edge()) { s.lid = false; gi = 2; emit('guard', { gear: true }); } // 냄비 뚜껑: 한 점이면 질 때, 한 판에 한 번. 겨우 넘긴 공이라 강타가 돌아온다
    if (gi < 0) { emit('whiff', { shot }); return point('opp', { why: off < 0 ? 'early' : 'late', v: Math.round(late * 1000) }); }
    if (s.chance && gi <= (H.has('finish') && !s.bind.free ? 0 : 1)) {
      emit('hit', { shot, grade: gi, off, finish: true, x: b.x1, tag: b.tag });
      s.ball = { from: 'me', kind: 'finish', grade: gi, x0: b.x1, x1: lanes[s.lane], t: 0, T: 0.34, bounced: false };
      s.shots += 1; s.myHits += 1; s.phase = 'finish'; return;
    }
    if (s.chance) { s.chance = false; s.poise = s.bind.breath ? 1 : R.poise * 0.4; }
    const jam = b.kind === 'jam' && Math.abs(d) < JAM; // 몸에 붙은 공은 제대로 못 친다
    if (jam) { gi = 2; s.poise = Math.min(R.poise, s.poise + 25); emit('jammed'); }
    const land = lanes[s.lane];
    s.streak = gi === 0 ? s.streak + 1 : gi === 1 && H.has('chain') ? s.streak : 0; s.best = Math.max(s.best, s.streak);
    if (shot === 'cut' && mu !== 'weak') { s.slow = 1.35; s.accelFrom = s.shots; s.cuts += 1; }
    emit('hit', { shot, grade: gi, off, streak: s.streak, x: b.x1, land, mu, tag: b.tag });
    heroShot(shot, gi, land, b.x1, b.floated && shot !== 'cut');
    if (b.saved) s.ball.saved = true; s.ball.mu = mu; s.ball.lane = s.lane; if (H.has('riposte') && gi === 0) s.ball.back = b.kind === 'kill' ? HANDK.back : b.kind === 'drive' ? HANDK.drive : 0;
  }

  /** 내 공이 떠나는 순간, 이 공에 터지는 응용기를 모두 적고 합체기를 찾는다 */
  function weave(b) {
    if (!H.size) return; const was = s.fired; s.fired = []; if (s.bind.stiff) { b.foot = (b.foot ?? 1) * PLUS.stiff; s.bind.stiff = false; } if (s.bind.keep && b.alt === false) b.alt = null; if (b.grade === 2 || b.read) return; const clean = b.grade === 0;
    if (plus && clean && was.includes('serve') && H.has('chain')) s.streak += PLUS.third; // 3구 공격: 서브 정타가 둘로 세어진다
    const on = { riposte: b.back, serve: b.serve && clean, feint: b.feint, jab: !R.wall && b.dist <= 24, float: b.floated, color: b.mu === 'strong', beat: b.alt, chain: clean && s.streak >= HANDK.chainAt, corner: clean && b.lane != null && b.lane !== 1, shake: !H.has('jab') && b.dist >= runAt && !(b.kind === 'cut' && H.has('float')) };
    s.fired = b.fired = Object.keys(on).filter((id) => on[id] && H.has(id));
    const all = Object.keys(FUSE).filter((k) => FUSE[k].every((id) => H.has(id) && (b.fired.includes(id) || was.includes(id))) && FUSE[k].some((id) => b.fired.includes(id)));
    b.fuse = clean ? all.find((k) => !s.fused.has(k)) : null; if (!b.fuse) return; b.plus = plus; s.fused.add(b.fuse); // 정타로 맺어야 하고, 한 랠리에 하나씩 한 번
    if (!b.plus || R.rule === 'mirror') return;
    if (b.fuse === 'empty') b.foot = (b.foot ?? 1) * PLUS.foot; if (b.fuse === 'clash') s.bind.keep = s.bind.wide = true; if (b.fuse === 'wall') s.bind.guard = true;
  }
  const tellHands = (b) => { if (b.fired?.length) emit('burst', { ids: b.fired }); if (b.fuse) emit('fuse', { id: b.fuse, plus: !!b.plus }); };
  /** 이른 끝으로 찬스가 왔다. 정타 사슬이 살아 있으면 일필휘지 */
  function ripe() { if (s.poise > 0) emit('hand', { id: 'finish' }); if (!H.has('finish')) return; emit('burst', { ids: ['finish'] }); if (s.fired.includes('chain') && !s.fused.has('stroke')) { s.fused.add('stroke'); s.bind.free = plus; emit('fuse', { id: 'stroke', plus }); } }

  /** 응용기가 이 공에 붙이는 배율. 곱은 3배까지 */
  function handK(b, run) {
    if (!H.size) return 1; let k = 1; const on = (id, x) => { if (!H.has(id)) return; k *= x; if (x > 1 && !b.hand) b.hand = id; };
    if (b.back) b.hand = 'riposte'; if (b.serve && b.grade === 0) on('serve', HANDK.serve); if (b.feint) on('feint', HANDK.feint); if (b.jabbed) on('jab', HANDK.jab);
    if (b.floated) on('float', HANDK.float / 1.8); if (b.mu === 'strong') on('color', HANDK.color / 1.5); if (b.alt != null) on('beat', b.alt ? HANDK.beat : HANDK.same);
    if (s.streak >= HANDK.chainAt) on('chain', Math.min(HANDK.chainTop, 1 + HANDK.chain * s.streak) / Math.min(2, 1 + 0.1 * s.streak)); else on('chain', HANDK.loose); if (!run) on('shake', HANDK.still);
    return Math.min(3, k);
  }
  // 내 공이 상대에게 닿았다
  function arrive() {
    const b = s.ball, dist = b.dist, early = H.has('finish') ? (R.rule === 'mirror' ? Math.max(1, R.poise * HANDK.early) : R.poise * HANDK.early) : 0;
    if (!R.wall && dist > REACH + R.speed * (b.foot ?? 1) * b.T) { tellHands(b); return point('me', { why: 'noTouch' }); }
    s.oppX = clamp(b.x1, 6, 94);
    if (R.wall) { tellHands(b); if (R.serve) { s.phase = 'ready'; s.timer = 0.4; s.ball = null; return; } if (R.gift && s.shots >= R.gift) s.chance = true; return oppShot(); }
    if (R.rule === 'mirror') {
      handK(b, true); const own = b.hand && b.grade === 0 && !['color', 'beat'].includes(b.hand) ? 1 : 0, more = b.plus ? 1 : 0; // 제노에게는 피해 대신 템포로 먹힌다. 합체기의 덤도 템포 한 칸이다
      const gain = b.serve ? own : b.grade === 2 || b.read ? -1 : Math.max(0, (b.grade === 0 ? 1 : 0) + (b.mu === 'strong' ? 1 : 0) + own + more + (b.broke ? 1 : 0) + (b.dazzle && b.grade === 0 ? 1 : 0)); if (own && gain > 0) emit('hand', { id: b.hand });
      tellHands(b); s.poise = clamp(s.poise - gain, 0, R.poise); if (gain) emit('tempo', { v: R.poise - s.poise, gain });
      if (s.poise <= early) { s.chance = true; emit('chance'); ripe(); }
      if (R.sky === 'roof' && !s.open && s.poise <= SKY.open) { s.open = true; emit('roof'); weather(); }
      return oppShot({ kill: b.grade === 2 || !!b.read });
    }
    if (b.read) { s.poise = Math.min(R.poise, s.poise + 25); emit('read'); return oppShot({ read: true }); }
    if (b.grade === 2) { const g = b.saved || s.bind.guard; if (g && !b.saved) { s.bind.guard = false; emit('guard'); } return oppShot({ kill: !g }); }
    if (b.serve && b.grade === 0 && gear.serve) { s.bind.dizzy = gear.serve; emit('dizzy'); } // 비행접시
    if (b.grade < 2 && H.has('jab') && dist <= 24) b.jabbed = true;
    if (b.grade === 0 && dist <= 14 && s.techs.has('jab')) { s.soft = true; emit('jab'); }
    const dmg = (b.kind === 'cut' && H.has('float') ? 0 : SHOTS[b.kind]?.dmg[b.grade] ?? 0) * MATCH[b.mu ?? 'even'].dmg * (b.grade === 1 ? gear.soft ?? 1 : 1);
    const k = Math.min(1.7, 1 + dist / 60) * Math.min(2, 1 + 0.1 * s.streak) * (b.floated ? 1.8 : 1) * (b.broke ? MOVE[b.broke].hurt : 1) * (b.wet ? SKY.hurt : 1) * (b.dazzle ? SKY.cut : 1); // 커트로 띄운 공을 치면 크게 무너진다
    const reel = s.bind.reel > 0 && dmg > 0, lift = b.plus ? b.fuse : reel ? 'counter' : null, run = dmg > 0 && (lift === 'counter' || dist >= runAt && !H.has('jab')), hurt = dmg * k * handK(b, run) + (b.back ?? 0);
    s.poise = Math.max(0, s.poise - hurt * (s.slide > 0 ? MOVE.slide.hold : 1) * (run ? runK + (PLUS[lift === 'wiper' || lift === 'counter' ? lift : ''] ?? 0) : 1)); if (lift === 'bolt') s.bind.slow = s.bind.stiff = true; if (b.plus && lift === 'counter') s.bind.reel = PLUS.reel; else if (reel) s.bind.reel -= 1; if (lift === 'drill') s.bind.mid = PLUS.drill; if (lift === 'rainbow') s.bind.breath = true;
    if (b.broke === 'slide') s.poise = 0;
    emit('poise', { v: s.poise, dmg: hurt, run }); if (b.hand && hurt > 0) emit('hand', { id: b.hand }); tellHands(b);
    if (s.poise <= early) { s.chance = true; emit('chance'); ripe(); } else if (!s.bind.breath) s.poise = Math.min(R.poise, s.poise + R.regen * (run ? PACE.runRegen : 1));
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
    const lure = s.phase === 'out' && s.ball.lure != null && s.ball.t < 0.2, sp = (lure ? 420 : R.speed * (s.ball?.foot ?? 1)) * DT;
    const ob = clamp((lure ? s.ball.lure : s.oppTo) - s.oppX, -sp, sp);
    if (s.phase !== 'point' && !R.wall) s.oppX += ob;

    if (s.phase === 'ready') { if ((s.timer -= DT) <= 0) nextRally(); return; }
    if (s.phase === 'point') { if ((s.timer -= DT) <= 0 && !s.over) nextRally(); return; }
    if (s.phase === 'oppServe') { tap(0.65 - s.timer); if ((s.timer -= DT) <= 0) oppShot(); return; }
    if (s.phase === 'myServe') {
      s.timer -= DT;
      const tossing = input.held || s.toss > 0 || s.timer <= 0;
      if (tossing) s.toss += DT;
      const off = Math.abs(s.toss - 0.55);
      const auto = s.timer <= -0.8;
      if (input.release || auto) {
        const gi = auto ? 1 : off <= 0.06 ? 0 : off <= 0.2 ? 1 : -1, late_ = gi === 1 && H.has('serve') ? 2 : gi;
        if (gi >= 0) { emit('serve', { grade: gi }); s.streak = gi === 0 ? 1 : 0; heroShot('wall', late_, lanes[s.lane], s.heroX); s.ball.serve = true; s.ball.dist = Math.abs(s.ball.x1 - s.oppX); weave(s.ball); } else { s.toss = 0; emit('retoss'); }
      } else if (s.toss > 1.1) s.toss = 0;
      return;
    }
    const b = s.ball; b.t += DT;
    if (!b.bounced && b.t >= (b.tb ?? b.T * 0.66)) { b.bounced = true; emit('bounce', { x: ballX(b, 0.66), from: b.from, ...(b.wet ? { wet: true } : {}) }); }
    if (s.phase === 'in') {
      if (input.release) { swing(input.release, input.fromX); if (s.phase === 'out') { s.ball.dist ??= Math.abs(s.ball.x1 - s.oppX); weave(s.ball); } return; }
      if (b.t > b.T + 0.2) point('opp', { why: Math.abs(b.x1 - s.heroX) > REACH ? 'reach' : 'none', v: Math.max(0, Math.abs(b.x1 - s.heroX) - REACH) });
    } else if (s.phase === 'out') { tap(b.t); if (b.t >= b.T) arrive(); } else if (s.phase === 'finish' && b.t >= b.T) point('me', { why: 'finish' });
  };
  s.drain = () => { const e = s.events; s.events = []; return e; };
  if (R.sky) weather(); // 첫 서브 전에 하늘부터 보인다
  return s;
}
