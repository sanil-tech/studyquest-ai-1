export const SKYLER_CREATURE = "atlas";
export const SKYLER_MESSAGES = Object.freeze({
  "welcome": "Hai, saya Skyler. Jom teroka satu misi hari ini!",
  "hint": "Kalau kamu buntu, lihat gambar dulu. Cuba kira satu demi satu.",
  "story": "Dari atas pokok, saya nampak jejak kecil. Setiap jejak membawa saya lebih dekat ke puncak!",
  "round": "Kereta Haris sudah sampai ke stesen tiga puluh. Kamu berjaya tunjukkan jalan!"
});
export function skylerForYearOne(creatureId, year) {
  return creatureId === SKYLER_CREATURE && /^(?:tahun\s*)?1$/i.test(String(year ?? "").trim());
}

export function skylerStoryKey(completions) {
  return completions?.some(({ completed_at, title }) => completed_at &&
    /^(?:nombor hingga 100\s*[—–-]\s*)?kenali bundar$/i.test(String(title || "").trim())) ? "round" : "story";
}
