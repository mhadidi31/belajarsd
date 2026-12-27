/* Service Worker: aplikasi tetap bisa dipakai offline, tapi versi baru langsung terpasang */
const CACHE = 'belajarsd-v11';
const AUDIO = [...new Set([
  'ayo_bentuk','ayo_huruf','ayo_mulai','ayo_tulis','baca','benar','bintang','c01','c02','c03','c05','c06','c07','c08','c09','c10','c11','c12','c14','c15','c16','c17','c18','c19','c21','c22','c23','c24','c25','c26','c27','c28','c29','c30','c31','c32','c33','c34','c35','c36','c37','c38','c40','c41','c42','c43','c44','c45','c46','cerita','coba','dengar','g001','g002','g003','g004','g005','g006','g007','g008','g009','g010','g011','g012','g013','g014','g015','g016','g017','g018','g019','g020','g021','g022','g023','g024','g025','g026','g027','g028','g029','g030','g031','h001','h002','h003','h004','h005','h006','h007','halo','hebat','hitung','home','labirin','labirin_ok','logika','mewarnai','musik_off','musik_on','n001','n002','n003','n004','orangtua','pola','puzzle','reward','sertifikat','simulasi','stiker','suara_on','t100','t101','t102','t103','t104','t105','t106','t107','t108','t109','t110','t111','t112','t113','t114','t115','t116','t117','t118','t119','t120','t121','t122','t123','t124','t125','t126','t127','t128','t129','t130','t131','t132','t133','t134','t135','t136','t137','t138','t139','t140','t141','t142','t143','t144','t145','t146','t147','t148','t149','t150','t151','t152','t153','t154','t155','t156','t157','t158','t159','t160','t161','t162','t163','t164','t165','t166','t167','t168','t169','t170','t171','t172','t173','t174','t175','t176','t177','t178','t179','t180','t181','t182','t183','t184','t185','t186','t187','t188','t189','t190','t191','t192','t193','t194','t195','t196','t197','t198','t199','t200','t201','t202','t203','t204','t205','t206','t207','t208','t209','t210','t211','tarik','tulis'
])].map(n => './audio/' + n + '.mp3');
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

/* HTML, JS, CSS, manifest: selalu cek jaringan dulu supaya pembaruan cepat sampai.
   Gambar, font, audio: ambil dari cache (hemat kuota & cepat). */
const FRESH = /\.(?:html|js|css|webmanifest|json)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter((k) => k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    /* kalau sebelumnya sudah ada versi lama terpasang, halaman lama dipaksa muat ulang otomatis */
    if (old.length) {
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((c) => { if (c.navigate) c.navigate(c.url).catch(() => {}); });
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || FRESH.test(url.pathname);

  if (isPage) {
    /* network-first, fallback cache saat offline */
    event.respondWith(
      fetch(req, { cache: 'no-store' }).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone));
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) =>
          cached || (req.mode === 'navigate' ? caches.match('./index.html') : new Response('', { status: 504, statusText: 'Offline' }))
        )
      )
    );
    return;
  }

  /* aset statis: cache-first + perbarui di belakang layar */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone));
        }
        return res;
      }).catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
      return cached || net;
    })
  );
});
