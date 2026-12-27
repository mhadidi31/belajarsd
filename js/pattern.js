/* ================= MODUL 8: Pola & Urutan ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const PAIRS = [
    ['🍎', '🍌'], ['🐶', '🐱'], ['⭐', '🌙'], ['🔴', '🔵'],
    ['🚗', '🚌'], ['🌸', '🌻'], ['🐟', '🐙'], ['🎈', '🎁']
  ];
  const TRIPLES = [
    ['🔴', '🟡', '🔵'], ['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐰'], ['⭐', '🌙', '☀️']
  ];
  const ALL = ['🍎', '🍌', '🍇', '🐶', '🐱', '🐰', '⭐', '🌙', '☀️', '🔴', '🔵', '🟡', '🚗', '🚌', '🌸', '🐟', '🎈', '🎁'];

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

  /* satu soal: deret dengan 1 slot kosong di akhir */
  function makeQuestion() {
    const kind = Math.random();
    let seq = [], ans;
    if (kind < 0.5) {                       /* AB AB ? */
      const p = pick(PAIRS);
      seq = [p[0], p[1], p[0], p[1], '?'];
      ans = p[0];
    } else if (kind < 0.75) {               /* AA BB ? */
      const p = pick(PAIRS);
      seq = [p[0], p[0], p[1], p[1], '?'];
      ans = p[0];
    } else {                                /* ABC ABC ? */
      const t = pick(TRIPLES);
      seq = [t[0], t[1], t[2], t[0], t[1], '?'];
      ans = t[2];
    }
    const wrong = shuffle(ALL.filter(e => e !== ans)).slice(0, 2);
    return { seq, ans, opts: shuffle([ans, ...wrong]) };
  }

  Router.register('pola', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🔁 Pola & Urutan' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    const TOTAL = 5;
    let qn = 0, correct = 0, mistakes = 0;

    function start() {
      qn = 0; correct = 0; mistakes = 0;
      UI.clear(content);
      next();
    }

    function next() {
      if (qn >= TOTAL) return done();
      qn++;
      const q = makeQuestion();
      UI.clear(content);

      const tiles = UI.el('div', { class: 'pat-row' });
      q.seq.forEach(v => tiles.appendChild(UI.el('span', { class: 'pat-tile' + (v === '?' ? ' blank' : ''), text: v })));

      const opts = UI.el('div', { class: 'opts pat-opts' });
      let answered = false;
      q.opts.forEach(o => {
        const btn = UI.el('button', { class: 'opt', style: { fontSize: '38px' }, text: o });
        btn.addEventListener('click', () => {
          if (answered) return;
          if (o === q.ans) {
            answered = true;
            correct++;
            btn.classList.add('ok');
            Sound.correct();
            BS.confetti(10);
            const blank = tiles.querySelector('.pat-tile.blank');
            blank.textContent = o;
            blank.classList.remove('blank');
            blank.classList.add('filled');
            Voice.speak('Benar!');
            opts.querySelectorAll('button').forEach(b => b.disabled = true);
            BS.Timers.after(next, 900);
          } else {
            mistakes++;
            btn.classList.add('bad');
            Sound.wrong();
            Voice.speak('Coba lagi ya');
            BS.Timers.after(() => btn.classList.remove('bad'), 500);
          }
        });
        opts.appendChild(btn);
      });

      content.appendChild(UI.el('p', { class: 'hint center', text: `Soal ${qn} dari ${TOTAL} — apa lanjutan polanya?` }));
      content.appendChild(UI.el('div', { class: 'panel center' }, [tiles, opts]));
      Voice.speak('Apa lanjutan polanya?');
    }

    function done() {
      UI.clear(content);
      const total = TOTAL + mistakes;
      BS.finishSession('pola', correct, total, {
        title: 'Pola Hebat!',
        text: `Kamu benar ${correct} dari ${TOTAL} soal pola!`,
        say: 'Hebat! Kamu pintar melihat pola!',
        onClose: start
      });
    }

    start();
  });
})();
