# Banding Nombor hingga 100 — matriks Pengukuhan KP2027

**Draf semakan pemilik.** SP 1.1.2. Strategi Teroka dan Kad Ingat diuji semula di bawah. Kedudukan ialah indeks yang murid nampak, bermula dengan 1. Setiap kemahiran asas berada dalam teras; bonus hanya pengayaan.

| Kemahiran | Soalan teras | Bentuk bantuan awal | Jawapan · posisi |
| --- | --- | --- | --- |
| Dua kuantiti sama | T1 · 9 dan 9 benih | Dua kelompok benih | Sama banyak · 2 |
| Kuantiti tidak berubah dengan jarak | T2 · 6 dan 6, jarak berbeza | Dua barisan, objek sama saiz | Sama banyak · 1 |
| Kumpulan lebih banyak | T3 · 5 dan 8 benih | Benih boleh dikira | Bekalan kedua · 2 |
| Kumpulan lebih sedikit termasuk sifar | T4 · 5 dan 0 benih | Bekalan kedua kosong | Bekalan kedua · 1 |
| Puluh berbeza walaupun sa pada nombor kecil lebih banyak | T5 · 48 dan 53 | Rumah Puluh / benih lepas | Bekalan kedua · 2 |
| Puluh sama; banding sa | T6 · 76 dan 72 | Rumah Puluh / benih lepas | Bekalan kedua · 1 |
| Nombor satu digit dan dua digit | T7 · 60 dan 6 | Angka sahaja | 60 · 2 |
| Seratus: satu ratus berbanding nombor di bawah 100 | T8 · 99 dan 100 | Angka sahaja | 100 · 1 |
| Paling besar antara tiga | T9 · 81, 76, 87 | Angka sahaja | 87 · 3 |
| Paling kecil antara tiga | T10 · 54, 45, 59 | Angka sahaja | 45 · 3 |

| Pengayaan pilihan | Situasi | Jawapan · posisi |
| --- | --- | --- |
| B1 | Pilih bekalan untuk batas lebih panjang, 63 dan 59 | Bekalan pertama · 2 |
| B2 | Empat dulang setiap sisi; 40 dan 41 sama banyak? | Tidak sama banyak · 2 |
| B3 | Guna bekalan paling sedikit dahulu, 92, 98, 83 | Bekalan ketiga · 3 |

Petunjuk konsep khusus dan bacaan semula pada setiap jawapan salah. Selepas kesalahan kedua, rajah tersedia dalam soalan angka atau pelajar diarahkan semula ke rajah sedia ada. Bantuan tidak menanda jawapan. Kemajuan berasal daripada panjang bank. Empat Kad Ingat berdiri sendiri: padanan, puluh, sa dan 100 sebagai satu ratus. Ketiga-tiga bekalan 42/47/38 kekal di lokasi dan sudut sama antara Misi dan Misi Berjaya. Label belum dipasang dipaparkan berasingan di Misi; hasil sebenar hanya pada penutup. Aktiviti fizikal tidak menyekat tamat.

## Audit sambungan murid (baca sahaja)

- Calon slot asal: `StudyPage.jsx` merujuk rekod perbandingan sedia ada `6b1a093fb3ec8e29c8a217a2` di Pulau Nombor. Draf baharu berada di laluan admin sahaja dan tidak menggunakan data sesi, penghantaran wang, ganjaran atau rekod pembelajaran.
- `reviewedNumberRelease.mjs` masih mengikat laluan lama kepada Banyak dan Sedikit, SP 1.1.1 KSSR, dengan 10 soalan bank legacy dan 5 respons betul per set. `LessonPage.jsx` menghubungkan laluan lama kepada `completeBanyakSedikitPractice`, yang mengesahkan versi terbit dan mencari `LessonProgress` murid sebelum aturan ganjaran. Jangan sambung terus bank 10+3 atau SP baharu ke penilai legacy.
- Prasyarat penerbitan kemudian: ikat versi KP2027 dan skema baharu kepada slot yang diluluskan; gunakan pipeline kemajuan/ganjaran sedia ada dengan pengesahan versi dan persetujuan ujian QA; sahkan tamat teras tanpa bonus, bonus pilihan, muat semula dan tiada pemberian ganda. Tiada deploy, pengubahsuaian rekod atau transaksi dilakukan dalam pakej ini.

## S304 dan S306 — ilustrasi cerita menyatu

Aset pembuka dan penutup ialah satu babak 3D penuh setiap satu, daripada rujukan kebun Suku yang sama. Watak tidak dipotong, tiga bakul bertutup duduk di atas meja yang sama mengikut susunan 42–47–38. Angka dan ejaan label disusun tepat pada permukaan fizikal dalam gambar menggunakan teks vektor, bukan kad rajah di bawah gambar. Pembuka: ketiga-tiga label di tangan Suku. Penutup: label Paling banyak pada 47, label Paling sedikit pada 38, Sama banyak kekal di tangan Suku dan 42 tidak dilabel. Gambar boleh dibesarkan tanpa membuang bahagian kiri/kanan. Rajah matematik dalam Teroka dan bank 10 teras/3 bonus tidak berubah.
