// 자동 생성 파일(sw.js): tools/sw.template.js 를 고치고 node tools/release.mjs 로 다시 만든다.
// 한 버전의 파일을 통째로 저장해 두고, 인터넷이 없으면 그 버전으로 실행한다. 인터넷이 있으면 HTML·version.json 은 항상 새로 받는다.
const CACHE = 'takgu-king-__VERSION__';
const FILES = __FILES__;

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
