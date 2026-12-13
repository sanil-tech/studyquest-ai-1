# Standard audio Suku: satu rakaman bagi satu kumpulan soalan
Diluluskan melalui perbandingan Leda Kenali Jisim Objek pada 13 Dis 2026.

**Guna** untuk satu soalan dan pilihan jawapannya, termasuk Pengukuhan dan Bonus;
juga satu arahan dan pilihan tindakannya jika pilihan dibaca serta disorot
mengikut turutan. Jangan gabung beberapa soalan atau masukkan maklum balas
betul/salah ke dalam rakaman sebelum murid membuat pilihan. Klip cerita,
penerangan, arahan tanpa pilihan, petunjuk dan maklum balas berdiri sendiri.

1. Bina kumpulan mengikut indeks dan susunan sebenar yang murid nampak. Tukar
   angka kepada sebutan Melayu daripada skrip kurasi, bukan daripada tekaan
   nama fail. Gunakan suara Leda dan Gemini 2.5 Flash TTS melalui Base44 yang
   sama. Hantar satu permintaan bagi setiap kumpulan, dengan perenggan kosong
   antara soalan dan semua pilihan, tanpa membaca tanda atau nombor pilihan
   yang tiada pada skrin. Jangan hantar nama atau butiran murid.
2. Simpan WAV induk, model, suara, teks tepat, dan sempadan masa. Gunakan
   `split-take.py inspect FILE.wav` untuk melihat jeda; pilih sempadan yang
   betul secara manual dengan audio/teks rujukan. Jika jeda tidak cukup jelas,
   jana semula kumpulan; jangan potong pada suku kata.
3. `split-take.py split FILE.wav --cuts A B C --outdir output` mengeluarkan
   fail WAV 24 kHz mono yang tidak diubah nadanya. Penggabungan semula PCM
   mesti tepat sama dengan rakaman induk. Semak bunyi pada aras main balik
   yang sama; jangan normalisasi setiap pilihan secara berasingan jika itu
   menyebabkan aras melompat. Jika perlu, laras aras pada induk sebelum potong.
4. Simpan fail berasingan kepada slot `stem` atau arahan dan
   `pilihan-0…n` supaya penyerlah masih tepat. Kekalkan skrip, urutan,
   jawapan dan XP/syiling. Bandingkan intonasi, Bahasa Melayu Malaysia,
   sebutan nombor/huruf, dan jeda. Semakan tempoh atau PCM sahaja bukan
   pengesahan loghat.
5. Uji manual pada pratonton semua pilihan, ulang audio dan semak bahawa
   sorotan tidak mendahului atau memihak kepada jawapan. Terbitkan hanya
   subtopik yang telah lulus semakan asal StudyQuest. Kekalkan versi murid
   sedia ada jika draf belum lengkap.
