/* ================= MODUL 11: Puzzle Gambar ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const PICS = [
    { e: '🦁', a: '#ffe9b8', b: '#ffc078' },
    { e: '🚀', a: '#d9ecff', b: '#9ec9ff' },
    { e: '🌈', a: '#ffe3f1', b: '#b79bff' },
    { e: '🐠', a: '#d6f5ff', b: '#7ec8ff' },
    { e: '🦋', a: '#e8fbe6', b: '#7bd389' },
    { e: '🌻', a: '#fff6cc', b: '#ffd166' }
  ];

  function makePicture(pic) {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 360;
    const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 360, 360);
    gr.addColorStop(0, pic.a); gr.addColorStop(1, pic.b);
    x.fillStyle = gr; x.fillRect(0, 0, 360, 360);
    /* bintang-bintang kecil penghias */
    x.fillStyle = 'rgba(255,255,255,.55)';
    [[40, 50, 8], [300, 80, 6], [70, 300, 7], [310, 300, 9], [180, 40, 5]].forEach(([cx, cy, r]) => {
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    });
    x.font = '210px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(pic.e, 180, 190);
    return c.toDataURL('image/png');
  }

  Router.register('puzzle', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🧩 Puzzle Gambar' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    let n = 2;          /* 2 = 4 potong, 3 = 9 potong */
    let mistakes = 0;
    let picIdx = -1;

    const tabRow = UI.el('div', { class: 'subtabs', style: { marginBottom: '10px' } });
    [['2', '4 potong'], ['3', '9 potong']].forEach(([v, lbl]) => {
      const b = UI.el('button', {
        class: 'subtab' + (v === '2' ? ' active' : ''), text: lbl,
        onclick: () => {
          BS.click();
          n = parseInt(v, 10);
          tabRow.querySelectorAll('.subtab').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          newRound();
        }
      });
      tabRow.appendChild(b);
    });
    root.insertBefore(tabRow, content);

    function newRound() {
      picIdx = (picIdx + 1) % PICS.length;
      mistakes = 0;
      const pic = PICS[picIdx];
      const url = makePicture(pic);

      UI.clear(content);

      const slots = UI.el('div', { class: 'pz-grid', style: { gridTemplateColumns: `repeat(${n}, 1fr)` } });
      const tray = UI.el('div', { class: 'pz-tray', style: { gridTemplateColumns: `repeat(${Math.min(n + 1, 5)}, 1fr)` } });

      const pieces = [];
      for (let i = 0; i < n * n; i++) {
        const slot = UI.el('div', { class: 'pz-slot', dataset: { i: String(i) } });
        slot.addEventListener('click', () => onSlot(slot));
        slots.appendChild(slot);

        const col = i % n, row = Math.floor(i / n);
        const piece = UI.el('button', {
          class: 'pz-piece', dataset: { i: String(i) },
          style: {
            backgroundImage: `url(${url})`,
            backgroundSize: `${n * 100}% ${n * 100}%`,
            backgroundPosition: `${n > 1 ? (col * 100 / (n - 1)) : 0}% ${n > 1 ? (row * 100 / (n - 1)) : 0}%`
          }
        });
        piece.addEventListener('click', (e) => {
          e.stopPropagation();
          if (piece.classList.contains('placed')) return;
          Sound.click();
          pieces.forEach(p => p.classList.remove('sel'));
          piece.classList.add('sel');
          selected = piece;
          Voice.speak('Sekarang ketuk tempatnya.');
        });
        pieces.push(piece);
      }

      let selected = null;
      UI.shuffle(pieces).forEach(p => tray.appendChild(p));

      function onSlot(slot) {
        if (!selected) {
          Voice.speak('Pilih potongan dulu ya.');
          return;
        }
        if (slot.firstChild) return;                     /* sudah terisi */
        if (selected.dataset.i === slot.dataset.i) {
          selected.classList.remove('sel');
          selected.classList.add('placed');
          selected.style.borderRadius = '0';
          slot.appendChild(selected);
          slot.classList.add('filled');
          Sound.correct();
          selected = null;
          if (slots.querySelectorAll('.pz-slot.filled').length === n * n) {
            BS.confetti(20);
            BS.Timers.after(() => {
              BS.finishSession('puzzle', 1, 1 + mistakes, {
                title: 'Puzzle Selesai!',
                text: 'Kamu berhasil menyusun gambar ' + pic.e + '!',
                say: 'Hebat! Gambarnya sudah jadi! Kamu dapat bintang!',
                onClose: newRound
              });
            }, 700);
          }
        } else {
          mistakes++;
          Sound.wrong();
          slot.classList.add('bad');
          BS.Timers.after(() => slot.classList.remove('bad'), 450);
          selected.classList.add('bad');
          BS.Timers.after(() => selected && selected.classList.remove('bad'), 450);
          Voice.speak('Belum pas, coba tempat lain ya.');
        }
      }

      content.appendChild(UI.el('p', { class: 'hint center', text: 'Ketuk satu potongan, lalu ketuk tempat kosong yang cocok.' }));
      content.appendChild(UI.el('div', { class: 'panel' }, [slots]));
      content.appendChild(UI.el('div', { class: 'panel' }, [
        UI.el('p', { class: 'hint center', text: 'Potongan gambar', style: { margin: '0 0 10px' } }),
        tray
      ]));
      Voice.speak('Susun potongan gambar jadi gambar utuh. Ketuk potongan lalu ketuk tempatnya.');
    }

    newRound();
  });
})();
