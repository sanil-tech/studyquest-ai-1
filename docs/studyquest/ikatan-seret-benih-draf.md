# Ikatan Nombor KP2027 — checkpoint draf seret dan animasi bakul, 30 Dis 2026
Asas S329D: bbde914e3a962693292f4c53a24e522436e09d9f. Branch terasing `feat/ikatan-seret-benih-draf`; Production HOLD. Tiada rekod murid diubah.

## Pembaikan
- Gambar misi asal kekal. Plate kamera atas baharu disunting dengan rujukan gambar asal: bakul rotan kiri perang dan kanan hijau, meja kayu asal secara visual. Kedua-duanya kosong; semua objek benih ialah sprite berasingan daripada aset benih sedia ada, jumlah deterministik, tiada benih statik yang menyebabkan kiraan berganda.
- Cuba 1–3: seret dengan tetikus/jari, benih mengikuti pointer; sah hanya apabila dilepaskan ke bakul bertentangan. Ketik/keyboard/butang fallback memainkan animasi alih yang sama. Lepas luar, bakul asal atau batal tidak menukar jumlah. Had 0–9, jumlah kekal; Semak hanya selepas animasi selesai. Auto-scroll menampakkan kedua-dua bakul selepas audio. Penilaian pasangan asal, ganjaran dan jawapan tidak berubah.
- Teroka 1: 3 dan 2, jumlah disembunyikan dahulu lalu dedah 5; kedua-dua bahagian disorot mengikut audio.
- Teroka 2: seret nyata 4/2 menjadi 3/3 atau animasi fallback; jumlah 6 kekal.
- Teroka 3: rehearsal 6/1 kepada 7/0, Semak pasangan sifar dikunci sehingga satu bakul kosong. Guna semula tepat audio Leda hint Cuba 2; naskhah penerangan 7/0 asal selepas semak.
- Teroka 4: mula pada 4, fokus langkah 5–9, benih timbul satu demi satu mengikut cue; label bahagian masih tanda soal sehingga Lihat Bahagian B.
- Teroka 5: bakul 8/5 dan 9/9, rangka sepuluh menunjukkan perwakilan yang sama, animasi sorotan; 13 dan 18 benar-benar boleh dibilang.
- Ingat dan Pengukuhan kekalkan rajah matematik tanpa tambahan petunjuk jawapan. Tiada perubahan skema, server grading, ganjaran, aset audio atau Production.

## QA sebenar
- 11/11 ujian node (termasuk 212 kombinasi logik terdahulu dan regresi S329D). Binaan Vite lulus; ESLint fail sasaran lulus.
- 56/56 penegasan Chromium melalui LearningEngineShell sebenar dalam harness tempatan mode preview. Desktop 1280×900; sentuhan CDP 390×844, 320×568, 768×1024. Visual ghost hidup, turun naik 4/2→3/3, drop luar/bakul sama, keyboard dan fallback, batas 0–9, tiga Cuba, lima Teroka, tiada limpahan melintang atau JS exceptions. Ini emulasi, bukan ujian peranti fizikal atau QA Base44 yang dihoskan.
- Clip zero-prelude Leda 7.68 s dimuat turun daripada aset sedia ada; SHA256 275732708140b8b35ab9330044e1dc569ff99a5dab1d5e893ea2674207b95e57 sepadan. Chromium memainkan byte sebenar melalui fixture dan gerbang interaksi dibuka hanya selepas selesai; tiada audio baharu dijana. 137 klip asal kekal.
- Pratonton HTML standalone hanya Teroka dan 3 aktiviti seret Cuba (tanpa backend/rekod murid), dibuka melalui file:// Chromium dan uji ketik 4/2→3/3; tiada ralat JS.
- Bukti: `docs/qa/ikatan-seret-20261230/` (hasil ujian, 3 screenshot, harness). Ulang ujian pilihan: salin 3 fail qa-ikatan-local.* / qa-ikatan-vite.config.mjs ke root checkout sementara, pasang dependency, jalankan Vite config itu di 127.0.0.1:4176 dan Python Playwright `CHROMIUM_BIN=/path/to/chromium python docs/qa/ikatan-seret-20261230/browser-qa.py`. Jangan gunakan akaun sebenar; tiada endpoint backend dipanggil. Harness review juga disimpan untuk binaan HTML lokal.

## Audio delta untuk penyelarasan akhir (BELUM dijana; kekalkan Leda BM Malaysia)
Arahan audio lama "ketik butang alih" masih tepat untuk butang bantuan; jangan anggap ia sudah menyebut seret. Draf paparan boleh disemak sekarang. Selepas dipersetujui, rakam hanya klip yang berubah dengan Leda/tempo dan intonasi yang sama; klip lain guna semula:
1. Teroka 2 tambahan selepas cue asal: "Jom bantu Suku! Seret satu biji benih dari Bahagian A ke Bahagian B. Lepaskan di dalam bakul. Kamu juga boleh ketik benih."
2. Cuba 1: "Asingkan enam benih kepada pasangan nombor baharu selain empat dan dua. Seret benih satu demi satu ke bakul sebelah, kemudian tekan Semak agihan. Kalau sukar menyeret, ketik benih."
3. Cuba 1 hint: "Cuba seret benih ke bakul sebelah sehingga mendapat pasangan nombor baharu, kemudian tekan Semak agihan."
4. Cuba 2: "Tunjukkan pasangan dengan sifar bagi jumlah lima. Seret benih satu demi satu supaya satu bakul kosong. Kemudian tekan Semak pasangan sifar."
5. Cuba 3: "Agihkan dua belas benih kepada dua kumpulan satu digit yang baharu selain enam dan enam. Seret benih ke bakul sebelah, kemudian tekan Semak agihan."
Sahkan semua rakaman dan padanan skrip, gate, sorotan, sebutan dan pemasaan selepas rakaman. Tiada penggunaan kredit Base44 tambahan pada checkpoint ini.
