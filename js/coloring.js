/* ================= MODUL 1: Mewarnai & Menggambar ================= */
(function () {
  'use strict';
  const { UI, Sound, Voice } = BS;

  const COLORS = [
    { c: '#ff5d5d', n: 'Merah' }, { c: '#ff9147', n: 'Jingga' }, { c: '#ffd93d', n: 'Kuning' },
    { c: '#7bd389', n: 'Hijau' }, { c: '#4aa9f0', n: 'Biru' }, { c: '#9070f0', n: 'Ungu' },
    { c: '#ff8fb1', n: 'Pink' }, { c: '#a9714b', n: 'Coklat' }, { c: '#3d3355', n: 'Hitam' },
    { c: '#ffffff', n: 'Putih' }, { c: '#40d6c4', n: 'Toska' }, { c: '#ffb347', n: 'Oranye' }
  ];

  const TPL = [
    {
      id: 'apel', name: 'Apel', emoji: '🍎', svg: `
        <rect class="f" x="190" y="60" width="18" height="60" rx="9"/>
        <ellipse class="f" cx="252" cy="86" rx="46" ry="22" transform="rotate(-18 252 86)"/>
        <path class="f" d="M200 128 C168 96 88 104 84 190 C80 274 142 348 200 348 C258 348 320 274 316 190 C312 104 232 96 200 128 Z"/>
      `
    },
    {
      id: 'tas', name: 'Tas Sekolah', emoji: '🎒', svg: `
        <path class="line" d="M144 138 C144 78 256 78 256 138"/>
        <rect class="f" x="96" y="140" width="208" height="204" rx="36"/>
        <rect class="f" x="96" y="140" width="208" height="86" rx="36"/>
        <rect class="f" x="152" y="250" width="96" height="66" rx="18"/>
        <circle class="f" cx="200" cy="200" r="15"/>
        <rect class="f" x="68" y="170" width="32" height="120" rx="16"/>
        <rect class="f" x="300" y="170" width="32" height="120" rx="16"/>
      `
    },
    {
      id: 'rumah', name: 'Rumah', emoji: '🏠', svg: `
        <rect class="f" x="264" y="92" width="30" height="66" rx="6"/>
        <rect class="f" x="104" y="186" width="192" height="154" rx="10"/>
        <polygon class="f" points="200,60 340,192 60,192"/>
        <circle class="f" cx="200" cy="152" r="18"/>
        <rect class="f" x="176" y="252" width="52" height="88" rx="8"/>
        <rect class="f" x="126" y="216" width="42" height="42" rx="6"/>
        <rect class="f" x="232" y="216" width="42" height="42" rx="6"/>
      `
    },
    {
      id: 'kucing', name: 'Kucing', emoji: '🐱', svg: `
        <polygon class="f" points="118,150 130,54 210,108"/>
        <polygon class="f" points="282,150 270,54 190,108"/>
        <circle class="f" cx="200" cy="212" r="104"/>
        <circle class="f" cx="164" cy="196" r="16"/>
        <circle class="f" cx="236" cy="196" r="16"/>
        <polygon class="f" points="200,226 184,246 216,246"/>
        <path class="line" d="M200 250 C200 270 176 274 166 262 M200 250 C200 270 224 274 234 262"/>
        <path class="line" d="M110 222 L62 210 M110 244 L62 252 M290 222 L338 210 M290 244 L338 252"/>
      `
    },
    {
      id: 'angka', name: 'Angka 123', emoji: '🔢', svg: `
        <text class="f" x="70" y="288" font-size="210" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">1</text>
        <text class="f" x="200" y="288" font-size="210" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">2</text>
        <text class="f" x="330" y="288" font-size="210" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">3</text>
      `
    },
    {
      id: 'huruf', name: 'Huruf ABC', emoji: '🔤', svg: `
        <text class="f" x="70" y="286" font-size="190" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">A</text>
        <text class="f" x="200" y="286" font-size="190" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">B</text>
        <text class="f" x="330" y="286" font-size="190" font-weight="900" text-anchor="middle" font-family="'Baloo 2','Comic Sans MS',sans-serif">C</text>
      `
    },
    {
      id: 'bunga', name: 'Bunga', emoji: '🌸', svg: `
        <rect class="f" x="190" y="196" width="20" height="156" rx="10"/>
        <ellipse class="f" cx="246" cy="292" rx="46" ry="22" transform="rotate(-25 246 292)"/>
        <circle class="f" cx="200" cy="60" r="34"/>
        <circle class="f" cx="200" cy="196" r="34"/>
        <circle class="f" cx="132" cy="128" r="34"/>
        <circle class="f" cx="268" cy="128" r="34"/>
        <circle class="f" cx="200" cy="128" r="42"/>
      `
    }
  ];

  BS.Router.register('warna', function (root) {
    let tplIdx = 0;
    let color = COLORS[0];
    let tool = 'fill';
    let strokes = [];       // {type:'stroke'|'fill', ...}
    let actions = 0;
    let rewarded = false;

    const wrap = UI.el('div', { class: 'canvas-wrap' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 400 400');
    const cvs = UI.el('canvas', { width: 800, height: 800, class: 'pass' });
    const ctx = cvs.getContext('2d');
    wrap.appendChild(svg);
    wrap.appendChild(cvs);

    function loadTemplate(i) {
      tplIdx = (i + TPL.length) % TPL.length;
      const t = TPL[tplIdx];
      svg.innerHTML = t.svg;
      strokes = [];
      redraw();
      actions = 0;
      rewarded = false;
      Array.from(tplRow.children).forEach((b, k) => b.classList.toggle('active', k === tplIdx));
      Sound.pop();
      Voice.speak('Mewarnai ' + t.name);
    }

    function setTool(t) {
      tool = t;
      cvs.classList.toggle('pass', tool === 'fill');
      toolsRow.querySelectorAll('.tool').forEach(b => b.classList.toggle('active', b.dataset.tool === t));
      if (tool === 'fill') Voice.speak('Sentuh gambar untuk mewarnai');
      if (tool === 'brush') Voice.speak('Kuas untuk menggambar');
      if (tool === 'eraser') Voice.speak('Penghapus');
    }

    function bumpAction() {
      actions++;
      if (!rewarded && actions >= 10) {
        rewarded = true;
        BS.finishSession('warna', 0, 0, {
          title: 'Keren!', text: 'Kamu pintar mewarnai!', say: 'Keren! Kamu pintar mewarnai!'
        });
      }
    }

    /* --- SVG fill --- */
    svg.addEventListener('pointerdown', function (e) {
      if (tool !== 'fill') return;
      const el = e.target.closest ? e.target.closest('.f') : null;
      if (!el) return;
      const prev = el.getAttribute('fill');
      el.setAttribute('fill', color.c);
      strokes.push({ type: 'fill', el, prev });
      Sound.pop();
      bumpAction();
    });

    /* --- Canvas freehand --- */
    let cur = null;
    function pos(e) {
      const r = cvs.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 800, y: (e.clientY - r.top) / r.height * 800 };
    }
    cvs.addEventListener('pointerdown', function (e) {
      if (tool === 'fill') return;
      e.preventDefault();
      cvs.setPointerCapture(e.pointerId);
      cur = { type: 'stroke', erase: tool === 'eraser', color: color.c, size: 16, pts: [pos(e)] };
      strokes.push(cur);
      drawStroke(cur);
    });
    cvs.addEventListener('pointermove', function (e) {
      if (!cur) return;
      e.preventDefault();
      const p = pos(e);
      cur.pts.push(p);
      drawStroke(cur, true);
    });
    const endStroke = function () {
      if (cur) { cur = null; bumpAction(); }
    };
    cvs.addEventListener('pointerup', endStroke);
    cvs.addEventListener('pointercancel', endStroke);
    cvs.addEventListener('pointerleave', endStroke);

    function drawStroke(s, onlyLast) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = s.size;
      ctx.strokeStyle = s.color;
      ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
      const pts = s.pts;
      const from = onlyLast ? Math.max(0, pts.length - 2) : 0;
      ctx.beginPath();
      ctx.moveTo(pts[from].x, pts[from].y);
      for (let i = from + 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      if (pts.length === 1) ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      ctx.stroke();
      ctx.restore();
    }

    function redraw() {
      ctx.clearRect(0, 0, 800, 800);
      strokes.forEach(s => { if (s.type === 'stroke') drawStroke(s); });
    }

    function undo() {
      const last = strokes.pop();
      if (!last) return;
      if (last.type === 'fill' && last.el) {
        if (last.prev) last.el.setAttribute('fill', last.prev); else last.el.removeAttribute('fill');
      }
      redraw();
      Sound.click();
    }

    /* --- Simpan gambar --- */
    function save() {
      Voice.speak('Menyimpan gambar');
      const clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', '800');
      clone.setAttribute('height', '800');
      const xml = new XMLSerializer().serializeToString(clone);
      const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      const img = new Image();
      img.onload = function () {
        const out = document.createElement('canvas');
        out.width = 800; out.height = 800;
        const octx = out.getContext('2d');
        octx.fillStyle = '#ffffff';
        octx.fillRect(0, 0, 800, 800);
        octx.drawImage(img, 0, 0, 800, 800);
        octx.drawImage(cvs, 0, 0, 800, 800);
        const finish = function (blob) {
          if (!blob) { UI.toast('Gagal menyimpan gambar'); return; }
          const file = new File([blob], 'belajaryuk-mewarnai.png', { type: 'image/png' });
          const dl = document.createElement('a');
          dl.href = URL.createObjectURL(blob);
          dl.download = 'belajaryuk-mewarnai.png';
          document.body.appendChild(dl);
          dl.click();
          setTimeout(() => { URL.revokeObjectURL(dl.href); dl.remove(); }, 3000);
          UI.toast('Gambar tersimpan di galeri/unduhan 📥');
          Sound.correct();
          if (!rewarded) {
            rewarded = true;
            BS.finishSession('warna', 0, 0, { title: 'Keren!', text: 'Gambar kamu tersimpan!', say: 'Keren! Gambar kamu sudah tersimpan!' });
          }
        };
        if (out.toBlob) out.toBlob(finish, 'image/png');
        else {
          const dataUrl = out.toDataURL('image/png');
          const a = document.createElement('a');
          a.href = dataUrl; a.download = 'belajaryuk-mewarnai.png';
          document.body.appendChild(a); a.click(); a.remove();
          finish(null);
        }
      };
      img.onerror = function () { UI.toast('Gagal menyimpan gambar'); };
      img.src = svgUrl;
    }

    /* --- UI --- */
    const tplRow = UI.el('div', { class: 'tpl-row' });
    TPL.forEach((t, i) => {
      tplRow.appendChild(UI.el('button', {
        class: 'tpl', text: t.emoji + ' ' + t.name,
        onclick: () => { BS.click(); loadTemplate(i); }
      }));
    });

    const palette = UI.el('div', { class: 'palette' });
    COLORS.forEach((c, i) => {
      const sw = UI.el('button', {
        class: 'sw' + (i === 0 ? ' sel' : ''), title: c.n,
        style: { background: c.c },
        onclick: () => {
          color = c;
          palette.querySelectorAll('.sw').forEach(x => x.classList.remove('sel'));
          sw.classList.add('sel');
          Sound.init(); Sound.pop();
          Voice.speak(c.n);
          if (tool === 'fill') { /* tetap mode isi */ }
        }
      });
      palette.appendChild(sw);
    });

    const toolsRow = UI.el('div', { class: 'tools' });
    const toolDefs = [
      { t: 'fill', i: '🎨', l: 'Isi Warna' },
      { t: 'brush', i: '🖌️', l: 'Kuas' },
      { t: 'eraser', i: '🧽', l: 'Hapus' }
    ];
    toolDefs.forEach(d => {
      toolsRow.appendChild(UI.el('button', {
        class: 'tool' + (d.t === 'fill' ? ' active' : ''), dataset: { tool: d.t },
        onclick: () => { BS.click(); setTool(d.t); }
      }, [UI.el('span', { class: 'ti', text: d.i }), UI.el('span', { text: d.l })]));
    });
    toolsRow.appendChild(UI.el('button', {
      class: 'tool', onclick: () => { BS.click(); undo(); }
    }, [UI.el('span', { class: 'ti', text: '↩️' }), UI.el('span', { text: 'Undo' })]));
    toolsRow.appendChild(UI.el('button', {
      class: 'tool', onclick: () => { BS.click(); save(); }
    }, [UI.el('span', { class: 'ti', text: '💾' }), UI.el('span', { text: 'Simpan' })]));

    root.appendChild(UI.el('div', { class: 'screen-head' }, [
      UI.el('button', { class: 'back', text: '⬅️', onclick: () => BS.Router.go('home') }),
      UI.el('h2', { text: '🎨 Mewarnai & Menggambar' })
    ]));
    root.appendChild(tplRow);
    root.appendChild(wrap);
    root.appendChild(palette);
    root.appendChild(toolsRow);
    root.appendChild(UI.el('p', { class: 'hint center', text: 'Pilih warna, lalu sentuh gambar untuk mewarnai. Pilih Kuas untuk menggambar bebas.' }));

    loadTemplate(0);
    setTimeout(() => Voice.speak('Ayo mewarnai! Pilih warna kesukaanmu.'), 400);
  });
})();
