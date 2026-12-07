/* Olympus service worker: works offline after the first visit. */
const CACHE = 'olympus-1.0.4';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/library.js',
  'js/rank.js',
  'js/store.js',
  'js/statue.js',
  'js/charts.js',
  'js/app.js',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-512-maskable.png',
  'img/back-gold.webp',
  'img/back-iron.webp',
  'img/back-labels.png',
  'img/back-marble.webp',
  'img/back-olympian.webp',
  'img/back-stone.webp',
  'img/back-untrained.webp',
  'img/back-wood.webp',
  'img/front-gold.webp',
  'img/front-iron.webp',
  'img/front-labels.png',
  'img/front-marble.webp',
  'img/front-olympian.webp',
  'img/front-stone.webp',
  'img/front-untrained.webp',
  'img/front-wood.webp'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
