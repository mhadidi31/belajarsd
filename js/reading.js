/* ================= MODUL 2: Belajar Membaca ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice } = BS;

  const LETTERS = [
    { c: 'A', n: 'a', w: 'Apel', e: '🍎', v: true },
    { c: 'B', n: 'be', w: 'Bola', e: '⚽' },
    { c: 'C', n: 'ce', w: 'Cicak', e: '🦎' },
    { c: 'D', n: 'de', w: 'Domba', e: '🐑' },
    { c: 'E', n: 'e', w: 'Es', e: '🧊', v: true },
    { c: 'F', n: 'ef', w: 'Foto', e: '📷' },
    { c: 'G', n: 'ge', w: 'Gajah', e: '🐘' },
    { c: 'H', n: 'ha', w: 'Harimau', e: '🐯' },
    { c: 'I', n: 'i', w: 'Ikan', e: '🐟', v: true },
    { c: 'J', n: 'je', w: 'Jeruk', e: '🍊' },
    { c: 'K', n: 'ka', w: 'Kucing', e: '🐱' },
    { c: 'L', n: 'el', w: 'Lampu', e: '💡' },
    { c: 'M', n: 'em', w: 'Meja', e: '🪑' },
    { c: 'N', n: 'en', w: 'Nasi', e: '🍚' },
    { c: 'O', n: 'o', w: 'Ombak', e: '🌊', v: true },
    { c: 'P', n: 'pe', w: 'Pisang', e: '🍌' },
    { c: 'Q', n: 'ki', w: 'Quran', e: '📖' },
    { c: 'R', n: 'er', w: 'Roti', e: '🍞' },
    { c: 'S', n: 'es', w: 'Sepatu', e: '👟' },
    { c: 'T', n: 'te', w: 'Topi', e: '🎩' },
    { c: 'U', n: 'u', w: 'Ular', e: '🐍', v: true },
    { c: 'V', n: 've', w: 'Vas', e: '🏺' },
    { c: 'W', n: 'we', w: 'Wortel', e: '🥕' },
    { c: 'X', n: 'eks', w: 'Xilofon', e: '🎼' },
    { c: 'Y', n: 'ye', w: 'Yoyo', e: '🪀' },
    { c: 'Z', n: 'zet', w: 'Zebra', e: '🦓' }
  ];
  const VOWELS = ['a', 'i', 'u', 'e', 'o'];
  const CONS = ['b', 'c', 'd', 'g', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't'];

  const WORDS = [
    { w: 'BUKU', e: '📖', s: ['BU', 'KU'] },
    { w: 'BOLA', e: '⚽', s: ['BO', 'LA'] },
    { w: 'SUSU', e: '🥛', s: ['SU', 'SU'] },
    { w: 'ROTI', e: '🍞', s: ['RO', 'TI'] },
    { w: 'MEJA', e: '🪑', s: ['ME', 'JA'] },
    { w: 'KAKI', e: '🦶', s: ['KA', 'KI'] },
    { w: 'TOPI', e: '🎩', s: ['TO', 'PI'] },
    { w: 'SAPI', e: '🐄', s: ['SA', 'PI'] },
    { w: 'MATA', e: '👁️', s: ['MA', 'TA'] },
    { w: 'PISANG', e: '🍌', s: ['PI', 'SANG'] },
    { w: 'BEBEK', e: '🦆', s: ['BE', 'BEK'] },
    { w: 'BUNGA', e: '🌸', s: ['BU', 'NGA'] },
    { w: 'SEPATU', e: '👟', s: ['SE', 'PA', 'TU'] },
    { w: 'JERUK', e: '🍊', s: ['JE', 'RUK'] },
    { w: 'MANGGA', e: '🥭', s: ['MANG', 'GA'] },
    { w: 'KUCING', e: '🐱', s: ['KU', 'CING'] },
    { w: 'NANAS', e: '🍍', s: ['NA', 'NAS'] },
    { w: 'GAJAH', e: '🐘', s: ['GA', 'JAH'] }
  ];

  const SUBDEFS = [
    { id: 'huruf', i: '🔤', l: 'Kenal Huruf' },
    { id: 'suku', i: '🧩', l: 'Suku Kata' },
    { id: 'kata', i: '📖', l: 'Tebak Kata' }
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

  /* ---------- 2a. Kenal Huruf ---------- */
  function viewHuruf(box) {
    const tapped = new Set();
    let rewarded = false;
    const big = UI.el('div', { class: 'panel center' }, [
      UI.el('div', { class: 'big-letter', text: 'A' }),
      UI.el('div', { class: 'word-emoji', text: '🍎' }),
      UI.el('div', { class: 'word-text', text: 'A untuk Apel' })
    ]);
    const grid = UI.el('div', { class: 'grid-letters' });

    function pick(lt, idx) {
      big.querySelector('.big-letter').textContent = lt.c;
      big.querySelector('.word-emoji').textContent = lt.e;
      big.querySelector('.word-text').textContent = lt.c + ' untuk ' + lt.w;
      grid.querySelectorAll('.lt').forEach(x => x.classList.remove('sel'));
      grid.children[idx].classList.add('sel');
      Sound.pop();
      Voice.speak(lt.n + '. ' + lt.c + ' untuk ' + lt.w);
      tapped.add(lt.c);
      if (!rewarded && tapped.size >= 8) {
        rewarded = true;
        BS.finishSession('baca', 8, 8, { title: 'Hebat!', text: 'Kamu sudah kenal banyak huruf!', say: 'Hebat! Kamu sudah kenal banyak huruf!' });
      }
    }

    LETTERS.forEach((lt, idx) => {
      grid.appendChild(UI.el('button', {
        class: 'lt' + (lt.v ? ' vowel' : ''), text: lt.c,
        onclick: () => { BS.click(); pick(lt, idx); }
      }));
    });

    box.appendChild(UI.el('p', { class: 'hint center', text: 'Sentuh huruf untuk mendengar bunyinya. Huruf kuning adalah huruf vokal: A I U E O.' }));
    box.appendChild(big);
    box.appendChild(grid);
    Voice.speak('Ayo kenal huruf! Sentuh huruf untuk mendengar bunyinya.');
  }

  /* ---------- 2b. Suku Kata ---------- */
  function viewSuku(box) {
    let cons = 'b';
    const blend = UI.el('div', { class: 'blend' });
    const sylGrid = UI.el('div', { class: 'syl-grid' });

    function renderBlend(vowel) {
      const s = cons.toUpperCase() + vowel.toUpperCase();
      blend.innerHTML = '';
      blend.appendChild(UI.el('span', { class: 'part', text: cons.toUpperCase() }));
      blend.appendChild(UI.el('span', { class: 'eq', text: '+' }));
      blend.appendChild(UI.el('span', { class: 'part v', text: vowel.toUpperCase() }));
      blend.appendChild(UI.el('span', { class: 'eq', text: '=' }));
      blend.appendChild(UI.el('span', { class: 'res', text: s }));
      Sound.pop();
      Voice.speak(cons + ' ' + vowel + ' jadi ' + s.toLowerCase());
    }

    function renderSyl() {
      sylGrid.innerHTML = '';
      VOWELS.forEach(v => {
        const s = cons.toUpperCase() + v.toUpperCase();
        sylGrid.appendChild(UI.el('button', {
          class: 'syl', text: s,
          onclick: (e) => {
            Sound.click();
            const b = e.currentTarget;
            b.classList.add('speaking');
            BS.Timers.after(() => b.classList.remove('speaking'), 600);
            renderBlend(v);
          }
        }));
      });
    }

    const consRow = UI.el('div', { class: 'cons-row' });
    CONS.forEach(c => {
      const btn = UI.el('button', {
        class: 'cons' + (c === cons ? ' active' : ''), text: c.toUpperCase(),
        onclick: () => {
          cons = c;
          consRow.querySelectorAll('.cons').forEach(x => x.classList.remove('active'));
          btn.classList.add('active');
          Sound.click();
          Voice.speak('Huruf ' + c);
          renderSyl();
          renderBlend('a');
        }
      });
      consRow.appendChild(btn);
    });

    const vowelRow = UI.el('div', { class: 'syl-grid' });
    VOWELS.forEach(v => {
      vowelRow.appendChild(UI.el('button', {
        class: 'syl', text: v.toUpperCase(),
        onclick: () => { Sound.click(); renderBlend(v); }
      }));
    });

    box.appendChild(UI.el('p', { class: 'hint center', text: 'Pilih huruf mati, lalu sentuh huruf vokal untuk menggabungkannya menjadi suku kata.' }));
    box.appendChild(consRow);
    box.appendChild(UI.el('div', { class: 'panel' }, [blend]));
    box.appendChild(sylGrid);
    box.appendChild(UI.el('h3', { class: 'center', style: { fontSize: '17px', margin: '14px 0 4px' }, text: 'Gabungkan dengan vokal:' }));
    box.appendChild(vowelRow);

    renderSyl();
    renderBlend('a');
    Voice.speak('Ayo belajar suku kata. Pilih huruf, lalu pilih vokal.');
  }

  /* ---------- 2c. Tebak Kata ---------- */
  function viewKata(box) {
    const TOTAL = 5;
    let round = 0, correctRounds = 0;
    let word = null, step = 0;

    const emojiEl = UI.el('div', { class: 'word-emoji center', text: '📖' });
    const qEl = UI.el('div', { class: 'quiz-q', text: 'Pilih suku kata yang tepat!' });
    const slotsEl = UI.el('div', { class: 'word-slots' });
    const optsEl = UI.el('div', { class: 'syl-opts' });
    const progEl = UI.el('div', { class: 'hint center' });

    function newRound() {
      if (round >= TOTAL) return;
      const pool = UI.shuffle(WORDS).filter(x => x !== word);
      word = pool[0];
      step = 0;
      let wrongThisRound = false;

      emojiEl.textContent = word.e;
      progEl.textContent = 'Soal ' + (round + 1) + ' dari ' + TOTAL;
      slotsEl.innerHTML = '';
      word.s.forEach(() => slotsEl.appendChild(UI.el('div', { class: 'slot', text: '' })));

      // opsi: suku kata kata + 2 pengecoh
      const distract = [];
      const own = new Set(word.s);
      const others = UI.shuffle(WORDS);
      for (const ow of others) {
        for (const sy of ow.s) {
          if (!own.has(sy) && !distract.includes(sy) && distract.length < 2) distract.push(sy);
        }
        if (distract.length >= 2) break;
      }
      const opts = UI.shuffle(word.s.map(t => ({ t, ok: true })).concat(distract.map(t => ({ t, ok: false }))));

      optsEl.innerHTML = '';
      opts.forEach(o => {
        const btn = UI.el('button', { class: 'syl-btn', text: o.t });
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          if (o.t === word.s[step]) {
            Sound.correct();
            const slot = slotsEl.children[step];
            slot.textContent = o.t;
            slot.classList.add('filled');
            step++;
            Voice.speak(o.t.toLowerCase());
            if (step >= word.s.length) {
              // selesai kata
              if (!wrongThisRound) correctRounds++;
              round++;
              BS.Timers.after(() => {
                Voice.speak(word.w + '! Benar sekali!');
                BS.confetti(14);
                if (round >= TOTAL) {
                  BS.finishSession('baca', correctRounds, TOTAL, {
                    title: 'Hebat!', text: `Kamu benar ${correctRounds} dari ${TOTAL} kata!`,
                    say: 'Hebat! Kamu sudah bisa membaca!'
                  });
                } else newRound();
              }, 700);
            }
          } else {
            Sound.wrong();
            wrongThisRound = true;
            btn.classList.add('shake');
            BS.Timers.after(() => btn.classList.remove('shake'), 450);
          }
        });
        optsEl.appendChild(btn);
      });
    }

    box.appendChild(progEl);
    box.appendChild(UI.el('div', { class: 'panel' }, [emojiEl, qEl, slotsEl, optsEl]));
    newRound();
    Voice.speak('Tebak kata. Pilih suku kata untuk melengkapi kata.');
  }

  BS.Router.register('baca', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => BS.Router.go('home') }),
      UI.el('h2', { text: '📚 Belajar Membaca' })
    ]));
    const tabRow = subtabs(root, 'huruf', show);
    const content = UI.el('div');
    root.appendChild(content);

    function show(sub) {
      Array.from(tabRow.children).forEach((b, i) => b.classList.toggle('active', SUBDEFS[i].id === sub));
      UI.clear(content);
      if (sub === 'huruf') viewHuruf(content);
      else if (sub === 'suku') viewSuku(content);
      else viewKata(content);
    }
    show('huruf');
  });
})();
