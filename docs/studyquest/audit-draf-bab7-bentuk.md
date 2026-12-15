# Bab 7 Bentuk · Audit draf untuk Studio

Rujukan: [Buku Teks Matematik Tahun 1 SK KSSR, Jilid 2](https://fliphtml5.com/bfbbh/cons/Matematik_Tahun_1_SK_Jilid_2_BT/), m.s. 61–74; [DSKP Matematik Tahun 1](https://asiemodel.net/wp-content/uploads/2022/08/34-DSKP-KSSR-Semakan-Matematik-Tahun-1.pdf#page=70), m.s. 58. Cerdas Ria m.s. 74 boleh menjadi aktiviti pengayaan padanan, bukan misi kesepuluh.

| Misi | M.s. | SP | Bukti pembelajaran dalam draf |
|---|---:|---|---|
| Bentuk 3D | 62–63 | 7.1.1 | Keenam-enam nama dan objek konkrit; murid pilih objek berdasarkan nama, bukan sekadar mengulang nama objek. |
| Kenali Bentuk 3D | 64–65 | 7.1.2 | Sorotan memenuhi kawasan/garis/titik menurut istilah; piramid 5 permukaan rata, 8 sisi lurus, 5 bucu; permukaan kubus sama besar. |
| Pola Bentuk 3D | 66 | 7.1.3 | Murid cari unit dua atau tiga, isi slot kosong dan ulang mengikut susunan. |
| Bina Model | 67 | 7.1.4 | Model berpandukan pelan, kemudian bina sendiri daripada pilihan blok yang sah. |
| Bentuk 2D | 68 | 7.2.1 | Tunjuk kaitan surihan satu muka 3D kepada hasil 2D, dan empat nama bentuk. |
| Kenali Bentuk 2D | 69 | 7.2.2 | Beza sisi lurus, satu sisi melengkung pada bulatan dan bucu; tanda boleh disentuh terus pada rajah. |
| Pola Bentuk 2D | 70 | 7.2.3 | Pilih dan ulang kad; kekalkan pilihan terdahulu serta kedudukan slot. |
| Buat Corak | 71 | 7.2.4 | Beza pola berulang daripada corak gambar; tampal corak contoh, kemudian cipta corak sendiri. |
| Selesaikan | 72–73 | 7.3.1 | Teka dan uji ciri, cari bentuk ke-8, gabung dua kad untuk 7 sisi; terima kedua-dua pasangan yang sah. |

## Guru + murid Tahun 1 yang belum lancar membaca
- Suku beri satu tugasan pada satu masa. Teroka: Suku demonstrasi, murid hanya tekan untuk teruskan. Cuba: murid sentuh objek, sisi, bucu, kad dan ruang, bukan hanya nama dalam butang. Kekalkan pelan dan objek di skrin sewaktu murid memilih.
- Pada rajah 3D, paparkan muka tersembunyi melalui pandangan kedua atau pusingan terkawal agar kiraan tidak berdasarkan tekaan. Jangan kira tepi bulat sebagai sisi **lurus**. Pada 2D, bulatan mempunyai satu sisi melengkung, sifar sisi lurus dan sifar bucu.
- Bina Model dan Buat Corak bukan kuiz pilihan jawapan sahaja. Alat sentuh sebenar perlu simpan hasil penempatan, ada pilihan undur, dan tidak menghukum hasil rekaan yang berbeza. Untuk corak bunga, pilih bulatan tengah dahulu; kelopak selepasnya bebas urutan. Cabaran tujuh sisi menerima segi tiga dengan sama ada segi empat sama atau segi empat tepat, dalam kedua-dua urutan.
- Pada pembukaan, guna aset Suku yang sedia ada sebagai pembimbing. Pada penutup, guna pondok, sudut pandang, blok dan kad yang sama dalam keadaan selesai; audio pujian/terima kasih diikuti animasi ganjaran standard dan butang **Kembali ke Peta**.
- Sebelum audio, bekukan skrip BM Malaysia. Klip pilihan perlu menyerlahkan tepat satu pilihan ketika disebut, sama rata tanpa menunjukkan jawapan. Uji tempo, jeda, sorotan objek dan butang peralihan; kurangkan animasi jika pengguna memilih gerakan dikurangkan.

## Kontrak yang perlu disambung dalam template sedia ada
- Fail `src/data/kssr/draf-studio-bab7.json` kini dipadankan dengan katalog Studio dalam cabang draf. Data audit ialah 9 misi, 32 demo, 36 aktiviti, 42 Kad Ingat dan 90 soalan. Fail `src/data/kssr/draf-visual-bab7.json` memetakan rajah SVG dan pilihan interaktif. Bahagian yang masih menunggu: penjajaran audio, semakan dalam pelayar dan ujian akaun murid selepas terbit.
- Aktiviti biasa: `tapOrder`; `tapMode: "unordered"` terima mana-mana urutan. `first-then-unordered` kunci langkah pertama kemudian terima baki bebas urutan. Setiap pilihan mesti berupa objek/rajah dan label pendek.
- `creative-model-3d` dan `creative-pattern-2d`: murid pilih bentuk → sentuh slot kosong → papar bentuk. Sekurang-kurangnya `minPlaced` sebelum lengkap; had `maxPlaced`; tiada jawapan tunggal.
- `accepted-pairs`: terima tepat pasangan dalam `completion.acceptedPairs`; semak songsangan jika `orderIndependent`. `sequence` memberi kad/baris sebenar dengan ruang kosong `null`.
- Gerbang penerbitan: hubungkan Studio → rekod draf tersimpan → rajah/kad sebenar + audio yang dibenarkan → pratonton murid/5 pengukuhan + 5 bonus → terbit → uji Murid QA T1, semak tanda Selesai dan ganjaran pada peta. Belum terbit dan belum diuji dalam akaun murid.

## Bukti paparan draf · 15 Disember 2026

- Commit diuji: 8a4285c90a73199cf3d1c085622dd20bcf567078. **78/78 ujian kod lulus.** Pelayar Chromium 158 menggunakan pemapar Studio dalam binaan ujian tempatan (SDK dan audio dimatikan). Tiada log masuk Studio, rekod murid atau perubahan Production.
- Sembilan misi lengkap pada 390 px; semua melalui Teroka, Cuba, Ingat, 5/5 Pengukuhan dan 5/5 Bonus. Untuk Pola Bentuk 3D, Pola Bentuk 2D dan Selesaikan, ulang pada 320/390/768/1024 px dengan dua tetapan pelayar sebenar: gerakan biasa dan prefers-reduced-motion: reduce. Padanan media disahkan menggunakan matchMedia, bukan CSS tambahan. Tiada limpahan dokumen/kad pada laluan diuji.
- Kedua-dua Pola: imej asal berjaya dimuat dan kedua-dua panel diperiksa pada 390 px; enam tapak atau klip konsisten. Hanya ruang ketiga berubah dalam pola: kubus biru untuk 3D dan bulatan karang untuk 2D. Apabila imej diblok, rajah SVG sebenar mengekalkan slot 1–6, hanya slot ketiga bertukar kosong → terisi, dan sempadan SVG dalam slot diperiksa.
- Selesaikan, Cuba 1: kertas kekal kosong pada paparan awal dan selepas jawapan salah (Bulatan). Bentuk segi empat sama hanya muncul selepas pilihan betul. Tiada perubahan kepada ilustrasi atau kandungan dalam semakan ini.
- Audit manifest audio: 157 rakaman berkumpulan dan 1 klip individu sepadan, meliputi 651 daripada 1,058 slot skrip mengikut pemetaan Studio; 407 slot belum diliputi oleh manifest. Bukan pengesahan sebutan atau hash fail audio. Status keseluruhan kekal **Draf**; tiada penerimaan Product Owner baharu.
- [Bukti ujian paparan](evidence/bab7-bentuk-render-2026-12-15.json): matriks sebenar, SHA binaan dan tangkapan paparan, tanpa identiti murid.

## Prasemakan cerita dan rajah · draf sahaja
- Adapter pengarangan menggunakan kandungan, rajah, katalog klip/sorotan dan pemapar Studio Bab 7 yang sedia ada bersama kontrak semakan berkongsi. Kesemua 9 misi dan 90 soalan lulus peringkat pengarangan. Derivasi tidak membaca indeks jawapan: ia memeriksa unit pola, slot, komposisi dan surihan, sifat bentuk, pilihan paparan serta fakta yang terikat pada soalan. Untuk tujuh sisi, reducer sebenar menguji kedua-dua pasangan sah, urutan songsang, dan menolak semua gabungan lain. Dua kanvas bebas diuji bagi syarat minimum, had ruang, undur dan reset.
- **Pembaikan draf:** Kenali Bentuk 2D, Cuba 1. Silinder dan kertas kosong dipaparkan sebelum jawapan; bentuk bulatan hanya muncul selepas betul. Ujian markup pemapar React sebenar mengesahkan sebelum/selepas; bukan ujian akaun murid atau peranti.
- Jalankan `node scripts/check-bentuk-story-preflight.mjs --author --all` (9 lulus) dan `node --import tsx --test tests/bentuk-story-preflight.test.mjs tests/bentuk-trace-render.test.mjs docs/studyquest/*bentuk*.test.mjs` (83 ujian lulus). Pintu visual `node scripts/check-bentuk-story-preflight.mjs --all` memang keluar bukan sifar kerana tiada padanan resit pelayar untuk versi tepat. Cap versi merangkumi data, adapter, fail pemapar dan CSS. Bukti Chromium lama kekal pada binaan asal; pembaikan Cuba 1 memerlukan ujian pelayar versi baharu. Sembilan misi kekal Draf. Aset pasangan, audio dan produksi tidak diubah.

### Bukti pelayar versi semasa: tiga misi
Ujian Chromium pada sumber `cd00b68b681cb5717e662b57b0d8f9eddb61d136` menggunakan pemapar Studio React dan CSS sebenar dalam binaan terpencil, tanpa akaun, simpanan, audio atau akses Production. Kenali Bentuk 2D, Pola Bentuk 2D dan Pola Bentuk 3D: 24 laluan menggunakan gambar asal pada 320/390/768/1024 px dengan gerakan biasa dan gerakan dikurangkan asli, serta tiga lagi pada 390 px apabila imej disekat. Kesemua 27 laluan menyelesaikan 5 Pengukuhan dan 5 Bonus, salah → betul, serta mula semula tanpa limpahan pada kad yang diperiksa. Panel pasangan diukur sebelum dan selepas; pemapar gantian Pola mengekalkan keenam-enam petak dan hanya petak ketiga berubah. Kenali Bentuk 2D Cuba 1: kertas kosong sebelum dan selepas salah, bulatan hanya selepas betul. Resit menyimpan hash binaan, cap setiap misi, hash gambar, sempadan petak dan hash tangkapan. [Bukti JSON](evidence/bab7-current-render-three-missions-2026-12-15.json). Probe: `scripts/studyquest/probe-bentuk-current-chromium.mjs` (Playwright Core dan Chromium dalam direktori ujian terpencil). Ini bukti kumpulan tiga misi, bukan penerimaan Product Owner, QA akaun murid atau bukti versi ini bagi enam misi lain. Pintu visual Studio kekal Draf sehingga resit rasmi bagi semua jenis keadaan yang berkenaan dipadankan.
