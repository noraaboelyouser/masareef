const CACHE = 'masareef-v1';
const ASSETS = [
  './',
  'index.html',
  'main.js',
  'main.css',
  'manifest.webmanifest',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'assets/2L3TNOC4.woff2',
  'assets/6HBTCF3E.woff2',
  'assets/7UAGB34N.woff2',
  'assets/DCUCO6EG.woff2',
  'assets/E34RMFMI.woff2',
  'assets/EDUFJISK.woff2',
  'assets/ESVYJHOG.woff2',
  'assets/GWBPHQBQ.woff2',
  'assets/KZYIEKM3.woff2',
  'assets/PQNVRRKH.otf',
  'assets/RK4X2PXO.woff2',
  'assets/WM77GZQE.ttf',
  'assets/ZITNQAWX.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const cacheable = url.origin === location.origin
    || url.origin === 'https://fonts.googleapis.com'
    || url.origin === 'https://fonts.gstatic.com';
  if (!cacheable) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put('index.html', copy));
          return resp;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const network = fetch(req).then((resp) => {
        if (resp && (resp.status === 200 || resp.type === 'opaque')) {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return resp;
      });
      return hit || network.catch(() => hit);
    })
  );
});
