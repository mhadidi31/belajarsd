/* ================= APP: Beranda, Buku Stiker, Laporan Orang Tua ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Store, Router } = BS;

  const MODULES = [
    { id: 'warna', ico: '🎨', ttl: 'Mewarnai', sub: 'Warna & gambar', cls: 'c-pink', say: 'Mewarnai dan menggambar' },
    { id: 'baca', ico: '📚', ttl: 'Membaca', sub: 'Huruf & suku kata', cls: 'c-blue', say: 'Belajar membaca' },
    { id: 'hitung', ico: '🔢', ttl: 'Berhitung', sub: 'Angka & hitungan', cls: 'c-yellow', say: 'Belajar berhitung' },
    { id: 'tulis', ico: '✏️', ttl: 'Menulis', sub: 'Menebalkan garis', cls: 'c-green', say: 'Menulis dan menebalkan garis' },
    { id: 'logika', ico: '🧠', ttl: 'Logika', sub: 'Bentuk & sekolah', cls: 'c-purple', say: 'Logika, bentuk, dan persiapan sekolah' },
    { id: 'tarik', ico: '🧩', ttl: 'Tarik Garis', sub: 'Cocokkan pasangan', cls: 'c-teal', say: 'Tarik garis, cocokkan pasangannya' }
  ];

  const MOD_NAMES = {
    warna: 'Mewarnai', baca: 'Membaca', hitung: 'Berhitung', tulis: 'Menulis', logika: 'Logika', tarik: 'Tarik Garis'
  };

  /* ---------- BERANDA ---------- */
  Router.register('home', function (root) {
    root.appendChild(UI.el('div', { class: 'home-hero' }, [
      UI.el('div', { class: 'mascot', text: '🦉' }),
      UI.el('h1', { text: 'Halo, teman kecil!' }),
      UI.el('p', { text: 'Mau belajar apa hari ini?' })
    ]));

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

    setTimeout(() => Voice.speak('Halo teman kecil! Mau belajar apa hari ini? Pilih gambar ya.'), 350);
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
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
