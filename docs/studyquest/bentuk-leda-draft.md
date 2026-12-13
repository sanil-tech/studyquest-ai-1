# Bab 7 Bentuk · kontrak audio draf Leda

Skrip sumber dihimpunkan oleh `src/data/kssr/bentukStudioSpec.mjs` daripada isi sembilan draf Bentuk. Nombor, ordinal dan istilah 2D/3D dibaca dalam Bahasa Melayu tanpa mengubah angka atau istilah pada paparan. Pilihan jawapan dan pilihan tindakan ialah klip berasingan, bukan satu fail yang perlu dianggar kedudukan masa.

- Ringkasan: `node scripts/export-bab7-bentuk-leda.mjs --summary` (1,058 slot, 668 teks unik).
- Kelompok semasa: `node scripts/export-bab7-bentuk-leda.mjs --from 0 --limit 30`; tingkatkan `--from` mengikut julat item.
- Satu kumpulan mempunyai `{id,text,bindings:[{missionId,slot}]}`. ID ialah SHA-256 bagi teks tepat. Boleh guna semula aset statik hanya jika teks dan parameter suara sama.
- Apabila audio diluluskan, isikan `src/data/kssr/bentukLedaClips.json` dengan `{ [missionId]: { [slot]: { text, url } } }`. Gunakan URL HTTPS aset bacaan yang dimiliki StudyQuest; runtime menolak slot tidak sah, skrip lama dan URL tidak selamat. Data `journey.clips` kekal format slot → URL.
- Sumber teks hanya bahan draf pembelajaran, tanpa rekod/label murid, metadata akaun, respons pembelajaran atau kemajuan. Audio ialah aset yang dijana oleh pengarang; tiada penjanaan dari peranti/akaun murid.
- Dengar dan semak klip betul sebelum menanda audio selesai: BM Malaysia, tempo mesra Tahun 1, arahan sama dengan tindakan, fokus neutral untuk semua pilihan mengikut urutan suara, fokus untuk tempat kosong/simpan selepas arahan. Untuk audio disekat pelayar, pemain kekalkan butang dengar secara manual. Tiada maklum balas betul sebelum memilih.
- Draf tidak boleh terbit atau simpan ganjaran. Fixture URL ujian unit bukan klip sebenar.

Ujian: `node --test docs/studyquest/bentuk-leda-draft.test.mjs`.
