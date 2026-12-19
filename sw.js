const CACHE_NAME = 'lingua-medica-v25';
const CORE_ASSETS = [
  './',
  './index.html',
  './css/design-system.css',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/fonts/golos-text-normal-cyrillic.woff2',
  './assets/fonts/golos-text-normal-latin-ext.woff2',
  './assets/fonts/golos-text-normal-latin.woff2',
  './assets/fonts/literata-normal-cyrillic.woff2',
  './assets/fonts/literata-normal-latin-ext.woff2',
  './assets/fonts/literata-normal-latin.woff2',
  './js/icons.js',
  './js/i18n.js',
  './js/state.js',
  './js/speech.js',
  './js/aphorisms-data.js',
  './js/gaudeamus-data.js',
  './js/gaudeamus-glossary.js',
  './js/gaudeamus-audio.js',
  './js/course-lessons.js',
  './js/course-sem2.js',
  './js/course-data.js',
  './js/course.js',
  './js/app.js'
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

  // Audio requests: never intercept Range requests (needed for HTML5 seek), cache full 200 responses
  if (url.pathname.includes('/audio/')) {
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

  // Network-first for core app files so updates propagate immediately; HTML fallback ONLY for navigations
  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.ok && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then(cached => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      }))
  );
});
