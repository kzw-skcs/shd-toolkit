const CACHE_NAME = 'shd-toolkit-v3';
const CACHE_FILES = [
  './', './index.html', './manifest.json',
  './icon-192.png', './icon-512.png', './icon-180.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(CACHE_FILES).catch(err => console.warn('Cache partial fail:', err))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isPage = url.pathname.endsWith('index.html') || url.pathname.endsWith('/');
  event.respondWith(
    caches.match(event.request, { ignoreSearch: isPage }).then(cached => {
      if (isPage) {
        return fetch(event.request)
          .then(res => {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put('./index.html', copy));
            return res;
          }).catch(() => cached);
      }
      return cached || fetch(event.request);
    })
  );
});
