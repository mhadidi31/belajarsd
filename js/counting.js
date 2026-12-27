/* ================= MODUL 3: Belajar Berhitung ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice } = BS;

  const NUMWORD = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan',
    'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas',
    'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'];
  const OBJ = ['🍎', '⭐', '🍌', '🎈', '🐟', '🌸', '🍊', '🐤'];

  const SUBDEFS = [
    { id: 'angka', i: '🔢', l: 'Kenal Angka' },
    { id: 'hitung', i: '➕', l: 'Tambah Kurang' },
    { id: 'banding', i: '⚖️', l: 'Bandingkan' }
  ];

  function subtabs(root, active, onChange) {
    const row = UI.el('div', { class: 'subtabs' });
    SUBDEFS.forEach(d => {
      row.appendChild(UI.el('button', {
        class: 'subtab' + (d.id === active ? ' active' : ''), text: d.i + ' ' + d.l,
        onclick: () => { BS.click(); Voice.speak(d.l); onChange(d.id); }
      }));
    });
    root.appendChild(row);
    return row;
  }

  /* ---------- 3a. Kenal Angka 1-20 ---------- */
  function viewAngka(box) {
    const tapped = new Set();
    let rewarded = false;
    const bigNum = UI.el('div', { class: 'big-letter', text: '1' });
    const bigWord = UI.el('div', { class: 'word-text', text: 'satu' });
    const objs = UI.el('div', { class: 'obj-row' });
    const panel = UI.el('div', { class: 'panel center' }, [bigNum, bigWord, objs]);
    const grid = UI.el('div', { class: 'grid-letters' });

    function pick(n, idx) {
      bigNum.textContent = String(n);
      bigNum.style.animation = 'none';
      void bigNum.offsetWidth;
      bigNum.style.animation = '';
      bigWord.textContent = NUMWORD[n];
      objs.innerHTML = '';
      const emoji = OBJ[n % OBJ.length];
      for (let i = 0; i < n; i++) {
        const s = UI.el('span', { text: emoji });
        s.style.animationDelay = (i * 0.05) + 's';
        objs.appendChild(s);
      }
      grid.querySelectorAll('.lt').forEach(x => x.classList.remove('sel'));
      grid.children[idx - 1].classList.add('sel');
      Sound.pop();
      Voice.speak(NUMWORD[n] + '! Ada ' + NUMWORD[n] + ' ' + (emoji === '⭐' ? 'bintang' : 'benda') + '.');
      tapped.add(n);
      if (!rewarded && tapped.size >= 8) {
        rewarded = true;
        BS.finishSession('hitung', 8, 8, { title: 'Hebat!', text: 'Kamu sudah kenal banyak angka!', say: 'Hebat! Kamu sudah kenal banyak angka!' });
      }
    }

    for (let n = 1; n <= 20; n++) {
      const btn = UI.el('button', { class: 'lt', text: String(n), onclick: () => { BS.click(); pick(n, n); } });
      grid.appendChild(btn);
    }

    box.appendChild(UI.el('p', { class: 'hint center', text: 'Sentuh angka untuk mendengar namanya dan menghitung bendanya.' }));
    box.appendChild(panel);
    box.appendChild(grid);
    Voice.speak('Ayo kenal angka satu sampai dua puluh. Sentuh angkanya!');
  }

  /* ---------- 3b. Tambah Kurang ---------- */
  function viewHitung(box) {
    const TOTAL = 5;
    let round = 0, correctRounds = 0, wrongThisRound = false;

    const prog = UI.el('div', { class: 'hint center' });
    const qEl = UI.el('div', { class: 'quiz-q' });
    const vis = UI.el('div', { class: 'center' });
    const optsEl = UI.el('div', { class: 'opts' });
    const panel = UI.el('div', { class: 'panel' }, [prog, qEl, vis, optsEl]);

    function objGroup(n, emoji, goneCount) {
      const row = UI.el('div', { class: 'obj-row' });
      for (let i = 0; i < n; i++) {
        const s = UI.el('span', { text: emoji, class: i >= n - (goneCount || 0) ? 'gone' : '' });
        row.appendChild(s);
      }
      return row;
    }

    function newRound() {
      if (round >= TOTAL) return;
      wrongThisRound = false;
      const isAdd = Math.random() < 0.5;
      let a, b, ans, emoji = OBJ[UI.rnd(OBJ.length)];
      if (isAdd) {
        a = 2 + UI.rnd(8);          // 2..9
        b = 1 + UI.rnd(Math.min(9, 15 - a)); // hasil <= 15
        ans = a + b;
      } else {
        a = 4 + UI.rnd(7);          // 4..10
        b = 1 + UI.rnd(a - 2);      // sisa >= 2
        ans = a - b;
      }

      prog.textContent = 'Soal ' + (round + 1) + ' dari ' + TOTAL;
      qEl.textContent = isAdd ? `${a} + ${b} = ?` : `${a} - ${b} = ?`;

      vis.innerHTML = '';
      if (isAdd) {
        const wrap = UI.el('div', { class: 'eq-visual' }, [
          UI.el('div', { class: 'box' }, [objGroup(a, emoji)]),
          UI.el('span', { text: '+' }),
          UI.el('div', { class: 'box' }, [objGroup(b, emoji)]),
          UI.el('span', { text: '=' }),
          UI.el('span', { text: '❓' })
        ]);
        vis.appendChild(wrap);
        Voice.speak(NUMWORD[a] + ' tambah ' + NUMWORD[b] + ', berapa?');
      } else {
        const wrap = UI.el('div', { class: 'eq-visual' }, [
          UI.el('div', { class: 'box' }, [objGroup(a, emoji, b)]),
          UI.el('span', { text: '=' }),
          UI.el('span', { text: '❓' })
        ]);
        vis.appendChild(wrap);
        Voice.speak(NUMWORD[a] + ' dikurangi ' + NUMWORD[b] + ', berapa?');
      }

      // pilihan jawaban
      const set = new Set([ans]);
      while (set.size < 4) {
        const v = ans + (UI.rnd(7) - 3);
        if (v >= 0 && v !== ans) set.add(v);
      }
      optsEl.innerHTML = '';
      UI.shuffle([...set]).forEach(v => {
        const btn = UI.el('button', { class: 'opt', text: String(v) });
        btn.addEventListener('click', () => {
          if (v === ans) {
            btn.classList.add('ok');
            Sound.correct();
            BS.confetti(10);
            if (!wrongThisRound) correctRounds++;
            round++;
            Voice.speak('Benar! ' + NUMWORD[ans]);
            optsEl.querySelectorAll('button').forEach(b => b.disabled = true);
            BS.Timers.after(() => {
              if (round >= TOTAL) {
                BS.finishSession('hitung', correctRounds, TOTAL, {
                  title: 'Pintar!', text: `Kamu benar ${correctRounds} dari ${TOTAL} soal!`,
                  say: 'Pintar! Kamu jago berhitung!'
                });
              } else newRound();
            }, 1000);
          } else {
            wrongThisRound = true;
            btn.classList.add('bad');
            Sound.wrong();
            Voice.speak('Belum tepat, coba lagi ya');
            BS.Timers.after(() => btn.classList.remove('bad'), 500);
          }
        });
        optsEl.appendChild(btn);
      });
    }

    box.appendChild(panel);
    newRound();
  }

  /* ---------- 3c. Bandingkan ---------- */
  function viewBanding(box) {
    const TOTAL = 5;
    let round = 0, correctRounds = 0;

    const prog = UI.el('div', { class: 'hint center' });
    const qEl = UI.el('div', { class: 'quiz-q' });
    const cards = UI.el('div', { class: 'opts' });
    const panel = UI.el('div', { class: 'panel' }, [prog, qEl, cards]);

    function newRound() {
      if (round >= TOTAL) return;
      let a = 1 + UI.rnd(9), b = 1 + UI.rnd(9);
      while (a === b) b = 1 + UI.rnd(9);
      const wantMore = Math.random() < 0.6;
      const correctSide = (wantMore ? a > b : a < b) ? 'A' : 'B';
      const emojiA = OBJ[UI.rnd(OBJ.length)], emojiB = OBJ[UI.rnd(OBJ.length)];
      let answered = false;

      prog.textContent = 'Soal ' + (round + 1) + ' dari ' + TOTAL;
      qEl.textContent = wantMore ? 'Mana yang LEBIH BANYAK?' : 'Mana yang LEBIH SEDIKIT?';
      Voice.speak(wantMore ? 'Mana yang lebih banyak?' : 'Mana yang lebih sedikit?');

      cards.innerHTML = '';
      [['A', a, emojiA], ['B', b, emojiB]].forEach(([side, n, emoji]) => {
        const card = UI.el('button', { class: 'opt', style: { flexDirection: 'column', gap: '4px' } });
        const row = UI.el('div', { class: 'obj-row', style: { fontSize: '26px', margin: '0' } });
        for (let i = 0; i < n; i++) row.appendChild(UI.el('span', { text: emoji }));
        card.appendChild(row);
        card.appendChild(UI.el('div', { text: side === 'A' ? 'Kiri' : 'Kanan', style: { fontSize: '15px', color: '#6b6390' } }));
        card.addEventListener('click', () => {
          if (answered) return;
          if (side === correctSide) {
            answered = true;
            card.classList.add('ok');
            Sound.correct();
            BS.confetti(10);
            correctRounds++;
            round++;
            Voice.speak(wantMore ? 'Benar! Ini yang lebih banyak.' : 'Benar! Ini yang lebih sedikit.');
            cards.querySelectorAll('button').forEach(b => b.disabled = true);
            BS.Timers.after(() => {
              if (round >= TOTAL) {
                BS.finishSession('hitung', correctRounds, TOTAL, {
                  title: 'Hebat!', text: `Kamu benar ${correctRounds} dari ${TOTAL} soal!`,
                  say: 'Hebat! Kamu bisa membandingkan banyak benda!'
                });
              } else newRound();
            }, 1000);
          } else {
            card.classList.add('bad');
            Sound.wrong();
            BS.Timers.after(() => card.classList.remove('bad'), 500);
          }
        });
        cards.appendChild(card);
      });
    }

    box.appendChild(panel);
    newRound();
  }

  BS.Router.register('hitung', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => BS.Router.go('home') }),
      UI.el('h2', { text: '🔢 Belajar Berhitung' })
    ]));
    const tabRow = subtabs(root, 'angka', show);
    const content = UI.el('div');
    root.appendChild(content);

    function show(sub) {
      Array.from(tabRow.children).forEach((b, i) => b.classList.toggle('active', SUBDEFS[i].id === sub));
      UI.clear(content);
      if (sub === 'angka') viewAngka(content);
      else if (sub === 'hitung') viewHitung(content);
      else viewBanding(content);
    }
    show('angka');
  });
})();
