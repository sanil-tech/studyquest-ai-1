# Audit Bab 8 Data · draf sahaja

Rujukan primer: [Buku Teks Matematik Tahun 1 SK Jilid 2, m.s. 75–84](https://anyflip.com/vvevt/hhdv/basic/51-96) dan [DSKP Matematik Tahun 1, m.s. 62](https://anyflip.com/vvevt/dxsk/basic/51-82).

| Misi | SP | Semakan guru |
| --- | --- | --- |
| Kumpul Data | 8.1.1 | Kelaskan maklumat harian, gundal satu demi satu, wakilkan lima dengan empat garis tegak dan satu silang, kira dan catat bilangan dalam jadual. |
| Kenali Piktograf | 8.2.1 | Namakan piktograf, baca tajuk/label/petunjuk, satu simbol mewakili satu orang, baca nilai/baris kosong/terbanyak/tersedikit/sama banyak. |
| Selesaikan | 8.3.1 | Mulakan dengan situasi KPM iaitu cara datang ke sekolah, bina dan tafsir jadual gundal, kemudian gunakan data piktograf untuk memilih bekalan dan banding bilangan. |

## Kontrak pengalaman murid Tahun 1

- Kekalkan aliran Jejak Suku, struktur 8 blok dan tema pulau. Jangan salin teks atau grafik buku. Pembukaan dan Misi Berjaya gunakan watak Suku sedia ada serta papan/lokasi sama; penutup menunjukkan papan siap. Sapaan mendahului Misi.
- Teroka ialah demonstrasi bergerak yang tidak memerlukan murid memilih jawapan. Sorot objek tepat apabila disebut, berhenti seketika, kemudian munculkan langkah seterusnya. Di Cuba beri satu tindakan pada satu masa. Teks “Sentuh …” merujuk objek yang boleh disentuh. Kekalkan pilihan betul; sentuhan kali kedua tidak menggandakan tanda.
- `sort`: ikon kategori dan buah ditunjukkan berasingan. Nama/nombor seperti “mangga 1” ialah ID kawalan, bukan label visual pengganti buah. `tally-table`: render empat garis tegak + satu diagonal per lima; tambah baki sebagai garis tegak. Jadual perlukan label baris, kepala kolum dan fokus aktif. Dalam tugas sentuh buah/bola, tunjuk gundal dari sifar mengikut jumlah sebenar yang disentuh; nilai total data ialah sasaran, bukan nilai awal. `revealCounts:false` sembunyikan nilai angka, bukan gundal, sehingga jawapan disahkan.
- `pictograph`: semua simbol data ialah murid yang sama, saiz sama, dimula dari kiri dan jarak sama, bukan ikon buah yang berbeza saiz. Ikon kategori dan contoh petunjuk di luar grid data. `hideCounts:true` jangan bocorkan angka; nama akses soalan tidak mendedahkan jawapan sebelum murid mengira. Kekalkan baris kosong. `assemble-pictograph`: benar-benar isi satu petak bagi setiap sentuhan pilihan tepat. `one-to-one`: tunjuk padanan dengan garisan dan tinggalkan baki tanpa pasangan.
- Latihan baharu mengubah contoh/nilai apabila sesuai. Setiap pilihan disorot sama rata semasa klip Suku menyebut pilihan itu, tanpa memberi petunjuk ketepatan awal. Button seterusnya disorot lembut selepas suara, dengan garis fokus bagi mod kurang gerak; feedback salah khusus kepada tindakan, bukan sekadar warna.
- Skrip audio teks disediakan tanpa nama murid. Gunakan klip Bahasa Melayu Malaysia yang diluluskan; uji kelajuan, intonasi, pemetaan pilihan, audio tidak terputus, dan pemicu animasi. Pastikan intro/penutup, maklum balas serta lafaz nombor datang daripada skrip manifest. `soalan-*` diindeks 0–9: lima Pengukuhan kemudian lima Bonus.
- Integrasi masih perlu: fail draf belum diimport oleh Studio/Journey; data `kind` belum sama dengan schema generik `pictograph_visual`. Jangan anggap “draf disemak” sebagai “sedia terbit”. Ikat pelajaran melalui Studio, gunakan laluan penyimpanan/ganjaran yang disahkan, semak telefon dan desktop, uji 5+5 pada pratonton, kemudian pada Murid QA T1 dalam live. Catat kemajuan Selesai, XP dan syiling sebenar. Jangan uji pada rekod murid sebenar selain profil QA yang dibenar.
