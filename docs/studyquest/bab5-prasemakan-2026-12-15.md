# Bab 5 · Prasemakan cerita dan rajah dalam Studio draf
Lima adapter asal daripada KSSR Matematik Tahun 1: Kenali Waktu, Kenali Jam dan Masa, Sebut dan Tulis Waktu, Kalendar, dan Selesaikan. Kontrak dikongsi dengan Bab 6, dipanggil menggunakan data yang digunakan oleh ReviewedStudioJourney, bukan fail generik Bab 5 yang lama. Tiada perubahan pada kandungan/aset diterima, pelayan atau Production.

- Prasemakan pengarangan: 5/5; 24/27/25/24/25 rekod dan 50 jawapan. Jawapan disemak secara bebas daripada petunjuk waktu, bacaan dua jarum, bilangan suku, giliran hari/bulan dan jadual. Fakta yang dijelaskan melalui teks diikat kepada soalan tepat. Ujian negatif meliputi kunci jawapan lapuk, nombor jam salah, melangkau Ahad, petak telah mendedahkan jawapan, gambar awal yang tidak sepadan dan pertukaran versi. Untuk Selesaikan, pembukaan dan penutup memang berkongsi satu latar; renderer mengisi tiga kad deterministik hanya di penutup.
- Rujukan aset sedia ada sah untuk aras pengarangan; bukan pengesahan menyeluruh untuk pelepasan. Resit visual Bab 5 kekal Draf dan gagal secara selamat tanpa bukti penuh pada cap versi. Cap mengikat draf, adapter, CSS, komponen dan fail pemapar. Tiada penggunaan resit Bab 6/versi lama.
- [Bukti Chromium terhad](evidence/bab5-preflight-browser-scoped-2026-12-15.json): 20/20 pemerhatian draf terpencil menggunakan pemapar sebenar pada 320/390/768/1024 px dengan tetapan gerakan asli bergilir; 5 ilustrasi pembukaan dimuat, tiada limpahan, Kenali Jam bergerak satu tanda (6°) dan kembali ke 0°, Bab 5 Kalendar memaparkan 12 bulan serta menolak lompatan terus Sabtu→Isnin sebelum menerima Sabtu→Ahad→Isnin. Ini bukan 20 laluan penuh; bukan resit 5+5, penutup, ujian semua lebar dalam kedua-dua mod, kegagalan imej, produksi atau pengguna berautentikasi.
- Kenali Waktu mempunyai 63 slot URL lama yang tiada jadual skrip dalam adapter ini; keadaan tersebut diasingkan sebagai tidak dipadankan, bukan bukti fail hilang atau arahan menjana rakaman. Padanan klip tidak bermakna kelulusan pendengaran.

## Arahan ujian (dari akar repo)

```sh
node scripts/check-bab5-story-preflight.mjs --author
node --import tsx --test tests/bab5-story-preflight.test.mjs tests/bab5-browser-regression.test.mjs tests/bab5-kalendar-draf.test.mjs tests/bab5-kalendar-satu-rakaman.test.mjs tests/bab5-release.test.mjs tests/calendar-audit-presentation.test.mjs tests/kenali-waktu-dial.test.mjs tests/sebut-tulis-waktu.test.mjs
# Dijangka kod keluar 1 sehingga resit terkini lengkap:
node scripts/check-bab5-story-preflight.mjs
node scripts/check-bab5-story-preflight.mjs --full
```

Semua 37 ujian terpilih lulus. `--import tsx` menyokong suite yang menyentuh JSX. Artefak scoped hanya menunjukkan keadaan yang disenaraikan di atas; tiada kelulusan pemilik, pelepasan atau rekod murid.
