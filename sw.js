const CACHE_NAME = 'sadaqah-v9';
const ASSETS = [
  './',
  './index.html',
  './Sadaqah.css',
  './Sadaqah.js',
  './Logoo.png',
  './islamic_3d_hero_1770308420829.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
