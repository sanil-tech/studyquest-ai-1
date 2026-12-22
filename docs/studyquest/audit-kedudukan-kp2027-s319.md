# Kedudukan Nombor KP2027 — Sequence 319, draf QA untuk semakan
Rujukan utama: DK Matematik Tahun 1 KP2027, m.s. 21 (skop perkataan), 31 (SP 1.1.4, simulasi situasi harian), 38 (indikator TP2 bersama ikatan nombor). [Dokumen KPM terbitan 2026](https://ecentral.my/wp-content/uploads/2026/11/3.-DK-MATEMATIK-TAHUN-1_ISBN.pdf#page=43). Prisma belum disahkan; pecahan modul sementara tidak mengubah peta Production.
 
| Skop | Teroka | Cuba | Pengukuhan |
|---|---|---|---|
| Bilangan berbanding kedudukan | d-bilangan, contoh tiga beg | c6 | p11 |
| Pertama hingga kelima (perkataan) | d-five | c1, c2, c5 | p01–p05 |
| Keenam hingga kesepuluh (perkataan) | d-ten | c3,c4 | p06–p10 |
| Pilih beg / namakan kedudukan | d-select | c1–c5 | p01–p10 |
| Tukar titik mula, objek kekal | d-reverse | c5 | p02,p05,p08,p10,p12 |
| Pemindahan ke situasi harian | Misi beg benih, tanda mula, pilih beg ketiga | Latihan tekan objek | Misi akhir + aktiviti susun mainan/pensel pilihan |

- CPA: bahan maujud di rumah, representasi beg benih bertekstur dan tanda ikon yang tidak bergantung kepada warna, kemudian perkataan ordinal. Semua bilangan dan jawapan daripada model, tidak daripada tekaan gambar. Tidak gunakan 1st/2nd atau 1ª.
- Lima proses: selesaikan penghantaran (penyelesaian masalah); perubahan titik mula dan kuantiti vs kedudukan (penaakulan); sebut perkataan dan pilih objek (komunikasi); barisan berarah (representasi); situasi ke aktiviti di rumah (perkaitan). Thinking Classroom: soalan sebelum jawapan, teka dan cuba semula, tidak bocorkan pilihan betul. Karakter: bantu, sabar, kerjasama. Tidak menginferens TP2 automatik daripada data klien.
- 5 Teroka, 6 Cuba, 4 Kad Ingat, 12 teras (kesemua 10 ordinal), 3 bonus pilihan, akhir misi, transfer pilihan. Identiti modul `kp2027-t1-mat-1.1.4-kedudukan`, revisi `s319-review-1`, 15 ID bank stabil, data canon `base44/shared/kp2027KedudukanModel.mjs`. Kedudukan tidak bergantung pada nombor kad peta.
- Sapaan/misi/penutup guna potret Suku daripada aset kebun Susunan yang diluluskan; beg bertekstur CSS dan foto benih asal, label ikon SVG; bukan foto baharu sepuluh beg; tiada nombor jawapan pada ilustrasi awal. Papan desktop satu barisan; telefon barisan menegak penuh dengan penanda mula atas/bawah dan anak panah. Tiada warna sahaja; font dan butang besar, reduced motion, sorotan satu demi satu. Pernyataan akhir simulasi pilihan neutral untuk tidak menonjolkan pilihan terakhir. Potret mengambil sudut sedia ada, bukan rakaman baru menghadap kamera.
- Audio: dua klip Leda Susunan tepat dikongsi (maklum balas salah dan ajakan bonus), HTTP 200 dan SHA256 padan. 84 kelompok skrip/cue dirancang; tiada TTS baru, tiada top-up, tiada audio palsu. Simulasi visual bukan pemasaan audio sebenar; pengguna boleh ulang/maju/langkau untuk semakan, penguncian dan sorotan sebenar perlu diuji sekali skrip diluluskan dan audio dijana.
- QA teknikal: 37/37 unit/regresi Susunan/Banding/ganjaran; build exit 0. Chromium semakan penuh 390/1280 + 320 reduced-motion/768: 6 Cuba, pembetulan salah, 4 Ingat, 12 respons teras callback olok-olok sekali (independent=false selepas salah), 3 bonus pada 390/1280, skip pada 320/768, misi selesai, transfer pilihan, kembali peta, tiada horizontal overflow atau page error. Versi terakhir panel pilihan neutral diuji pada 320/768; 390/1280 sebelum pembetulan kecil panel neutral. Tiada sesi murid sebenar, tiada transaksi dan pin Production. Pengujian transaksi sebenar ditangguh ke pakej QA Tahun 1 seperti keputusan pemilik S319.
- Native QA scripts temporary in /tmp/kedqa; tiada harness dalam kod git. Draf admin `/admin/content-studio/kedudukan-kp2027` pada cawangan `kp2027-kedudukan-nombor`. Penerbitan memerlukan persetujuan dan audio sebenar selepas semakan.
