const CACHE_NAME = 'appunti-cache-v2';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.jpg',
  './appunti.jpg',
  './idee.jpg',
  './listacosedafare.jpg',
  './altro.jpg',
  './sw.js'
];

// -------------------- INSTALL --------------------
self.addEventListener('install', event => {
  console.log('[Service Worker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[Service Worker] Caching app shell');
        return cache.addAll(FILES_TO_CACHE);
      })
  );
  self.skipWaiting();
});

// -------------------- ACTIVATE --------------------
self.addEventListener('activate', event => {
  console.log('[Service Worker] Activate');
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing old cache', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// -------------------- FETCH --------------------
self.addEventListener('fetch', event => {
  // Solo richieste GET
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // Se trovi la risorsa nella cache, la restituisci subito
          return cachedResponse;
        }

        // Altrimenti fai fetch dalla rete
        return fetch(event.request)
          .then(networkResponse => {
            // Salva nella cache la nuova risorsa
            return caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, networkResponse.clone());
              return networkResponse;
            });
          })
          .catch(() => {
            // Se fallisce (offline) e la risorsa è una pagina HTML, restituisci offline.html
            if (event.request.headers.get('accept')?.includes('text/html')) {
              return caches.match('./index.html');
            }
          });
      })
  );
});

