/* ================= APP: Beranda, Buku Stiker, Laporan Orang Tua ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Store, Router } = BS;

  const MODULES = [
    { id: 'warna', ico: '🎨', ttl: 'Mewarnai', sub: 'Warna & gambar', cls: 'c-pink', say: 'Ayo mewarnai! Pilih warna kesukaanmu.' },
    { id: 'baca', ico: '📚', ttl: 'Membaca', sub: 'Huruf & suku kata', cls: 'c-blue', say: 'Belajar membaca' },
    { id: 'hitung', ico: '🔢', ttl: 'Berhitung', sub: 'Angka & hitungan', cls: 'c-yellow', say: 'Belajar berhitung' },
    { id: 'tulis', ico: '✏️', ttl: 'Menulis', sub: 'Menebalkan garis', cls: 'c-green', say: 'Menulis dan menebalkan garis' },
    { id: 'logika', ico: '🧠', ttl: 'Logika', sub: 'Bentuk & sekolah', cls: 'c-purple', say: 'Logika, bentuk, dan persiapan sekolah' },
    { id: 'tarik', ico: '🧩', ttl: 'Tarik Garis', sub: 'Cocokkan pasangan', cls: 'c-teal', say: 'Tarik garis, cocokkan pasangannya' }
  ];

  const EXTRA = [
    { id: 'cerita', ico: '📖', ttl: 'Cerita', sub: 'Baca bersuara', cls: 'c-pink', say: 'Cerita pendek bersuara' },
    { id: 'pola', ico: '🔁', ttl: 'Pola', sub: 'Urutan gambar', cls: 'c-blue', say: 'Pola dan urutan' },
    { id: 'dengar', ico: '🎧', ttl: 'Kuis Dengar', sub: 'Dengar & pilih', cls: 'c-purple', say: 'Kuis dengar' },
    { id: 'labirin', ico: '🌽', ttl: 'Labirin', sub: 'Ikuti jalan', cls: 'c-green', say: 'Labirin, ikuti jalan' },
    { id: 'puzzle', ico: '🧩', ttl: 'Puzzle', sub: 'Susun gambar', cls: 'c-yellow', say: 'Puzzle gambar' },
    { id: 'simulasi', ico: '🎓', ttl: 'Simulasi SD', sub: '10 soal + sertifikat', cls: 'c-orange', say: 'Simulasi masuk sekolah dasar' },
    { id: 'materi', ico: '📄', ttl: 'Lembar Kerja', sub: 'Materi & flashcard', cls: 'c-teal', say: 'Lembar kerja dan flashcard' }
  ];

  const MOD_NAMES = {
    warna: 'Mewarnai', baca: 'Membaca', hitung: 'Berhitung', tulis: 'Menulis', logika: 'Logika', tarik: 'Tarik Garis',
    cerita: 'Cerita Bersuara', pola: 'Pola & Urutan', dengar: 'Kuis Dengar', labirin: 'Labirin', puzzle: 'Puzzle', simulasi: 'Simulasi SD', materi: 'Lembar Kerja'
  };

  const todayKey = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const fmtDate = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');

  /* ---------- BERANDA ---------- */
  Router.register('home', function (root) {
    const hero = UI.el('div', { class: 'home-hero' }, [
      UI.el('div', { class: 'hero-badge' }, [UI.el('div', { class: 'mascot', text: '🦉' })]),
      UI.el('h1', { class: 'hero-title', 'aria-label': 'Belajar Yuk!' },
        'Belajar Yuk!'.split('').map((ch, i) =>
          UI.el('span', { text: ch === ' ' ? '\u00A0' : ch, style: { animationDelay: (0.02 + i * 0.04) + 's' } })
        )),
      UI.el('p', { class: 'hero-sub', text: 'Halo, teman kecil! Mau belajar apa hari ini?' })
    ]);
    root.appendChild(hero);

    /* hadiah harian */
    const daily = Store.data.daily || (Store.data.daily = { lastClaim: null, streak: 0 });
    if (daily.lastClaim !== todayKey()) {
      root.appendChild(UI.el('button', {
        class: 'gift-banner',
        onclick: () => {
          Sound.init(); Sound.pop();
          const yesterday = fmtDate(new Date(Date.now() - 86400000));
          daily.streak = daily.lastClaim === yesterday ? (daily.streak || 0) + 1 : 1;
          daily.lastClaim = todayKey();
          Store.save();
          BS.showReward({
            title: 'Hadiah Harian! 🎁',
            text: 'Kamu rajin belajar! Hari beruntun: ' + daily.streak + ' hari 🔥',
            say: 'Selamat! Kamu dapat hadiah harian karena rajin belajar!',
            stars: 2
          });
          Router.go('home');
        }
      }, [
        UI.el('span', { class: 'gift-ico', text: '🎁' }),
        UI.el('span', { class: 'gift-txt', html: '<b>Hadiah Hari Ini!</b><br>Ketuk untuk membuka' })
      ]));
    }

    const cards = UI.el('div', { class: 'cards' });
    MODULES.forEach((m, i) => {
      const card = UI.el('button', {
        class: 'card ' + m.cls,
        style: { animationDelay: (i * 0.06) + 's' },
        onclick: () => {
          Sound.init(); Sound.pop();
          Voice.speak(m.say);
          setTimeout(() => Router.go(m.id), 220);
        }
      }, [
        UI.el('span', { class: 'ico', text: m.ico }),
        UI.el('span', { class: 'ttl', text: m.ttl }),
        UI.el('span', { class: 'sub', text: m.sub })
      ]);
      cards.appendChild(card);
    });
    root.appendChild(cards);

    root.appendChild(UI.el('h3', { class: 'sec-title', text: '🎯 Aktivitas Lain' }));
    const extraCards = UI.el('div', { class: 'cards extra-cards' });
    EXTRA.forEach((m, i) => {
      extraCards.appendChild(UI.el('button', {
        class: 'card small ' + m.cls,
        style: { animationDelay: (i * 0.05) + 's' },
        onclick: () => {
          Sound.init(); Sound.pop();
          Voice.speak(m.say);
          setTimeout(() => Router.go(m.id), 220);
        }
      }, [
        UI.el('span', { class: 'ico', text: m.ico, style: { fontSize: '38px' } }),
        UI.el('span', { class: 'ttl', text: m.ttl }),
        UI.el('span', { class: 'sub', text: m.sub })
      ]));
    });
    root.appendChild(extraCards);

    const extra = UI.el('div', { class: 'cards', style: { marginTop: '14px', gridTemplateColumns: 'repeat(2,1fr)' } }, [
      UI.el('button', {
        class: 'card c-orange', style: { minHeight: '110px' },
        onclick: () => { Sound.init(); Sound.pop(); Voice.speak('Buku stikerku'); setTimeout(() => Router.go('stiker'), 200); }
      }, [
        UI.el('span', { class: 'ico', text: '📖', style: { fontSize: '40px' } }),
        UI.el('span', { class: 'ttl', text: 'Buku Stikerku' })
      ]),
      UI.el('button', {
        class: 'card c-green', style: { minHeight: '110px' },
        onclick: () => {
          Sound.init(); Sound.click();
          BS.parentalGate(() => Router.go('orangtua'));
        }
      }, [
        UI.el('span', { class: 'ico', text: '👨‍👩‍👧', style: { fontSize: '40px' } }),
        UI.el('span', { class: 'ttl', text: 'Orang Tua' })
      ])
    ]);
    root.appendChild(extra);

    Voice.later('Halo teman kecil! Mau belajar apa hari ini? Pilih gambar ya.', 350);
  });

  /* ---------- BUKU STIKER ---------- */
  Router.register('stiker', function (root) {
    const owned = new Set(Store.data.stickers);
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '📖 Buku Stikerku' })
    ]));
    root.appendChild(UI.el('div', { class: 'panel center' }, [
      UI.el('div', { style: { fontSize: '22px', fontWeight: '900' }, text: `⭐ ${Store.data.stars} bintang` }),
      UI.el('div', { class: 'hint', style: { marginBottom: '0' }, text: `Koleksi stiker: ${owned.size} dari ${BS.STICKERS.length}` })
    ]));

    const grid = UI.el('div', { class: 'sticker-grid' });
    BS.STICKERS.forEach(s => {
      const has = owned.has(s.id);
      const el = UI.el('button', {
        class: 'sticker' + (has ? '' : ' locked'),
        onclick: () => {
          if (has) { Sound.pop(); Voice.speak(s.n); }
          else { Sound.wrong(); Voice.speak('Stiker ini belum ada. Ayo belajar lagi untuk mendapatkannya!'); }
        }
      }, [
        UI.el('span', { class: 'se', text: has ? s.e : '❓' }),
        UI.el('span', { text: has ? s.n : 'Belum ada' })
      ]);
      grid.appendChild(el);
    });
    root.appendChild(grid);
    Voice.speak('Ini buku stikermu. Kumpulkan semua stiker dengan rajin belajar!');
  });

  /* ---------- LAPORAN ORANG TUA ---------- */
  Router.register('orangtua', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '👨‍👩‍👧 Laporan Orang Tua' })
    ]));

    const stats = Store.data.stats || {};
    const totalPlays = Object.values(stats).reduce((a, s) => a + (s.plays || 0), 0);
    const totalCorrect = Object.values(stats).reduce((a, s) => a + (s.correct || 0), 0);
    const totalSoal = Object.values(stats).reduce((a, s) => a + (s.total || 0), 0);
    const accAll = totalSoal ? Math.round(totalCorrect / totalSoal * 100) : 0;

    root.appendChild(UI.el('div', { class: 'panel' }, [
      UI.el('h3', { text: 'Ringkasan' }),
      UI.el('div', { class: 'hint', style: { margin: '0' }, html:
        `Total bintang: <b>${Store.data.stars}</b> &nbsp;•&nbsp; Stiker: <b>${Store.data.stickers.length}/${BS.STICKERS.length}</b><br>` +
        `Sesi belajar selesai: <b>${totalPlays}</b> &nbsp;•&nbsp; Ketepatan jawaban: <b>${totalSoal ? accAll + '%' : '-'}</b>`
      })
    ]));

    /* waktu belajar */
    const time = Store.data.time || {};
    const secToday = (time[todayKey()] && time[todayKey()].__total) || 0;
    const minToday = Math.round(secToday / 60);
    let weekHtml = '';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const k = fmtDate(d);
      const sec = (time[k] && time[k].__total) || 0;
      const min = Math.round(sec / 60);
      const pct = Math.min(100, Math.round(sec / 1800 * 100));
      const lbl = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
      weekHtml += `<div class="week-row"><span class="week-lbl">${lbl}</span>` +
        `<span class="week-bar"><i style="width:${pct}%"></i></span>` +
        `<span class="week-min">${min ? min + ' mnt' : '-'}</span></div>`;
    }
    root.appendChild(UI.el('div', { class: 'panel' }, [
      UI.el('h3', { text: '⏱️ Waktu Belajar' }),
      UI.el('div', { class: 'hint', style: { margin: '0 0 10px' }, html:
        `Hari ini: <b>${minToday} menit</b>` +
        (secToday >= 1200 ? '<br><b>Sudah 20 menit — ajak anak istirahat sejenak ya.</b>' : '')
      }),
      UI.el('div', { html: weekHtml }),
      UI.el('div', { class: 'hint', style: { margin: '8px 0 0', fontSize: '13px' }, text: '7 hari terakhir (maks. 30 menit per hari)' })
    ]));

    const rows = Object.keys(MOD_NAMES).map(id => {
      const s = stats[id];
      const acc = s && s.total ? Math.round(s.correct / s.total * 100) + '%' : '-';
      const last = s && s.last ? new Date(s.last).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
      return `<tr>
        <td>${MOD_NAMES[id]}</td>
        <td>${s ? s.plays : 0}</td>
        <td>${acc}</td>
        <td>${s && s.total ? s.correct + '/' + s.total : '-'}</td>
        <td>${last}</td>
      </tr>`;
    }).join('');

    root.appendChild(UI.el('div', { class: 'panel' }, [
      UI.el('h3', { text: 'Progres per Modul' }),
      UI.el('div', { html: `<table class="report-table">
        <thead><tr><th>Modul</th><th>Sesi</th><th>Ketepatan</th><th>Benar</th><th>Terakhir</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>` })
    ]));

    /* pengaturan */
    const setPanel = UI.el('div', { class: 'panel' }, [UI.el('h3', { text: 'Pengaturan' })]);
    setPanel.appendChild(UI.el('div', { class: 'tools', style: { justifyContent: 'flex-start' } }, [
      UI.el('button', {
        class: 'big-btn ' + (Store.data.settings.voice ? 'green' : 'gray'),
        style: { fontSize: '16px', padding: '12px 18px', minHeight: '48px' },
        text: Store.data.settings.voice ? '🔊 Suara Panduan: AKTIF' : '🔇 Suara Panduan: MATI',
        onclick: (e) => {
          Store.data.settings.voice = !Store.data.settings.voice;
          Store.save();
          e.currentTarget.textContent = Store.data.settings.voice ? '🔊 Suara Panduan: AKTIF' : '🔇 Suara Panduan: MATI';
          e.currentTarget.className = 'big-btn ' + (Store.data.settings.voice ? 'green' : 'gray');
          if (Store.data.settings.voice) Voice.speak('Suara panduan aktif');
        }
      }),
      UI.el('button', {
        class: 'big-btn blue',
        style: { fontSize: '16px', padding: '12px 18px', minHeight: '48px' },
        text: '📱 Pasang Aplikasi',
        onclick: async () => {
          if (window.__deferredInstall) {
            window.__deferredInstall.prompt();
            window.__deferredInstall = null;
          } else {
            UI.toast('Buka menu browser → "Tambahkan ke layar utama"');
          }
        }
      })
    ]));
    root.appendChild(setPanel);

    /* reset */
    root.appendChild(UI.el('div', { class: 'panel' }, [
      UI.el('h3', { text: 'Zona Orang Tua' }),
      UI.el('p', { class: 'hint', text: 'Menghapus semua progres, bintang, dan stiker anak di perangkat ini.' }),
      UI.el('button', {
        class: 'big-btn pink', text: '🗑️ Reset Progres Anak',
        onclick: () => {
          if (confirm('Yakin ingin menghapus semua progres belajar anak? Tindakan ini tidak bisa dibatalkan.')) {
            Store.reset();
            UI.refreshStars();
            UI.toast('Progres berhasil direset');
            Router.go('home');
          }
        }
      })
    ]));

    root.appendChild(UI.el('p', { class: 'hint center', text:
      'Aplikasi ini 100% offline, tanpa iklan, tanpa login, dan tidak mengirim data ke mana pun. Semua data tersimpan di perangkat ini.' }));
    Voice.speak('Laporan orang tua');
  });

  /* ---------- Pelacak waktu belajar (tiap 10 detik saat layar aktif) ---------- */
  function trackTime() {
    if (document.visibilityState !== 'visible') return;
    const t = Store.data.time || (Store.data.time = {});
    const k = todayKey();
    const day = t[k] || (t[k] = {});
    const mod = Router.current || 'home';
    day[mod] = (day[mod] || 0) + 10;
    day.__total = (day.__total || 0) + 10;
    Store.save();
  }
  setInterval(trackTime, 10000);

  /* ---------- Topbar ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const homeBtn = document.getElementById('btn-home');
    homeBtn.addEventListener('click', () => {
      Sound.init(); Sound.click();
      if (Router.current !== 'home') Router.go('home');
      else Voice.speak('Kamu sudah di halaman utama');
    });

    document.getElementById('btn-stars').addEventListener('click', () => {
      Sound.init(); Sound.pop();
      Voice.speak('Kamu punya ' + (Store.data.stars || 0) + ' bintang!');
      UI.toast('⭐ Kamu punya ' + (Store.data.stars || 0) + ' bintang');
    });

    document.getElementById('btn-sticker').addEventListener('click', () => {
      Sound.init(); Sound.click();
      Router.go('stiker');
    });

    document.getElementById('btn-music').addEventListener('click', () => {
      Sound.init();
      Sound.setMusic(!Sound.musicOn);
      Sound.click();
      Voice.speak(Sound.musicOn ? 'Musik dinyalakan' : 'Musik dimatikan');
    });

    document.getElementById('btn-parent').addEventListener('click', () => {
      Sound.init(); Sound.click();
      BS.parentalGate(() => Router.go('orangtua'));
    });

    window.addEventListener('hashchange', () => {
      const h = (location.hash || '').replace(/^#\/?/, '') || 'home';
      if (h !== Router.current && Router.routes[h]) Router.go(h);
    });

    Router.start();
  });

  /* ---------- PWA: install prompt + service worker ---------- */
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__deferredInstall = e;
  });

  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;   /* pemasangan pertama tidak perlu reload */
      reloaded = true;
      location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        /* cek pembaruan tiap kali aplikasi dibuka kembali */
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {});
        });
      }).catch(() => {});
    });
  }
})();
