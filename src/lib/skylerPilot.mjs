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

const MY_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit",
});
const daysSeen = new Map();

export function claimSkylerDailyGreeting(studentId, now = Date.now(), storage) {
  if (typeof studentId !== "string" || !studentId.trim() || !Number.isFinite(now)) return false;
  const key = "studyquest:skyler-greet:" + studentId;
  const day = MY_DAY.format(now);
  try {
    if (daysSeen.get(key) === day || storage?.getItem(key) === day) return false;
  } catch {
    if (daysSeen.get(key) === day) return false;
  }
  daysSeen.set(key, day);
  if (daysSeen.size > 100) daysSeen.delete(daysSeen.keys().next().value);
  try { storage?.setItem(key, day); } catch { /* The session lock still works. */ }
  return true;
}

export const SKYLER_GUIDE = Object.freeze({
  lesson: { button: "Nak belajar", text: "Di Peta Belajar, pilih subjek dan satu misi.", path: "/study", action: "Buka Peta Belajar" },
  wallet: { button: "Di mana syiling?", text: "Dompet tunjuk baki syiling dan rekod kutipan kamu.", path: "/wallet", action: "Buka Dompet" },
  badges: { button: "Di mana lencana?", text: "Lencana misi yang kamu peroleh ada dalam Koleksi Lencana.", path: "/achievements", action: "Buka Koleksi Lencana" },
});
