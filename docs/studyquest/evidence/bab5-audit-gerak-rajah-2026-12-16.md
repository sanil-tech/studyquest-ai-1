# Bab 5 · Audit gerak mengikut arahan pengajaran (draf)

Kerja draf di qa-integrasi-bab5-dari-main berasaskan dac2dd01, tanpa rakaman baharu, perubahan jawapan, perubahan rekod murid atau penerbitan. Penemuan pemeriksaan sumber:

| Subtopik | Keadaan yang diperiksa | Tindakan |
|---|---|---|
| Kenali Waktu | Tombol mengubah gambar dan contoh jam hanya selepas sentuhan. Maklum balas Leda selepas pilihan sudah mempunyai cue draf. Tiada label jawapan baharu ditambah pada Pengukuhan. | Kekalkan; semak perubahan gambar, fokus butang dan aliran tanpa audio dalam ujian pelayar. |
| Kenali Jam dan Masa | Teroka mempunyai beat muka jam, jarum pendek, jarum panjang dan satu minit; sapuan suku/setengah berlaku selepas tindakan. Ujian Cuba untuk pilih jarum menggunakan sorotan jawapan selepas betul. | Kekalkan; semak masa sebenar dan mod senyap di pelayar sebelum mengembangkan penggunaan. |
| Sebut dan Tulis Waktu | Sebelum pindaan, sorotan jarum Teroka muncul walaupun klip masih dimuatkan; klip tersangkut boleh menghidupkan denyut. | Baiki keempat-empat demonstrasi dalam draf sahaja. Tumpuan muncul apabila rakaman yang sepadan tepat memainkan beat terkini yang bermula dengan “Jarum panjang” atau “Jarum pendek”. Denyut lembut pada objek sebenar, dua kali sahaja mengikut CSS gerak sedia ada, kemudian kekal sebagai garis statik. Mod senyap/klip tiada atau bermasalah kekal statik. Gerakan dikurangkan turut mengekalkan bentuk/garis dan label tanpa denyut. Beat “Sebut dan tulis” serta semua jawapan latihan tidak berubah. |
| Kenali Hari, Minggu dan Bulan | Jalur hari/minggu/bulan sudah ada fokus semasa fail aktif, berasaskan cue dan peta audio sedia ada. Susunan hari Cuba bergerak mengikut sentuhan sah, bukan autopatut. | Kekalkan; jangan tambah animasi yang melangkaui hari atau mendedahkan langkah. |
| Selesaikan | Jadual, hari dan contoh jam mempunyai fokus deklaratif; jawapan latihan dan soalan hendaklah berasingan daripada sorotan petunjuk. | Tiada perubahan; untuk peningkatan akan datang, padan klip dan langkah tepat sebelum menggerakkan jadual. |

Pengesahan: ujian logik bagi 12 beat pada semua keadaan (mula, sedang main, tamat, disekat, mod senyap, skrip/URL tidak sepadan). Kod sedia ada mengikat denyut SVG kepada pertanyaan media prefers-reduced-motion:no-preference; tiada tuntutan ujian pelayar atau tandatangan pengguna bagi perubahan ini.
