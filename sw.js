const CACHE_NAME = 'alkitab-id-tp-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://raw.githubusercontent.com/benhurbemey/alkitab-2-bahasa/main/alkitab_bilingual.json',
  'https://raw.githubusercontent.com/benhurbemey/alkitab-2-bahasa/main/pericopes.json'
];

// Install event - cache files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Cache opened');
        return cache.addAll(urlsToCache);
      })
      .catch(err => {
        console.log('⚠️ Cache failed:', err);
      })
  );
});

// Fetch event - serve from cache if offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
      .catch(() => {
        // If both fail, return offline page
        if (event.request.url.includes('alkitab_bilingual.json')) {
          return new Response(JSON.stringify({error: 'Offline'}), {
            headers: {'Content-Type': 'application/json'}
          });
        }
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});