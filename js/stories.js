/* ================= MODUL 7: Cerita Pendek Bersuara (Read-Along) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const STORIES = [
    {
      id: 'sekolah', ico: '🎒', title: 'Hari Pertama Sekolah', cls: 'c-pink',
      pages: [
        { img: '🏫', text: 'Hari ini hari pertama sekolah. Rani bangun pagi sekali.' },
        { img: '🌅', text: 'Rani mandi, lalu memakai seragam rapi.' },
        { img: '🎒', text: 'Ibu menyiapkan bekal di dalam tas.' },
        { img: '👩‍🏫', text: 'Di sekolah Rani bertemu guru dan teman baru.' },
        { img: '✏️', text: 'Rani belajar menulis dan menggambar.' },
        { img: '😊', text: 'Rani senang sekali! Sekolah itu menyenangkan.' }
      ],
      quiz: { q: 'Apa yang dipakai Rani ke sekolah?', opts: [['👕', 'Seragam'], ['🛌', 'Piyama'], ['🩱', 'Baju renang']], a: 0 }
    },
    {
      id: 'kucing', ico: '🐱', title: 'Kucing yang Lapar', cls: 'c-blue',
      pages: [
        { img: '🐱', text: 'Si Miko kucing kecil merasa lapar.' },
        { img: '🍽️', text: 'Miko mencari makan di dapur.' },
        { img: '🥛', text: 'Ia melihat semangkuk susu di meja.' },
        { img: '😋', text: 'Miko minum susu sampai habis.' },
        { img: '😸', text: 'Sekarang Miko kenyang dan senang.' },
        { img: '🛏️', text: 'Miko tidur nyenyak di bantal empuk.' }
      ],
      quiz: { q: 'Apa yang diminum Miko?', opts: [['🥛', 'Susu'], ['🧃', 'Jus'], ['🍵', 'Teh']], a: 0 }
    },
    {
      id: 'hujan', ico: '🌈', title: 'Hujan di Taman', cls: 'c-green',
      pages: [
        { img: '☁️', text: 'Langit mendung. Sebentar lagi hujan.' },
        { img: '🛝', text: 'Dodi dan teman-temannya bermain di taman.' },
        { img: '🌧️', text: 'Tetesan hujan mulai turun.' },
        { img: '🌳', text: 'Mereka berteduh di bawah pohon besar.' },
        { img: '🌈', text: 'Hujan berhenti. Muncul pelangi di langit.' },
        { img: '😊', text: 'Mereka pulang sambil tersenyum senang.' }
      ],
      quiz: { q: 'Apa yang muncul setelah hujan berhenti?', opts: [['🌈', 'Pelangi'], ['🌙', 'Bulan'], ['❄️', 'Salju']], a: 0 }
    }
  ];

  Router.register('cerita', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '📖 Cerita Bersuara' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    function showPicker() {
      UI.clear(content);
      content.appendChild(UI.el('p', { class: 'hint center', text: 'Pilih cerita yang mau kamu baca.' }));
      const list = UI.el('div', { class: 'story-list' });
      STORIES.forEach(s => {
        list.appendChild(UI.el('button', {
          class: 'story-card ' + s.cls,
          onclick: () => { BS.click(); read(s); }
        }, [
          UI.el('span', { class: 'story-ico', text: s.ico }),
          UI.el('span', { class: 'story-ttl', text: s.title }),
          UI.el('span', { class: 'story-sub', text: s.pages.length + ' halaman' })
        ]));
      });
      content.appendChild(list);
      Voice.speak('Pilih cerita. Sentuh gambarnya ya.');
    }

    function read(story) {
      UI.clear(content);
      let page = 0, quizDone = false;

      const imgEl = UI.el('div', { class: 'story-img' });
      const textEl = UI.el('p', { class: 'story-text' });
      const counter = UI.el('div', { class: 'hint center', style: { margin: '0' } });
      const bar = UI.el('div', { class: 'story-bar' }, [UI.el('div')]);

      const prevBtn = UI.el('button', { class: 'big-btn gray', text: '⬅️', style: { minWidth: '64px' }, onclick: () => { if (page > 0) { page--; render(); } } });
      const hearBtn = UI.el('button', { class: 'big-btn blue', text: '🔊 Dengar', onclick: () => { Sound.pop(); Voice.speak(story.pages[page].text, { rate: 0.86 }); } });
      const nextBtn = UI.el('button', { class: 'big-btn green', text: 'Lanjut ➡️', onclick: () => {
        if (page < story.pages.length - 1) { page++; render(); }
        else if (!quizDone) showQuiz();
      } });

      const panel = UI.el('div', { class: 'panel center' }, [
        UI.el('h3', { text: story.ico + ' ' + story.title }),
        imgEl, textEl, counter, bar,
        UI.el('div', { class: 'story-nav' }, [prevBtn, hearBtn, nextBtn])
      ]);
      const quizBox = UI.el('div', { class: 'panel', style: { display: 'none' } });
      content.appendChild(panel);
      content.appendChild(quizBox);

      function render() {
        const p = story.pages[page];
        imgEl.textContent = p.img;
        textEl.textContent = p.text;
        counter.textContent = 'Halaman ' + (page + 1) + ' dari ' + story.pages.length;
        bar.firstChild.style.width = Math.round((page + 1) / story.pages.length * 100) + '%';
        prevBtn.disabled = page === 0;
        nextBtn.textContent = page === story.pages.length - 1 ? '❓ Pertanyaan' : 'Lanjut ➡️';
        Voice.speak(p.text, { rate: 0.86 });
      }

      function showQuiz() {
        const q = story.quiz;
        UI.clear(quizBox);
        quizBox.style.display = '';
        quizBox.appendChild(UI.el('h3', { text: '❓ ' + q.q, style: { textAlign: 'center' } }));
        const opts = UI.el('div', { class: 'opts' });
        const answer = UI.shuffle(q.opts.map((o, i) => ({ o, ok: i === q.a })));
        answer.forEach(x => {
          const btn = UI.el('button', { class: 'opt', style: { fontSize: '20px', flexDirection: 'column', gap: '2px' } }, [
            UI.el('span', { text: x.o[0], style: { fontSize: '34px' } }),
            UI.el('span', { text: x.o[1], style: { fontSize: '18px' } })
          ]);
          btn.addEventListener('click', () => {
            if (x.ok) {
              quizDone = true;
              btn.classList.add('ok');
              Sound.correct();
              BS.confetti(14);
              Voice.speak('Benar! Kamu sudah membaca cerita sampai selesai!');
              quizBox.querySelectorAll('button').forEach(b => b.disabled = true);
              BS.Timers.after(() => {
                BS.finishSession('cerita', 1, 1, {
                  title: 'Hebat!',
                  text: 'Kamu sudah selesai membaca cerita: ' + story.title,
                  say: 'Hebat! Kamu dapat bintang karena sudah membaca cerita!',
                  onClose: showPicker
                });
              }, 900);
            } else {
              btn.classList.add('bad');
              Sound.wrong();
              Voice.speak('Belum tepat, coba lagi ya');
              BS.Timers.after(() => btn.classList.remove('bad'), 500);
            }
          });
          opts.appendChild(btn);
        });
        quizBox.appendChild(opts);
        quizBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        Voice.speak(q.q);
      }

      render();
    }

    showPicker();
  });
})();
