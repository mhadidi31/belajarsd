/* Service Worker: cache-first agar aplikasi bisa dipakai offline */
const CACHE = 'belajarsd-v4';
const AUDIO = [
  'halo','mewarnai','baca','hitung','tulis','logika','tarik','cerita','pola','dengar','labirin','puzzle','simulasi','stiker','benar','hebat','coba','reward','orangtua','ayo_tulis','ayo_huruf','ayo_bentuk','home','suara_on','musik_on','musik_off','sertifikat','labirin_ok','bintang','ayo_mulai','c01','c02','c03','c05','c06','c07','c08','c09','c10','c11','c12','c14','c15','c16','c17','c18','c19','c21','c22','c23','c24','c25','c26','c27','c28','c29','c30','c31','c32','c33','c34','c35','c36','c37','c38','c40','c41','c42','c43','c43','c44','c44','c45','c45','c46','c46'
].map(n => './audio/' + n + '.mp3');
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './fonts/baloo2-600.woff2',
  './fonts/baloo2-700.woff2',
  './fonts/baloo2-800.woff2',
  './js/core.js',
  './js/coloring.js',
  './js/reading.js',
  './js/counting.js',
  './js/tracing.js',
  './js/logic.js',
  './js/matching.js',
  './js/stories.js',
  './js/pattern.js',
  './js/listening.js',
  './js/maze.js',
  './js/puzzle.js',
  './js/exam.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
].concat(AUDIO);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
