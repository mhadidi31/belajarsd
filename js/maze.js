/* ================= MODUL 10: Labirin (Ikuti Jalan) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice, Router } = BS;
  const W = 600;

  const MAZES = [
    { name: 'Jalan Melengkung', pts: [[80, 100], [520, 100], [520, 300], [80, 300], [80, 500], [520, 500]] },
    { name: 'Jalan Zigzag', pts: [[70, 80], [520, 210], [70, 350], [520, 470], [70, 540]] },
    { name: 'Jalan Berputar', pts: [[80, 80], [520, 80], [520, 520], [80, 520], [80, 240], [340, 240], [340, 400]] }
  ];

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  /* titik-titik checkpoint sepanjang jalur, tiap ~55 unit */
  function checkpoints(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const seg = dist(a, b);
      const n = Math.max(1, Math.round(seg / 55));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  function nearestDist(pts, p) {
    let best = 1e9;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const len2 = vx * vx + vy * vy || 1;
      let t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / len2;
      t = Math.max(0, Math.min(1, t));
      best = Math.min(best, dist(p, [a[0] + vx * t, a[1] + vy * t]));
    }
    return best;
  }

  Router.register('labirin', function (root) {
    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => Router.go('home') }),
      UI.el('h2', { text: '🌽 Labirin' })
    ]));
    const content = UI.el('div');
    root.appendChild(content);

    let idx = -1;

    function start() {
      idx = (idx + 1) % MAZES.length;
      const mz = MAZES[idx];
      const cps = checkpoints(mz.pts);

      UI.clear(content);
      let nextCp = 1, done = false;

      const bg = UI.el('canvas', { class: 'maze-canvas', width: W, height: W });
      const fg = UI.el('canvas', { class: 'maze-canvas maze-trail', width: W, height: W });
      const wrap = UI.el('div', { class: 'maze-wrap' }, [bg, fg]);
      const bar = UI.el('div', { class: 'story-bar' }, [UI.el('div')]);
      const hint = UI.el('p', { class: 'hint center', text: 'Mulai dari 🐭 ikuti jalan sampai ke 🧀' });

      content.appendChild(UI.el('p', { class: 'hint center', text: 'Labirin: ' + mz.name }));
      content.appendChild(UI.el('div', { class: 'panel' }, [hint, wrap, bar]));

      /* gambar jalur */
      const g = bg.getContext('2d');
      const line = (ctx, w, color, dash) => {
        ctx.beginPath();
        ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.setLineDash(dash || []);
        mz.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.stroke();
        ctx.setLineDash([]);
      };
      line(g, 112, '#cfe8ff');
      line(g, 92, '#f4fbff');
      line(g, 7, '#7ec8ff', [16, 20]);
      g.font = '54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('🐭', mz.pts[0][0], mz.pts[0][1]);
      g.fillText('🧀', mz.pts[mz.pts.length - 1][0], mz.pts[mz.pts.length - 1][1]);

      const f = fg.getContext('2d');
      f.lineWidth = 14; f.lineCap = 'round'; f.lineJoin = 'round'; f.strokeStyle = 'rgba(183,155,255,.9)';
      let drawing = false, last = null, lastWarn = 0;

      const toLocal = (e) => {
        const r = fg.getBoundingClientRect();
        return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * W];
      };

      function down(e) {
        if (done) return;
        e.preventDefault();
        Sound.init();
        drawing = true; last = null;
        try { fg.setPointerCapture(e.pointerId); } catch (err) {}
        move(e);
      }

      function move(e) {
        if (!drawing || done) return;
        const p = toLocal(e);
        if (last) {
          f.beginPath(); f.moveTo(last[0], last[1]); f.lineTo(p[0], p[1]); f.stroke();
        }
        last = p;

        /* cek checkpoint berikutnya (longgar: radius 62) */
        while (nextCp < cps.length && dist(p, cps[nextCp]) < 62) nextCp++;
        bar.firstChild.style.width = Math.round(nextCp / (cps.length - 1) * 100) + '%';

        if (nextCp >= cps.length) {
          done = true; drawing = false;
          Sound.correct();
          BS.confetti(18);
          bar.firstChild.style.width = '100%';
          hint.textContent = '🎉 Kamu berhasil!';
          Voice.speak('Hebat! Kamu berhasil melewati labirin!');
          BS.Timers.after(() => {
            BS.finishSession('labirin', 1, 1, {
              title: 'Hebat!',
              text: 'Kamu berhasil melewati labirin ' + mz.name + '!',
              say: 'Hebat! Kamu dapat bintang karena pintar melewati labirin!',
              onClose: start
            });
          }, 700);
          return;
        }

        /* peringatan lembut kalau jari keluar jalur */
        if (nearestDist(mz.pts, p) > 105 && Date.now() - lastWarn > 3500) {
          lastWarn = Date.now();
          hint.textContent = 'Ikuti jalannya ya 😊';
          BS.Timers.after(() => { if (!done) hint.textContent = 'Mulai dari 🐭 ikuti jalan sampai ke 🧀'; }, 1800);
        }
      }

      function up() { drawing = false; last = null; }

      fg.addEventListener('pointerdown', down);
      fg.addEventListener('pointermove', move);
      fg.addEventListener('pointerup', up);
      fg.addEventListener('pointercancel', up);

      Voice.speak('Ikuti jalan dari tikus sampai keju. Tarik jarimu pelan-pelan ya.');
    }

    start();
  });
})();
