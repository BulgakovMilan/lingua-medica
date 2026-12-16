const CACHE_NAME = 'lingua-medica-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './js/icons.js',
  './js/state.js',
  './js/speech.js',
  './js/aphorisms-data.js',
  './js/gaudeamus-data.js',
  './js/gaudeamus-audio.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('lingua-medica-') && k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Lazy cache-first for immutable audio files (216 MP3s + Gaudeamus recordings)
  if (url.pathname.includes('/audio/')) {
    // Do not intercept Range requests into Cache API (Safari/Chrome range seek requires clean network or full cached response)
    if (req.headers.has('range')) return;
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(resp => {
          if (resp && resp.ok && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
          }
          return resp;
        });
      })
    );
    return;
  }

  // Network-first for HTML/JS/CSS so new releases always propagate immediately, with offline cache fallback
  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.ok && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then(c => c || caches.match('./index.html')))
  );
});
