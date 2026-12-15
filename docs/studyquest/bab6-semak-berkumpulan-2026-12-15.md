# Bab 6 · Bukti semakan visual dan pedagogi berkumpulan
Binaan pemapar Studio draf diuji secara terpencil daripada versi `3fe7c02a`, dengan dua tetapan Chromium melalui matchMedia pada 320, 390, 768 dan 1024 px. Enam misi susulan masing-masing menyelesaikan 5 Pengukuhan + 5 Bonus pada semua lapan kombinasi, dan sekali lagi pada 390 px apabila kedua-dua URL gambar disekat. Jumlah: 54 laluan, termasuk jawapan salah → betul, buka semula untuk kembali ke Misi, tiada limpahan, gambar pembukaan dan penutup yang sepadan, serta semakan ukuran rajah wakil. Timbang dan Banding Jisim kekal pada resit rintis asal yang telah disemak. Tujuh versi: Sedia Disemak untuk visual/pedagogi sahaja; bukan penerimaan Product Owner atau kelulusan terbit.
- Resit setiap misi: fail `*-successor-receipt-2026-12-15.json` dalam folder bukti; hash aset/gambar, lebar dan binaan disemak semula dengan CLI. Percubaan menggunakan resit misi lain ditolak untuk tujuh misi.
- 50/50 ujian kod. Dua ujian Ukur Panjang kini mengikat teks semasa, klip Leda aktif, bait yang diuji dan penolakan skrip lapuk. Sembilan fail dengan panduan sebutan lama ialah URL terdahulu, bukan rakaman aktif. Metadata lama tidak disalin. Sebutan rakaman semasa tidak diperakui.
- Inventori audio: 109 slot klip disahkan hash (96 rintis + 13 Ukur Panjang), 466 klip padanan skrip menunggu semakan hash semasa, 132 slot diliputi 33 rakaman induk dengan teks/tetingkap yang padan, dan 16 belum ada padanan dalam manifest diperiksa. Penerimaan loghat/sebutan berasingan; sebarang rakaman dengan catatan aksen perlu semakan pendengaran. Ini bukan senarai penjanaan TTS.
- Status tidak berubah untuk calon Bab 6 beku, QA Private berautentikasi, Production, rekod murid, audio baharu dan Fasa B. Kontrak bab lain belum dilaksanakan di sini.

## Semakan resit audio terikat kepada skrip semasa
Di cabang draf, jalankan:
```sh
node scripts/check-story-diagram-preflight.mjs --chapter=6 --group
node --test tests/story-diagram-audio-inventory.test.mjs tests/story-diagram-preflight.test.mjs tests/sukatan-realistik.test.mjs
npm run build
```
CLI dan panel memisahkan 723 slot kepada 109 individu disahkan hash (96 Timbang Jisim + 13 Ukur Panjang), 466 individu sepadan tetapi hash semasa belum diperiksa, 132 slot diliputi 33 rakaman induk, dan 16 tanpa padanan. Rakaman induk hanya diterima dalam inventori apabila URL yang dipilih pemapar, segmen skrip sebiji, tempoh dan tetingkap sorotan semuanya sepadan dengan manifest. Hash dalam manifest rakaman induk ialah rekod sedia ada, bukan pemeriksaan media semula. Dua rakaman induk dalam Kenali Isi Padu Cecair ada catatan semakan; bukan dakwaan dua ditolak. Jika slot juga mempunyai klip individu, ia dikira sekali sahaja. Ringkasan `audioInventory` membezakan kategori ini; `audioPending` sedia ada mengekalkan semakan klip individu untuk kawalan menyeluruh.
 
Pengesahan media di sini tidak mengesahkan loghat, sebutan, kelayakan pembekal, Product Owner atau terbitan langsung. `--full` masih mesti gagal untuk tujuh misi. Cap tujuh resit visual dikekalkan; tiada perubahan pada skrip, fail rakaman, rajah, versi murid atau Production.
