# Ujian pendaftaran penjaga: e-mel dan Microsoft

## Penemuan 10 Disember
- Daftar semula dengan alamat yang sudah mempunyai profil penjaga lengkap membuka halaman OTP, dan permintaan ulangan disambut sebagai berjaya oleh UI. Penerimaan di Gmail tidak berlaku menurut penguji. Ini bukan ujian alamat baharu dan bukan bukti Gmail menolak mesej atau bahawa semua OTP gagal.
- Base44 mengendalikan OTP melalui SDK platform. Aplikasi tiada domain penghantar tersuai; pratonton templat lalai menggunakan subjek "Verify your email for StudyQuest AI 1". Statistik tersedia ialah agregat, bukan jejak mesej penerima. Jangan kongsi OTP, token atau log peribadi kepada pihak luar.

## Kriteria sebelum penggunaan sebenar
1. **Laluan e-mel:** guna peti masuk ujian yang dibenarkan dan benar-benar belum pernah didaftar. Uji Gmail dan satu penyedia lain (contohnya Outlook). Catat masa permintaan UTC, masa sampai dan sama ada kod terbaharu boleh digunakan. Uji hantar semula dan pembetulan alamat.
2. **Akaun sedia ada:** log masuk melalui kaedah asal. Jangan cuba daftar semula akaun penjaga yang telah lengkap. Jangan dedahkan status e-mel tertentu pada borang awam.
3. **Sandaran tanpa Google:** aktifkan penyedia Microsoft dalam tetapan Authentication Base44 untuk persekitaran ujian, kemudian bina dengan `VITE_STUDYQUEST_MICROSOFT_LOGIN=true`. Hidupkan pilihan pengguna hanya selepas aliran sebenar untuk penjaga baharu dan penjaga sedia ada lulus. E-mel/kata laluan masih diperlukan untuk keluarga tanpa akaun Google atau Microsoft.
4. **Aliran keluarga:** selepas pengesahan, pilih penjaga, cipta anak rekaan Tahun 1, buka misi pertama melalui Portal Murid, semak kemajuan dan keluar, kemudian nyahaktifkan profil rekaan. Jangan guna data kanak-kanak sebenar.
5. Jika OTP gagal pada alamat baharu, sahkan jejak mesej platform dan konfigurasi penghantar bersama Base44 sebelum pilot. Jangan langkau pengesahan alamat.
