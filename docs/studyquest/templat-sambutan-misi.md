# Templat Sambutan Misi Berjaya

Status: standard bagi binaan subtopik akan datang. Draf rujukan telah diuji dalam pratonton Base44. Dokumen ini tidak menerbitkan atau mengubah subtopik sedia ada.

## Aliran

1. Murid lengkapkan soalan teras. Laluan yang menyimpan hasil menerima keputusan dan resit ganjaran daripada pelayan.
2. Paparkan babak penutup terlebih dahulu. Suku memuji usaha murid dan menyebut kemahiran yang dipelajari.
3. Jika suara dihidupkan dan klip ada, sambutan dibuka secara automatik selepas acara media tamat. Jika suara dimatikan, klip tiada atau tersekat, paparkan butang **Lihat sambutan** selepas babak penutup tersedia.
4. Gunakan kad dialog berasingan, bukan tindihan di atas ilustrasi cerita. Paparkan aset syiling emas dan bintang XP hijau yang sama seperti **Ganjaran Saya**.
5. Sekitar 3 saat: konfeti sekali dan sorakan pendek dengan tepukan lembut; syiling bergerak masuk ke **Dompet Syiling**; bintang XP bergerak ke peneman (Telur Numerix jika masih di tahap telur); kemudian angka XP dan bar peneman bertambah. Paparkan lencana hanya apabila resit mengesahkannya.
6. Kekalkan angka akhir dan kad selepas animasi. **Pengembaraan seterusnya** muncul jika ada misi berikutnya yang sah untuk dibuka; **Kembali ke peta** ialah pilihan di akhir bab. **Cuba Bonus** ialah pilihan, bukan syarat. Jangan kunci navigasi sehingga animasi habis.

## Aset dan pelaksanaan

- Fungsi penentu urutan: `src/lib/missionClosingFlow.mjs`.
- Bekas dialog: `src/components/lesson/MissionCelebrationDialog.jsx`.
- Kad, gerakan syiling/bintang dan pembacaan resit: `src/components/lesson/SubtopicRewardNotice.jsx` dengan `pace="adventure"`.
- Aset dan tetapan masa berpusat: `src/lib/studentRewardArt.mjs`.
- Bunyi utama: `src/assets/audio/studyquest-sambutan-ceria.mp3` (sekitar 2.74 saat dimainkan, tanpa pertindihan dengan Leda). Hormati tetapan senyap; jangan gelung atau gandakan sorakan. Animasi hormati pilihan kurangkan pergerakan.
- Kadar semasa: **+5 syiling dan +15 XP** untuk ganjaran teras pertama. Paparan hanya mengikut nilai resit sebenar. Pratonton dilabel **Ganjaran contoh** dan tidak menyimpan nilai.
- Ulang kaji, resit pendua, dan penebusan bonus tidak boleh mencetuskan sambutan XP teras atau menambah ganjaran kedua kali.

## Semakan sebelum terbit

- Dengan audio: pastikan penutup siap dibaca sebelum kad dan bunyi bermula.
- Tanpa audio: pastikan **Lihat sambutan** masih boleh ditekan.
- Sahkan lima syiling, baki akhir, destinasi bintang, bar peneman, dan butang pengembaraan.
- Cuba layar kecil, pilihan kurangkan pergerakan dan penutupan kad sebelum animasi habis.
- Sahkan misi terakhir, ulang kaji, bonus dan tiada ganjaran pendua.

## Liputan penyelarasan

- Nombor hingga 100: 14 misi (10 laluan disemak dan 4 laluan asal). Kuiz PBD akhir kekal berasingan.
- Tambah dan Tolak: 12 misi yang mempunyai versi terbitan.
- Pecahan kekal dalam draf dan bukan sebahagian daripada pelancaran ini.
- Jika tiada klip penutup yang sah, atau suara dimatikan/disekat, paparkan butang Lihat sambutan selepas kad penutup tersedia. Jangan buka sambutan ketika suara Suku masih bermain.
