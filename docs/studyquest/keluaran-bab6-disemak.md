# Keluaran misi Studio yang disemak · Bab 6

## Fail dan titik masuk

- Kandungan: `src/data/kssr/draf-studio-bab6.json`. Penjana katalog merentas tujuh draf mengikut nama bab + subtopik + SP, bukan SP sahaja.
- Audio Leda: `src/data/kssr/sukatanLedaClips.json`, bentuk `{ missionKey: { slot: { text, url } } }`. Semua teks mesti sama dengan `buildStudioDraftSpec(...).story.sukuJourney.scripts`. Nombor dalam audio ditulis penuh (paparan murid kekal dengan angka). Pilihan disebut satu demi satu dan butangnya disorot, tanpa menggunakan skema jawapan.
- Kod rujukan penerbitan: `base44/shared/studioVerifiedContracts.mjs` dan `studioVerifiedAuthority.mjs`; cap kandungan dan bank guru tepat di `studioVerifiedRegistry.mjs` (jangan import ke pelayar).
- Pulau Bab 6: `/study/6a3f275441dc4ee0d0d5abe9?bab=6a67751abb108f8219842e87`. Peta menerima rekod published yang menggunakan tajuk misi, SP, ID bab dan tanda keluaran tepat, bukan tajuk lama generik.

## Kunci penerbitan

1. Sediakan setiap klip audit suara dengan URL Base44 di aplikasi yang sama; sahkan fail benar-benar dapat dimainkan. URL `.audio` API Base44 dibenarkan hanya bagi format nama gerbang yang dianalisis (kandungan WAV tetap perlu disemak).
2. Dalam Content Studio cawangan, semak dari perspektif guru dan murid Tahun 1. Lengkapkan sapaan, Teroka, Cuba, Kad Ingat, lima Pengukuhan dan Bonus dalam **Pratonton Paparan Murid**; draf tidak menulis ganjaran. Selepas laluan ini, butang Terbitkan boleh cuba laluan sah hanya jika manifest lengkap.
3. `stageVerifiedStudioLesson` mesti dipanggil sebagai admin. Ia mengesahkan SHA-256 skrip/pakej, penanda bab dan topik Tahun 1, dan memadankan rekod ikut nama misi tepat. Ia menyimpan lapan blok draft dan mengesahkan semula salinan DB. Ia **tidak** menjana `QuestionBank` yang boleh dibaca umum; blok quiz live tidak mempunyai `correct_index` atau jawapan penjelasan.
4. Studio merekodkan kelulusan pratonton bagi versi draf tepat, lalu memanggil `publishLessonVersion` tanpa `force_publish`. Penerbitan mengesahkan kandungan, klip, ketiadaan bank awam, kelulusan dan penunjuk versi live. Jangan langkau langkah menggunakan padanan SP yang dikongsi.
5. Di `completeVerifiedStudioPractice`, pelanggan murid menghantar token sesi, kunci misi, ID pelajaran, ID versi dan pilihan indeks sahaja. Pelayan menyemak identiti murid Tahun 1, versi semasa, pakej disemak dan kunci guru. Dalam cubaan soalan pelayan pulangkan betul/salah, dengan maklum balas betul hanya bagi jawapan betul. Pencapaian utama disahkan dengan resit HMAC dan rekod ganjaran; percubaan palsu tanpa resit gagal. Asas 5 syiling +15 XP, bonus +5 syiling, tiada ganjaran berulang.
6. Selepas merge/penerbitan app secara berasingan, gunakan sesi **Murid QA T1** sebenar. Cuba salah dahulu; urutan sambutan dan 10 soalan; semak 10 syiling/15 XP, rekod peta `Selesai`, dan tiada perubahan profil sebenar lain.

## Ujian kerja cawangan

`bash scripts/verify-studio-bab6-release.sh` mengesahkan tujuh pakej contoh, pembuangan kunci quiz, manifest audio sebenar yang tersedia, penolakan ubah pakej/versi, resit palsu dan ganjaran core/bonus sekali sahaja dengan rekod ujian dalam memori. Gunakan `node --test tests/studio-bab6-draft.test.mjs` dan `npm run build`. Tiada ujian ini terbitkan atau menyentuh profil live.
