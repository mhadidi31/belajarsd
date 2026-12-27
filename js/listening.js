/* ================= MODUL 9: Kuis Dengar (Audio → Pilih Gambar) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const BANK = [
    { e: '🐱', n: 'Kucing' }, { e: '🐶', n: 'Anjing' }, { e: '🐘', n: 'Gajah' },
    { e: '🦁', n: 'Singa' }, { e: '🐰', n: 'Kelinci' }, { e: '🐟', n: 'Ikan' },
    { e: '🦋', n: 'Kupu-kupu' }, { e: '🐝', n: 'Lebah' }, { e: '🍎', n: 'Apel' },
    { e: '🍌', n: 'Pisang' }, { e: '🚗', n: 'Mobil' }, { e: '🚌', n: 'Bus' },
    { e: '⚽', n: 'Bola' }, { e: '📚', n: 'Buku' }, { e: '🌳', n: 'Pohon' },
    { e: '☂️', n: 'Payung' }, { e: '🥛', n: 'Susu' }, { e: '🏠', n: 'Rumah' }
  ];

  const shuffle = (a) => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

  Router.register('dengar', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🎧 Kuis Dengar' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    const TOTAL = 6;
    let qn = 0, correct = 0, mistakes = 0;

    function start() { qn = 0; correct = 0; mistakes = 0; next(); }

    function next() {
      if (qn >= TOTAL) {
        return BS.finishSession('dengar', correct, TOTAL + mistakes, {
          title: 'Telinga Emas!',
          text: `Kamu benar ${correct} dari ${TOTAL} soal dengar!`,
          say: 'Hebat! Kamu mendengar dengan baik!',
          onClose: start
        });
      }
      qn++;
      const target = BANK[Math.floor(Math.random() * BANK.length)];
      const others = shuffle(BANK.filter(x => x.e !== target.e)).slice(0, 2);
      const opts = shuffle([target, ...others]);

      UI.clear(content);
      const hearBtn = UI.el('button', {
        class: 'big-btn purple', text: '🔊 Dengar Lagi',
        onclick: () => { Sound.pop(); Voice.speak(target.n, { rate: 0.8 }); }
      });
      const grid = UI.el('div', { class: 'opts listen-opts' });
      let answered = false;

      opts.forEach(o => {
        const btn = UI.el('button', { class: 'opt listen-opt', text: o.e });
        btn.addEventListener('click', () => {
          if (answered) return;
          if (o.e === target.e) {
            answered = true;
            correct++;
            btn.classList.add('ok');
            Sound.correct();
            BS.confetti(10);
            Voice.speak('Benar! ' + target.n);
            grid.querySelectorAll('button').forEach(b => b.disabled = true);
            const label = UI.el('p', { class: 'hint center', text: target.e + ' ' + target.n, style: { fontSize: '20px', margin: '10px 0 0' } });
            grid.parentElement.appendChild(label);
            BS.Timers.after(next, 1700);
          } else {
            mistakes++;
            btn.classList.add('bad');
            Sound.wrong();
            Voice.speak('Bukan itu, coba dengar lagi');
            BS.Timers.after(() => btn.classList.remove('bad'), 500);
          }
        });
        grid.appendChild(btn);
      });

      content.appendChild(UI.el('p', { class: 'hint center', text: `Soal ${qn} dari ${TOTAL} — dengar baik-baik, lalu pilih gambarnya.` }));
      content.appendChild(UI.el('div', { class: 'panel center' }, [hearBtn, grid]));
      Voice.speak('Mana ' + target.n + '?');
    }

    start();
  });
})();
