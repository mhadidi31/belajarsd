/* ================= MODUL 5: Logika, Bentuk & Persiapan Sekolah ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice } = BS;

  const SHAPES = [
    { id: 'lingkaran', n: 'Lingkaran', e: '⚽', ex: 'bola', c: '#ff8fb1', svg: '<circle cx="50" cy="50" r="42"/>' },
    { id: 'persegi', n: 'Persegi', e: '📦', ex: 'kotak', c: '#7ec8ff', svg: '<rect x="10" y="10" width="80" height="80" rx="8"/>' },
    { id: 'segitiga', n: 'Segitiga', e: '⛰️', ex: 'gunung', c: '#ffd166', svg: '<polygon points="50,8 94,90 6,90"/>' },
    { id: 'bintang', n: 'Bintang', e: '⭐', ex: 'bintang di langit', c: '#b79bff', svg: '<polygon points="50,5 61,37 95,37 67,57 78,92 50,71 22,92 33,57 5,37 39,37"/>' },
    { id: 'hati', n: 'Hati', e: '❤️', ex: 'hati', c: '#ff5d5d', svg: '<path d="M50 88 C10 60 6 30 28 18 C40 12 48 20 50 28 C52 20 60 12 72 18 C94 30 90 60 50 88 Z"/>' }
  ];

  const QUESTIONS = [
    { q: 'Saat matahari terbit, itu waktu apa?', opts: [['🌅', 'Pagi'], ['☀️', 'Siang'], ['🌙', 'Malam']], a: 0 },
    { q: 'Kapan kita makan siang?', opts: [['🌅', 'Pagi'], ['☀️', 'Siang'], ['🌙', 'Malam']], a: 1 },
    { q: 'Kapan kita tidur malam?', opts: [['🌅', 'Pagi'], ['☀️', 'Siang'], ['🌙', 'Malam']], a: 2 },
    { q: 'Kapan kita melihat bintang di langit?', opts: [['🌅', 'Pagi'], ['☀️', 'Siang'], ['🌙', 'Malam']], a: 2 },
    { q: 'Sebelum tidur, kita sebaiknya...', opts: [['🪥', 'Menggosok gigi'], ['🎮', 'Bermain bola']], a: 0 },
    { q: 'Sebelum berangkat sekolah, kita merapikan...', opts: [['🎒', 'Tas'], ['🍳', 'Wajan']], a: 0 },
    { q: 'Alat tulis untuk menulis adalah...', opts: [['✏️', 'Pensil'], ['👟', 'Sepatu']], a: 0 },
    { q: 'Saat pergi ke sekolah, kita memakai...', opts: [['👕', 'Seragam'], ['🛌', 'Selimut']], a: 0 },
    { q: 'Setelah bangun tidur, kita...', opts: [['🪥', 'Gosok gigi'], ['📺', 'Nonton TV']], a: 0 },
    { q: 'Saat matahari di tengah langit, itu waktu...', opts: [['🌅', 'Pagi'], ['☀️', 'Siang'], ['🌙', 'Malam']], a: 1 }
  ];

  const SUBS = [
    { id: 'bentuk', i: '🎨', l: 'Bentuk' },
    { id: 'bayangan', i: '🌓', l: 'Cocokkan Bayangan' },
    { id: 'waktu', i: '🕐', l: 'Waktu & Kebiasaan' }
  ];

  function shapeSvg(shape, colored) {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g fill="${colored ? shape.c : '#4a4160'}" stroke="${colored ? '#4a4160' : 'none'}" stroke-width="${colored ? 4 : 0}" stroke-linejoin="round">${shape.svg}</g>
    </svg>`;
  }

  /* ---------- 5a. Kenal Bentuk ---------- */
  function viewBentuk(box) {
    const tapped = new Set();
    let rewarded = false;
    const grid = UI.el('div', { class: 'shape-grid' });

    SHAPES.forEach(s => {
      const card = UI.el('button', {
        class: 'shape-card',
        onclick: () => {
          Sound.pop();
          Voice.speak(s.n + '. Seperti ' + s.ex + '.');
          card.style.animation = 'none';
          void card.offsetWidth;
          card.style.animation = 'pop .35s';
          tapped.add(s.id);
          if (!rewarded && tapped.size >= SHAPES.length) {
            rewarded = true;
            BS.finishSession('logika', 5, 5, {
              title: 'Hebat!', text: 'Kamu sudah kenal semua bentuk!', say: 'Hebat! Kamu sudah kenal semua bentuk!'
            });
          }
        }
      }, [
        UI.el('div', { html: shapeSvg(s, true), style: { width: '84px', height: '84px' } }),
        UI.el('span', { text: s.n }),
        UI.el('span', { text: s.e, style: { fontSize: '26px' } })
      ]);
      grid.appendChild(card);
    });

    box.appendChild(UI.el('p', { class: 'hint center', text: 'Sentuh bentuk untuk mendengar namanya.' }));
    box.appendChild(grid);
    Voice.speak('Ayo kenal bentuk! Sentuh bentuknya.');
  }

  /* ---------- 5b. Cocokkan Bayangan ---------- */
  function viewBayangan(box) {
    const TOTAL = 5;
    let round = 0, correctRounds = 0, answered = false;

    const prog = UI.el('div', { class: 'hint center' });
    const qEl = UI.el('div', { class: 'quiz-q', text: 'Cari bayangan yang sama!' });
    const target = UI.el('div', { class: 'center', style: { margin: '6px 0 4px' } });
    const optsEl = UI.el('div', { class: 'shadow-opts' });
    const panel = UI.el('div', { class: 'panel' }, [prog, qEl, target, optsEl]);

    function newRound() {
      if (round >= TOTAL) return;
      answered = false;
      const s = SHAPES[UI.rnd(SHAPES.length)];
      const others = UI.shuffle(SHAPES.filter(x => x.id !== s.id)).slice(0, 2);
      const opts = UI.shuffle([s].concat(others));

      prog.textContent = 'Soal ' + (round + 1) + ' dari ' + TOTAL;
      target.innerHTML = shapeSvg(s, true);
      target.firstChild.style.width = '110px';
      target.firstChild.style.height = '110px';
      Voice.speak('Cari bayangan yang sama dengan ' + s.n);

      optsEl.innerHTML = '';
      opts.forEach(o => {
        const btn = UI.el('button', { class: 'shadow-opt', html: shapeSvg(o, false) });
        btn.addEventListener('click', () => {
          if (answered) return;
          if (o.id === s.id) {
            answered = true;
            btn.style.background = '#c9f2cf';
            Sound.correct();
            BS.confetti(10);
            correctRounds++;
            round++;
            Voice.speak('Benar! Itu bayangan ' + s.n);
            optsEl.querySelectorAll('button').forEach(b => b.disabled = true);
            BS.Timers.after(() => {
              if (round >= TOTAL) {
                BS.finishSession('logika', correctRounds, TOTAL, {
                  title: 'Hebat!', text: `Kamu benar ${correctRounds} dari ${TOTAL} soal!`,
                  say: 'Hebat! Kamu pintar mencocokkan bentuk!'
                });
              } else newRound();
            }, 1600);
          } else {
            btn.classList.add('shake');
            Sound.wrong();
            Voice.speak('Coba lihat lagi ya');
            BS.Timers.after(() => btn.classList.remove('shake'), 450);
          }
        });
        optsEl.appendChild(btn);
      });
    }

    box.appendChild(panel);
    newRound();
  }

  /* ---------- 5c. Waktu & Kebiasaan ---------- */
  function viewWaktu(box) {
    const timeCards = UI.el('div', { class: 'time-cards' });
    [
      { e: '🌅', n: 'Pagi', d: 'Matahari terbit. Waktunya bangun dan mandi.' },
      { e: '☀️', n: 'Siang', d: 'Matahari terang. Waktunya makan siang dan bermain.' },
      { e: '🌙', n: 'Malam', d: 'Bulan dan bintang muncul. Waktunya tidur.' }
    ].forEach(t => {
      timeCards.appendChild(UI.el('button', {
        class: 'time-card',
        onclick: () => { Sound.pop(); Voice.speak(t.n + '. ' + t.d); }
      }, [UI.el('span', { class: 'te', text: t.e }), UI.el('span', { text: t.n })]));
    });
    box.appendChild(UI.el('p', { class: 'hint center', text: 'Sentuh gambar untuk mendengar penjelasannya.' }));
    box.appendChild(timeCards);

    /* Kuis */
    const TOTAL = 5;
    let round = 0, correctRounds = 0;
    let queue = UI.shuffle(QUESTIONS).slice(0, TOTAL);

    const prog = UI.el('div', { class: 'hint center' });
    const qEl = UI.el('div', { class: 'quiz-q' });
    const optsEl = UI.el('div', { class: 'opts' });
    const quizPanel = UI.el('div', { class: 'panel' }, [
      UI.el('h3', { text: '🧠 Kuis Persiapan Sekolah', style: { textAlign: 'center' } }),
      prog, qEl, optsEl
    ]);

    function newRound() {
      if (round >= TOTAL) return;
      const item = queue[round];
      prog.textContent = 'Soal ' + (round + 1) + ' dari ' + TOTAL;
      qEl.textContent = item.q;
      Voice.speak(item.q);
      optsEl.innerHTML = '';
      const opts = UI.shuffle(item.opts.map((o, i) => ({ o, ok: i === item.a })));
      optsEl.style.gridTemplateColumns = opts.length === 2 ? '1fr 1fr' : '1fr';
      opts.forEach(x => {
        const btn = UI.el('button', {
          class: 'opt', style: { fontSize: '20px', flexDirection: 'column', gap: '2px' }
        }, [
          UI.el('span', { text: x.o[0], style: { fontSize: '34px' } }),
          UI.el('span', { text: x.o[1], style: { fontSize: '18px' } })
        ]);
        btn.addEventListener('click', () => {
          if (x.ok) {
            btn.classList.add('ok');
            Sound.correct();
            BS.confetti(10);
            correctRounds++;
            round++;
            Voice.speak('Benar!');
            optsEl.querySelectorAll('button').forEach(b => b.disabled = true);
            BS.Timers.after(() => {
              if (round >= TOTAL) {
                BS.finishSession('logika', correctRounds, TOTAL, {
                  title: 'Hebat!', text: `Kamu benar ${correctRounds} dari ${TOTAL} soal!`,
                  say: 'Hebat! Kamu siap masuk sekolah dasar!'
                });
              } else newRound();
            }, 1600);
          } else {
            btn.classList.add('bad');
            Sound.wrong();
            Voice.speak('Belum tepat, coba lagi ya');
            BS.Timers.after(() => btn.classList.remove('bad'), 500);
          }
        });
        optsEl.appendChild(btn);
      });
    }

    box.appendChild(quizPanel);
    newRound();
  }

  BS.Router.register('logika', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => BS.Router.go('home') }),
      UI.el('h2', { text: '🧠 Logika & Persiapan Sekolah' })
    ]));
    const tabRow = UI.el('div', { class: 'subtabs' });
    SUBS.forEach(s => {
      tabRow.appendChild(UI.el('button', {
        class: 'subtab' + (s.id === 'bentuk' ? ' active' : ''), text: s.i + ' ' + s.l,
        onclick: () => {
          BS.click();
          Array.from(tabRow.children).forEach((b, i) => b.classList.toggle('active', SUBS[i].id === s.id));
          Voice.speak(s.l);
          show(s.id);
        }
      }));
    });
    root.appendChild(tabRow);
    const content = UI.el('div');
    root.appendChild(content);

    function show(sub) {
      UI.clear(content);
      if (sub === 'bentuk') viewBentuk(content);
      else if (sub === 'bayangan') viewBayangan(content);
      else viewWaktu(content);
    }
    show('bentuk');
  });
})();
