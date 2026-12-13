# Bab 5: garis dasar rakaman dan paparan murid
13 Disember 2026. Cawangan draf dari main, bukan perubahan pada versi live.

| Misi | Versi murid disahkan | Klip asal | Kumpulan pilihan draf |
| --- | --- | ---: | ---: |
| Kenali Waktu | 6b1dea07e15ef17182f38ca5 | 48 | 10 |
| Kenali Jam dan Masa | 6b1e028e72475714669cc605 | 103 | 12 |
| Sebut dan Tulis Waktu | 6b1e16c6f90832244b838c46 | 119 | 18 |

Pakej murid ketiga-tiga versi diperoleh mengikut ID pelajaran dan ID versi terbit. Teks 10 soalan dan susunan pilihan sepadan dengan data kurasi semasa bagi setiap misi. Semua URL klip asal sepadan. Data aktiviti jam juga sepadan bagi kedua-dua misi jam (6 Cuba pada Kenali Jam, tetapi hanya dua langkah pilihan jarum yang membacakan semua pilihan; 4 Cuba dengan dua langkah masing-masing pada Sebut dan Tulis Waktu). Kenali Waktu: tombol memainkan sebutan selepas pilihan murid; ia bukan bacaan pilihan berurutan dan tidak dijadikan satu kumpulan. Soalan Kenali Waktu dalam versi live masih satu klip tanpa slot sorotan pilihan; draf baharu menyediakan slot berasingan agar penyampai membaca satu demi satu dan UI menyorot pilihan yang disebut. Gunakan struktur ditebus daripada pin, bukan draf adapter lama.

Ujian teknikal terhadap WAV dan PCM tidak membuktikan loghat atau kewajaran intonasi. Jangan gunakan draf untuk mengganti data murid secara pukal.

## 14 Disember: mainkan fail induk tanpa dijeda antara pilihan
Tiga misi di atas kini menggunakan 40 WAV induk yang sudah dijana, bukan meminta satu klip baharu bagi setiap pilihan pada masa main. Pemetaan hanya aktif jika URL semua bahagian dan label dalam turutan yang dipaparkan sepadan, termasuk angka 0–12 yang disebut dalam Bahasa Melayu. Sorotan membaca masa pemain yang sama dan tidak menandakan jawapan betul. Fail lama kekal sebagai laluan asal bagi set yang tidak sepadan. Tiada teks, jawapan, markah atau data murid diubah. Ujian pilihan tersasar/turutan terbalik dan 32 ujian lulus; Vite menghasilkan dist/index.html. Perubahan ini masih draf; tiada audit pelayar terhadap versi baru ini, pelepasan, atau ujian Morry.
