/* ================= MODUL: Materi (Lembar Kerja & Flashcard) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const M = window.MATERI || { cats: [], items: [] };
  const SAY = {
    mewarnai: 'Ayo mewarnai! Pilih warna kesukaanmu.',
    tulis: 'Menulis dan menebalkan garis',
    baca: 'Belajar membaca',
    hitung: 'Belajar berhitung',
    inggris: 'Ayo belajar bahasa Inggris!',
    hijaiyah: 'Ayo belajar huruf hijaiyah!',
    coding: 'Ayo belajar coding dan logika!',
    flashcard: 'Kartu belajar untuk kamu!',
    kinder: 'Buku kerja dan latihan untuk anak TK!',
    hiasan: 'Poster dan hiasan kelas!',
    lain: 'Lembar kerja lainnya!'
  };

  const CAT = {};
  M.cats.forEach(c => { CAT[c.id] = c; });
  const BY_CAT = {};
  M.items.forEach(it => { (BY_CAT[it.c] = BY_CAT[it.c] || []).push(it); });

  const pageUrl = (it, n) => 'materi/' + it.c + '/' + it.i + '/' + String(n).padStart(2, '0') + '.webp';

  function head(root, title, back) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: back }),
      UI.el('h2', { text: title })
    ]));
  }

  /* ---------- 1. Daftar kategori ---------- */
  Router.register('materi', function (root) {
    head(root, '📄 Materi & Lembar Kerja', () => Router.go('home'));

    root.appendChild(UI.el('p', { class: 'hint', text: 'Lembar kerja, flashcard, dan buku latihan siap cetak. Pilih kategorinya ya!' }));

    /* pencarian */
    const searchWrap = UI.el('div', { class: 'm-search-wrap' });
    const input = UI.el('input', {
      class: 'm-search', type: 'search', placeholder: '🔎 Cari lembar kerja...',
      oninput: () => renderResults(input.value)
    });
    searchWrap.appendChild(input);
    root.appendChild(searchWrap);

    const resultBox = UI.el('div', { class: 'm-grid' });
    root.appendChild(resultBox);

    const catBox = UI.el('div', { class: 'cards' });
    M.cats.forEach((c, i) => {
      const items = BY_CAT[c.id] || [];
      if (!items.length) return;
      const pages = items.reduce((s, it) => s + (it.n || 1), 0);
      catBox.appendChild(UI.el('button', {
        class: 'card m-cat ' + c.cls,
        style: { animationDelay: (i * 0.05) + 's' },
        onclick: () => {
          Sound.init(); Sound.pop();
          Voice.speak(SAY[c.id] || c.ttl);
          setTimeout(() => Router.go('materi-cat', { cat: c.id }), 200);
        }
      }, [
        UI.el('span', { class: 'm-cat-cover' }, [
          UI.el('img', { src: pageUrl(items[0], 1), alt: c.ttl, loading: 'lazy' })
        ]),
        UI.el('span', { class: 'm-cat-ico', text: c.ico }),
        UI.el('span', { class: 'ttl', text: c.ttl }),
        UI.el('span', { class: 'sub', text: items.length + ' lembar · ' + pages + ' hal' })
      ]));
    });
    root.appendChild(catBox);

    function renderResults(q) {
      UI.clear(resultBox);
      const s = (q || '').trim().toLowerCase();
      if (s.length < 2) return;
      const found = M.items.filter(it => (it.t || '').toLowerCase().includes(s)).slice(0, 60);
      if (!found.length) {
        resultBox.appendChild(UI.el('p', { class: 'hint center', text: 'Belum ada yang cocok. Coba kata lain ya 😊' }));
        return;
      }
      resultBox.appendChild(UI.el('p', { class: 'hint', text: found.length + ' lembar ditemukan' }));
      const grid = UI.el('div', { class: 'm-grid' });
      found.forEach(it => grid.appendChild(itemCard(it)));
      resultBox.appendChild(grid);
    }
  });

  function itemCard(it) {
    const cat = CAT[it.c] || { ttl: '' };
    return UI.el('button', {
      class: 'm-item',
      onclick: () => {
        Sound.init(); Sound.click();
        Router.go('materi-view', { cat: it.c, id: it.i });
      }
    }, [
      UI.el('span', { class: 'm-thumb' }, [
        UI.el('img', { src: pageUrl(it, 1), alt: it.t, loading: 'lazy' })
      ]),
      UI.el('span', { class: 'm-ttl', text: it.t }),
      UI.el('span', { class: 'm-meta', text: cat.ttl + ' · ' + (it.n || 1) + ' hal' })
    ]);
  }

  /* ---------- 2. Daftar lembar dalam 1 kategori ---------- */
  Router.register('materi-cat', function (root, p) {
    if (!p.cat || !CAT[p.cat]) { Router.go('materi'); return; }
    const cat = CAT[p.cat];
    const items = BY_CAT[cat.id] || [];
    head(root, cat.ico + ' ' + cat.ttl, () => Router.go('materi'));

    const grid = UI.el('div', { class: 'm-grid' });
    root.appendChild(grid);

    let shown = 0;
    const more = UI.el('button', { class: 'big-btn blue m-more', text: '⬇️ Tampilkan lebih banyak' });
    const chunk = () => {
      const next = items.slice(shown, shown + 30);
      next.forEach(it => grid.appendChild(itemCard(it)));
      shown += next.length;
      if (shown >= items.length) more.classList.add('hidden');
    };
    more.onclick = () => { Sound.click(); chunk(); };
    chunk();
    root.appendChild(more);

    Voice.speak(SAY[cat.id] || cat.ttl);
  });

  /* ---------- 3. Penampil halaman ---------- */
  Router.register('materi-view', function (root, p) {
    const it = p.id ? M.items.find(x => x.i === p.id) : null;
    if (!it) { Router.go('materi'); return; }
    const cat = CAT[it.c] || { ttl: '' };
    const total = it.n || 1;
    let page = 1;
    let zoom = false;

    head(root, it.t.length > 26 ? it.t.slice(0, 25) + '…' : it.t, () => Router.go('materi-cat', { cat: it.c }));

    const img = UI.el('img', { class: 'm-page-img', src: pageUrl(it, 1), alt: it.t, draggable: 'false' });
    const stage = UI.el('div', { class: 'm-stage' }, [img]);
    const counter = UI.el('span', { class: 'm-counter', text: '1 / ' + total });

    const btnPrev = UI.el('button', { class: 'm-nav', text: '⬅️', 'aria-label': 'Halaman sebelumnya', onclick: () => go(page - 1) });
    const btnNext = UI.el('button', { class: 'm-nav', text: '➡️', 'aria-label': 'Halaman berikutnya', onclick: () => go(page + 1) });
    const btnZoom = UI.el('button', { class: 'm-tool', text: '🔍', title: 'Perbesar', onclick: () => { Sound.click(); zoom = !zoom; stage.classList.toggle('zoom', zoom); btnZoom.classList.toggle('on', zoom); } });
    const btnPrint = UI.el('button', { class: 'm-tool', text: '🖨️', title: 'Cetak', onclick: () => printPage(pageUrl(it, page)) });
    const linkDl = UI.el('a', { class: 'm-tool', href: pageUrl(it, 1), download: it.i + '-' + it.t + '.webp', title: 'Simpan gambar', text: '⬇️' });

    /* lompat halaman (untuk buku yang halamannya banyak) */
    const jumpGrid = UI.el('div', { class: 'm-jump-grid' });
    const jumpWrap = UI.el('div', { class: 'm-jump', hidden: 'hidden' }, [jumpGrid]);
    let jumpBuilt = false;
    const btnJump = UI.el('button', { class: 'm-tool', text: '🔢', title: 'Lompat ke halaman', onclick: () => toggleJump() });

    function buildJump() {
      if (jumpBuilt) return;
      jumpBuilt = true;
      for (let n = 1; n <= total; n++) {
        jumpGrid.appendChild(UI.el('button', {
          class: 'm-jnum', text: String(n),
          onclick: () => { toggleJump(false); go(n); }
        }));
      }
    }
    function markJump() {
      jumpGrid.querySelectorAll('.m-jnum').forEach(b => b.classList.toggle('cur', Number(b.textContent) === page));
      const cur = jumpGrid.querySelector('.m-jnum.cur');
      if (cur) cur.scrollIntoView({ block: 'nearest' });
    }
    function toggleJump(force) {
      buildJump();
      const show = force === undefined ? jumpWrap.hasAttribute('hidden') : force;
      if (show) { jumpWrap.removeAttribute('hidden'); markJump(); jumpWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      else jumpWrap.setAttribute('hidden', 'hidden');
      btnJump.classList.toggle('on', show);
    }

    root.appendChild(UI.el('div', { class: 'm-viewer' }, [
      stage,
      UI.el('div', { class: 'm-controls' }, [btnPrev, counter, btnNext]),
      UI.el('div', { class: 'm-tools' }, [btnZoom, btnJump, btnPrint, linkDl]),
      jumpWrap
    ]));

    root.appendChild(UI.el('p', { class: 'hint center', text: cat.ttl + ' · ' + total + ' halaman · geser untuk pindah halaman' }));

    function go(n) {
      if (n < 1 || n > total) return;
      page = n;
      img.src = pageUrl(it, page);
      counter.textContent = page + ' / ' + total;
      if (jumpBuilt) markJump();
      linkDl.href = pageUrl(it, page);
      linkDl.setAttribute('download', it.i + '-hal' + page + '.webp');
      btnPrev.disabled = page === 1;
      btnNext.disabled = page === total;
      Sound.click();
      window.scrollTo(0, 0);
      if (page < total) { const pre = new Image(); pre.src = pageUrl(it, page + 1); }
    }
    go(1);

    /* geser (swipe) */
    let sx = 0, sy = 0;
    stage.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    stage.addEventListener('touchend', e => {
      const t = e.changedTouches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? page + 1 : page - 1);
    }, { passive: true });
  });

  /* ---------- Cetak ---------- */
  function printPage(url) {
    Sound.click();
    let area = document.getElementById('print-area');
    if (!area) {
      area = document.createElement('div');
      area.id = 'print-area';
      document.body.appendChild(area);
    }
    UI.clear(area);
    const im = new Image();
    im.onload = () => setTimeout(() => window.print(), 150);
    im.onerror = () => setTimeout(() => window.print(), 150);
    im.src = url;
    area.appendChild(im);
  }

  BS.materiCount = M.items.length;
})();
