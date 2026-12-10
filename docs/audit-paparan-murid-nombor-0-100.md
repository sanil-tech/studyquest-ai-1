# Audit keseragaman paparan murid — Nombor hingga 100
9 Disember 2026 · 15 subtopik · tiada deploy, penerbitan, perubahan data murid atau penjanaan audio.

**Keputusan: belum seragam merentas 15.** Kenali Sifar menjadi rujukan. Format yang perlu sama: satu Jejak Suku dengan lima peringkat Misi → Teroka → Cuba → Ingat → Pengukuhan, satu penanda peringkat aktif, langkah yang belum dicapai tidak boleh dilangkau, ajakan mula yang jelas, susun atur arahan dan butang yang konsisten, serta status tamat selepas latihan teras. Cerita, objek, rajah, kegiatan dan bilangan kad kekal mengikut subtopik. Penerangan teks dan status audio hendaklah tepat; klip yang belum dijana bukan dianggap lulus.

| Subtopik | Paparan yang diaudit | Keputusan |
|---|---|---|
| 1. Banyak dan Sedikit | Pratonton Paparan Murid, cabang pelan | Modul lama memaparkan Pengenalan / Nota Konsep / Latihan / Rumusan / Kuiz PBD, butang Mula Belajar dan pilihan suara guru. Belum setara dengan Jejak Suku. |
| 2. Kenali 1 hingga 10 | Laluan pelajaran live, sesi admin biasa (bukan akaun murid baharu) | Selepas Mula pengembaraan ada Jejak Suku dan Pengukuhan; pembukaan tidak menunjukkan penanda tahap seperti Sifar sebelum mula. |
| 3. Kenali Sifar | Laluan pelajaran live | Rujukan: Jejak Suku dan suis Audio sudah ada pada pembukaan. |
| 4. Tulis 0 hingga 10 | Pratonton draf cabang pelan | Penanda Jejak Suku sebenar dikongsi dengan Sifar; awal Misi → Teroka lulus pada tiga lebar pratonton. Belum live. |
| 5. Kombinasi Nombor | Pratonton draf cabang pelan | Penanda Jejak Suku sebenar dikongsi; awal Misi → Teroka lulus pada tiga lebar. Belum live. |
| 6. Kenali 11 hingga 20 | Laluan pelajaran live | Selepas Mula pengembaraan ada Jejak Suku dan Pengukuhan. Pembukaan dan kedudukan navigasi masih berbeza daripada Sifar. |
| 7. Tulis 11 hingga 20 | Laluan pelajaran live | Selepas Mula pengembaraan ada Jejak Suku dan Pengukuhan. Kad mula tersendiri. |
| 8. Kenali 21 hingga 100 | Kod cabang draf, KenaliHundredJourney | Enam langkah dipaparkan; jadikan Bilang bersama dan Satu lagi jadi seratus kad dalam Teroka, dan Kad imbas dalam Ingat. |
| 9. Kenali Nilai Tempat dan Nilai Digit | Kod cabang draf, PlaceValueMissionPreview | Enam langkah, termasuk Kenali 100 dan Kad imbas; masukkan sebagai kad yang sesuai dalam Teroka/Cuba dan Ingat, bukan hentian tambahan. |
| 10. Lebih atau Kurang | Kod cabang draf, LebihKurangJourney | Enam langkah; padanan, puluh/sa dan garis nombor perlu diletakkan di bawah peringkat yang betul, bukan menggantikan lima hentian. Pastikan ada Ingat. |
| 11. Susunan Nombor | Kod cabang draf, SusunanNomborPreview | Lapan langkah dan label Pilihan berulang. Pindahkan bonus ke Pengukuhan dan refleksi ke penutup. Semak kad Ingat. |
| 12. Pola Nombor | Kod cabang draf, PolaNomborDraftPreview | Mengira lapan langkah berdasarkan kad; pisahkan nombor kad daripada nombor peringkat. |
| 13. Kenali Anggaran | Kod cabang draf, KenaliAnggaranDraftPreview | Enam fasa dan label yang berbeza. Letak kad imbas dalam Ingat, refleksi selepas Pengukuhan. |
| 14. Kenali Bundar | Pratonton Paparan Murid, cabang pelan | Masih Mula Belajar dan lima label lama termasuk Kuiz PBD. Belum setara dengan Jejak Suku. |
| 15. Selesaikan | Pratonton draf cabang pelan | Penanda Jejak Suku sebenar dikongsi; awal Misi → Teroka lulus pada tiga lebar. Belum live. |

### Bukti ujian
- Empat rekod pelajaran subtopik dengan versi terbit disahkan melalui semua rekod Lesson bagi bab ini. Turut terdapat satu rekod bab generik, bukan subtopik ke-16; laluan ini masih menggunakan Nota Konsep dan Kuiz PBD.
- Browser Chrome pada laluan pelajaran live: lebar CSS 390, 768, 1280, lebar dokumen sama dengan lebar skrin pada skrin buka/mula yang diperiksa. Ini bukan pengesahan semua kad, kuiz atau suis audio pada semua lebar. Sesi itu sesi admin, bukan ujian PIN murid.
- Test Data, tiga draf baharu: dalam mod Base44 Mobile / Tablet / Desktop, lebar iframe sebenar 359 / 754 / 1236; lebar kad sama dengan scrollWidth 324 / 703 / 781 selepas mengetik Mula pengembaraan dan Jejak Suku menunjukkan Teroka · 2/5.
- Enam draf cabang dinilai pada kod penanda tahap dan laluan pratonton. Belum disahkan melalui render, akaun murid sebenar atau LessonVersion yang diterbitkan. Dua modul kurasi dinilai di Pratonton Paparan Murid, bukan melalui rekod pelajaran murid berasingan.
- Pembetulan setakat ini: tiga draf menggunakan komponen SukuTrail yang sama dengan Kenali Sifar, dan label Mula pengembaraan. Draf dan latihan tidak diterbitkan.
- Gerbang akhir: 15 laluan melalui komponen pengembaraan yang sesuai dan data versi yang disimpan; lalui kelima-lima peringkat, semak fokus, saiz sasaran, sasaran ketik dan limpahan; bandingkan pembukaan, teks/visual dan keadaan latihan/penutup, pada telefon/tablet/komputer. Semak paparan produksi hanya bagi nota yang sudah diterbitkan.

### Susulan: penyelarasan dalam satu cabang semakan
- Indeks Studio membuka 15 subtopik melalui nama penuh, Tahun 1 dan bab, bukan melalui kod SP yang berkongsi nilai. Empat rekod live ditanda versi terbit dan sebelas lagi ditanda draf mengikut sumber.
- Kesemua sebelas draf dibuka dan memaparkan lima penanda Jejak Suku dalam pelayar. Lebar panel diperiksa pada 375 px dan 857 px, tanpa limpahan luar panel. Pada enam draf cabang, kad pengajaran/bonus telah dipetakan di bawah peringkat asal dan dua kad Ingat ringkas ditambah jika tiada.
- Banyak dan Sedikit dan Kenali Bundar: JS laluan sebenar disemak dari Misi → Teroka → Cuba → Ingat → Pengukuhan; jawab lima teras, pastikan lima pilihan ditawarkan, tamat tanpa memilih bonus dan lihat penutup. Bank pengukuhan adaptasi berasingan daripada bank PBD asal.
- Tiga nota terbit yang sebelum ini menyembunyikan Jejak Suku pada skrin mula dilengkapi penanda itu dalam kod cabang. Klip dan kod simpanan tidak berubah. Ujian kod tetap tidak membuktikan paparan dalam sesi PIN murid atau sambungan rekod produksi ke preview cabang.
- Pautan rekod terbit mengasingkan pratonton dalam cabang daripada versi live sebagai rujukan. Ujian awal laluan preview dengan Test Data memulangkan 404; audit tidak menandakan semua empat laluan pratonton terbit telah lulus.
- Ujian lint, 23 ujian automatik dan binaan lulus. Tiada merge ke main, deploy, penerbitan nota, penjanaan audio atau pengubahsuaian rekod murid.

### Peta murid dan semakan live · 10 Disember
- Bacaan rekod produksi untuk topik ini: empat pelajaran khusus terbit (Kenali Sifar, Kenali 1–10, Kenali 11–20, Tulis 11–20) dan satu rekod bab umum. Empat calon penutup baharu tidak menggantikan versi live. Sepuluh draf dengan 505 rujukan Leda disimpan dalam Test Data, bukan produksi.
- Cabang semakan menggunakan turutan pembelajaran daripada peta 14 subtopik. Ia tidak mengira rekod bab umum, Selesaikan, draf, rekod Test Data, atau pelajaran baharu yang bercanggah sebagai subtopik terbit. Empat pelajaran khusus mengekalkan identiti asal. Teks katalog tidak mendakwa semua sudah tersedia.
- Laluan produksi menghala ke log masuk apabila tiada sesi. Ini mengesahkan pintu masuk live, bukan pengesahan katalog atau main balik sebagai murid Tahun 1.
- Sebelum sepuluh draf boleh diterbitkan, lengkapkan versi tersimpan melalui aliran penerbitan supaya kandungan/soalan, manifest Leda dan pemetaan kemajuan terikat pada pelajaran yang betul. Satu blok rujukan dengan manifest Leda dalam Test Data belum memenuhi validasi pelajaran lengkap. Gunakan kelulusan pratonton yang sah dan jangan paksa penerbitan atau anjak penunjuk versi secara langsung.
- Selepas tersedia di produksi, uji dengan profil rekaan Tahun 1: katalog tepat 14, setiap pautan membuka nama/misi sendiri (bukan bab umum), audio dan latihan muncul, kemudian kembali ke peta dan uji rekod selesai selepas log masuk semula. Jangan ubah akses atau rekod murid sebenar.

### Calon produksi pertama · Banyak dan Sedikit
- Draf Lesson 6b1a093fb3ec8e29c8a217a2, versi 6b1a0942efc56884caf1c349; dicipta berasingan, tidak mengubah empat pelajaran aktif. Satu blok STORY_HOOK dengan 41 rujukan Leda dan 10 rekod soalan formatif disahkan selepas simpan. 19 fail WAV unik lulus semakan pengepala. Tiada suara dijana semula. Status NOT_VIEWED, tiada kelulusan palsu.
- Cabang semakan menambah semakan ketat untuk semua sepuluh tajuk: identiti Tahun 1, manifest Leda tepat, 10 soalan terikat versi, dan pratonton serta senarai semak diluluskan. Syarat penerbitan sedia ada kekal; pilihan force tidak terpakai pada sepuluh calon. 170 ujian dan lint lulus.
- Belum boleh terbit: produksi belum mengandungi renderer pengembaraan semakan; jangan gabung delta cabang secara pukal (ia juga menyentuh childLogin dan AuthContext). Lengkapkan aset pembelajaran yang dikehendaki penerbit standard, penyimpanan kemajuan murid, dan uji dalam akaun Tahun 1 sebelum publish. Sembilan calon lain kekal dalam Test Data.

### Pengesahan pilot: bank soalan dan kemajuan
- Pratonton draf tersimpan Banyak dan Sedikit dalam editor: lima peringkat, lima jawapan teras → Misi Berjaya → lima bonus pilihan → penutup lulus. Klip penutup diperhatikan main (masa bacaan bergerak, tiada ralat media). Ini sesi pratonton, bukan PIN murid live.
- Cabang mengikat bank, paparan dan semakan lima jawapan kepada sumber sama. Laluan kemajuan hanya untuk versi terbit Banyak dan Sedikit dan profil ujian murid Tahun 1 yang sah. Tiada XP, syiling atau TP. Tanda Selesai ditarik daripada rekod LessonProgress, bukan diset secara optimistik. Belum disahkan dalam sesi PIN di Base44.
- Jangan merge cabang secara pukal. Empat versi live tidak diubah; status NOT_VIEWED draf produksi, gerbang penerbitan dan sembilan draf Test Data kekal. Selepas pakej produksi lengkap dan lulus semakan, sahkan versi/peta dan ulang aliran dengan profil PIN rekaan.

### Keputusan produksi · 10 Disember 2026
- Banyak dan Sedikit diterbitkan sebagai versi produksi 6b1a0942efc56884caf1c349. Empat versi asal kekal. Katalog murid Tahun 1 menunjukkan **5 daripada 14**; kuiz PBD Selesaikan tidak tersenarai sebagai nota.
- Pratonton versi produksi: audio pembukaan dan penutup dimainkan, semua lima peringkat dan 5+5 soalan dilalui. Dalam sesi PIN murid rekaan, lima jawapan teras membawa ke Misi Berjaya tanpa bonus. Kembali ke peta memaparkan Selesai · Buka semula, dan label masih sama selepas log keluar dan masuk semula. Akaun rekaan dinyahaktifkan selepas ujian.
- Penjana bank bersama di cabang semakan membaca sumber soalan yang sama bagi semua calon. Ia mengasingkan jawapan pilihan, tulisan dan susunan, mengekalkan jawapan, visual dan 5+5. 174 ujian dan lint lulus. Belum digunakan untuk menerbitkan baki sembilan; mereka kekal dalam Test Data.
- Kerja baki: pindah 464 pautan Leda yang sepadan daripada sembilan draf Test Data, ikat bank kepada versi produksi berasingan, sambung simpanan kemajuan untuk aktiviti pilihan/tulisan/susunan, uji sebagai murid dan terbit melalui aliran pentadbir seperti pilot. Jangan ubah log masuk, TP atau kandungan empat nota asal.
