// src/lib/ageTierConfig.js
// Konfigurasi Reka Bentuk Pembelajaran Mengikut Umur (Age-Adaptive Pedagogy)
// Memastikan nota, saiz teks, visual rajah dan bantuan suara guru (Gemini TTS)
// disesuaikan mengikut tahap perkembangan murid Malaysia (KSSR & KSSM).

import { speakAsTeacher, stopTeacherVoice } from "./teacherVoice";

export const AGE_TIERS = {
  early_primary: {
    id: "early_primary",
    label: "Mod Tahun 1–2",
    ageRange: "Umur 7–8 tahun",
    description: "Visual besar, gambarajah pada setiap soalan & bantuan bacaan suara guru.",
    speechRate: 0.85,
    showAudioOnEveryBlock: true,
    quizSingleFocusDefault: true,
    bodyTextClass: "text-base sm:text-[17px] leading-relaxed",
    headingTextClass: "text-lg sm:text-xl font-bold",
    optionBtnClass: "min-h-[54px] text-base font-semibold px-4 py-3.5"
  },
  upper_primary: {
    id: "upper_primary",
    label: "Mod Tahun 3–6",
    ageRange: "Umur 9–12 tahun",
    description: "Gabungan rajah konsep, contoh berstruktur dan latihan kendiri.",
    speechRate: 0.92,
    showAudioOnEveryBlock: true,
    quizSingleFocusDefault: false,
    bodyTextClass: "text-sm sm:text-[15px] leading-relaxed",
    headingTextClass: "text-base sm:text-lg font-bold",
    optionBtnClass: "min-h-[46px] text-sm font-medium px-4 py-3"
  },
  secondary: {
    id: "secondary",
    label: "Mod Menengah",
    ageRange: "Umur 13–17 tahun",
    description: "Nota akademik ringkas, formula dan soalan analitik KBAT.",
    speechRate: 1.0,
    showAudioOnEveryBlock: false,
    quizSingleFocusDefault: false,
    bodyTextClass: "text-sm leading-relaxed",
    headingTextClass: "text-base font-bold",
    optionBtnClass: "min-h-[44px] text-sm font-medium px-4 py-2.5"
  }
};

/**
 * Menentukan profil umur berdasarkan gred / tahun pelajaran.
 * @param {string} grade - Contoh: "Tahun 1", "Tahun 4", "Tingkatan 2"
 */
export function getAgeTier(grade = "Tahun 1") {
  const g = String(grade || "Tahun 1").toLowerCase().trim();
  if (g.includes("tingkatan") || g.includes("form")) {
    return AGE_TIERS.secondary;
  }
  const numMatch = g.match(/\d+/);
  const yearNum = numMatch ? parseInt(numMatch[0], 10) : 1;
  if (yearNum <= 2) return AGE_TIERS.early_primary;
  return AGE_TIERS.upper_primary;
}

/**
 * Baca teks dengan suara guru Bahasa Melayu yang natural (Gemini TTS melalui /api/tts).
 */
export function speakMalay(
  text,
  { studentName = "Adik", ageTierId = "early_primary", mode = "note", id = "global" } = {}
) {
  return speakAsTeacher({
    id,
    text,
    studentName,
    ageTierId,
    mode,
  });
}

export { stopTeacherVoice };
