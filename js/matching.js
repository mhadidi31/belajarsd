/* ================= MODUL 6: Tarik Garis (Mencocokkan Pasangan) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- Bentuk untuk set "bentuk" ---------- */
  const SH = {
    lingkaran: { svg: '<circle cx="50" cy="50" r="40"/>', c: '#ff8fb1', e: '⚽' },
    persegi:   { svg: '<rect x="12" y="12" width="76" height="76" rx="10"/>', c: '#7ec8ff', e: '📦' },
    segitiga:  { svg: '<polygon points="50,10 92,88 8,88"/>', c: '#ffd166', e: '⛰️' },
    bintang:   { svg: '<polygon points="50,6 61,37 95,37 67,57 78,91 50,71 22,91 33,57 5,37 39,37"/>', c: '#b79bff', e: '⭐' }
  };

  function shapeHtml(id) {
    const s = SH[id];
    return `<svg viewBox="0 0 100 100" width="54" height="54" xmlns="${NS}">
      <g fill="${s.c}" stroke="#4a4160" stroke-width="5" stroke-linejoin="round">${s.svg}</g></svg>`;
  }

  const stars = (n) => `<span class="m-stars">${'⭐'.repeat(n)}</span>`;
  const swatch = (c) => `<span class="m-swatch" style="background:${c}"></span>`;

  /* ---------- Kumpulan soal (4 pasangan per ronde) ---------- */
  const SETS = [
    {
      id: 'angka', say: 'Cocokkan angka dengan jumlah bintangnya!',
      pairs: [
        { l: '2', r: stars(2), s: 'dua bintang' },
        { l: '3', r: stars(3), s: 'tiga bintang' },
        { l: '4', r: stars(4), s: 'empat bintang' },
        { l: '5', r: stars(5), s: 'lima bintang' }
      ]
    },
    {
      id: 'bentuk', say: 'Cocokkan bentuk dengan bendanya!',
      pairs: [
        { l: shapeHtml('lingkaran'), r: '<span class="m-emo">⚽</span>', s: 'bola itu lingkaran' },
        { l: shapeHtml('persegi'), r: '<span class="m-emo">📦</span>', s: 'kotak itu persegi' },
        { l: shapeHtml('segitiga'), r: '<span class="m-emo">⛰️</span>', s: 'gunung itu segitiga' },
        { l: shapeHtml('bintang'), r: '<span class="m-emo">⭐</span>', s: 'bintang itu bintang' }
      ]
    },
    {
      id: 'hewan', say: 'Cocokkan hewan dengan makanannya!',
      pairs: [
        { l: '<span class="m-emo">🐰</span>', r: '<span class="m-emo">🥕</span>', s: 'kelinci makan wortel' },
        { l: '<span class="m-emo">🐵</span>', r: '<span class="m-emo">🍌</span>', s: 'monyet makan pisang' },
        { l: '<span class="m-emo">🐶</span>', r: '<span class="m-emo">🦴</span>', s: 'anjing makan tulang' },
        { l: '<span class="m-emo">🐭</span>', r: '<span class="m-emo">🧀</span>', s: 'tikus makan keju' }
      ]
    },
    {
      id: 'huruf', say: 'Cocokkan huruf besar dengan huruf kecilnya!',
      pairs: [
        { l: 'A', r: 'a', s: 'A dengan a' },
        { l: 'B', r: 'b', s: 'B dengan b' },
        { l: 'M', r: 'm', s: 'M dengan m' },
        { l: 'S', r: 's', s: 'S dengan s' }
      ]
    },
    {
      id: 'warna', say: 'Cocokkan warna dengan bendanya!',
      pairs: [
        { l: swatch('#ff5d5d'), r: '<span class="m-emo">🍎</span>', s: 'merah itu apel' },
        { l: swatch('#ffd166'), r: '<span class="m-emo">🍌</span>', s: 'kuning itu pisang' },
        { l: swatch('#7bd389'), r: '<span class="m-emo">🌳</span>', s: 'hijau itu pohon' },
        { l: swatch('#7ec8ff'), r: '<span class="m-emo">🌊</span>', s: 'biru itu air' }
      ]
    }
  ];

  const LINE_COLORS = ['#ff8fb1', '#7ec8ff', '#7bd389', '#ffd166'];

  Router.register('tarik', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🧩 Tarik Garis' })
    ]));

    const content = UI.el('div');
    root.appendChild(content);

    let queue = UI.shuffle(SETS);
    let qi = 0;

    function nextSet() {
      if (qi >= queue.length) { queue = UI.shuffle(SETS); qi = 0; }
      return queue[qi++];
    }

    function play() {
      const set = nextSet();
      const pairs = set.pairs.map((p, i) => Object.assign({ key: 'p' + i, col: LINE_COLORS[i % LINE_COLORS.length] }, p));
      let mistakes = 0, solved = 0;

      const hint = UI.el('p', { class: 'hint center', text: 'Tarik garis dari kiri ke pasangannya di kanan 👉' });
      const game = UI.el('div', { class: 'm-game' });
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'm-lines');
      svg.setAttribute('aria-hidden', 'true');
      const leftCol = UI.el('div', { class: 'm-col left' });
      const rightCol = UI.el('div', { class: 'm-col right' });
      game.appendChild(svg);
      game.appendChild(leftCol);
      game.appendChild(rightCol);

      const panel = UI.el('div', { class: 'panel' }, [hint, game]);
      content.appendChild(panel);

      function mkLine(color, dash) {
        const ln = document.createElementNS(NS, 'line');
        ln.setAttribute('stroke', color);
        ln.setAttribute('stroke-width', '7');
        ln.setAttribute('stroke-linecap', 'round');
        if (dash) ln.setAttribute('stroke-dasharray', '10 10');
        svg.appendChild(ln);
        return ln;
      }
      function setLine(ln, x1, y1, x2, y2) {
        ln.setAttribute('x1', x1); ln.setAttribute('y1', y1);
        ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
      }
      function anchor(el) {
        const g = game.getBoundingClientRect(), r = el.getBoundingClientRect();
        return {
          x: (el.dataset.side === 'left' ? r.right : r.left) - g.left,
          y: r.top - g.top + r.height / 2
        };
      }
      function local(e) {
        const g = game.getBoundingClientRect();
        return { x: e.clientX - g.left, y: e.clientY - g.top };
      }

      const itemsByKey = {};

      function makeItem(pair, side) {
        const el = UI.el('button', {
          class: 'm-item',
          dataset: { key: pair.key, side: side },
          'aria-label': (side === 'left' ? 'Gambar kiri' : 'Gambar kanan'),
          html: side === 'left' ? pair.l : pair.r
        });
        let drag = null;

        el.addEventListener('pointerdown', (e) => {
          if (el.classList.contains('solved')) return;
          e.preventDefault();
          Sound.init(); Sound.click();
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          const a = anchor(el);
          const ln = mkLine('#b79bff', true);
          setLine(ln, a.x, a.y, a.x, a.y);
          drag = { id: e.pointerId, line: ln, from: a };
          el.classList.add('dragging');
        });

        el.addEventListener('pointermove', (e) => {
          if (!drag || e.pointerId !== drag.id) return;
          const p = local(e);
          setLine(drag.line, drag.from.x, drag.from.y, p.x, p.y);
        });

        function endDrag(e, cancelled) {
          if (!drag || e.pointerId !== drag.id) return;
          const d = drag;
          drag = null;
          el.classList.remove('dragging');
          d.line.remove();
          if (cancelled) return;

          const under = document.elementFromPoint(e.clientX, e.clientY);
          const target = under && under.closest ? under.closest('.m-item') : null;

          if (!target || target === el || target.dataset.side === el.dataset.side || target.classList.contains('solved')) {
            return; /* dilepas di tempat kosong: batalkan */
          }

          if (target.dataset.key === el.dataset.key) {
            const pair = pairs.find(p => p.key === el.dataset.key);
            const a = anchor(el), b = anchor(target);
            const ln = mkLine(pair.col, false);
            setLine(ln, a.x, a.y, b.x, b.y);
            el.classList.add('solved');
            target.classList.add('solved');
            Sound.correct();
            BS.confetti(8);
            if (pair.s) Voice.speak('Benar! ' + pair.s);
            solved++;
            if (solved >= pairs.length) {
              BS.Timers.after(() => {
                BS.finishSession('tarik', pairs.length, pairs.length + mistakes, {
                  title: 'Hebat!',
                  text: 'Semua garis sudah tersambung dengan benar!',
                  say: 'Hebat! Semua pasangan sudah cocok! Kamu dapat bintang!',
                  onClose: () => { UI.clear(content); play(); }
                });
              }, 850);
            }
          } else {
            mistakes++;
            Sound.wrong();
            Voice.speak('Belum cocok, coba lagi ya');
            [el, target].forEach(x => {
              x.classList.add('shake');
              BS.Timers.after(() => x.classList.remove('shake'), 450);
            });
          }
        }

        el.addEventListener('pointerup', (e) => endDrag(e, false));
        el.addEventListener('pointercancel', (e) => endDrag(e, true));
        return el;
      }

      /* susun item: kiri sesuai urutan, kanan diacak */
      const lefts = pairs.slice();
      const rights = UI.shuffle(pairs.slice());
      lefts.forEach(p => { const el = makeItem(p, 'left'); itemsByKey['L' + p.key] = el; leftCol.appendChild(el); });
      rights.forEach(p => { const el = makeItem(p, 'right'); itemsByKey['R' + p.key] = el; rightCol.appendChild(el); });

      /* gambar ulang garis bila layar berputar / berubah ukuran */
      function onResize() {
        if (!game.isConnected) { window.removeEventListener('resize', onResize); return; }
        Array.from(svg.querySelectorAll('line')).forEach(ln => ln.remove());
        pairs.forEach(p => {
          const a = itemsByKey['L' + p.key], b = itemsByKey['R' + p.key];
          if (a && b && a.classList.contains('solved') && b.classList.contains('solved')) {
            const pa = anchor(a), pb = anchor(b);
            const ln = mkLine(p.col, false);
            setLine(ln, pa.x, pa.y, pb.x, pb.y);
          }
        });
      }
      window.addEventListener('resize', onResize);

      Voice.speak(set.say || 'Tarik garis dari gambar di kiri ke pasangannya di kanan.');
    }

    play();
  });
})();
