// 에디터 안의 게임 화면. 게임 파일은 고치지 않고, 불러오는 길목에서 저장·시계·그림·상수만 바꿔치기한다.
(async () => {
  const host = window.parent !== window ? window.parent.__edit : null, fail = (e) => { console.error(e); host?.onError?.(String(e?.message ?? e)); };
  addEventListener('error', (e) => fail(e.error ?? e.message)); addEventListener('unhandledrejection', (e) => fail(e.reason));
  window.__noPause = true;

  // 1. 저장: 실제 플레이 기록과 섞이지 않게 다른 이름으로 둔다
  const get = Storage.prototype.getItem, set = Storage.prototype.setItem, key = (s, k) => (s === localStorage && k.startsWith('takgu.wall') ? `edit:${k}` : k);
  Storage.prototype.getItem = function (k) { return get.call(this, key(this, k)); };
  Storage.prototype.setItem = function (k, v) { return set.call(this, key(this, k), v); };

  // 2. 그림: 에디터에서 바꾼 것이 있으면 그것을 준다
  const D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...D, set(v) { const n = /(?:^|\/)img\/(\w+)\.png/.exec(v)?.[1]; D.set.call(this, (n && host?.images?.[n]) || v); } });

  // 3. 시계: 멈춤, 느리게, 한 장면씩. 자동 경기와 화풍 필터도 여기에 끼운다
  const raf = window.requestAnimationFrame.bind(window), clock = { rate: 1, on: true, step: 0, t: performance.now(), last: performance.now(), after: null, before: null };
  window.requestAnimationFrame = (cb) => raf((t) => {
    const d = Math.min(100, Math.max(0, t - clock.last)); clock.last = t;
    if (clock.step > 0) { clock.t += 1000 / 60; clock.step -= 1; } else if (clock.on) clock.t += d * clock.rate;
    clock.before?.(); cb(clock.t); clock.after?.(clock.t);
  });

  // 4. 상수: 모듈 밖에서 못 바꾸는 값은 불러올 때 손잡이를 단다
  const at = (p) => new URL(p, document.baseURI).href, src = async (p, o) => { const r = await fetch(at(p), o); if (!r.ok) throw new Error(`${p} ${r.status}`); return r.text(); };
  const v = /main\.js\?v=([\w.]+)/.exec(await src('index.html', { cache: 'no-store' }))?.[1]; if (!v) throw new Error('게임 판 번호를 찾지 못했어요');
  const q = `?v=${v}`, imports = {}, NUM = ['HERO_SPEED', 'REACH', 'RUN', 'JAM'], put = (p, s) => { imports[at(p + q)] = URL.createObjectURL(new Blob([s], { type: 'text/javascript' })); };
  let cell = 176;
  if (HTMLScriptElement.supports?.('importmap')) {
    let sim = await src(`sim.js${q}`); const have = NUM.filter((n) => new RegExp(`export const ${n} = [\\d.]+`).test(sim));
    for (const n of have) sim = sim.replace(`export const ${n} =`, `export let ${n} =`);
    if (!/^import /m.test(sim)) put('sim.js', `${sim}\nexport const __set = { ${have.map((n) => `${n}(v) { ${n} = v; }`).join(', ')} };`);
    let art = await src(`art.js${q}`); cell = +(/const CELL = (\d+)/.exec(art)?.[1] ?? 176); if (art.includes('const bank = new Map()')) { art = art.replace('const bank = new Map()', 'export const __bank = new Map(), bank = __bank').replace(/from '\.\/([^']+)'/g, (_, f) => `from '${at(f)}'`); put('art.js', art); }
    const s = document.createElement('script'); s.type = 'importmap'; s.textContent = JSON.stringify({ imports }); document.head.append(s);
  }
  const load = (n) => import(at(`${n}.js${q}`)), names = ['sim', 'gym', 'hands', 'flow', 'league', 'bot', 'art', 'sprites'], M = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await load(n)])));
  const ed = window.__ed = { v, M, clock, auto: null, cell };
  host?.onModules?.(ed); // 밸런스 값은 게임이 켜지기 전에 넣는다
  await load('main'); const { makeFx } = await import(at('editor/post.js?v=1')), fx = ed.fx = makeFx(); ed.p = window.__p;
  clock.after = (t) => { try { fx?.draw(t / 1000); } catch (e) { clock.after = null; fail(e); } };

  // 5. 자동 경기: 사람 대신 같은 입력 통로로 친다
  const seen = new WeakSet();
  clock.before = () => {
    const m = ed.p.m; if (!m || seen.has(m)) return; seen.add(m); const step = m.step, bot = player(m);
    m.step = (i) => step(ed.auto ? bot(ed.auto) : i);
  };
  function player(m) {
    let ball = null, plan = null; const r = Math.random, gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    return (k) => {
      if (m.phase === 'myServe') { if (plan?.b !== 'serve') plan = { b: 'serve', at: 0.55 + gauss() * k.sigma }; return m.toss >= plan.at ? { release: 'wall', lane: 1 } : { held: true }; }
      if (m.phase !== 'in') return { held: true, target: m.phase === 'out' ? 50 : m.heroX };
      if (m.ball !== ball) {
        ball = m.ball; const far = m.oppX > 50 ? 0 : 2, kind = ball.kind, guess = m.rival === 'yuna' && r() < 0.6 ? m.predict() : null, best = guess != null ? (guess === 0 ? 2 : guess === 2 ? 0 : far) : m.rival === 'xeno' && m.last ? (m.last.lane === 1 ? 2 : 2 - m.last.lane) : far;
        const shot = !m.chance && m.techs.has('drive') && kind === 'cut' ? 'drive' : !m.chance && m.techs.has('cut') && !ball.floated && ['drive', 'kill'].includes(kind) ? 'cut' : 'wall';
        plan = { b: ball, x: ball.x1 + (kind === 'jam' ? (ball.x1 > 50 ? -11.5 : 11.5) : 0) + gauss() * k.posErr, lane: r() < k.slip ? Math.floor(r() * 3) : best, at: ball.T + gauss() * k.sigma * Math.max(0.85, Math.min(1.5, 0.9 / ball.T)), shot };
      }
      return ball.t >= plan.at ? { release: plan.shot, lane: plan.lane } : { held: true, lane: plan.lane, ...(ball.t > k.react ? { target: plan.x } : {}) };
    };
  }
  host?.onReady?.(ed);
})().catch((e) => { console.error(e); window.parent?.__edit?.onError?.(String(e?.message ?? e)); });
