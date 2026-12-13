# Bentuk: satu rakaman Leda bagi soalan dan pilihan

- Skop Studio: 157 kelompok sebenar daripada sembilan misi; 90 soalan teras/Bonus dan 67 langkah Cuba yang ada pilihan. Arahan letak/simpan, maklum balas, rajah, aturan jawapan serta penyelesaian kreatif tidak diubah.
- Kaedah: Gemini 2.5 Flash TTS, suara Leda, Base44 Media, skrip sahaja dengan pemisah perenggan. Jangan jana semula pembukaan Bentuk 3D yang sepadan. Pemetaan terikat pada teks dan urutan sebenar, menggunakan satu rakaman asal tanpa ubah pic atau potong WAV; sorotan bergantung pada jam audio aktif, bukan pilihan betul.
- Fasa 1: 49 kumpulan disahkan (Bentuk 3D 16, Kenali Bentuk 3D 16, Pola Bentuk 3D 17), 48 WAV unik; semua sempadan disahkan dalam jeda PCM mono 16-bit/24 kHz. Fasa seterusnya menyiapkan enam misi.
- Ujian pelayar Studio Bentuk 3D: tamat Misi, Teroka, empat Cuba, enam Kad Ingat, lima Pengukuhan, Misi Berjaya dan lima Bonus. Sorotan diperhatikan pada Dadu → Tin → Bola, Kubus → Kuboid → Kon, dan Sfera → Silinder → Kon. Pilihan salah dalam Cuba menunjukkan arahan cuba semula; aliran menyentuh kon kemudian silinder berfungsi. Ini bukan ujian loghat melalui pendengaran dan bukan akaun Morry/produksi. Status audio solo masih belum lengkap.
- Ujian: `node --import tsx --test docs/studyquest/*bentuk*.test.mjs tests/spoken-choice-buttons.test.mjs`.
