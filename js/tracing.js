/* ================= MODUL 4: Menulis & Menebalkan Garis (Tracing) ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice } = BS;

  const LINES = [
    { l: 'Garis Lurus', s: 'Garis lurus', d: c => { c.beginPath(); c.moveTo(110, 300); c.lineTo(490, 300); } },
    { l: 'Garis Tegak', s: 'Garis tegak', d: c => { c.beginPath(); c.moveTo(300, 100); c.lineTo(300, 500); } },
    { l: 'Garis Miring', s: 'Garis miring', d: c => { c.beginPath(); c.moveTo(130, 480); c.lineTo(470, 120); } },
    { l: 'Zig-zag', s: 'Garis zig zag', d: c => { c.beginPath(); c.moveTo(80, 420); c.lineTo(170, 200); c.lineTo(260, 420); c.lineTo(350, 200); c.lineTo(440, 420); c.lineTo(520, 260); } },
    { l: 'Lengkung', s: 'Garis lengkung', d: c => { c.beginPath(); c.moveTo(110, 400); c.quadraticCurveTo(300, 60, 490, 400); } },
    { l: 'Lingkaran', s: 'Lingkaran', d: c => { c.beginPath(); c.arc(300, 300, 170, 0, Math.PI * 2); } }
  ];

  const SUBS = [
    { id: 'garis', i: '〰️', l: 'Garis' },
    { id: 'huruf', i: '🔤', l: 'Huruf' },
    { id: 'angka', i: '🔢', l: 'Angka' }
  ];

  BS.Router.register('tulis', function (root) {
    let cat = 'garis', idx = 0, upper = true;
    let doneCount = 0, rewarded = false;

    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => BS.Router.go('home') }),
      UI.el('h2', { text: '✏️ Menulis & Menebalkan' })
    ]));

    /* tabs */
    const tabRow = UI.el('div', { class: 'subtabs' });
    SUBS.forEach(s => {
      tabRow.appendChild(UI.el('button', {
        class: 'subtab' + (s.id === cat ? ' active' : ''), text: s.i + ' ' + s.l,
        onclick: () => {
          BS.click();
          cat = s.id; idx = 0;
          Array.from(tabRow.children).forEach((b, i) => b.classList.toggle('active', SUBS[i].id === cat));
          Voice.speak(s.l);
          load();
        }
      }));
    });
    root.appendChild(tabRow);

    /* toggle kapital/kecil (khusus huruf) */
    const caseToggle = UI.el('button', {
      class: 'big-btn blue', style: { padding: '8px 18px', fontSize: '16px', minHeight: '44px', margin: '0 auto 8px', display: 'none' },
      text: 'ABC (Kapital)'
    });
    root.appendChild(caseToggle);

    /* nav + label */
    const label = UI.el('div', { class: 'trace-label', text: 'Garis Lurus' });
    const nav = UI.el('div', { class: 'trace-nav' }, [
      UI.el('button', { class: 'nav-btn', text: '◀️', onclick: () => { BS.click(); step(-1); } }),
      label,
      UI.el('button', { class: 'nav-btn', text: '▶️', onclick: () => { BS.click(); step(1); } })
    ]);
    root.appendChild(nav);

    /* canvas */
    const wrap = UI.el('div', { class: 'trace-wrap' });
    const gCvs = UI.el('canvas', { width: 600, height: 600 });
    const dCvs = UI.el('canvas', { width: 600, height: 600 });
    gCvs.id = 'tr-guide'; dCvs.id = 'tr-draw';
    wrap.appendChild(gCvs); wrap.appendChild(dCvs);
    root.appendChild(wrap);

    const bar = UI.el('div', { class: 'progress-bar' }, [UI.el('div')]);
    root.appendChild(bar);

    const actions = UI.el('div', { class: 'tools', style: { marginTop: '10px' } }, [
      UI.el('button', { class: 'tool', onclick: () => { BS.click(); clearDraw(); } }, [
        UI.el('span', { class: 'ti', text: '🧽' }), UI.el('span', { text: 'Hapus' })
      ]),
      UI.el('button', { class: 'tool', onclick: () => { BS.click(); step(1); } }, [
        UI.el('span', { class: 'ti', text: '⏭️' }), UI.el('span', { text: 'Lanjut' })
      ])
    ]);
    root.appendChild(actions);
    root.appendChild(UI.el('p', { class: 'hint center', text: 'Tebalkan garis putus-putus dengan jari atau stylus. Ikuti arah garisnya ya!' }));

    const gctx = gCvs.getContext('2d');
    const dctx = dCvs.getContext('2d');

    /* mask untuk mengukur ketepatan */
    const GRID = 120;
    const maskCvs = document.createElement('canvas');
    maskCvs.width = GRID; maskCvs.height = GRID;
    const mctx = maskCvs.getContext('2d');
    let mask = new Uint8Array(GRID * GRID);
    let covered = new Uint8Array(GRID * GRID);
    let maskTotal = 0, coveredCount = 0;
    let done = false, drawing = false, lastPt = null;

    function items() {
      if (cat === 'garis') return LINES.map(x => ({ label: x.l, speak: x.s, draw: x.d }));
      if (cat === 'huruf') {
        const chars = (upper ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'abcdefghijklmnopqrstuvwxyz').split('');
        return chars.map(c => ({ label: c, speak: 'Huruf ' + c, text: c }));
      }
      return '0123456789'.split('').map(c => ({ label: c, speak: 'Angka ' + c, text: c }));
    }

    function cur() { const it = items(); return it[idx % it.length]; }

    function strokeItem(c, item, style) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      if (style === 'band') { c.lineWidth = 46; c.strokeStyle = '#efeaf9'; }
      else if (style === 'mask') { c.lineWidth = 46; c.strokeStyle = '#000'; }
      else { c.lineWidth = 5; c.strokeStyle = '#b9aee0'; c.setLineDash([12, 15]); }

      if (item.text) {
        c.font = 'bold 400px "Baloo 2","Comic Sans MS","Chalkboard SE",sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.strokeText(item.text, 300, 320);
      } else {
        item.draw(c);
        c.stroke();
      }
      c.restore();
    }

    function load() {
      const item = cur();
      label.textContent = item.label;
      caseToggle.style.display = cat === 'huruf' ? 'inline-flex' : 'none';
      caseToggle.textContent = upper ? 'ABC (Kapital)' : 'abc (Kecil)';

      /* gambar panduan */
      gctx.clearRect(0, 0, 600, 600);
      strokeItem(gctx, item, 'band');
      strokeItem(gctx, item, 'dash');

      /* hitung mask */
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.clearRect(0, 0, GRID, GRID);
      mctx.setTransform(GRID / 600, 0, 0, GRID / 600, 0, 0);
      strokeItem(mctx, item, 'mask');
      const data = mctx.getImageData(0, 0, GRID, GRID).data;
      mask = new Uint8Array(GRID * GRID);
      covered = new Uint8Array(GRID * GRID);
      maskTotal = 0; coveredCount = 0;
      for (let i = 0; i < GRID * GRID; i++) {
        if (data[i * 4 + 3] > 60) { mask[i] = 1; maskTotal++; }
      }
      done = false;
      clearDraw();
      Voice.speak(item.speak + '. Tebalkan garisnya.');
    }

    function clearDraw() {
      dctx.clearRect(0, 0, 600, 600);
      covered = new Uint8Array(GRID * GRID);
      coveredCount = 0;
      bar.firstChild.style.width = '0%';
    }

    function step(d) {
      const it = items();
      idx = (idx + d + it.length) % it.length;
      load();
    }

    function pt(e) {
      const r = dCvs.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 600, y: (e.clientY - r.top) / r.height * 600 };
    }

    function mark(x, y) {
      const cx = Math.floor(x / 600 * GRID), cy = Math.floor(y / 600 * GRID);
      const R = 2; /* toleransi ±10 unit kanvas agar ramah jari anak */
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const px = cx + dx, py = cy + dy;
          if (px < 0 || py < 0 || px >= GRID || py >= GRID) continue;
          const i = py * GRID + px;
          if (mask[i] && !covered[i]) {
            covered[i] = 1;
            coveredCount++;
          }
        }
      }
      const ratio = coveredCount / Math.max(1, maskTotal);
      bar.firstChild.style.width = Math.min(100, Math.round(ratio * 100)) + '%';
      if (ratio >= 0.5 && !done) success();
    }

    function success() {
      done = true;
      drawing = false;
      Sound.correct();
      BS.confetti(18);
      const item = cur();
      Voice.speak('Bagus sekali! ' + item.speak + ' sudah rapi.');
      UI.toast('Bagus! ⭐');
      doneCount++;
      if (!rewarded && doneCount >= 5) {
        rewarded = true;
        setTimeout(() => {
          BS.finishSession('tulis', 5, 5, {
            title: 'Hebat!', text: 'Tulisanmu makin rapi!', say: 'Hebat! Tulisanmu makin rapi!'
          });
        }, 900);
      } else {
        setTimeout(() => { if (done) step(1); }, 1400);
      }
    }

    dCvs.addEventListener('pointerdown', e => {
      if (done) return;
      e.preventDefault();
      dCvs.setPointerCapture(e.pointerId);
      drawing = true;
      lastPt = pt(e);
      mark(lastPt.x, lastPt.y);
      dctx.lineCap = 'round'; dctx.lineJoin = 'round';
      dctx.lineWidth = 16;
      dctx.strokeStyle = '#7c5cff';
      dctx.beginPath();
      dctx.moveTo(lastPt.x, lastPt.y);
      dctx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1);
      dctx.stroke();
    });
    dCvs.addEventListener('pointermove', e => {
      if (!drawing || done) return;
      e.preventDefault();
      const p = pt(e);
      /* gambar garis */
      dctx.beginPath();
      dctx.moveTo(lastPt.x, lastPt.y);
      dctx.lineTo(p.x, p.y);
      dctx.stroke();
      /* tandai sel yang terlewati */
      const dx = p.x - lastPt.x, dy = p.y - lastPt.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 4));
      for (let i = 1; i <= steps; i++) mark(lastPt.x + dx * i / steps, lastPt.y + dy * i / steps);
      lastPt = p;
    });
    const stop = () => { drawing = false; };
    dCvs.addEventListener('pointerup', stop);
    dCvs.addEventListener('pointercancel', stop);
    dCvs.addEventListener('pointerleave', stop);

    caseToggle.addEventListener('click', () => {
      upper = !upper;
      idx = 0;
      Sound.click();
      load();
    });

    load();
    setTimeout(() => Voice.speak('Ayo menulis! Tebalkan garis putus-putus dengan jarimu.'), 500);
  });
})();
