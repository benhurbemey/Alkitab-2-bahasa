// ⬆️ NAikkan versi setiap kali boss update konten!
const CACHE_NAME = 'alkitab-id-tp-v2';

const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './alkitab_bilingual.json',
  './pericopes.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // 🗑️ Hapus SEMUA cache lama (v1, dst) saat versi baru aktif
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Hapus cache lama:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        if (cached) {
          // 🔄 Fetch diam-diam di background agar update berikutnya cepat
          fetch(event.request).then(network => {
            if (network && network.status === 200) {
              const clone = network.clone();
              caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
            }
          }).catch(() => {});
          return cached;
        }
        return fetch(event.request);
      })
  );
});