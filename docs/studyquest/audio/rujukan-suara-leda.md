# Rujukan suara Suku / Leda

Keputusan 14 Disember 2026: gunakan **Leda, Gemini 2.5 Flash TTS melalui integrasi Base44 sedia ada**, dengan sampel Kenali Waktu terdahulu (14.60 saat) sebagai rujukan pendengaran. Sampel 3.8 ialah ujian perbandingan sahaja, bukan pilihan penerbitan.

- Kekalkan rakaman 2.5 yang telah diluluskan jika teks, pilihan dan susunan sepadan tepat. Jangan gunakan audio soalan lama sebagai suara bagi soalan baharu.
- Bagi rakaman baharu, semak model yang dilaporkan oleh laluan Base44 dengan dry run tanpa caj. Jika ia tidak dapat mengesahkan 2.5 atau memetakan permintaan kepada 3.8, hentikan penjanaan. Jangan tukar model, penyedia atau pengebilan secara automatik.
- Satu rakaman bagi satu soalan dan semua pilihannya mengikut turutan paparan; sorot pilihan berasaskan masa pemain itu. Maklum balas jawapan kekal klip berasingan. Tiada nama atau data murid dihantar.
- Rujukan gaya: Bahasa Melayu Malaysia, nada guru mesra dan lembut, kadar sesuai Tahun 1, jeda semula jadi. Semak sebutan pada sampel selain padanan skrip dan ujian teknikal.
- Kenali Waktu: draf soalan Pengukuhan baharu kekal tidak diterbitkan sementara audio tepat untuk soalan baharu belum tersedia; versi murid dan klip sedia ada kekal.

Untuk pengendali penjanaan: jalankan `node scripts/studyquest/require-leda25-preflight.mjs anggaran.json` sebelum setiap permintaan sebenar. Masukkan keputusan dry run bagi skrip/parameter yang sama. Jika skrip berhenti, jangan jana atau terbit fail ganti. Pada 14 Disember 2026, dua alias 2.5 awam menghasilkan 3.8 dan ID vendor tepat tidak ditemui. Laluan khas Kenali Sifar meminta alias 2.5 untuk skrip tertentu, tetapi bukan bukti bahawa model asal masih tersedia untuk Kenali Waktu.
