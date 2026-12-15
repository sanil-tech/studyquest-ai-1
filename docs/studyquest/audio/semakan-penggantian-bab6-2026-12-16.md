# Penggantian audio draf Studio · Bab 6 · 16 Disember 2026

Penggantian diaktifkan dalam pemapar draf sahaja. Tiada perubahan pada paket release, main, rekod murid atau Production. Tiada perubahan model/pautan untuk klip yang tidak disenaraikan.

- Kenali Panjang Objek: dua narasi reben yang berubah, cerita penutup, penerangan pokok kelapa/pisang serta satu rakaman induk (soalan reben dan tiga pilihan). Set lama keseluruhan belum dianggap diterima atau ditolak pada aras klip; tiada pemetaan tepat untuk ulasan loghat umum yang lain, jadi jangan tindih bakinya secara pukal.
- Ukur dan Banding Panjang Objek: bawa masuk rakaman Leda 2.5 yang sudah disediakan dalam draf khusus bagi “lima”, “Tindih klip” dan soalan Kayu. Rajah dan pilihan itu kini A → B → C dalam pemapar ini; Kayu A masih jawapan betul. Tiada penjanaan semula bagi kelompok ini.
- Kenali Jisim Objek: satu rakaman e pepet “Betik” dikongsi oleh empat tempat, termasuk pilihan Cuba 1 dan satu Pengukuhan. Mangga tidak diubah. Penutup menerima audio sepadan dengan teks semasa.
- Timbang dan Banding Jisim Objek: kapsyen pembukaan “Bunyi air sungai …”, penerangan penimbang, bahagian Cuba dan penutup menerima klip yang sepadan. Paket A/B menggunakan rakaman baharu dengan pemisahan huruf; Gambar A/B/C menggunakan rakaman pengganti yang telah dijana lebih awal kerana permintaan sebutan baharu ditolak oleh penyedia. Soalan atau permulaan pembacaan yang sah dipelihara. Gerakan sorotan dipetakan mengikut turutan sebenar.
- Kes terdahulu “Petang” dan “Bakul A” telah menerima pembaikan tersendiri dalam versi yang dirujuk ketika itu; tiada penjanaan atau pindaan berulang pada bab tersebut.

Manifest `src/data/kssr/bab6StudioAudioCorrections.json` mengikat semua 42 slot sasaran kepada teks, urutan, pautan, hash fail dan durasi. Jumlah penjanaan tambahan disahkan 1.051 kredit Base44 (empat fail); selebihnya guna semula. Tingkap sorotan rakaman induk ditentukan daripada jeda dalam fail dan disemak secara teknikal; penerimaan sebutan dan keselesaan mendengar belum dibuat.

Ujian: `node --test tests/bab6-studio-audio-corrections.test.mjs tests/story-diagram-preflight.test.mjs tests/story-diagram-audio-inventory.test.mjs tests/studio-bab6-draft.test.mjs tests/*sukatan*.test.mjs tests/*jisim*.test.mjs` (60/60), `npm run build`. Lima main balik sebenar dalam Chromium pada 390 px dilampirkan sebagai bukti. Resit visual versi lama kekal sah untuk pemapar lama yang diarkib; ia tidak digunakan sebagai bukti untuk cap pemapar yang baharu. Tiada penerimaan Product Owner atau kelulusan menerbitkan.
