/* Service Worker: aplikasi tetap bisa dipakai offline, tapi versi baru langsung terpasang */
const CACHE = 'belajarsd-v17';
const AUDIO = [...new Set([
  'ayo_bentuk','ayo_huruf','ayo_mulai','ayo_tulis','baca','benar','bintang','c01','c02','c03','c05','c06','c07','c08','c09','c10','c11','c12','c14','c15','c16','c17','c18','c19','c21','c22','c23','c24','c25','c26','c27','c28','c29','c30','c31','c32','c33','c34','c35','c36','c37','c38','c40','c41','c42','c43','c44','c45','c46','cerita','coba','dengar','g001','g002','g003','g004','g005','g006','g007','g008','g009','g010','g011','g012','g013','g014','g015','g016','g017','g018','g019','g020','g021','g022','g023','g024','g025','g026','g027','g028','g029','g030','g031','h001','h002','h003','h004','h005','h006','h007','halo','hebat','hitung','home','labirin','labirin_ok','logika','mat_coding','mat_flashcard','mat_hiasan','mat_hijaiyah','mat_home','mat_inggris','mat_kinder','mat_lain','mewarnai','musik_off','musik_on','n001','n002','n003','n004','orangtua','pola','puzzle','reward','sertifikat','simulasi','stiker','suara_on','t100','t101','t102','t103','t104','t105','t106','t107','t108','t109','t110','t111','t112','t113','t114','t115','t116','t117','t118','t119','t120','t121','t122','t123','t124','t125','t126','t127','t128','t129','t130','t131','t132','t133','t134','t135','t136','t137','t138','t139','t140','t141','t142','t143','t144','t145','t146','t147','t148','t149','t150','t151','t152','t153','t154','t155','t156','t157','t158','t159','t160','t161','t162','t163','t164','t165','t166','t167','t168','t169','t170','t171','t172','t173','t174','t175','t176','t177','t178','t179','t180','t181','t182','t183','t184','t185','t186','t187','t188','t189','t190','t191','t192','t193','t194','t195','t196','t197','t198','t199','t200','t201','t202','t203','t204','t205','t206','t207','t208','t209','t210','t211','tarik','tulis','v001','v002','v003','v004','v005','v006','v007','v008','v009','v010','v011','v012','v013','v014','v015','v016','v017','v018','v019','v020','v021','v022','v023','v024','v025','v026','v027','v028','v029','v030','v031','v032','v033','v034','v035','v036','v037','v038','v039','v040','v041','v042','v043','v044','v045','v046','v047','v048','v049','v050','v051','v052','v053','v054','v055','v056','v057','v058','v059','v060','v061','v062','v063','v064','v065','v066','v067','v068','v069','v070','v071','v072','v073','v074','v075','v076','v077','v078','v079','v080','v081','v082','v083','v084','v085','v086','v087','v088','v089','v090','v091','v092','v093','v094','v095','v096','v097','v098','v099','v100','v101','v102','v103','v104','v105','v106','v107','v108','v109','v110','v111','v112','v113','v114','v115','v116','v117','v118','v119','v120','v121','v122','v123','v124','v125','v126','v127','v128','v129','v130','v131','v132','v133','v134','v135','v136','v137','v138','v139','v140','v141','v142','v143','v144','v145','v146','v147','v148','v149','w001','w002','w003','w004','w005','w006','w007','w008','w009','w010','w011','w012','w013','w014','w015','w016','w017','w018','w019','w020','w021','w022','w023','w024','w025','w026','w027','w028','w029','w030','w031','w032','w033','w034','w035','w036','w037','w038','w039','w040','w041','w042','w043','w044','w045','w046','w047','w048','w049','w050','w051','w052','w053','w054','w055','w056','w057','w058','w059','w060','w061','w062','x001','x002','x003','x004','x005','x006','x007','x008','x009','x010','x011','x012','x013','x014','x015','x016','x017','x018','x019','x020','x021','x022','x023','x024','x025','x026','x027','x028','x029','x030','x031','x032','x033','x034','x035','x036','x037','x038','x039','x040','x041','x042','x043','x044','x045','x046','x047','x048','x049','x050','x051','x052','x053','x054','x055','x056','x057','x058','x059','x060','x061','x062','x063','x064','x065','x066','x067','x068','x069','x070','y001','y002'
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
  './js/materi-data.js',
  './js/materi.js',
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
    caches.open(CACHE).then((c) =>
      /* satu file gagal (mis. klip belum tersedia) tidak boleh menggagalkan seluruh pemasangan */
      Promise.allSettled(ASSETS.map((u) =>
        fetch(new Request(u, { cache: 'reload' })).then((res) => {
          if (res && res.ok) return c.put(u, res);
          throw new Error('HTTP ' + (res && res.status));
        })
      ))
    ).then(() => self.skipWaiting())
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
