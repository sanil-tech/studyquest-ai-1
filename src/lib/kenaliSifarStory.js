// Canonical facts for the approved Year 1 storybook illustration.
export const KENALI_SIFAR_STORY = Object.freeze({
  text: "Di beranda rumah, Aina dan Adam meletakkan bakul masing-masing di atas meja. Adam menjenguk ke dalam bakulnya.",
  question: "Berapakah bilangan epal di dalam bakul Adam?",
  narration: "Mari kita perhatikan kedua-dua bakul, {student_name}!",
  alt: "Aina dan Adam di beranda. Lihat isi bakul di hadapan setiap watak.",
  objects: Object.freeze([
    Object.freeze({ item: "epal", owner: "Aina", count: 5, color: "merah", container: "bakul anyaman kiri", visual_arrangement: "Lima epal berasingan dalam satu baris." }),
    Object.freeze({ item: "epal", owner: "Adam", count: 0, color: "", container: "bakul anyaman kanan", visual_arrangement: "Dasar bakul kelihatan jelas; tiada epal." }),
  ]),
});

export function isKenaliSifarStory(meta = {}, content = {}) {
  const normalize = (value) => String(value || "").trim().toLowerCase();
  const names = [meta.subtopic, meta.subtopic_name, meta.title, content.subtopic];
  return /^(tahun\s+1|1)$/.test(normalize(meta.grade || meta.year_level || content.grade)) &&
    normalize(meta.subject || content.subject) === "matematik" &&
    normalize(meta.sp_code || content.sp_code) === "1.2.1" &&
    names.some((name) => /^(?:nombor\s+hingga\s+100\s*[:–—-]\s*)?kenali\s+sifar(?:\s*(?:[:–—-].*|\(1\.2\.1\)))?$/.test(normalize(name)));
}

export function getKenaliSifarStoryPrompt() {
  const facts = KENALI_SIFAR_STORY.objects.map(({ owner, count, color, container }) =>
    `${owner}: ${count} epal ${color} dalam ${container}`.replace(/\s+/g, " ")
  ).join("; ");
  return `ADEGAN TETAP KENALI SIFAR: Gunakan ilustrasi buku cerita yang telah disahkan, bukan gambar katalog atau gambar baharu. Aina berbaju biru kehijauan di kiri; Adam berbaju kuning di kanan. Mereka di beranda rumah dengan dua bakul anyaman di atas meja. Fakta dalaman (bukan kapsyen jawapan): ${facts}. Tiada buah di tangan atau di luar bakul.
Gunakan story_text: "${KENALI_SIFAR_STORY.text}" dan help_continuation: "${KENALI_SIFAR_STORY.question}". Jangan sebut bilangan atau jawapan dalam pembukaan, audio, label, kapsyen atau soalan sebelum murid cuba menjawab. Jangan cadangkan rupa adegan, fail atau pautan gambar pengganti. Ilustrasi yang diluluskan ialah rujukan utama untuk soalan pembuka; rajah dua bakul dipaparkan selepas murid memilih jawapan yang betul.
Susun nota daripada benda sebenar kepada rajah, kemudian simbol: ajak murid letak dua pensel dalam kotak dan keluarkan kedua-duanya satu demi satu. Tunjukkan bahawa kotak masih ada, tetapi tiada pensel. Hanya selepas murid memerhati, paparkan angka 0 dan perkataan “sifar”. Jangan gunakan simbol tolak. Nota, latihan dan kuiz boleh menggunakan contoh lain jika dilabel sebagai situasi baharu. Jika kembali kepada cerita Aina dan Adam, kekalkan watak, kedudukan, kedua-dua bakul dan bilangannya. Fokus pada membezakan bekas dengan isi dan memadankan tiada objek dengan 0, bukan operasi tambah atau tolak. Bezakan soalan mengenal sifar, memadankan simbol 0, memilih bekas kosong dan menjelaskan perbezaan bekas dengan isi; jangan ulang soalan yang sama dengan sekadar menukar nama.`;
}
