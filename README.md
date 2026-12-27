# Belajar Yuk! 🦉

Aplikasi web edukasi interaktif **PWA (Progressive Web App)** untuk anak usia **5–7 tahun** persiapan masuk SD. Mobile-first, berbahasa Indonesia, tanpa iklan, dan bisa dipakai **offline**.

🔗 **Demo:** https://mhadidi31.github.io/belajarsd/

## Fitur

| Modul | Isi |
|---|---|
| 🎨 Mewarnai & Menggambar | 7 template SVG (apel, tas sekolah, rumah, kucing, angka 123, huruf ABC, bunga), 12 palet warna, kuas, penghapus, undo, simpan PNG |
| 📚 Belajar Membaca | 26 huruf + pelafalan, suku kata terbuka (BA-BI-BU-BE-BO dst.), mini-game tebak kata bergambar |
| 🔢 Belajar Berhitung | Angka 1–20 dengan benda konkret, penjumlahan & pengurangan (hasil ≤ 15), perbandingan lebih banyak / lebih sedikit |
| ✏️ Menulis & Menebalkan | Tracing garis (lurus, tegak, miring, zig-zag, lengkung, lingkaran), huruf A–Z (kapital & kecil), angka 0–9, dengan penilaian ketepatan |
| 🧠 Logika & Persiapan Sekolah | 5 bentuk geometri, cocokkan bayangan, waktu (pagi/siang/malam) & kebiasaan baik + kuis |
| 🧩 Tarik Garis | Cocokkan pasangan dengan menarik garis: angka↔jumlah bintang, bentuk↔benda, hewan↔makanan, huruf besar↔kecil, warna↔benda |
| 📖 Cerita Bersuara | 3 cerita pendek (6 halaman) dibacakan otomatis, ilustrasi besar, 1 pertanyaan pemahaman di akhir |
| 🔁 Pola & Urutan | Lanjutkan pola gambar AB-AB, AA-BB, ABC-ABC (18 pola) dengan 3 pilihan |
| 🎧 Kuis Dengar | 6 soal per sesi: dengar nama benda/hewan, pilih gambarnya (18 kosakata) |
| 🌽 Labirin | Ikuti jalan dari 🐭 ke 🧀 dengan jari — 3 labirin (melengkung, zigzag, berputar) |
| 🧩 Puzzle Gambar | Susun gambar jadi utuh — mode 4 potong dan 9 potong, 6 gambar |
| 🎓 Simulasi Masuk SD | 10 soal campuran (huruf, angka, bentuk, warna, kebiasaan) + sertifikat bertanda nama anak |

### Gamifikasi & orang tua
- ⭐ **Bintang & 24 stiker** — didapat setiap menyelesaikan sesi; dilihat di **Buku Stikerku**.
- 🎁 **Hadiah harian** — bonus 2 bintang + stiker sekali sehari, dengan hitungan hari beruntun.
- ⏱️ **Waktu belajar** — laporan menit belajar hari ini + grafik 7 hari terakhir, pengingat istirahat setelah 20 menit.
- 🔊 **Suara panduan Bahasa Indonesia** — 70+ klip suara anak (perempuan, ceria) yang direkam sebelumnya (MP3, jalan offline) untuk kalimat-kalimat utama; kalimat lain memakai Web Speech API dengan nada anak sebagai cadangan.
- 🎵 **Efek suara & musik latar** dari Web Audio API (synthesizer, tanpa file audio eksternal), tombol mute di topbar.
- 🎨 **Tampilan buku gambar** — font bulat Baloo 2 (di-host sendiri), latar langit–bukit–matahari beranimasi, kartu warna-warni seperti tempelan kertas, stiker bintang, dan konfeti.
- 👨‍👩‍👧 **Laporan Orang Tua** (dilindungi *parental gate*: soal penjumlahan acak) — sesi per modul, skor ketepatan, tanggal terakhir, toggle suara, reset progres, tombol pasang aplikasi.
- 💾 Semua progres (bintang, stiker, statistik) tersimpan di `localStorage` perangkat. Tanpa login, tanpa server, tanpa tracking.

## Teknologi
HTML + CSS + JavaScript murni (vanilla), tanpa build step dan tanpa dependensi eksternal. Service worker cache-first (`sw.js`) membuat seluruh aplikasi jalan offline setelah kunjungan pertama.

## Struktur
```
index.html
manifest.webmanifest
sw.js
css/style.css
audio/           # 226 klip suara anak (MP3, ±4,8 MB) — ikut di-cache service worker
fonts/           # Baloo 2 600/700/800 (woff2, di-host sendiri)
js/core.js       # namespace BS: Store, Sound, Voice, UI, Router, confetti, parental gate
js/coloring.js   # modul Mewarnai
js/reading.js    # modul Membaca
js/counting.js   # modul Berhitung
js/tracing.js    # modul Menulis (tracing + penilaian ketepatan)
js/logic.js      # modul Logika
js/matching.js   # modul Tarik Garis (mencocokkan pasangan dengan garis)
js/stories.js    # modul Cerita Bersuara (read-along)
js/pattern.js    # modul Pola & Urutan
js/listening.js  # modul Kuis Dengar
js/maze.js       # modul Labirin (ikuti jalan)
js/puzzle.js     # modul Puzzle Gambar (4 & 9 potong)
js/exam.js       # modul Simulasi Masuk SD + sertifikat
js/app.js        # beranda, buku stiker, laporan orang tua, registrasi SW
icons/           # 192, 512, maskable 512, apple-touch-icon
```

## Menjalankan lokal
```bash
python3 -m http.server 8080
# buka http://localhost:8080
```

## Lisensi
MIT — bebas dipakai untuk belajar anak.
