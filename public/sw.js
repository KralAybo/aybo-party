// Aybo Party çevrimdışı önbellek. Site açılamasa bile (internet yok, Vercel'e erişilemiyor)
// uygulama telefondaki kopyadan açılır. İnternet varken her zaman yenisi alınır.
const CACHE = 'aybo-party';
const TIMEOUT = 3000;
// tools/sw-list.mjs ile güncellenir (npm test listenin eksiksiz olduğunu kontrol eder).
const FILES = [/*FILES*/
  '/css/app.css',
  '/fonts/lilita-one-latin-400-normal.woff2',
  '/fonts/lilita-one-latin-ext-400-normal.woff2',
  '/fonts/nunito-latin-400-normal.woff2',
  '/fonts/nunito-latin-700-normal.woff2',
  '/fonts/nunito-latin-800-normal.woff2',
  '/fonts/nunito-latin-ext-400-normal.woff2',
  '/fonts/nunito-latin-ext-700-normal.woff2',
  '/fonts/nunito-latin-ext-800-normal.woff2',
  '/icons/icon-180.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon.svg',
  '/index.html',
  '/js/catalog.js',
  '/js/catch.js',
  '/js/data/aybo-locked.js',
  '/js/data/casus-bomba.js',
  '/js/data/cumleler.js',
  '/js/data/grubun-en.js',
  '/js/data/sessiz.js',
  '/js/data/sherlock.js',
  '/js/data/sorular.js',
  '/js/data/tabu.js',
  '/js/data/uyum.js',
  '/js/games/ayni-kelime.js',
  '/js/games/bomba.js',
  '/js/games/casus.js',
  '/js/games/common.js',
  '/js/games/dj.js',
  '/js/games/gizli-kelime.js',
  '/js/games/grubun-en.js',
  '/js/games/hikaye.js',
  '/js/games/index.js',
  '/js/games/karaoke.js',
  '/js/games/kulaktan.js',
  '/js/games/noel-baba.js',
  '/js/games/sarkiyi-bil.js',
  '/js/games/sessiz-sinema.js',
  '/js/games/sherlock.js',
  '/js/games/tabu.js',
  '/js/games/taniyoruz.js',
  '/js/locked.js',
  '/js/main.js',
  '/js/scoring.js',
  '/js/seen.js',
  '/js/setup-validate.js',
  '/js/steps.js',
  '/js/store.js',
  '/js/tstate.js',
  '/js/ui.js',
  '/js/util.js',
  '/js/views/guide.js',
  '/js/views/home.js',
  '/js/views/mini.js',
  '/js/views/setup.js',
  '/js/views/tournament.js',
  '/manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const key = req.mode === 'navigate' ? '/index.html' : url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req).then((res) => { if (res.ok) cache.put(key, res.clone()); return res; });
    const timeout = new Promise((r) => setTimeout(r, TIMEOUT));
    try {
      const res = await Promise.race([net, timeout]);
      if (res) return res;
    } catch { /* ağ yok: önbelleğe bak */ }
    const hit = await cache.match(key);
    return hit || net;
  })());
});
