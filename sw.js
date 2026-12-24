// 자동 생성 파일(sw.js): tools/sw.template.js 를 고치고 node tools/release.mjs 로 다시 만든다.
// 한 버전의 파일을 통째로 저장해 두고, 인터넷이 없으면 그 버전으로 실행한다. 인터넷이 있으면 HTML·version.json 은 항상 새로 받는다.
const CACHE = 'takgu-king-1798101398';
const FILES = [
 "assets/art/portraits/docheol.png",
 "assets/art/portraits/haneul.png",
 "assets/art/portraits/mingu.png",
 "assets/art/portraits/sunja.png",
 "assets/art/portraits/xeno.png",
 "assets/art/portraits/yuna.png",
 "assets/edition.js",
 "assets/firebase-config.js",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/favicon-32.png",
 "assets/icons/icon-192.png",
 "assets/icons/icon-512.png",
 "assets/icons/maskable-192.png",
 "assets/icons/maskable-512.png",
 "assets/version.json",
 "index.html",
 "manifest.webmanifest",
 "src/core/ai.js?v=1798101398",
 "src/core/constants.js?v=1798101398",
 "src/core/index.js?v=1798101398",
 "src/core/input.js?v=1798101398",
 "src/core/match.js?v=1798101398",
 "src/core/physics.js?v=1798101398",
 "src/core/rng.js?v=1798101398",
 "src/core/shot.js?v=1798101398",
 "src/core/sim.js?v=1798101398",
 "src/core/timing.js?v=1798101398",
 "src/game/ads.js?v=1798101398",
 "src/game/backup.js?v=1798101398",
 "src/game/ballspeed.js?v=1798101398",
 "src/game/collection.js?v=1798101398",
 "src/game/controls.js?v=1798101398",
 "src/game/cup.js?v=1798101398",
 "src/game/daily.js?v=1798101398",
 "src/game/difficulty.js?v=1798101398",
 "src/game/events.js?v=1798101398",
 "src/game/firstGuide.js?v=1798101398",
 "src/game/gamelevel.js?v=1798101398",
 "src/game/learn.js?v=1798101398",
 "src/game/liveRound.js?v=1798101398",
 "src/game/matchController.js?v=1798101398",
 "src/game/oppProfile.js?v=1798101398",
 "src/game/perks.js?v=1798101398",
 "src/game/pointReason.js?v=1798101398",
 "src/game/recap.js?v=1798101398",
 "src/game/records.js?v=1798101398",
 "src/game/review.js?v=1798101398",
 "src/game/roguelike.js?v=1798101398",
 "src/game/season.js?v=1798101398",
 "src/game/settings.js?v=1798101398",
 "src/game/statcurve.js?v=1798101398",
 "src/game/store.js?v=1798101398",
 "src/game/story.js?v=1798101398",
 "src/game/tips.js?v=1798101398",
 "src/game/training.js?v=1798101398",
 "src/game/trial.js?v=1798101398",
 "src/game/tutorial.js?v=1798101398",
 "src/main.js?v=1798101398",
 "src/net/clock.js?v=1798101398",
 "src/net/fireroom.js?v=1798101398",
 "src/net/memroom.js?v=1798101398",
 "src/net/nicks.js?v=1798101398",
 "src/net/protocol.js?v=1798101398",
 "src/net/session.js?v=1798101398",
 "src/platform/onestore.js?v=1798101398",
 "src/ui/app.js?v=1798101398",
 "src/ui/art.js?v=1798101398",
 "src/ui/artFiles.js?v=1798101398",
 "src/ui/audio.js?v=1798101398",
 "src/ui/ballfx.js?v=1798101398",
 "src/ui/bgm.js?v=1798101398",
 "src/ui/careerScreens.js?v=1798101398",
 "src/ui/collectionScreens.js?v=1798101398",
 "src/ui/dom.js?v=1798101398",
 "src/ui/effects.js?v=1798101398",
 "src/ui/feedback.js?v=1798101398",
 "src/ui/intro.js?v=1798101398",
 "src/ui/iosTopGap.js?v=1798101398",
 "src/ui/logo.js?v=1798101398",
 "src/ui/pressfx.js?v=1798101398",
 "src/ui/qa.js?v=1798101398",
 "src/ui/render.js?v=1798101398",
 "src/ui/rules.js?v=1798101398",
 "src/ui/sbDiag.js?v=1798101398",
 "src/ui/screens.js?v=1798101398",
 "src/ui/spotlight.js?v=1798101398",
 "src/ui/sprites.js?v=1798101398",
 "src/ui/storyIntro.js?v=1798101398",
 "src/ui/titlebg.js?v=1798101398",
 "style.css?v=1798101398"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('takgu-king-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return; // 멀티(Firebase) 등 외부 요청은 건드리지 않는다
  const cached = async () => {
    const c = await caches.open(CACHE);
    if (e.request.mode === 'navigate') return c.match('index.html');
    return (await c.match(e.request)) ?? (url.searchParams.has('v') ? undefined : c.match(e.request, { ignoreSearch: true })); // version.json?t=… 처럼 버전과 무관한 꼬리표만 무시
  };
  // 버전이 붙은 파일은 내용이 바뀌지 않으므로 저장본 먼저, 나머지는 네트워크 먼저
  if (url.searchParams.has('v') && e.request.mode !== 'navigate') e.respondWith(cached().then((r) => r ?? fetch(e.request)));
  else e.respondWith(fetch(e.request).catch(async (err) => { const r = await cached(); if (r) return r; throw err; }));
});
