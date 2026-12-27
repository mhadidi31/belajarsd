/* ================= CORE: Store, Suara, Suara Bicara, UI, Router ================= */
(function () {
  'use strict';

  /* ---------- Stiker ---------- */
  const STICKERS = [
    { id: 'kucing', e: '🐱', n: 'Kucing' },
    { id: 'anjing', e: '🐶', n: 'Anjing' },
    { id: 'kelinci', e: '🐰', n: 'Kelinci' },
    { id: 'beruang', e: '🐻', n: 'Beruang' },
    { id: 'panda', e: '🐼', n: 'Panda' },
    { id: 'singa', e: '🦁', n: 'Singa' },
    { id: 'gajah', e: '🐘', n: 'Gajah' },
    { id: 'jerapah', e: '🦒', n: 'Jerapah' },
    { id: 'kupu', e: '🦋', n: 'Kupu-kupu' },
    { id: 'lebah', e: '🐝', n: 'Lebah' },
    { id: 'ikan', e: '🐠', n: 'Ikan' },
    { id: 'penyu', e: '🐢', n: 'Penyu' },
    { id: 'pelangi', e: '🌈', n: 'Pelangi' },
    { id: 'matahari', e: '🌞', n: 'Matahari' },
    { id: 'bintang', e: '🌟', n: 'Bintang' },
    { id: 'bulan', e: '🌙', n: 'Bulan' },
    { id: 'bunga', e: '🌸', n: 'Bunga' },
    { id: 'pohon', e: '🌳', n: 'Pohon' },
    { id: 'apel', e: '🍎', n: 'Apel' },
    { id: 'roket', e: '🚀', n: 'Roket' },
    { id: 'balon', e: '🎈', n: 'Balon' },
    { id: 'kue', e: '🎂', n: 'Kue' },
    { id: 'mahkota', e: '👑', n: 'Mahkota' },
    { id: 'medali', e: '🏅', n: 'Medali' }
  ];

  /* ---------- Store (localStorage) ---------- */
  const KEY = 'bs_progress_v1';
  const Store = {
    data: null,
    defaults() {
      return {
        stars: 0,
        stickers: [],
        stats: {},          // mod -> {plays, correct, total, last}
        daily: { lastClaim: null, streak: 0 },   // hadiah harian
        time: {},           // 'YYYY-MM-DD' -> { __total: detik, mod: detik }
        settings: { music: true, voice: true },
        created: new Date().toISOString()
      };
    },
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        this.data = raw ? Object.assign(this.defaults(), JSON.parse(raw)) : this.defaults();
        if (!this.data.settings) this.data.settings = { music: true, voice: true };
        if (!this.data.stats) this.data.stats = {};
        if (!Array.isArray(this.data.stickers)) this.data.stickers = [];
        if (!this.data.daily) this.data.daily = { lastClaim: null, streak: 0 };
        if (!this.data.time) this.data.time = {};
      } catch (e) {
        this.data = this.defaults();
      }
      return this.data;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {}
    },
    addStar(n) {
      this.data.stars = (this.data.stars || 0) + (n || 1);
      this.save();
      UI.refreshStars();
    },
    awardSticker() {
      const owned = new Set(this.data.stickers);
      const locked = STICKERS.filter(s => !owned.has(s.id));
      let pick;
      if (locked.length) pick = locked[Math.floor(Math.random() * locked.length)];
      else pick = STICKERS[Math.floor(Math.random() * STICKERS.length)];
      if (!owned.has(pick.id)) this.data.stickers.push(pick.id);
      this.save();
      return pick;
    },
    record(mod, correct, total) {
      const s = this.data.stats[mod] || (this.data.stats[mod] = { plays: 0, correct: 0, total: 0, last: null });
      s.plays += 1;
      s.correct += correct || 0;
      s.total += total || 0;
      s.last = new Date().toISOString();
      this.save();
    },
    reset() {
      const settings = this.data.settings;
      this.data = this.defaults();
      this.data.settings = settings;
      this.save();
    }
  };

  /* ---------- Sound Engine (Web Audio API, tanpa aset) ---------- */
  const Sound = {
    ctx: null,
    musicOn: true,
    musicTimer: null,
    noteIdx: 0,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { this.ctx = new AC(); } catch (e) { return; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, dur, type, vol, when, slideTo) {
      if (!this.ctx) return;
      try {
        const c = this.ctx, t = c.currentTime + (when || 0);
        const o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol == null ? 0.15 : vol, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + dur + 0.05);
      } catch (e) {}
    },
    noise(dur, vol) {
      if (!this.ctx) return;
      try {
        const c = this.ctx, len = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = c.createBufferSource(); src.buffer = buf;
        const g = c.createGain(); g.gain.value = vol || 0.08;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
        src.connect(f); f.connect(g); g.connect(c.destination);
        src.start();
      } catch (e) {}
    },
    click() { this.tone(700, 0.07, 'triangle', 0.12); },
    pop() { this.tone(520, 0.1, 'sine', 0.14, 0, 900); },
    correct() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.09));
    },
    wrong() {
      this.tone(330, 0.16, 'sine', 0.09, 0, 250);
      this.tone(260, 0.2, 'sine', 0.07, 0.12, 200);
    },
    cheer() {
      this.noise(0.5, 0.06);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.14, i * 0.08));
      this.tone(1568, 0.5, 'sine', 0.1, 0.42);
    },
    /* Musik latar lembut: melodi pentatonis pelan */
    startMusic() {
      if (!this.musicOn || this.musicTimer || !this.ctx) return;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
                     523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25];
      this.musicTimer = setInterval(() => {
        if (!this.musicOn || !this.ctx) return;
        if (document.hidden) return;
        const f = scale[this.noteIdx % scale.length];
        this.noteIdx++;
        this.tone(f, 0.55, 'sine', 0.035);
        if (this.noteIdx % 4 === 0) this.tone(f / 2, 0.8, 'sine', 0.025);
      }, 560);
    },
    stopMusic() {
      if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    },
    setMusic(on) {
      this.musicOn = !!on;
      Store.data.settings.music = this.musicOn;
      Store.save();
      if (this.musicOn) { this.init(); this.startMusic(); } else { this.stopMusic(); }
      UI.refreshMusic();
    }
  };

  /* ---------- Suara Bicara (klip suara anak + Web Speech API cadangan) ---------- */
  const CLIPS = {
    'Halo teman kecil! Mau belajar apa hari ini? Pilih gambar ya.': 'audio/halo.mp3',
    'Ayo mewarnai! Pilih warna kesukaanmu.': 'audio/mewarnai.mp3',
    'Belajar membaca': 'audio/baca.mp3',
    'Belajar berhitung': 'audio/hitung.mp3',
    'Menulis dan menebalkan garis': 'audio/tulis.mp3',
    'Logika, bentuk, dan persiapan sekolah': 'audio/logika.mp3',
    'Tarik garis, cocokkan pasangannya': 'audio/tarik.mp3',
    'Cerita pendek bersuara': 'audio/cerita.mp3',
    'Pola dan urutan': 'audio/pola.mp3',
    'Kuis dengar': 'audio/dengar.mp3',
    'Labirin, ikuti jalan': 'audio/labirin.mp3',
    'Puzzle gambar': 'audio/puzzle.mp3',
    'Simulasi masuk sekolah dasar': 'audio/simulasi.mp3',
    'Ini buku stikermu. Kumpulkan semua stiker dengan rajin belajar!': 'audio/stiker.mp3',
    'Benar! Hebat sekali!': 'audio/benar.mp3',
    'Hebat! Kamu berhasil!': 'audio/hebat.mp3',
    'Belum tepat, coba lagi ya': 'audio/coba.mp3',
    'Selamat! Kamu dapat satu bintang dan stiker baru!': 'audio/reward.mp3',
    'Laporan orang tua': 'audio/orangtua.mp3',
    'Ayo menulis! Tebalkan garis putus-putus dengan jarimu.': 'audio/ayo_tulis.mp3',
    'Ayo kenal huruf! Sentuh huruf untuk mendengar bunyinya.': 'audio/ayo_huruf.mp3',
    'Ayo kenal bentuk! Sentuh bentuknya.': 'audio/ayo_bentuk.mp3',
    'Kamu sudah di halaman utama': 'audio/home.mp3',
    'Suara panduan aktif': 'audio/suara_on.mp3',
    'Musik dinyalakan': 'audio/musik_on.mp3',
    'Musik dimatikan': 'audio/musik_off.mp3',
    'Ini sertifikatmu. Bagus sekali!': 'audio/sertifikat.mp3',
    'Hebat! Kamu berhasil melewati labirin!': 'audio/labirin_ok.mp3',
    'Kamu dapat satu bintang!': 'audio/bintang.mp3',
    'Ayo kita mulai! Semangat belajar ya!': 'audio/ayo_mulai.mp3',
    'Buku stikerku': 'audio/c01.mp3',
    'Stiker ini belum ada. Ayo belajar lagi untuk mendapatkannya!': 'audio/c02.mp3',
    'Selamat! Kamu dapat hadiah harian karena rajin belajar!': 'audio/c03.mp3',
    'Kuas untuk menggambar': 'audio/c05.mp3',
    'Penghapus': 'audio/c06.mp3',
    'Menyimpan gambar': 'audio/c07.mp3',
    'Keren! Kamu pintar mewarnai!': 'audio/c08.mp3',
    'Keren! Gambar kamu sudah tersimpan!': 'audio/c09.mp3',
    'Ayo kenal angka satu sampai dua puluh. Sentuh angkanya!': 'audio/c10.mp3',
    'Hebat! Kamu sudah kenal banyak angka!': 'audio/c11.mp3',
    'Pintar! Kamu jago berhitung!': 'audio/c12.mp3',
    'Benar!': 'audio/c14.mp3',
    'Belum tepat. Coba pikir lagi ya.': 'audio/c15.mp3',
    'Bukan itu, coba dengar lagi': 'audio/c16.mp3',
    'Hebat! Kamu mendengar dengan baik!': 'audio/c17.mp3',
    'Coba lihat lagi ya': 'audio/c18.mp3',
    'Hebat! Kamu sudah kenal semua bentuk!': 'audio/c19.mp3',
    'Hebat! Kamu siap masuk sekolah dasar!': 'audio/c21.mp3',
    'Belum cocok, coba lagi ya': 'audio/c22.mp3',
    'Cocokkan angka dengan jumlah bintangnya!': 'audio/c23.mp3',
    'Cocokkan bentuk dengan bendanya!': 'audio/c24.mp3',
    'Cocokkan hewan dengan makanannya!': 'audio/c25.mp3',
    'Cocokkan huruf besar dengan huruf kecilnya!': 'audio/c26.mp3',
    'Cocokkan warna dengan bendanya!': 'audio/c27.mp3',
    'Hebat! Semua pasangan sudah cocok! Kamu dapat bintang!': 'audio/c28.mp3',
    'Ikuti jalan dari tikus sampai keju. Tarik jarimu pelan-pelan ya.': 'audio/c29.mp3',
    'Hebat! Kamu dapat bintang karena pintar melewati labirin!': 'audio/c30.mp3',
    'Coba lagi ya': 'audio/c31.mp3',
    'Apa lanjutan polanya?': 'audio/c32.mp3',
    'Hebat! Kamu pintar melihat pola!': 'audio/c33.mp3',
    'Sekarang ketuk tempatnya.': 'audio/c34.mp3',
    'Pilih potongan dulu ya.': 'audio/c35.mp3',
    'Belum pas, coba tempat lain ya.': 'audio/c36.mp3',
    'Susun potongan gambar jadi gambar utuh. Ketuk potongan lalu ketuk tempatnya.': 'audio/c37.mp3',
    'Hebat! Gambarnya sudah jadi! Kamu dapat bintang!': 'audio/c38.mp3',
    'Tebak kata. Pilih suku kata untuk melengkapi kata.': 'audio/c40.mp3',
    'Hebat! Kamu sudah kenal banyak huruf!': 'audio/c41.mp3',
    'Hebat! Kamu sudah bisa membaca!': 'audio/c42.mp3',
    'Pilih cerita. Sentuh gambarnya ya.': 'audio/c43.mp3',
    'Benar! Kamu sudah membaca cerita sampai selesai!': 'audio/c44.mp3',
    'Hebat! Kamu dapat bintang karena sudah membaca cerita!': 'audio/c45.mp3',
    'Hebat! Tulisanmu makin rapi!': 'audio/c46.mp3',
    'Hebat! Kamu bisa membandingkan banyak benda!': 'audio/c43.mp3',
    'Ayo belajar suku kata. Pilih huruf, lalu pilih vokal.': 'audio/c44.mp3',
    'Sentuh gambar untuk mewarnai': 'audio/c45.mp3',
    'Hebat! Kamu pintar mencocokkan bentuk!': 'audio/c46.mp3'
  };

  const Voice = {
    voice: null,
    audio: null,
    clips: CLIPS,
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    init() {
      if (!this.supported) return;
      const pick = () => {
        const vs = speechSynthesis.getVoices() || [];
        const id = vs.filter(v => /^id[-_]/i.test(v.lang) || /indones/i.test(v.name));
        /* utamakan suara Google/Damayanti yang paling natural & jernih */
        this.voice = id.find(v => /google/i.test(v.name)) ||
                     id.find(v => /damayanti|gadis|siti/i.test(v.name)) ||
                     id[0] || null;
      };
      pick();
      speechSynthesis.onvoiceschanged = pick;
    },
    preload() {
      Object.keys(CLIPS).forEach(k => { const a = new Audio(); a.preload = 'auto'; a.src = CLIPS[k]; });
    },
    speak(text, opts) {
      if (!Store.data.settings.voice) return;
      opts = opts || {};
      const key = String(text || '').trim();
      let clip = CLIPS[key];
      if (!clip) {
        /* kalau kalimatnya dinamis (mis. "Benar! Itu bayangan ..."), pakai klip terpanjang yang cocok awalnya */
        let best = '';
        Object.keys(CLIPS).forEach(k => { if (k.length >= 12 && key.indexOf(k) === 0 && k.length > best.length) best = k; });
        if (best) clip = CLIPS[best];
      }
      this.stop();
      if (clip) {
        try {
          this.audio = new Audio(clip);
          const p = this.audio.play();
          if (p && p.catch) p.catch(() => { this._tts(key, opts); });
          return;
        } catch (e) {}
      }
      this._tts(key, opts);
    },
    _tts(text, opts) {
      if (!this.supported || !text) return;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'id-ID';
        if (this.voice) u.voice = this.voice;
        /* suara ceria seperti anak-anak: nada lebih tinggi, tempo santai */
        u.rate = opts.rate || 0.98;
        u.pitch = opts.pitch || 1.4;
        u.volume = 1;
        speechSynthesis.speak(u);
      } catch (e) {}
    },
    stop() {
      if (this.audio) { try { this.audio.pause(); } catch (e) {} this.audio = null; }
      if (this.supported) { try { speechSynthesis.cancel(); } catch (e) {} }
    }
  };

  /* ---------- UI helpers ---------- */
  const UI = {
    el(tag, attrs, children) {
      const node = document.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach(k => {
          const v = attrs[k];
          if (v == null || v === false) return;
          if (k === 'class') node.className = v;
          else if (k === 'html') node.innerHTML = v;
          else if (k === 'text') node.textContent = v;
          else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
          else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
          else if (k === 'dataset' && typeof v === 'object') Object.assign(node.dataset, v);
          else node.setAttribute(k, v);
        });
      }
      (children || []).forEach(c => {
        if (c == null) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
      return node;
    },
    clear(node) { while (node.firstChild) node.removeChild(node.firstChild); },
    refreshStars() {
      const n = document.getElementById('star-count');
      if (n) n.textContent = Store.data.stars || 0;
    },
    refreshMusic() {
      const b = document.getElementById('btn-music');
      if (b) {
        b.textContent = Store.data.settings.music ? '🎵' : '🔇';
        b.classList.toggle('off', !Store.data.settings.music);
      }
    },
    toast(msg, ms) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.remove('hidden');
      clearTimeout(t._tm);
      t._tm = setTimeout(() => t.classList.add('hidden'), ms || 2200);
    },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    rnd(n) { return Math.floor(Math.random() * n); }
  };

  /* ---------- Confetti ---------- */
  function confetti(count) {
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    const emojis = ['⭐', '✨', '🎉', '🌟', '💫', '🎈', '🌈'];
    const n = count || 26;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      s.style.left = Math.random() * 96 + 'vw';
      s.style.fontSize = (18 + Math.random() * 22) + 'px';
      s.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      s.style.animationDelay = (Math.random() * 0.5) + 's';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 4200);
  }

  /* ---------- Overlay / Reward ---------- */
  const overlay = () => document.getElementById('overlay');

  function showReward(opts) {
    opts = opts || {};
    const sticker = opts.sticker !== undefined ? opts.sticker : Store.awardSticker();
    Store.addStar(opts.stars || 1);
    Sound.cheer();
    confetti(30);
    Voice.speak(opts.say || 'Selamat! Kamu dapat satu bintang dan stiker baru!');

    const ov = overlay();
    UI.clear(ov);
    const box = UI.el('div', { class: 'reward' }, [
      UI.el('span', { class: 'big-star', text: '⭐' }),
      UI.el('h2', { text: opts.title || 'Hebat!' }),
      UI.el('p', { text: opts.text || 'Kamu dapat 1 bintang!' }),
      sticker ? UI.el('span', { class: 'got-sticker', text: sticker.e }) : null,
      sticker ? UI.el('div', { class: 'got-name', text: 'Stiker baru: ' + sticker.n }) : null,
      UI.el('button', {
        class: 'big-btn', text: 'Lanjut ▶', onclick: () => {
          ov.classList.add('hidden');
          UI.clear(ov);
          if (typeof opts.onClose === 'function') opts.onClose();
        }
      })
    ]);
    ov.appendChild(box);
    ov.classList.remove('hidden');
  }

  /* ---------- Selesai sesi ---------- */
  function finishSession(mod, correct, total, opts) {
    opts = opts || {};
    Store.record(mod, correct, total);
    showReward({
      title: opts.title || 'Hebat!',
      text: opts.text || (total > 0 ? `Kamu benar ${correct} dari ${total} soal!` : 'Kamu dapat 1 bintang!'),
      say: opts.say,
      onClose: opts.onClose
    });
  }

  /* ---------- Parental Gate ---------- */
  function parentalGate(onPass) {
    const a = 5 + UI.rnd(9);          // 5..13
    const b = 2 + UI.rnd(8);          // 2..9
    const answer = a + b;
    const opts = new Set([answer]);
    while (opts.size < 4) {
      const v = answer + (UI.rnd(9) - 4);
      if (v > 0 && v !== answer) opts.add(v);
    }
    const list = UI.shuffle([...opts]);

    const ov = overlay();
    UI.clear(ov);
    const box = UI.el('div', { class: 'gate-box' }, [
      UI.el('h3', { text: '🔒 Khusus Orang Tua' }),
      UI.el('p', { class: 'hint', text: 'Jawab soal ini untuk membuka menu orang tua.' }),
      UI.el('div', { class: 'gate-q', text: `${a} + ${b} = ?` }),
      UI.el('div', { class: 'gate-opts' }, list.map(v =>
        UI.el('button', {
          text: String(v), onclick: (e) => {
            const btn = e.currentTarget;
            if (v === answer) {
              btn.classList.add('ok');
              Sound.correct();
              setTimeout(() => { ov.classList.add('hidden'); UI.clear(ov); onPass(); }, 300);
            } else {
              btn.classList.add('bad');
              Sound.wrong();
              setTimeout(() => btn.classList.remove('bad'), 500);
            }
          }
        })
      )),
      UI.el('button', {
        class: 'big-btn gray', style: { marginTop: '14px', fontSize: '16px', padding: '10px 18px', minHeight: '44px' },
        text: 'Tutup', onclick: () => { ov.classList.add('hidden'); UI.clear(ov); }
      })
    ]);
    ov.appendChild(box);
    ov.classList.remove('hidden');
  }

  /* ---------- Router ---------- */
  const Router = {
    routes: {},
    current: null,
    register(name, fn) { this.routes[name] = fn; },
    go(name, params) {
      Voice.stop();
      this.current = name;
      const view = document.getElementById('view');
      UI.clear(view);
      window.scrollTo(0, 0);
      const fn = this.routes[name] || this.routes.home;
      fn(view, params || {});
      location.hash = '#/' + name;
      const homeBtn = document.getElementById('btn-home');
      if (homeBtn) homeBtn.textContent = name === 'home' ? '🏠' : '⬅️';
    },
    start() {
      const hash = (location.hash || '').replace(/^#\/?/, '') || 'home';
      const name = this.routes[hash] ? hash : 'home';
      this.go(name);
    }
  };

  /* ---------- Ekspor global ---------- */
  window.BS = {
    Store, Sound, Voice, UI, Router, STICKERS,
    confetti, showReward, finishSession, parentalGate,
    /* helper umum untuk modul */
    speak: (t, o) => Voice.speak(t, o),
    click: () => { Sound.init(); Sound.click(); },
    sayLetter: (ch) => Voice.speak(ch),
    log(mod, msg) { /* no-op, untuk debug */ }
  };

  document.addEventListener('DOMContentLoaded', () => {
    Store.load();
    Sound.musicOn = Store.data.settings.music !== false;
    Voice.init();
    UI.refreshStars();
    UI.refreshMusic();
    /* AudioContext baru boleh aktif setelah interaksi pertama */
    const unlock = () => {
      Sound.init();
      if (Store.data.settings.music) Sound.startMusic();
      if (Voice.preload) Voice.preload();
      document.removeEventListener('pointerdown', unlock);
    };
    document.addEventListener('pointerdown', unlock, { once: true });
  });
})();
