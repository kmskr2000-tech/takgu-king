// 오래 붙잡아 두는 요소: 선수 도감 · 업적 · 주간 도전 · 연승 도전 기록.
// 시즌 저장과 별도 키 — '새로 시작'해도 남고, '저장 데이터 삭제'로만 지워진다. DOM 무관 순수 로직.
import { LEAGUES, createRng } from '../core/index.js?v=1798081663';
import { PLAYER_NAMES, RIVALS } from './season.js?v=1798081663';

export const COLLECTION_KEY = 'tabgu-king-collection-v1';
export const FOES = Object.freeze(LEAGUES.flatMap((league) => [
  ...PLAYER_NAMES[league].map((name) => ({ id: `${league}:${name}`, name, league, rival: false })),
  { id: `${league}:${RIVALS[league].name}`, name: RIVALS[league].name, league, rival: true },
]));
const FOE_IDS = new Set(FOES.map((f) => f.id));

// ---- 주간 도전: 매주 월요일(기기 날짜)에 바뀌는 목표 3개 ----
export const WEEKLY_REWARD = 2;
export const WEEKLY_ALL_BONUS = 2; // 3개를 모두 받으면 추가
/** mode: sum = 경기마다 더함 / max = 한 경기 최고값 */
export const WEEKLY_GOALS = Object.freeze([
  { id: 'wins', label: '경기 승리', goal: 8, unit: '승', mode: 'sum' },
  { id: 'perfect', label: 'PERFECT 치기', goal: 80, unit: '번', mode: 'sum' },
  { id: 'counters', label: '상성 카운터 성공', goal: 60, unit: '번', mode: 'sum' },
  { id: 'specials', label: '필살기 쓰기', goal: 6, unit: '번', mode: 'sum' },
  { id: 'rally', label: '한 랠리 길게 잇기', goal: 14, unit: '회', mode: 'max' },
  { id: 'bigwin', label: '7점 차 이상으로 이기기', goal: 3, unit: '승', mode: 'sum' },
  { id: 'survival', label: '연승 도전에서 연승', goal: 4, unit: '연승', mode: 'max' },
]);
const pad = (n) => String(n).padStart(2, '0');
/** 이번 주 월요일 날짜(YYYY-MM-DD) */
export function weekKey(d = new Date()) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(m.getDate())}`;
}
/** 그 주의 목표 3개 (같은 주면 항상 같다) */
export function weeklyGoals(key) {
  const rng = createRng([...key].reduce((x, ch) => (Math.imul(x, 31) + ch.charCodeAt(0)) >>> 0, 7));
  const pool = [...WEEKLY_GOALS];
  return [0, 1, 2].map(() => pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
}

// ---- 업적 ----
// value(ctx) 가 goal 이상이면 달성. ctx = { state, rec(개인 기록), col(이 파일의 기록) }
const met = (c) => Object.keys(c.col.foes).length;
const beaten = (c) => Object.values(c.col.foes).filter((f) => f.w > 0).length;
const trophy = (lg) => (c) => (c.state?.trophies?.[lg] ?? 0);
const ach = (id, icon, label, desc, goal, reward, value) => Object.freeze({ id, icon, label, desc, goal, reward, value });
export const ACHIEVEMENTS = Object.freeze([
  ach('win1', '🏓', '첫 승리', '경기에서 처음 이기기', 1, 1, (c) => c.rec.wins),
  ach('win30', '🏓', '동네 고수', '통산 30승', 30, 2, (c) => c.rec.wins),
  ach('win100', '🏓', '백전노장', '통산 100승', 100, 4, (c) => c.rec.wins),
  ach('match50', '👟', '다시, 또 다시', '승패와 상관없이 50경기', 50, 2, (c) => c.rec.matches),
  ach('perf200', '✨', '정확한 손', 'PERFECT 누적 200번', 200, 2, (c) => c.rec.totalPerfect),
  ach('perf1000', '✨', '벽치기의 달인', 'PERFECT 누적 1,000번', 1000, 4, (c) => c.rec.totalPerfect),
  ach('rally12', '🔁', '끈질긴 사람', '랠리 12회 잇기', 12, 1, (c) => c.rec.bestRally),
  ach('rally25', '🔁', '움직이는 벽', '랠리 25회 잇기', 25, 3, (c) => c.rec.bestRally),
  ach('counter15', '🎯', '공을 읽는 눈', '한 경기 카운터 15번', 15, 2, (c) => c.rec.bestCounters),
  ach('special3', '⚡', '필살의 순간', '한 경기 필살기 3번', 3, 2, (c) => c.rec.bestSpecials),
  ach('perfect0', '🛡️', '완봉승', '11점 경기에서 한 점도 주지 않고 이기기', 1, 3, (c) => c.col.shutouts),
  ach('deuce', '💦', '피 말리는 승부', '듀스 끝에 이기기', 1, 1, (c) => c.col.deuceWins),
  ach('meet10', '📖', '넓어지는 인맥', '서로 다른 상대 10명 만나기', 10, 1, met),
  ach('beat20', '📖', '도장 깨기', '서로 다른 상대 20명 이기기', 20, 3, beaten),
  ach('beatAll', '📖', '모두의 라이벌', `상대 ${FOES.length}명 모두 이기기`, FOES.length, 8, beaten),
  ach('streak5', '🔥', '달아오른 라켓', '연승 도전 5연승', 5, 2, (c) => c.col.bestStreak),
  ach('streak10', '🔥', '멈추지 않는 벽', '연승 도전 10연승', 10, 4, (c) => c.col.bestStreak),
  ach('streak15', '🔥', '전설의 밤', '연승 도전 15연승', 15, 6, (c) => c.col.bestStreak),
  ach('tAmateur', '🏆', '벽 밖으로', '아마추어 리그 우승', 1, 2, trophy('amateur')),
  ach('tThird', '🏆', '빠른 놈, 느린 놈', '3부 리그 우승', 1, 2, trophy('third')),
  ach('tSecond', '🏆', '멈춘 사람을 깨우다', '2부 리그 우승', 1, 3, trophy('second')),
  ach('tFirst', '🏆', '2등들의 리그', '1부 리그 우승', 1, 3, trophy('first')),
  ach('tWorld', '👑', '탁구왕', '세계대회 우승', 1, 5, trophy('world')),
  ach('cup', '🥇', '컵 수집가', '월간 컵 우승', 1, 2, (c) => c.state?.rogue?.cupTrophies ?? 0),
]);

// ---- 연승 도전: 한 번 지면 끝나는 5점 단판. 아마추어부터 세계까지 리그마다 3명씩, 15연승 뒤에는 한 단계 강해져 반복 ----
export const SURVIVAL_WIN_SCORE = 5;
const TIERS = ['low', 'high', 'rival'];
export function survivalFoe(n, seed) {
  const lap = Math.floor(n / 15); const i = n % 15;
  const league = LEAGUES[Math.floor(i / 3)]; const tier = TIERS[i % 3];
  if (tier === 'rival') return { name: RIVALS[league].name, league, tier, style: RIVALS[league].style, rival: true, cycle: 1 + lap };
  const names = PLAYER_NAMES[league]; const rng = createRng((seed ^ Math.imul(Math.floor(n / 3) + 1, 2654435761)) >>> 0);
  const a = Math.floor(rng.next() * names.length); const b = (a + 1 + Math.floor(rng.next() * (names.length - 1))) % names.length;
  return { name: names[tier === 'low' ? a : b], league, tier, style: 'balanced', rival: false, cycle: 1 + lap };
}

// ---- 저장 ----
const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
function sanitize(raw) {
  const r = obj(raw); const w = obj(r.weekly);
  const foes = {};
  for (const [id, f] of Object.entries(obj(r.foes))) if (FOE_IDS.has(id)) foes[id] = { w: num(f?.w), l: num(f?.l) };
  const s = r.survival && Number.isInteger(r.survival.n) && r.survival.n >= 0 ? { n: r.survival.n, seed: num(r.survival.seed) } : null;
  return {
    foes, claimed: { ...obj(r.claimed) }, bestStreak: num(r.bestStreak), shutouts: num(r.shutouts), deuceWins: num(r.deuceWins), survival: s,
    weekly: { key: typeof w.key === 'string' ? w.key : '', prog: { ...obj(w.prog) }, claimed: { ...obj(w.claimed) } },
  };
}

export function createCollection(storage = globalThis.localStorage, { now = () => new Date() } = {}) {
  const load = () => {
    let c; try { c = sanitize(JSON.parse(storage?.getItem(COLLECTION_KEY) ?? 'null')); } catch { c = sanitize(null); }
    const key = weekKey(now());
    if (key > c.weekly.key) c.weekly = { key, prog: {}, claimed: {} }; // 기기 날짜를 과거로 돌려도 이미 받은 주로 되돌아가지 않는다
    return c;
  };
  const save = (c) => { try { storage?.setItem(COLLECTION_KEY, JSON.stringify(c)); return true; } catch { return false; } };
  const bump = (c, id, v) => {
    const g = WEEKLY_GOALS.find((x) => x.id === id); const cur = num(c.weekly.prog[id]);
    c.weekly.prog[id] = g.mode === 'max' ? Math.max(cur, v) : cur + v;
  };
  return {
    load,
    clear() { try { storage?.removeItem(COLLECTION_KEY); } catch { /* 무시 */ } },
    /** 끝난 경기 하나를 반영. league 가 없는 상대(훈련)는 도감에 넣지 않는다 */
    recordMatch({ opp, league, won, score, summary = null }) {
      const c = load(); const id = `${league}:${opp.name}`;
      if (FOE_IDS.has(id)) { const f = (c.foes[id] ??= { w: 0, l: 0 }); if (won) f.w += 1; else f.l += 1; }
      if (won) {
        bump(c, 'wins', 1);
        if (score.me - score.opp >= 7) bump(c, 'bigwin', 1);
        if (score.opp === 0 && score.me >= 11) c.shutouts += 1; // 5점짜리 연승 도전은 제외
        if (score.opp >= 10) c.deuceWins += 1;
      }
      if (summary) {
        bump(c, 'perfect', summary.perfect); bump(c, 'counters', summary.counters); bump(c, 'specials', summary.specials); bump(c, 'rally', summary.longestRally);
      }
      save(c); return c;
    },
    /** 진행 중인 연승 도전 (없으면 null) */
    survival() { return load().survival; },
    startSurvival(seed) { const c = load(); c.survival = { n: 0, seed: seed >>> 0 }; save(c); return c.survival; },
    /** 한 판 결과. 이기면 다음 상대로, 지면 도전 끝. 반환 { streak, best, isBest, over } */
    endSurvivalMatch(won) {
      const c = load(); const cur = c.survival ?? { n: 0, seed: 1 };
      const streak = cur.n + (won ? 1 : 0); const isBest = won && streak > c.bestStreak;
      c.bestStreak = Math.max(c.bestStreak, streak); bump(c, 'survival', streak);
      c.survival = won ? { n: streak, seed: cur.seed } : null;
      save(c); return { streak, best: c.bestStreak, isBest, over: !won };
    },
    /** 주간 도전 화면용 */
    weekly() {
      const c = load();
      const goals = weeklyGoals(c.weekly.key).map((g) => {
        const value = Math.min(g.goal, num(c.weekly.prog[g.id]));
        return { ...g, value, done: value >= g.goal, claimed: !!c.weekly.claimed[g.id], reward: WEEKLY_REWARD };
      });
      const next = new Date(`${c.weekly.key}T00:00:00`); next.setDate(next.getDate() + 7);
      return { key: c.weekly.key, goals, daysLeft: Math.max(1, Math.round((next - new Date(now().getFullYear(), now().getMonth(), now().getDate())) / 86400000)), allBonus: WEEKLY_ALL_BONUS };
    },
    /** 보상 받기: 지급할 포인트를 돌려준다 (못 받으면 0) */
    claimWeekly(id) {
      const w = this.weekly(); const g = w.goals.find((x) => x.id === id);
      if (!g || !g.done || g.claimed) return 0;
      const c = load(); c.weekly.claimed[id] = 1;
      if (!save(c)) return 0;
      return WEEKLY_REWARD + (w.goals.every((x) => x.id === id || x.claimed) ? WEEKLY_ALL_BONUS : 0);
    },
    achievements(state, rec) {
      const c = load(); const ctx = { state, rec, col: c };
      return ACHIEVEMENTS.map((a) => { const value = Math.min(a.goal, num(a.value(ctx))); return { ...a, value, done: value >= a.goal, claimed: !!c.claimed[a.id] }; });
    },
    claimAchievement(id, state, rec) {
      const a = this.achievements(state, rec).find((x) => x.id === id);
      if (!a || !a.done || a.claimed) return 0;
      const c = load(); c.claimed[id] = 1;
      return save(c) ? a.reward : 0;
    },
    /** 받을 수 있는 보상 개수 (홈의 빨간 배지) */
    claimable(state, rec) {
      return this.weekly().goals.filter((g) => g.done && !g.claimed).length + this.achievements(state, rec).filter((a) => a.done && !a.claimed).length;
    },
  };
}
