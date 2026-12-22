# S321 — Kedudukan Nombor KP2027, pembetulan akhir visual/pedagogi
Draf QA sahaja. Dokumen Kurikulum Matematik Tahun 1 KP2027 m.s. 21,31,38; SP 1.1.4; ordinal pertama–kesepuluh dalam perkataan; situasi harian, TP2 juga perlukan ikatan nombor. Rujuk matriks terdahulu S319; Prisma belum disahkan. Tiada perubahan Production, pindaan pin atau data murid.

## Matriks dan keputusan
| Skop | Teroka | Cuba | Teras/bonus |
|---|---|---|---|
| Bilangan vs kedudukan | d-bilangan | c6 kereta | p11 kereta, b03 beg |
| Pertama–kelima | d-five | c1,c2,c5 | p01,p02,p03,p04,p05 |
| Keenam–kesepuluh | d-ten | c3,c4 | p06,p07,p08,p09,p10 |
| Titik mula bertukar | d-reverse, beg sama | c5 | p02,p05,p08,p10,p12,b01 |
| Pilih objek dan nyatakan posisi | d-select | c1–c5 | p01–p10, p12; b01,b02 |
| Transfer | Misi beg → penyampaian | gerabak, kereta | gerabak, kereta, susun pensel/mainan pilihan |
Revisi bank s321-review-2: ID modul dan 15 ID soalan kekal; urutan p04,p01,p08,p03,p10,p11,p05,p02,p09,p06,p07,p12. Semua ordinal dan dua arah diuji; enam jawapan perkataan teras tersebar dua kali pada setiap posisi pilihan, tiga soalan jumlah (Cuba, teras, bonus) menggunakan posisi jawapan berbeza. Objek kekal mengikut susunan fizikal. Skrip konteks, rajah, hint dan penjelasan selaras. Maklum balas salah dan retry tanpa bocor jawapan, independent=false. 5 Teroka,6 Cuba,4 Ingat,12 teras,3 bonus, penutup/transfer pilihan. Tiada TP automatik daripada input klien.

## Aset dan UX
- Aset 3D naratif baru Suku menghadap murid dan melambai di pintu kebun, pelantar kosong: [sumber imej](https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/e597a02ce72a45ac2a2e7db9cb1e717c_kedudukan-kebun-suku-pintu-penghantaran.png). Draf menggunakan WEBP 268KB + crop sapaan 85KB dalam cawangan. Sepuluh beg simbol diletak pada pelantar secara tepat daripada model, bukan bilangan generatif; Misi tiada jawapan, penutup sudut sama beg bunga ketiga naik/sorot, confetti, zoom barisan opsyenal. Gerabak dan kereta ialah ilustrasi bertekstur code-native, sepadan dengan simbol objek; bukan foto.
- Animasi 2.4s penanda mula berpindah, anak panah bertukar; geometri slot tetap sebelum/semasa/selepas untuk 390 dan 1280, label dinamakan satu persatu. Replay reset tepat; reduced motion statik. Paparan 320/360/390/768 lajur ringkas dengan tap target ≥44 px, pilihan perkataan di sebelah barisan, arah ditunjuk, rajah penuh selepas cue; auto-scroll cue hanya di dalam barisan jika perlu; butang next auto-scroll jika di bawah viewport, reduced motion tidak paksa scroll. Panel skrip akhir neutral, bukan pilihan terakhir.
- Bukti sebenar Chromium: [lembaran enam tangkapan skrin](https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/5fcc41ec2688b9066f0bad9a3b12fad0_kedudukan-s321-bukti-qa.webp). Tiada tangkapan skrin murid sebenar.

## Audio belum diluluskan
`docs/studyquest/kedudukan-s321-audio-plan.json`: 84 kelompok, 378 cue/segmen, 140 klip unik; 2 klip Leda S320 dikekalkan tepat, 138 baru (985 perkataan). Anggaran 34.43 kredit berdasarkan 65 klip Susunan diterima (30.0049 kredit), dengan elaun retake 30% ~44.76; bukan sebut harga, tiada TTS baru, sifar top-up. Manifest mempunyai ID stabil, teks, cue, status, dua URL/hash yang diluluskan. Semasa review, simulasi visual sahaja, tidak dakwa intonasi/fasa audio sebenar. Selepas kelulusan, rakam, semak BM Malaysia, tentukan timestamp sebenar dan uji autoplay/pause/replay/mute/ralat sebelum penerbitan.

## QA
38/38 unit/regresi (6 khusus Kedudukan + Susunan/Banding/ganjaran fixture) lulus, build exit 0. Chromium 390 dan 1280 aliran penuh akhir; 320/360/768 laluan lengkap langkau bonus sebelum pelarasan minimum slot tetap (render 320 reduced-motion disemak, animasi tiada). Semua lima saiz: salah→ulang→betul, 6 Cuba/4 Ingat/12 teras, callback sekali, independent=false, bonus atau skip, misi akhir, transfer pilihan dan kembali peta. 390/1280 memeriksa koordinat relatif bag sebelum/semasa/selepas pertukaran, semua sama. Tap target ≥44, tiada overflow/page error. Bukan transaksi Production; audit berpusat selepas nota T1 lengkap kekal tertangguh. Skrip dan visual siap semakan akhir; TTS baru dan QA audio sebenar masih perlu kelulusan.
