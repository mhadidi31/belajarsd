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
    'Lembar kerja dan flashcard': 'audio/mat_home.mp3',
    'Ayo belajar bahasa Inggris!': 'audio/mat_inggris.mp3',
    'Ayo belajar huruf hijaiyah!': 'audio/mat_hijaiyah.mp3',
    'Ayo belajar coding dan logika!': 'audio/mat_coding.mp3',
    'Kartu belajar untuk kamu!': 'audio/mat_flashcard.mp3',
    'Buku kerja dan latihan untuk anak TK!': 'audio/mat_kinder.mp3',
    'Poster dan hiasan kelas!': 'audio/mat_hiasan.mp3',
    'Lembar kerja lainnya!': 'audio/mat_lain.mp3',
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
    'Hebat! Kamu bisa membandingkan banyak benda!': 'audio/n001.mp3',
    'Ayo belajar suku kata. Pilih huruf, lalu pilih vokal.': 'audio/n002.mp3',
    'Sentuh gambar untuk mewarnai': 'audio/n003.mp3',
    'Hebat! Kamu pintar mencocokkan bentuk!': 'audio/n004.mp3',
    'nol': 'audio/t100.mp3',
    'satu': 'audio/t101.mp3',
    'dua': 'audio/t102.mp3',
    'tiga': 'audio/t103.mp3',
    'empat': 'audio/t104.mp3',
    'lima': 'audio/t105.mp3',
    'enam': 'audio/t106.mp3',
    'tujuh': 'audio/t107.mp3',
    'delapan': 'audio/t108.mp3',
    'sembilan': 'audio/t109.mp3',
    'sepuluh': 'audio/t110.mp3',
    'sebelas': 'audio/t111.mp3',
    'dua belas': 'audio/t112.mp3',
    'tiga belas': 'audio/t113.mp3',
    'empat belas': 'audio/t114.mp3',
    'lima belas': 'audio/t115.mp3',
    'enam belas': 'audio/t116.mp3',
    'tujuh belas': 'audio/t117.mp3',
    'delapan belas': 'audio/t118.mp3',
    'sembilan belas': 'audio/t119.mp3',
    'dua puluh': 'audio/t120.mp3',
    'Kucing': 'audio/t121.mp3',
    'Anjing': 'audio/t122.mp3',
    'Gajah': 'audio/t123.mp3',
    'Singa': 'audio/t124.mp3',
    'Kelinci': 'audio/t125.mp3',
    'Ikan': 'audio/t126.mp3',
    'Kupu-kupu': 'audio/t127.mp3',
    'Lebah': 'audio/t128.mp3',
    'Apel': 'audio/t129.mp3',
    'Pisang': 'audio/t130.mp3',
    'Mobil': 'audio/t131.mp3',
    'Bus': 'audio/t132.mp3',
    'Bola': 'audio/t133.mp3',
    'Buku': 'audio/t134.mp3',
    'Pohon': 'audio/t135.mp3',
    'Payung': 'audio/t136.mp3',
    'Susu': 'audio/t137.mp3',
    'Rumah': 'audio/t138.mp3',
    'Lingkaran': 'audio/t139.mp3',
    'Persegi': 'audio/t140.mp3',
    'Segitiga': 'audio/t141.mp3',
    'Bintang': 'audio/t142.mp3',
    'Hati': 'audio/t143.mp3',
    'Merah': 'audio/t144.mp3',
    'Jingga': 'audio/t145.mp3',
    'Kuning': 'audio/t146.mp3',
    'Hijau': 'audio/t147.mp3',
    'Biru': 'audio/t148.mp3',
    'Ungu': 'audio/t149.mp3',
    'Pink': 'audio/t150.mp3',
    'Coklat': 'audio/t151.mp3',
    'Hitam': 'audio/t152.mp3',
    'Putih': 'audio/t153.mp3',
    'Toska': 'audio/t154.mp3',
    'Oranye': 'audio/t155.mp3',
    'Bagus sekali!': 'audio/t156.mp3',
    'Mana': 'audio/t157.mp3',
    'Huruf': 'audio/t158.mp3',
    'Mewarnai': 'audio/t159.mp3',
    'Kamu punya': 'audio/t160.mp3',
    'tambah': 'audio/t161.mp3',
    'dikurangi': 'audio/t162.mp3',
    'berapa': 'audio/t163.mp3',
    'Cari bayangan yang sama dengan': 'audio/t164.mp3',
    'Itu bayangan': 'audio/t165.mp3',
    'a': 'audio/t166.mp3',
    'be': 'audio/t167.mp3',
    'ce': 'audio/t168.mp3',
    'de': 'audio/t169.mp3',
    'e': 'audio/t170.mp3',
    'ef': 'audio/t171.mp3',
    'ge': 'audio/t172.mp3',
    'ha': 'audio/t173.mp3',
    'i': 'audio/t174.mp3',
    'je': 'audio/t175.mp3',
    'ka': 'audio/t176.mp3',
    'el': 'audio/t177.mp3',
    'em': 'audio/t178.mp3',
    'en': 'audio/t179.mp3',
    'o': 'audio/t180.mp3',
    'pe': 'audio/t181.mp3',
    'ki': 'audio/t182.mp3',
    'er': 'audio/t183.mp3',
    'es': 'audio/t184.mp3',
    'te': 'audio/t185.mp3',
    'u': 'audio/t186.mp3',
    've': 'audio/t187.mp3',
    'we': 'audio/t188.mp3',
    'eks': 'audio/t189.mp3',
    'ye': 'audio/t190.mp3',
    'zet': 'audio/t191.mp3',
    'Cicak': 'audio/t192.mp3',
    'Domba': 'audio/t193.mp3',
    'Es': 'audio/t194.mp3',
    'Foto': 'audio/t195.mp3',
    'Harimau': 'audio/t196.mp3',
    'Jeruk': 'audio/t197.mp3',
    'Lampu': 'audio/t198.mp3',
    'Meja': 'audio/t199.mp3',
    'Nasi': 'audio/t200.mp3',
    'Ombak': 'audio/t201.mp3',
    'Quran': 'audio/t202.mp3',
    'Roti': 'audio/t203.mp3',
    'Sepatu': 'audio/t204.mp3',
    'Topi': 'audio/t205.mp3',
    'Ular': 'audio/t206.mp3',
    'Vas': 'audio/t207.mp3',
    'Wortel': 'audio/t208.mp3',
    'Xilofon': 'audio/t209.mp3',
    'Yoyo': 'audio/t210.mp3',
    'Zebra': 'audio/t211.mp3',
    'Warna': 'audio/g001.mp3',
    'Ada': 'audio/g002.mp3',
    'benda': 'audio/g003.mp3',
    'Seperti': 'audio/g004.mp3',
    'untuk': 'audio/g005.mp3',
    'jadi': 'audio/g006.mp3',
    'sudah rapi': 'audio/g007.mp3',
    'Tebalkan garisnya': 'audio/g008.mp3',
    'Benar sekali!': 'audio/g009.mp3',
    'Ayo': 'audio/g010.mp3',
    'Sekarang': 'audio/g011.mp3',
    'Coba lagi': 'audio/g012.mp3',
    'Pilih': 'audio/g013.mp3',
    'Sentuh': 'audio/g014.mp3',
    'sudah': 'audio/g015.mp3',
    'pintar': 'audio/g016.mp3',
    'sekali': 'audio/g017.mp3',
    'kamu': 'audio/g018.mp3',
    'bisa': 'audio/g019.mp3',
    'menghitung': 'audio/g020.mp3',
    'sampai': 'audio/g021.mp3',
    'Hebat!': 'audio/g022.mp3',
    'Semua': 'audio/g023.mp3',
    'warna': 'audio/g024.mp3',
    'gambar': 'audio/g025.mp3',
    'ini': 'audio/g026.mp3',
    'itu': 'audio/g027.mp3',
    'ada': 'audio/g028.mp3',
    'lagi': 'audio/g029.mp3',
    'berapa banyak': 'audio/g030.mp3',
    'hasilnya': 'audio/g031.mp3',
    'Garis lurus': 'audio/h001.mp3',
    'Garis tegak': 'audio/h002.mp3',
    'Garis miring': 'audio/h003.mp3',
    'Garis zig zag': 'audio/h004.mp3',
    'Garis lengkung': 'audio/h005.mp3',
    'Angka': 'audio/h006.mp3',
    'ditambah': 'audio/h007.mp3',
    'Hari ini hari pertama sekolah. Rani bangun pagi sekali.': 'audio/v001.mp3',
    'Rani mandi, lalu memakai seragam rapi.': 'audio/v002.mp3',
    'Ibu menyiapkan bekal di dalam tas.': 'audio/v003.mp3',
    'Di sekolah Rani bertemu guru dan teman baru.': 'audio/v004.mp3',
    'Rani belajar menulis dan menggambar.': 'audio/v005.mp3',
    'Rani senang sekali! Sekolah itu menyenangkan.': 'audio/v006.mp3',
    'Si Miko kucing kecil merasa lapar.': 'audio/v007.mp3',
    'Miko mencari makan di dapur.': 'audio/v008.mp3',
    'Ia melihat semangkuk susu di meja.': 'audio/v009.mp3',
    'Miko minum susu sampai habis.': 'audio/v010.mp3',
    'Sekarang Miko kenyang dan senang.': 'audio/v011.mp3',
    'Miko tidur nyenyak di bantal empuk.': 'audio/v012.mp3',
    'Langit mendung. Sebentar lagi hujan.': 'audio/v013.mp3',
    'Dodi dan teman-temannya bermain di taman.': 'audio/v014.mp3',
    'Tetesan hujan mulai turun.': 'audio/v015.mp3',
    'Mereka berteduh di bawah pohon besar.': 'audio/v016.mp3',
    'Hujan berhenti. Muncul pelangi di langit.': 'audio/v017.mp3',
    'Mereka pulang sambil tersenyum senang.': 'audio/v018.mp3',
    'Apa yang dipakai Rani ke sekolah?': 'audio/v019.mp3',
    'Apa yang diminum Miko?': 'audio/v020.mp3',
    'Apa yang muncul setelah hujan berhenti?': 'audio/v021.mp3',
    'Pilih cerita yang mau kamu baca.': 'audio/v022.mp3',
    'Huruf pertama dari kata BOLA adalah…': 'audio/v023.mp3',
    'dua tambah tiga, berapa?': 'audio/v024.mp3',
    'lima dikurangi dua, berapa?': 'audio/v025.mp3',
    'Bentuk bola adalah…': 'audio/v026.mp3',
    'Warna pisang adalah…': 'audio/v027.mp3',
    'Matahari terbit saat waktu…': 'audio/v028.mp3',
    'Sebelum sekolah, kita sebaiknya…': 'audio/v029.mp3',
    'Huruf kecil dari B adalah…': 'audio/v030.mp3',
    'Angka setelah 7 adalah…': 'audio/v031.mp3',
    'BA + JU = …': 'audio/v032.mp3',
    'Kelinci suka makan…': 'audio/v033.mp3',
    'Mana yang lebih banyak: 3 atau 5?': 'audio/v034.mp3',
    'Saat matahari terbit, itu waktu apa?': 'audio/v035.mp3',
    'Kapan kita makan siang?': 'audio/v036.mp3',
    'Kapan kita tidur malam?': 'audio/v037.mp3',
    'Kapan kita melihat bintang di langit?': 'audio/v038.mp3',
    'Sebelum tidur, kita sebaiknya...': 'audio/v039.mp3',
    'Sebelum berangkat sekolah, kita merapikan...': 'audio/v040.mp3',
    'Alat tulis untuk menulis adalah...': 'audio/v041.mp3',
    'Saat pergi ke sekolah, kita memakai...': 'audio/v042.mp3',
    'Setelah bangun tidur, kita...': 'audio/v043.mp3',
    'Saat matahari di tengah langit, itu waktu...': 'audio/v044.mp3',
    'Matahari terbit. Waktunya bangun dan mandi.': 'audio/v045.mp3',
    'Matahari terang. Waktunya makan siang dan bermain.': 'audio/v046.mp3',
    'Bulan dan bintang muncul. Waktunya tidur.': 'audio/v047.mp3',
    'Lingkaran. Seperti bola.': 'audio/v048.mp3',
    'Persegi. Seperti kotak.': 'audio/v049.mp3',
    'Segitiga. Seperti gunung.': 'audio/v050.mp3',
    'Bintang. Seperti bintang di langit.': 'audio/v051.mp3',
    'Hati. Seperti hati.': 'audio/v052.mp3',
    'dua bintang': 'audio/v053.mp3',
    'tiga bintang': 'audio/v054.mp3',
    'empat bintang': 'audio/v055.mp3',
    'lima bintang': 'audio/v056.mp3',
    'bola itu lingkaran': 'audio/v057.mp3',
    'kotak itu persegi': 'audio/v058.mp3',
    'gunung itu segitiga': 'audio/v059.mp3',
    'bintang itu bintang': 'audio/v060.mp3',
    'kelinci makan wortel': 'audio/v061.mp3',
    'monyet makan pisang': 'audio/v062.mp3',
    'anjing makan tulang': 'audio/v063.mp3',
    'tikus makan keju': 'audio/v064.mp3',
    'A dengan a': 'audio/v065.mp3',
    'B dengan b': 'audio/v066.mp3',
    'M dengan m': 'audio/v067.mp3',
    'S dengan s': 'audio/v068.mp3',
    'merah itu apel': 'audio/v069.mp3',
    'kuning itu pisang': 'audio/v070.mp3',
    'hijau itu pohon': 'audio/v071.mp3',
    'biru itu air': 'audio/v072.mp3',
    'Tarik garis dari gambar di kiri ke pasangannya di kanan.': 'audio/v073.mp3',
    'Semua garis sudah tersambung dengan benar!': 'audio/v074.mp3',
    'a. A untuk Apel': 'audio/v075.mp3',
    'be. B untuk Bola': 'audio/v076.mp3',
    'ce. C untuk Cicak': 'audio/v077.mp3',
    'de. D untuk Domba': 'audio/v078.mp3',
    'e. E untuk Es': 'audio/v079.mp3',
    'ef. F untuk Foto': 'audio/v080.mp3',
    'ge. G untuk Gajah': 'audio/v081.mp3',
    'ha. H untuk Harimau': 'audio/v082.mp3',
    'i. I untuk Ikan': 'audio/v083.mp3',
    'je. J untuk Jeruk': 'audio/v084.mp3',
    'ka. K untuk Kucing': 'audio/v085.mp3',
    'el. L untuk Lampu': 'audio/v086.mp3',
    'em. M untuk Meja': 'audio/v087.mp3',
    'en. N untuk Nasi': 'audio/v088.mp3',
    'o. O untuk Ombak': 'audio/v089.mp3',
    'pe. P untuk Pisang': 'audio/v090.mp3',
    'ki. Q untuk Quran': 'audio/v091.mp3',
    'er. R untuk Roti': 'audio/v092.mp3',
    'es. S untuk Sepatu': 'audio/v093.mp3',
    'te. T untuk Topi': 'audio/v094.mp3',
    'u. U untuk Ular': 'audio/v095.mp3',
    've. V untuk Vas': 'audio/v096.mp3',
    'we. W untuk Wortel': 'audio/v097.mp3',
    'eks. X untuk Xilofon': 'audio/v098.mp3',
    'ye. Y untuk Yoyo': 'audio/v099.mp3',
    'zet. Z untuk Zebra': 'audio/v100.mp3',
    'Mana Kucing?': 'audio/v101.mp3',
    'Benar! Kucing': 'audio/v102.mp3',
    'Mana Anjing?': 'audio/v103.mp3',
    'Benar! Anjing': 'audio/v104.mp3',
    'Mana Gajah?': 'audio/v105.mp3',
    'Benar! Gajah': 'audio/v106.mp3',
    'Mana Singa?': 'audio/v107.mp3',
    'Benar! Singa': 'audio/v108.mp3',
    'Mana Kelinci?': 'audio/v109.mp3',
    'Benar! Kelinci': 'audio/v110.mp3',
    'Mana Ikan?': 'audio/v111.mp3',
    'Benar! Ikan': 'audio/v112.mp3',
    'Mana Kupu-kupu?': 'audio/v113.mp3',
    'Benar! Kupu-kupu': 'audio/v114.mp3',
    'Mana Lebah?': 'audio/v115.mp3',
    'Benar! Lebah': 'audio/v116.mp3',
    'Mana Apel?': 'audio/v117.mp3',
    'Benar! Apel': 'audio/v118.mp3',
    'Mana Pisang?': 'audio/v119.mp3',
    'Benar! Pisang': 'audio/v120.mp3',
    'Mana Mobil?': 'audio/v121.mp3',
    'Benar! Mobil': 'audio/v122.mp3',
    'Mana Bus?': 'audio/v123.mp3',
    'Benar! Bus': 'audio/v124.mp3',
    'Benar! Bola': 'audio/v126.mp3',
    'Mana Buku?': 'audio/v127.mp3',
    'Benar! Buku': 'audio/v128.mp3',
    'Mana Pohon?': 'audio/v129.mp3',
    'Mana Payung?': 'audio/v131.mp3',
    'Benar! Payung': 'audio/v132.mp3',
    'Mana Susu?': 'audio/v133.mp3',
    'Benar! Susu': 'audio/v134.mp3',
    'Mana Rumah?': 'audio/v135.mp3',
    'Benar! Rumah': 'audio/v136.mp3',
    'Mana 10px 0 0?': 'audio/v137.mp3',
    'Benar! 10px 0 0': 'audio/v138.mp3',
    'Mewarnai Apel': 'audio/v139.mp3',
    'Mewarnai Tas Sekolah': 'audio/v140.mp3',
    'Mewarnai Rumah': 'audio/v141.mp3',
    'Mewarnai Kucing': 'audio/v142.mp3',
    'Mewarnai Angka 123': 'audio/v143.mp3',
    'Mewarnai Huruf ABC': 'audio/v144.mp3',
    'Mewarnai Bunga': 'audio/v145.mp3',
    'Mana yang lebih banyak?': 'audio/v146.mp3',
    'Mana yang lebih sedikit?': 'audio/v147.mp3',
    'Benar! Ini yang lebih banyak.': 'audio/v148.mp3',
    'Benar! Ini yang lebih sedikit.': 'audio/v149.mp3',
    'Mana Bola?': 'audio/v125.mp3',
    'Benar! Pohon': 'audio/v130.mp3',
    'BA tambah JU, jadi kata apa?': 'audio/w001.mp3',
    'Benar! nol': 'audio/w002.mp3',
    'Benar! satu': 'audio/w003.mp3',
    'Benar! dua': 'audio/w004.mp3',
    'Benar! tiga': 'audio/w005.mp3',
    'Benar! empat': 'audio/w006.mp3',
    'Benar! lima': 'audio/w007.mp3',
    'Benar! enam': 'audio/w008.mp3',
    'Benar! tujuh': 'audio/w009.mp3',
    'Benar! delapan': 'audio/w010.mp3',
    'Benar! sembilan': 'audio/w011.mp3',
    'Benar! dua bintang': 'audio/w012.mp3',
    'Benar! tiga bintang': 'audio/w013.mp3',
    'Benar! empat bintang': 'audio/w014.mp3',
    'Benar! lima bintang': 'audio/w015.mp3',
    'Benar! bola itu lingkaran': 'audio/w016.mp3',
    'Benar! kotak itu persegi': 'audio/w017.mp3',
    'Benar! gunung itu segitiga': 'audio/w018.mp3',
    'Benar! bintang itu bintang': 'audio/w019.mp3',
    'Benar! kelinci makan wortel': 'audio/w020.mp3',
    'Benar! monyet makan pisang': 'audio/w021.mp3',
    'Benar! anjing makan tulang': 'audio/w022.mp3',
    'Benar! tikus makan keju': 'audio/w023.mp3',
    'Benar! A dengan a': 'audio/w024.mp3',
    'Benar! B dengan b': 'audio/w025.mp3',
    'Benar! M dengan m': 'audio/w026.mp3',
    'Benar! S dengan s': 'audio/w027.mp3',
    'Benar! merah itu apel': 'audio/w028.mp3',
    'Benar! kuning itu pisang': 'audio/w029.mp3',
    'Benar! hijau itu pohon': 'audio/w030.mp3',
    'Benar! biru itu air': 'audio/w031.mp3',
    'Benar! Itu bayangan Lingkaran': 'audio/w032.mp3',
    'Cari bayangan yang sama dengan Lingkaran': 'audio/w033.mp3',
    'Benar! Itu bayangan Persegi': 'audio/w034.mp3',
    'Cari bayangan yang sama dengan Persegi': 'audio/w035.mp3',
    'Benar! Itu bayangan Segitiga': 'audio/w036.mp3',
    'Cari bayangan yang sama dengan Segitiga': 'audio/w037.mp3',
    'Benar! Itu bayangan Bintang': 'audio/w038.mp3',
    'Cari bayangan yang sama dengan Bintang': 'audio/w039.mp3',
    'Benar! Itu bayangan Hati': 'audio/w040.mp3',
    'Cari bayangan yang sama dengan Hati': 'audio/w041.mp3',
    'nol! Ada nol bintang.': 'audio/w042.mp3',
    'nol! Ada nol benda.': 'audio/w043.mp3',
    'satu! Ada satu bintang.': 'audio/w044.mp3',
    'satu! Ada satu benda.': 'audio/w045.mp3',
    'dua! Ada dua bintang.': 'audio/w046.mp3',
    'dua! Ada dua benda.': 'audio/w047.mp3',
    'tiga! Ada tiga bintang.': 'audio/w048.mp3',
    'tiga! Ada tiga benda.': 'audio/w049.mp3',
    'empat! Ada empat bintang.': 'audio/w050.mp3',
    'empat! Ada empat benda.': 'audio/w051.mp3',
    'lima! Ada lima bintang.': 'audio/w052.mp3',
    'lima! Ada lima benda.': 'audio/w053.mp3',
    'enam! Ada enam bintang.': 'audio/w054.mp3',
    'enam! Ada enam benda.': 'audio/w055.mp3',
    'tujuh! Ada tujuh bintang.': 'audio/w056.mp3',
    'tujuh! Ada tujuh benda.': 'audio/w057.mp3',
    'delapan! Ada delapan bintang.': 'audio/w058.mp3',
    'delapan! Ada delapan benda.': 'audio/w059.mp3',
    'sembilan! Ada sembilan bintang.': 'audio/w060.mp3',
    'sembilan! Ada sembilan benda.': 'audio/w061.mp3',
    'Bagus sekali! Sudah rapi.': 'audio/w062.mp3',
    'b a jadi ba': 'audio/x001.mp3',
    'b i jadi bi': 'audio/x002.mp3',
    'b u jadi bu': 'audio/x003.mp3',
    'b e jadi be': 'audio/x004.mp3',
    'b o jadi bo': 'audio/x005.mp3',
    'c a jadi ca': 'audio/x006.mp3',
    'c i jadi ci': 'audio/x007.mp3',
    'c u jadi cu': 'audio/x008.mp3',
    'c e jadi ce': 'audio/x009.mp3',
    'c o jadi co': 'audio/x010.mp3',
    'd a jadi da': 'audio/x011.mp3',
    'd i jadi di': 'audio/x012.mp3',
    'd u jadi du': 'audio/x013.mp3',
    'd e jadi de': 'audio/x014.mp3',
    'd o jadi do': 'audio/x015.mp3',
    'g a jadi ga': 'audio/x016.mp3',
    'g i jadi gi': 'audio/x017.mp3',
    'g u jadi gu': 'audio/x018.mp3',
    'g e jadi ge': 'audio/x019.mp3',
    'g o jadi go': 'audio/x020.mp3',
    'k a jadi ka': 'audio/x021.mp3',
    'k i jadi ki': 'audio/x022.mp3',
    'k u jadi ku': 'audio/x023.mp3',
    'k e jadi ke': 'audio/x024.mp3',
    'k o jadi ko': 'audio/x025.mp3',
    'l a jadi la': 'audio/x026.mp3',
    'l i jadi li': 'audio/x027.mp3',
    'l u jadi lu': 'audio/x028.mp3',
    'l e jadi le': 'audio/x029.mp3',
    'l o jadi lo': 'audio/x030.mp3',
    'm a jadi ma': 'audio/x031.mp3',
    'm i jadi mi': 'audio/x032.mp3',
    'm u jadi mu': 'audio/x033.mp3',
    'm e jadi me': 'audio/x034.mp3',
    'm o jadi mo': 'audio/x035.mp3',
    'n a jadi na': 'audio/x036.mp3',
    'n i jadi ni': 'audio/x037.mp3',
    'n u jadi nu': 'audio/x038.mp3',
    'n e jadi ne': 'audio/x039.mp3',
    'n o jadi no': 'audio/x040.mp3',
    'p a jadi pa': 'audio/x041.mp3',
    'p i jadi pi': 'audio/x042.mp3',
    'p u jadi pu': 'audio/x043.mp3',
    'p e jadi pe': 'audio/x044.mp3',
    'p o jadi po': 'audio/x045.mp3',
    'r a jadi ra': 'audio/x046.mp3',
    'r i jadi ri': 'audio/x047.mp3',
    'r u jadi ru': 'audio/x048.mp3',
    'r e jadi re': 'audio/x049.mp3',
    'r o jadi ro': 'audio/x050.mp3',
    's a jadi sa': 'audio/x051.mp3',
    's i jadi si': 'audio/x052.mp3',
    's u jadi su': 'audio/x053.mp3',
    's e jadi se': 'audio/x054.mp3',
    's o jadi so': 'audio/x055.mp3',
    't a jadi ta': 'audio/x056.mp3',
    't i jadi ti': 'audio/x057.mp3',
    't u jadi tu': 'audio/x058.mp3',
    't e jadi te': 'audio/x059.mp3',
    't o jadi to': 'audio/x060.mp3',
    'Bandingkan': 'audio/x061.mp3',
    'Suku Kata': 'audio/x062.mp3',
    'Kenal Huruf': 'audio/x063.mp3',
    'Tebak Kata': 'audio/x064.mp3',
    'Balon': 'audio/x065.mp3',
    'Tambah Kurang': 'audio/x066.mp3',
    'Kenal Angka': 'audio/x067.mp3',
    'Mewarnai Balon': 'audio/x068.mp3',
    'Mewarnai Bintang': 'audio/x069.mp3',
    'Bentuk': 'audio/y001.mp3',
    'Waktu & Kebiasaan': 'audio/y002.mp3',
  };

  const Voice = {
    voice: null,
    audio: null,
    gen: 0,           /* penanda giliran: hanya permintaan terbaru yang boleh bersuara */
    _tm: null,
    _pre: [],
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
      /* hangatkan beberapa klip yang paling sering dipakai (jangan semua: hemat RAM HP) */
      if (this._pre.length) return;
      ['halo','mewarnai','baca','hitung','benar','hebat','reward','coba'].forEach(k => {
        if (!CLIPS[k]) return;
        const a = new Audio();
        a.preload = 'auto';
        a.src = CLIPS[k];
        this._pre.push(a);
      });
    },
    speak(text, opts) {
      if (!Store.data.settings.voice) return;
      opts = opts || {};
      const key = String(text || '').trim();
      if (!key) return;
      const my = ++this.gen;            /* batalkan suara sebelumnya */
      this._silence();
      const list = this._resolve(key);
      if (list && list.length) { this._playList(list, my, key, opts); return; }
      this._tts(key, opts, my);
    },
    _keys() {
      if (!this._kl) this._kl = Object.keys(CLIPS).sort((a, b) => b.length - a.length);
      return this._kl;
    },
    /* ubah kalimat jadi deretan klip: cocok utuh dulu, lalu potong per kata
       (mis. "Benar! Kucing" -> klip "Benar!" + klip "Kucing") */
    _resolve(text) {
      if (CLIPS[text]) return [CLIPS[text]];
      const keys = this._keys();
      const low = text.toLowerCase();
      const out = [];
      let i = 0, matched = 0, guard = 0;
      while (i < low.length && out.length < 6 && guard++ < 40) {
        const rest = low.slice(i);
        const k = keys.find(k => k.length >= 2 && rest.indexOf(k.toLowerCase()) === 0);
        if (k) { out.push(CLIPS[k]); matched += k.length; i += k.length; }
        else {
          const sp = low.indexOf(' ', i);
          if (sp === -1) break;
          i = sp + 1;
        }
      }
      if (!out.length) return null;
      const total = low.replace(/\s+/g, ' ').length || 1;
      return (matched / total >= 0.6) ? out : null;
    },
    _playList(list, my, text, opts) {
      let idx = 0;
      const gap = opts && opts.gap != null ? opts.gap : 130;   /* jeda antarklip biar tidak terburu-buru */
      const step = () => {
        if (my !== this.gen || idx >= list.length) return;
        const a = this.audio || (this.audio = new Audio());
        a.onerror = () => { if (my === this.gen) { idx++; step(); } };
        a.onended = () => {
          if (my !== this.gen) return;
          idx++;
          if (idx >= list.length) return;
          setTimeout(() => { if (my === this.gen) step(); }, gap);
        };
        a.src = list[idx];
        try { a.currentTime = 0; } catch (e) {}
        const p = a.play();
        if (p && p.catch) p.catch(() => {
          if (my !== this.gen) return;
          if (idx === 0) this._tts(text, opts, my);      /* autoplay diblokir -> pakai TTS */
          else { idx++; step(); }
        });
      };
      step();
    },
    _tts(text, opts, my) {
      if (!this.supported || !text) return;
      if (my == null) my = this.gen;
      if (my !== this.gen) return;
      /* hentikan dulu semua ucapan yang masih mengantre, baru bicara setelah benar-benar bersih */
      try { speechSynthesis.cancel(); } catch (e) {}
      clearTimeout(this._tm);
      this._tm = setTimeout(() => {
        if (my !== this.gen) return;
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'id-ID';
          if (this.voice) u.voice = this.voice;
          /* suara ceria seperti anak-anak: nada tinggi, tempo cepat */
          u.rate = opts.rate || 1.02;
          u.pitch = opts.pitch || 1.8;
          u.volume = 1;
          speechSynthesis.speak(u);
        } catch (e) {}
      }, 90);
    },
    /* bicara setelah jeda; otomatis dibatalkan bila pengguna pindah halaman */
    later(text, ms) {
      clearTimeout(this._tm2);
      this._tm2 = setTimeout(() => this.speak(text), ms || 400);
    },
    _silence() {
      clearTimeout(this._tm);
      clearTimeout(this._tm2);
      if (this.audio) { try { this.audio.pause(); } catch (e) {} }
      if (this.supported) { try { speechSynthesis.cancel(); } catch (e) {} }
    },
    stop() {
      this.gen++;
      this._silence();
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
  /* ---------- Timer terkelola: ikut mati saat pindah halaman ---------- */
  const Timers = {
    ids: [],
    after(fn, ms) {
      const id = setTimeout(() => {
        Timers.ids = Timers.ids.filter(x => x !== id);
        fn();
      }, ms);
      Timers.ids.push(id);
      return id;
    },
    clearAll() {
      Timers.ids.forEach(clearTimeout);
      Timers.ids = [];
    }
  };

  const Router = {
    routes: {},
    current: null,
    register(name, fn) { this.routes[name] = fn; },
    go(name, params) {
      Voice.stop();
      Timers.clearAll();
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
    Store, Sound, Voice, UI, Router, Timers, STICKERS,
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
