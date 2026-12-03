/* Phnom Penh Wellness & Life Care Center - service worker
 * 배포할 때마다 VERSION 숫자를 올리면 설치된 앱이 새 파일로 갱신됩니다. */
const VERSION = 'v1';
const CORE = 'wellness-core-' + VERSION;
const IMG = 'wellness-img-v1';
const IMG_MAX = 40;

const PRECACHE = [
  './', 'index.html', 'manifest.webmanifest',
  'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png',
  'assets/css/app.css', 'assets/css/fonts.css', 'assets/fa/css/all.min.css',
  'assets/fa/webfonts/fa-solid-900.woff2', 'assets/fa/webfonts/fa-regular-400.woff2',
  'assets/fa/webfonts/fa-brands-400.woff2', 'assets/fa/webfonts/fa-v4compatibility.woff2',
  'assets/img/itera-care.jpg',
  'assets/fonts/inter-latin-300-normal.woff2', 'assets/fonts/inter-latin-400-normal.woff2',
  'assets/fonts/inter-latin-500-normal.woff2', 'assets/fonts/inter-latin-600-normal.woff2',
  'assets/fonts/inter-latin-700-normal.woff2',
  'assets/fonts/noto-sans-khmer-khmer-400-normal.woff2', 'assets/fonts/noto-sans-khmer-khmer-500-normal.woff2',
  'assets/fonts/noto-sans-khmer-khmer-600-normal.woff2', 'assets/fonts/noto-sans-khmer-khmer-700-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('wellness-core-') && k !== CORE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length > IMG_MAX) await cache.delete(keys[0]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Unsplash photos: cache-first (works offline after first view)
  if (url.hostname === 'images.unsplash.com') {
    e.respondWith(caches.open(IMG).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) { cache.put(req, res.clone()); trim(cache); }
        return res;
      } catch (err) { return Response.error(); }
    }));
    return;
  }

  if (url.origin !== self.location.origin) return; // maps, telegram, etc. go straight to network

  // Page navigations: network first, fall back to cached page when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CORE).then((c) => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match('index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Same-origin assets: stale-while-revalidate
  e.respondWith(caches.open(CORE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || Response.error();
  }));
});
