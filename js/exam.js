/* ================= MODUL 12: Simulasi Masuk SD (10 soal campuran + sertifikat) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;

  const BANK = [
    { q: 'Huruf pertama dari kata BOLA adalah…', o: ['B', 'P', 'D'], a: 0 },
    { q: '2 + 3 = ?', say: 'dua tambah tiga, berapa?', o: ['4', '5', '6'], a: 1 },
    { q: '5 − 2 = ?', say: 'lima dikurangi dua, berapa?', o: ['2', '3', '4'], a: 1 },
    { q: 'Bentuk bola adalah…', o: ['⚪ Lingkaran', '⬛ Persegi', '🔺 Segitiga'], a: 0 },
    { q: 'Warna pisang adalah…', o: ['🍌 Kuning', '🍎 Merah', '🫐 Biru'], a: 0 },
    { q: 'Matahari terbit saat waktu…', o: ['🌅 Pagi', '🌞 Siang', '🌙 Malam'], a: 0 },
    { q: 'Sebelum sekolah, kita sebaiknya…', o: ['🎒 Merapikan tas', '📺 Menonton TV', '🛌 Tidur lagi'], a: 0 },
    { q: 'Huruf kecil dari B adalah…', o: ['b', 'd', 'p'], a: 0 },
    { q: 'Angka setelah 7 adalah…', o: ['8', '6', '9'], a: 0 },
    { q: 'BA + JU = …', say: 'BA tambah JU, jadi kata apa?', o: ['BAJU', 'BATU', 'BABI'], a: 0 },
    { q: 'Kelinci suka makan…', o: ['🥕 Wortel', '🧀 Keju', '🦴 Tulang'], a: 0 },
    { q: 'Mana yang lebih banyak: 3 atau 5?', o: ['5', '3', 'Sama saja'], a: 0 }
  ];

  const shuffle = (a) => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const TOTAL = 10;

  Router.register('simulasi', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🎓 Simulasi Masuk SD' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    let qs = [], qn = 0, correct = 0;

    function start() {
      qs = shuffle(BANK.slice()).slice(0, TOTAL).map(q => {
        const opts = shuffle(q.o.map((t, i) => ({ t, ok: i === q.a })));
        return { q: q.q, say: q.say, opts };
      });
      qn = 0; correct = 0;
      next();
    }

    function next() {
      if (qn >= TOTAL) return selesai();
      const item = qs[qn];
      qn++;
      UI.clear(content);

      const grid = UI.el('div', { class: 'opts' });
      let answered = false;
      item.opts.forEach(o => {
        const btn = UI.el('button', { class: 'opt', text: o.t, style: { fontSize: '20px', padding: '14px 8px' } });
        btn.addEventListener('click', () => {
          if (answered) return;
          if (o.ok) {
            answered = true;
            correct++;
            btn.classList.add('ok');
            Sound.correct();
            grid.querySelectorAll('button').forEach(b => b.disabled = true);
            Voice.speak('Benar!');
            BS.Timers.after(next, 1000);
          } else {
            btn.classList.add('bad');
            Sound.wrong();
            Voice.speak('Belum tepat. Coba pikir lagi ya.');
            BS.Timers.after(() => btn.classList.remove('bad'), 500);
          }
        });
        grid.appendChild(btn);
      });

      const bar = UI.el('div', { class: 'story-bar' }, [UI.el('div')]);
      bar.firstChild.style.width = Math.round((qn - 1) / TOTAL * 100) + '%';

      content.appendChild(UI.el('p', { class: 'hint center', text: `Soal ${qn} dari ${TOTAL}` }));
      content.appendChild(bar);
      content.appendChild(UI.el('div', { class: 'panel' }, [
        UI.el('p', { class: 'quiz-q', text: item.q }),
        grid
      ]));
      Voice.speak(item.say || item.q);
    }

    function selesai() {
      BS.finishSession('simulasi', correct, TOTAL, {
        title: 'Simulasi Selesai!',
        text: `Kamu menjawab benar ${correct} dari ${TOTAL} soal.`,
        say: `Selesai! Kamu benar ${correct} dari ${TOTAL} soal. Ini sertifikatmu!`,
        onClose: sertifikat
      });
    }

    function sertifikat() {
      UI.clear(content);
      const medal = correct >= 8 ? '🏅' : correct >= 6 ? '🌟' : '💪';
      const nama = UI.el('input', {
        class: 'cert-name', type: 'text', maxlength: '24',
        placeholder: 'Tulis nama anak di sini'
      });
      const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      content.appendChild(UI.el('div', { class: 'panel cert center' }, [
        UI.el('div', { class: 'cert-ico', text: '🎓' }),
        UI.el('h3', { text: 'Sertifikat Simulasi Masuk SD' }),
        UI.el('p', { class: 'hint center', text: 'Diberikan kepada:', style: { margin: '0' } }),
        nama,
        UI.el('div', { class: 'cert-medal', text: medal }),
        UI.el('p', { class: 'cert-score', text: `Nilai: ${correct} dari ${TOTAL}` }),
        UI.el('p', { class: 'hint center', text: tanggal, style: { margin: '0' } }),
        UI.el('p', { class: 'hint center', text: 'Belajar Yuk! — aplikasi belajar anak', style: { marginTop: '6px' } })
      ]));
      content.appendChild(UI.el('button', { class: 'big-btn purple', text: '🔁 Coba Lagi', style: { marginBottom: '10px' }, onclick: () => { BS.click(); start(); } }));
      content.appendChild(UI.el('button', { class: 'big-btn gray', text: '🏠 Kembali ke Beranda', onclick: () => Router.go('home') }));
      BS.confetti(26);
      Sound.cheer();
      Voice.speak('Ini sertifikatmu. Bagus sekali!');
    }

    start();
  });
})();
