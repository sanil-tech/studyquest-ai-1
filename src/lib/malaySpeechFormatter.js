// src/lib/malaySpeechFormatter.js
// Penyelaras Sebutan Suara Guru Bahasa Melayu (TTS Sanitizer)
// Memastikan angka 0 sentiasa disebut sebagai "sifar" (atau "kosong" mengikut konteks)
// serta menukar simbol matematik, mata wang RM, unit ukuran, dan pecahan kepada perkataan Melayu yang semula jadi.

export const MALAY_TEACHER_PRONUNCIATION_RULE =
  "Sebut semua nombor, pecahan, unit dan simbol dalam Bahasa Melayu sepenuhnya (sebagai contoh angka 0 wajib disebut sebagai 'sifar' atau 'kosong' mengikut konteks, BUKAN 'zero' atau 'oh').";

/**
 * Menukar teks nota/soalan/cerita kepada teks sedia-baca Bahasa Melayu untuk Gemini TTS & speechSynthesis.
 * @param {string} raw
 * @param {{ maxLength?: number }} [options]
 * @returns {string}
 */
export function formatMalaySpeechText(raw = "", { maxLength = 1200 } = {}) {
  let text = String(raw || "");
  if (!text.trim()) return "";

  // 1. Buang tag [IMAGE:...] jika ada
  text = text.replace(/\[IMAGE:[^\]]*\]/gi, " ");

  // 2. Tukar tempat kosong "___" kepada perkataan Melayu sebelum simbol dibuang
  text = text.replace(/_{2,}/g, " tempat kosong ");

  // 3. Elak sebutan berganda untuk label seperti "Bakul Kosong (0)", "Sifar (0)", "Tiada (0)", "0 (sifar)"
  text = text
    .replace(/\b(sifar|kosong|tiada)\s*\(\s*0\s*\)/gi, "$1")
    .replace(/(?<!\d)0\s*\(\s*(sifar|kosong)\s*\)/gi, "$1");

  // 4. Mata wang Ringgit Malaysia & sen
  text = text
    .replace(/\bRM\s*0\.00\b/gi, "sifar ringgit")
    .replace(/\bRM\s*0\.(\d{2})\b/gi, (_, sen) => {
      const senNum = parseInt(sen, 10);
      return `${senNum === 0 ? "sifar" : senNum} sen`;
    })
    .replace(/\bRM\s*(\d+)\.00\b/gi, "$1 ringgit")
    .replace(/\bRM\s*(\d+)\.(\d{2})\b/gi, (_, rm, sen) => {
      const rmText = rm === "0" ? "sifar" : rm;
      const senNum = parseInt(sen, 10);
      return senNum === 0 ? `${rmText} ringgit` : `${rmText} ringgit ${senNum} sen`;
    })
    .replace(/\bRM\s*0\b/gi, "sifar ringgit")
    .replace(/\bRM\s*(\d+)\b/gi, "$1 ringgit")
    .replace(/\b0\s*sen\b/gi, "sifar sen")
    .replace(/\b(\d+)\s*sen\b/gi, "$1 sen");

  // 5. Masa tepat jam (:00) supaya tidak disebut "sifar sifar"
  text = text.replace(/\b(\d{1,2}):00\b/g, "$1");

  // 6. Kod DSKP Standard Pembelajaran & Tahap Penguasaan
  text = text
    .replace(/\bSP\s*(\d+)\.(\d+)\.(\d+)\b/gi, "Standard Pembelajaran $1 titik $2 titik $3")
    .replace(/\bTP([1-6])\b/gi, "Tahap Penguasaan $1");

  // 7. Unit ukuran & peratus
  text = text
    .replace(/\b0\s*cm\b/gi, "sifar sentimeter")
    .replace(/\b(\d+(?:\.\d+)?)\s*cm\b/gi, "$1 sentimeter")
    .replace(/\b0\s*kg\b/gi, "sifar kilogram")
    .replace(/\b(\d+(?:\.\d+)?)\s*kg\b/gi, "$1 kilogram")
    .replace(/\b0\s*ml\b/gi, "sifar mililiter")
    .replace(/\b(\d+(?:\.\d+)?)\s*ml\b/gi, "$1 mililiter")
    .replace(/(?<!\d)0\s*%/g, "sifar peratus")
    .replace(/(\d+(?:\.\d+)?)\s*%/g, "$1 peratus");

  // 8. Pecahan lazim Bahasa Melayu
  text = text
    .replace(/\b1\/2\b/g, "satu per dua")
    .replace(/\b1\/4\b/g, "satu per empat")
    .replace(/\b2\/4\b/g, "dua per empat")
    .replace(/\b3\/4\b/g, "tiga per empat")
    .replace(/\b1\/3\b/g, "satu per tiga")
    .replace(/\b2\/3\b/g, "dua per tiga")
    .replace(/(?<!\d)0\/(\d+)\b/g, "sifar per $1");

  // 9. Perpuluhan bermula dengan 0 (cth: 0.5 -> sifar perpuluhan 5, 0.05 -> sifar perpuluhan sifar 5)
  text = text.replace(/(?<!\d)(?<!\d\.)0\.(\d+)/g, (_, frac) => {
    const digits = frac
      .split("")
      .map((d) => (d === "0" ? "sifar" : d))
      .join(" ");
    return `sifar perpuluhan ${digits}`;
  });

  // 10. Simbol & operator matematik (tanpa merosakkan perkataan bersempang seperti kanak-kanak)
  text = text
    .replace(/[−–—]/g, " tolak ")
    .replace(/(\d|\))\s*-\s*(\d|\()/g, "$1 tolak $2")
    .replace(/\s-\s/g, " tolak ")
    .replace(/\+/g, " tambah ")
    .replace(/×/g, " darab ")
    .replace(/÷/g, " bahagi ")
    .replace(/=/g, " sama dengan ")
    .replace(/(\d)\s*≥\s*(\d)/g, "$1 lebih besar atau sama dengan $2")
    .replace(/(\d)\s*≤\s*(\d)/g, "$1 lebih kecil atau sama dengan $2")
    .replace(/(\d)\s*>\s*(\d)/g, "$1 lebih besar daripada $2")
    .replace(/(\d)\s*<\s*(\d)/g, "$1 lebih kecil daripada $2");

  // 11. Angka 0 tunggal (termasuk "0", "(0)", "'0'", "0.", "0,", "0 epal", "5 + 0 = 5", "SP 1.2.0")
  //     TIDAK mengubah nombor berbilang digit (10, 20, 100), masa (:05), atau pecahan/perpuluhan lain
  text = text.replace(
    /(?<!\d)(?<!\d\.)(?<!\d,)(?<!:)(?<!\/)0(?=[A-Za-z])/g,
    "sifar "
  );
  text = text.replace(
    /(?<!\d)(?<!\d\.)(?<!\d,)(?<!:)(?<!\/)0(?!\d)(?!\.\d)(?!,\d)(?!\/\d)/g,
    "sifar"
  );

  // 12. Bersihkan simbol pelik & normalkan jarak
  text = text
    .replace(/[^\p{L}\p{N}\s.,?!:;'"()-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  return maxLength > 0 ? text.slice(0, maxLength) : text;
}
