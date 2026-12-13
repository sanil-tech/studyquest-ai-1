# Audit draf StudyQuest · Bab 6

Buku Teks Matematik Tahun 1 SK Jilid 2 (DBP/KPM), m.s. 46–59: [salinan PSS SKBBS2](https://fliphtml5.com/viauu/vsos/Matematik_Tahun_1_SK_Jilid_2/). DSKP KPM m.s. 54–55: SP 6.1.1–6.1.3, 6.2.1 ([salinan dokumen KPM](https://asiemodel.net/wp-content/uploads/2022/08/34-DSKP-KSSR-Semakan-Matematik-Tahun-1.pdf)). Kandungan menggunakan contoh baharu, bukan salinan teks/rajah buku.

| Misi (buku) | Sudut guru: ditambah/disemak | Sudut murid Tahun 1: tindakan dan petunjuk |
|---|---|---|
| Kenali Panjang Objek (46–47) | Panjang/pendek, tinggi/rendah, sama panjang; jarak jauh/dekat dari titik yang sama. Bezakan ukuran objek dan kedudukan relatif. | Hujung kiri dua reben bergerak ke garisan mula selepas disentuh. Satu tugasan jarak baharu dengan bakul bertukar kedudukan. |
| Ukur dan Banding Panjang Objek (48–50) | Unit sama, mula tepat di hujung, rapat tanpa ruang/tindih; jengkal, langkah dan depa; bilangan berbeza walaupun meja sama. | Isi ruang klip secara berurutan. Untuk contoh baharu, rekod klip setiap jalur sebelum memilih. |
| Kenali Jisim Objek (51) | Berat/ringan/sama berat dan kesan muatan; objek besar tidak semestinya lebih berat. | Letak satu objek pada setiap piring; perhatikan naik, turun, atau sama aras sebelum memilih. |
| Timbang dan Banding Jisim Objek (52–53) | Pemberat sama jisim, tambah satu demi satu sehingga seimbang, catat bilangan; perbandingan dua dan tiga objek. | Rajah neraca berubah mengikut jumlah kiub. Jawapan “Sudah seimbang” hanya betul apabila kedua-dua piring sama aras. |
| Kenali Isi Padu Cecair (54) | Kosong, suku, setengah, penuh, banyak/sedikit dan sama banyak. Paras sahaja sesuai dibanding dalam bekas serupa. | Sentuh jag kosong dan pilih tanda setengah. Contoh pengukuhan guna paras dan label baharu. |
| Sukat dan Banding Isi Padu Cecair (55–56) | Bekas asal berbeza bentuk; cawan dan tanda isi sama; kira/catat, kemudian banding. | Sumber berkurang setiap kali tuang dan sukatan bertambah. Tugasan kedua guna jag dan bilangan baharu. |
| Selesaikan (57–59) | Penggunaan harian dan tiga jenis sukatan. Tambah jumlah gelas, cari beza cawan, padankan tali, banding jisim dan ukuran ruang untuk muat. | Petunjuk satu langkah, rajah berkaitan setiap soalan, pilihan semula selepas salah; maju hanya selepas jawapan betul. |

## Penyambungan Studio dan batas semakan

- Laluan ialah Base44 Content Studio > Matematik Tahun 1 > Panjang, Jisim dan Isi Padu Cecair > pilih subtopik > Pratonton Paparan Murid. Bukan HTML berasingan. Tujuh judul diikat ikut nama bab, subtopik, dan SP; kod SP yang dikongsi tidak menyamakan dua pelajaran.
- Draf di cawangan menggunakan 8 blok sedia ada, Jejak Suku, Kad Ingat diikuti butang bawah, lima soalan Pengukuhan dan lima Bonus, serta komponen sambutan sedia ada (ganjaran contoh sahaja).
- Semua 70 soalan mempunyai spesifikasi rajah yang dapat dirender. Rajah ialah vektor tepat; kad Misi/Misi Berjaya menggunakan ilustrasi vektor pondok dengan potret Suku rasmi, prop yang sama dan perubahan pencapaian bagi setiap misi. Suku pembimbing; Aina dan Adam watak cerita.
- Adapter `draftStudioAdapter.mjs` boleh digunakan untuk Bab 7 dan 8. Format `studio-suku-draft-v1` khusus semakan, bukan format keluaran. Tambahkan renderer jenis rajah bab berkenaan sebelum menyatakan lulus semakan murid.
- Skrip audio tersedia sebagai peta slot termasuk urutan pilihan, tetapi klip sebenar belum dijana/diuji. Jangan muatkan suara pelajar atau aktifan pembekal berbayar. Semak bacaan jengkal, depa, setengah, suku dan isi padu, serta sorotan pilihan ketika audio sepadan dimainkan.
- Draf tidak menyimpan kemajuan, tidak memberi ganjaran sebenar dan disekat daripada penerbitan. Lulus ujian automatik tidak bermaksud lulus ujian murid sebenar. Sebelum keluaran: aset awal/akhir yang sama, klip lengkap dan andaian ilustrasi disahkan, profil penyimpanan kemajuan/ganjaran khas disahkan pelayan, semak telefon/tablet/desktop, kemudian terbit dan uji satu persatu pada Murid QA T1 (bukan Morry).
