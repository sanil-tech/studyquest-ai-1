// src/services/lessonShellBuilder.js
// Phase 1 of the Hybrid Pipeline: Deterministic Shell Assembly
// Zero AI calls. System-owned 8-block KSSR/KSSM lesson structure aligned with Pustaka KSSR standard.

import { getPedagogyContext } from "./aiContentEngine.js";

/**
 * Resolves 3-tier age profile matching ageTierConfig.js.
 * @param {string} grade
 * @returns {"early_primary" | "upper_primary" | "secondary"}
 */
export function resolveAgeTier(grade = "Tahun 1") {
  const g = String(grade || "Tahun 1").toLowerCase().trim();
  if (g.includes("tingkatan") || g.includes("form")) {
    return "secondary";
  }
  const numMatch = g.match(/\d+/);
  const yearNum = numMatch ? parseInt(numMatch[0], 10) : 1;
  if (yearNum <= 2) return "early_primary";
  return "upper_primary";
}

/**
 * Resolves JUNIOR vs SENIOR mode from grade string.
 * Tahun 1-3 → JUNIOR | Tahun 4-6 & Tingkatan 1-5 → SENIOR
 * @param {string} grade
 * @returns {"JUNIOR" | "SENIOR"}
 */
function resolveMode(grade = "Tahun 1") {
  const g = String(grade || "Tahun 1").toLowerCase().trim();
  if (g.includes("tingkatan") || g.includes("form")) return "SENIOR";
  const numMatch = g.match(/\d+/);
  const yearNum = numMatch ? parseInt(numMatch[0], 10) : 1;
  return yearNum >= 4 ? "SENIOR" : "JUNIOR";
}

/**
 * Resolves mascot identity based on mode.
 * JUNIOR → Suku Penyu | SENIOR → Ejen Suku
 * @param {"JUNIOR" | "SENIOR"} mode
 * @returns {string}
 */
function resolveMascot(mode) {
  return mode === "SENIOR" ? "Ejen Suku" : "Suku Penyu";
}

/**
 * WIDGET SEED DATA SCHEMAS
 * Exact prop shapes consumed by each implemented React widget in src/components/widgets/.
 */
export const WIDGET_SEED_SCHEMAS = {
  base_ten_blocks: {
    target_number: "integer (11-99 untuk Tahun 1, atau 100-999 untuk Tahun 2-3)",
    hint: "string — petunjuk ringkas Bahasa Melayu untuk murid membina Puluh dan Sa"
  },
  number_scale: {
    left_val: "integer (contoh: 8)",
    right_val: "integer (contoh: 5)",
    correct_relation: "LESS_THAN | GREATER_THAN | EQUAL"
  },
  fraction_slicer: {
    target_fraction: "string — salah satu daripada '1/2', '1/4', '2/4', '3/4'",
    shape_type: "circle | rectangle"
  },
  sentence_builder: {
    target_sentence: "string — ayat lengkap yang betul untuk disusun murid",
    word_bank: ["array perkataan termasuk 1-2 perkataan pengganggu"]
  },
  drag_and_drop: {
    items: [
      { id: "1", label: "Label item sebenar", category: "kod_kategori_a" },
      { id: "2", label: "Label item sebenar", category: "kod_kategori_b" }
    ],
    targets: [
      { category: "kod_kategori_a", title: "Tajuk Kumpulan A" },
      { category: "kod_kategori_b", title: "Tajuk Kumpulan B" }
    ]
  },
  matching_cards: {
    pairs: [
      { left: "Soalan / Istilah / Operasi 1", right: "Jawapan / Maksud Tepat 1" },
      { left: "Soalan / Istilah / Operasi 2", right: "Jawapan / Maksud Tepat 2" },
      { left: "Soalan / Istilah / Operasi 3", right: "Jawapan / Maksud Tepat 3" },
      { left: "Soalan / Istilah / Operasi 4", right: "Jawapan / Maksud Tepat 4" }
    ]
  },
  quiz_wheel: {
    questions: [
      {
        question: "Soalan cabaran pantas 1 berkaitan subtopik",
        options: ["Pilihan 1", "Pilihan 2", "Pilihan 3"],
        correct_index: 0,
        explanation: "Penerangan ringkas mengapa jawapan ini betul"
      }
    ]
  }
};

/**
 * List of widget types that have real, implemented React components.
 */
export const SUPPORTED_WIDGETS = [
  "base_ten_blocks",
  "number_scale",
  "fraction_slicer",
  "sentence_builder",
  "drag_and_drop",
  "matching_cards",
  "quiz_wheel"
];

/**
 * Resolves the most pedagogically accurate widget type AND conceptual practice focus
 * for a specific subtopic / SP. Subtopic & SP concepts take priority over broad
 * topic defaults so every subtopic gets an exercise aligned with its exact concept.
 */
export function resolvePracticeBlueprint(
  subject = "Matematik",
  grade = "Tahun 1",
  topic = "",
  subtopic = "",
  spCode = "",
  spDescription = ""
) {
  const subj = String(subject || "").toLowerCase();
  const focus = `${subtopic} ${spDescription} ${topic}`.toLowerCase();
  const subLower = String(subtopic || "").toLowerCase();
  const ageTier = resolveAgeTier(grade);

  if (subj.includes("bahasa melayu") || subj.includes("english") || subj.includes("bahasa inggeris")) {
    if (/(kosa kata|antonim|sinonim|padan|peribahasa|simpulan bahasa)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan perkataan atau frasa dengan maksud, sinonim atau antonim yang tepat.",
        defaultInstruction: "Ketik satu kad di sebelah kiri, kemudian ketik pasangannya di sebelah kanan."
      };
    }
    if (/(golongan kata|kata nama|kata kerja|kata adjektif|klasifikasi|kumpul)/i.test(focus)) {
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Isih perkataan ke dalam kumpulan golongan kata yang betul.",
        defaultInstruction: "Ketik atau seret setiap kad perkataan ke dalam kumpulan yang betul."
      };
    }
    return {
      widgetType: "sentence_builder",
      conceptFocus: "Susun perkataan daripada bank kata untuk membina satu ayat lengkap yang gramatis.",
      defaultInstruction: "Ketik perkataan mengikut susunan yang betul untuk membina ayat lengkap."
    };
  }

  if (subj.includes("sains")) {
    if (/(kumpul|kelaskan|ciri|hidup|bukan hidup|magnet|tenggelam|timbul|asid|alkali)/i.test(focus)) {
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Kelaskan objek atau organisma mengikut ciri sains yang dipelajari.",
        defaultInstruction: "Ketik atau seret setiap kad ke dalam kumpulan pengelasan yang betul."
      };
    }
    return {
      widgetType: "matching_cards",
      conceptFocus: "Padankan organ, bahagian atau istilah sains dengan fungsi yang betul.",
      defaultInstruction: "Ketik satu kad di sebelah kiri, kemudian ketik pasangannya di sebelah kanan."
    };
  }

  if (subj.includes("matematik")) {
    // 1. MASA DAN WAKTU (disemak SEBELUM Pecahan supaya "setengah jam / suku jam" tidak jadi Pemotong Pecahan!)
    if (/(masa|waktu|\bjam\b|\bhari\b|minggu|bulan)/i.test(focus) && !/pecahan/i.test(focus)) {
      if (/(selesaikan|menyelesaikan masalah|penyelesaian masalah)/i.test(focus)) {
        return {
          widgetType: "quiz_wheel",
          conceptFocus: "Bina 4 soalan cabaran penyelesaian masalah harian melibatkan masa dan waktu.",
          defaultInstruction: "Putar roda cabaran di bawah, kemudian jawab semua soalan tentang masa dan waktu!"
        };
      }
      if (/(kenali waktu|pagi|tengah hari|petang|malam)/i.test(focus) && !/jarum|muka jam/i.test(focus)) {
        return {
          widgetType: "drag_and_drop",
          conceptFocus: "Isih aktiviti rutin harian murid ke dalam kumpulan waktu yang sesuai (contoh: Pagi vs Malam atau Pagi vs Petang).",
          defaultInstruction: "Ketik atau seret setiap aktiviti harian ke dalam kumpulan waktu yang betul."
        };
      }
      if (/(jarum|muka jam|setengah jam|suku jam|sebut dan tulis waktu)/i.test(focus)) {
        return {
          widgetType: "matching_cards",
          conceptFocus: "Padankan kedudukan jarum jam atau waktu pada muka jam dengan sebutannya yang betul (contoh: 'Jarum pendek di 3, jarum panjang di 12' ↔ 'Pukul 3:00', 'Jarum minit di angka 6' ↔ 'Setengah jam').",
          defaultInstruction: "Padankan kedudukan jarum jam dengan bacaan waktu yang tepat."
        };
      }
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan urutan hari/bulan atau penukaran unit masa yang betul (contoh: 'Selepas Isnin' ↔ 'Selasa', '1 hari' ↔ '24 jam').",
        defaultInstruction: "Padankan kad urutan atau penukaran unit masa di sebelah kiri dengan pasangannya di kanan."
      };
    }

    // 2. PANJANG, JISIM & ISI PADU CECAIR (disemak SEBELUM Pecahan supaya "setengah/suku" cecair tidak jadi piza!)
    if (/(panjang|tinggi|rendah|jauh|dekat|jisim|berat|ringan|isi padu|cecair|penuh|sukat|timbang|ukur)/i.test(focus)) {
      if (/(selesaikan|menyelesaikan masalah|penyelesaian masalah)/i.test(focus)) {
        return {
          widgetType: "quiz_wheel",
          conceptFocus: "Bina 4 soalan cabaran penyelesaian masalah melibatkan ukuran panjang, jisim atau isi padu cecair.",
          defaultInstruction: "Putar roda cabaran di bawah untuk menyelesaikan soalan ukuran dan sukatan!"
        };
      }
      if (/(ukur|timbang|sukat|unit bukan piawai|banding)/i.test(focus)) {
        return {
          widgetType: "number_scale",
          conceptFocus: "Bandingkan dua ukuran/timbangan/sukatan unit bukan piawai pada neraca (contoh: 6 klip kertas berbanding 3 klip kertas).",
          defaultInstruction: "Lihat nilai sukatan pada neraca, kemudian pilih Lebih Banyak (>), Sama Banyak (=), atau Lebih Sedikit (<)."
        };
      }
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Isih objek atau bekas ke dalam kumpulan ukuran/jisim/isi padu yang betul (contoh: Penuh vs Kosong, Berat vs Ringan, atau Panjang vs Pendek).",
        defaultInstruction: "Ketik atau seret setiap objek ke dalam kumpulan ukuran yang betul."
      };
    }

    // 3. PECAHAN, PERPULUHAN & PERATUS
    if (/(pecahan|perdua|perempat|setengah|\bsuku\b|tiga suku|perpuluhan|peratus)/i.test(focus)) {
      if (ageTier === "early_primary" && !/(tak wajar|nombor bercampur|perpuluhan|peratus|juta)/i.test(focus)) {
        return {
          widgetType: "fraction_slicer",
          conceptFocus: "Tetapkan satu pecahan sasaran yang tepat ('1/2', '1/4', '2/4', atau '3/4') dan shape_type ('circle' atau 'rectangle') untuk dilorekkan oleh murid.",
          defaultInstruction: "Ketik bahagian bentuk di bawah untuk melorek pecahan yang diminta."
        };
      }
      if (/(tak wajar|nombor bercampur)/i.test(focus)) {
        return {
          widgetType: "drag_and_drop",
          conceptFocus: "Isih nombor pecahan ke dalam kumpulan 'Pecahan Wajar', 'Pecahan Tak Wajar' atau 'Nombor Bercampur'.",
          defaultInstruction: "Ketik atau seret setiap pecahan ke dalam kumpulan jenis pecahan yang betul."
        };
      }
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan pecahan, perpuluhan atau peratus dengan nilai setara atau sebutannya yang tepat.",
        defaultInstruction: "Padankan kad nilai pecahan atau perpuluhan di sebelah kiri dengan nilai setaranya di kanan."
      };
    }

    // 4. DATA & PIKTOGRAF
    if (/(piktograf|gundal|kumpul data|pengurusan data)/i.test(focus)) {
      if (/(kumpul data|gundal)/i.test(focus) && !/selesaikan|piktograf/i.test(subLower)) {
        return {
          widgetType: "matching_cards",
          conceptFocus: "Padankan catatan gundal atau kumpulan data dengan jumlah bilangannya yang tepat (contoh: '4 palang tegak + 1 palang melintang' ↔ '5').",
          defaultInstruction: "Padankan catatan gundal atau data dengan bilangan jumlah yang betul."
        };
      }
      return {
        widgetType: "quiz_wheel",
        conceptFocus: "Bina 4 soalan cabaran pantas membaca, mengira dan mentafsir data piktograf atau gundal.",
        defaultInstruction: "Putar roda cabaran di bawah, kemudian jawab semua soalan berdasarkan data dan piktograf!"
      };
    }

    // 5. BENTUK 3D & 2D
    if (/(bentuk 3d|bentuk 2d|kubus|kuboid|silinder|\bkon\b|piramid|sfera|segi empat|segi tiga|bulatan|buat corak|bina model)/i.test(focus)) {
      if (/(selesaikan|menyelesaikan masalah|penyelesaian masalah)/i.test(focus)) {
        return {
          widgetType: "quiz_wheel",
          conceptFocus: "Bina 4 soalan cabaran mengenal pasti ciri atau menyelesaikan masalah melibatkan bentuk 3D dan 2D.",
          defaultInstruction: "Putar roda cabaran di bawah untuk menjawab soalan tentang bentuk 3D dan 2D!"
        };
      }
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Isih bentuk atau objek harian mengikut kumpulannya (contoh: Bentuk 3D vs Bentuk 2D, atau Permukaan Rata vs Permukaan Melengkung).",
        defaultInstruction: "Ketik atau seret setiap bentuk atau objek ke dalam kumpulan yang betul."
      };
    }

    // 6. WANG
    if (/(wang|syiling|ringgit|\bsen\b|belanja|simpanan|sumber wang)/i.test(focus)) {
      if (/(tukar wang|selesaikan|menyelesaikan masalah|penyelesaian masalah)/i.test(focus)) {
        return {
          widgetType: "quiz_wheel",
          conceptFocus: "Bina 4 soalan cabaran mengira jumlah, menukar wang sama nilai atau menyelesaikan masalah wang.",
          defaultInstruction: "Putar roda cabaran di bawah dan selesaikan setiap soalan tentang wang!"
        };
      }
      if (/(kenali wang|dapat wang|catat wang|sumber wang|simpanan)/i.test(focus)) {
        return {
          widgetType: "drag_and_drop",
          conceptFocus: "Isih duit syiling dan wang kertas ke dalam tabung yang betul (atau isih Sumber Wang vs Simpanan/Perbelanjaan).",
          defaultInstruction: "Ketik atau seret setiap kad wang ke dalam kumpulan yang betul."
        };
      }
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan gabungan duit syiling/wang kertas atau operasi wang dengan jumlah nilai yang betul.",
        defaultInstruction: "Padankan kad wang atau operasi wang di sebelah kiri dengan nilainya yang tepat di kanan."
      };
    }

    // 7. KONSEP SIFAR (0)
    if (/(kenali sifar|konsep sifar|tiada objek)/i.test(focus)) {
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Isih kad situasi bekas/objek ke dalam dua kumpulan: 'Sifar (0) — Tiada Objek' dan 'Ada Objek (Bukan Sifar)'.",
        defaultInstruction: "Ketik atau seret setiap kad situasi ke dalam kumpulan 'Sifar (0)' atau 'Ada Objek'."
      };
    }

    // 8. MENULIS NOMBOR (ANGKA & PERKATAAN) — contoh: SP 1.3.1 Tulis 0 hingga 10, Tulis 11 hingga 20
    if (/(tulis\s*0|tulis\s*11|menulis nombor|angka dan perkataan)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: /(11 hingga 20|11-20)/i.test(focus)
          ? "Padankan angka 11 hingga 20 dengan ejaan perkataan Bahasa Melayunya yang tepat (contoh: '12' ↔ 'dua belas', '15' ↔ 'lima belas', '18' ↔ 'lapan belas', '20' ↔ 'dua puluh')."
          : "Padankan angka 0 hingga 10 dengan ejaan perkataan Bahasa Melayunya yang tepat (contoh: '0' ↔ 'sifar', '4' ↔ 'empat', '7' ↔ 'tujuh', '10' ↔ 'sepuluh').",
        defaultInstruction: "Padankan kad angka di sebelah kiri dengan ejaan perkataan nombor yang betul di kanan."
      };
    }

    // 9. KENALI 1 HINGGA 10 (Membilang objek & nilai 1-10)
    if (/(kenali 1 hingga 10|menamai nombor hingga 10)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan kumpulan objek 1 hingga 10 dengan angka dan perkataannya (contoh: '5 biji epal' ↔ '5 (lima)', '8 biji guli' ↔ '8 (lapan)').",
        defaultInstruction: "Padankan bilangan objek di sebelah kiri dengan nombor yang tepat di sebelah kanan."
      };
    }

    // 10. KOMBINASI NOMBOR
    if (/(kombinasi nombor|kombinasi dua nombor)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan kombinasi dua nombor dengan nombor jumlah yang dibentuknya (contoh: '3 dan 4' ↔ '7', '5 dan 5' ↔ '10', '2 dan 6' ↔ '8', '0 dan 9' ↔ '9').",
        defaultInstruction: "Padankan gabungan dua nombor di sebelah kiri dengan jumlah yang betul di sebelah kanan."
      };
    }

    // 11. SUSUNAN NOMBOR & POLA NOMBOR
    if (/(susunan nombor|rangkaian nombor|tertib menaik|tertib menurun|pola nombor|turutan)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan rangkaian tertib menaik/menurun atau pola nombor dengan nombor yang hilang (contoh: '11, 12, ___, 14' ↔ '13', '20, 18, ___, 14' ↔ '16').",
        defaultInstruction: "Padankan setiap rangkaian atau pola nombor di kiri dengan nombor pelengkap di kanan."
      };
    }

    // 12. BANDING KUANTITI / LEBIH ATAU KURANG
    if (/(banyak atau sedikit|lebih atau kurang|lebih banyak|lebih sedikit|lebih daripada|kurang daripada|lebih besar|lebih kecil|sama banyak|kuantiti secara intuitif)/i.test(focus)) {
      return {
        widgetType: "number_scale",
        conceptFocus: "Bandingkan dua bilangan nombor atau kuantiti pada neraca timbangan (left_val, right_val, correct_relation).",
        defaultInstruction: "Lihat neraca timbangan nombor di bawah, kemudian pilih Lebih Banyak (>), Sama Banyak (=), atau Lebih Sedikit (<)."
      };
    }

    // 13. BUNDAR NOMBOR
    if (/(bundar|puluh terdekat)/i.test(focus)) {
      return {
        widgetType: "drag_and_drop",
        conceptFocus: "Isih nombor dua digit ke dalam dua bakul puluh terdekat (contoh: 'Bundar kepada 20' vs 'Bundar kepada 30').",
        defaultInstruction: "Ketik atau seret setiap nombor ke dalam kumpulan puluh terdekat yang betul."
      };
    }

    // 14. ANGGARAN
    if (/(anggaran)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: "Padankan bilangan objek rujukan dengan anggaran kuantiti yang paling munasabah.",
        defaultInstruction: "Padankan bekas atau situasi di kiri dengan anggaran kuantiti yang munasabah di kanan."
      };
    }

    // 15. NILAI TEMPAT PULUH & SA / MEMBENTUK KUMPULAN 10 (11-20 & 21-100)
    if (
      /(nilai tempat|nilai digit|puluh dan sa|cerakin|11 hingga 20|21 hingga 100|kumpulan 10)/i.test(focus) &&
      ageTier !== "secondary" &&
      !/(1000|10,000|100,000|1,000,000|juta)/i.test(focus)
    ) {
      const isTeenRange = /11 hingga 20|kumpulan 10/i.test(focus);
      return {
        widgetType: "base_ten_blocks",
        conceptFocus: isTeenRange
          ? "Pilih satu nombor sasaran antara 11 hingga 19 (1 Puluh dan Sa) supaya murid membinanya dengan rod Puluh (10) dan kubus Sa (1)."
          : "Pilih satu nombor sasaran dua digit antara 21 hingga 99 supaya murid membinanya menggunakan rod Puluh (10) dan kubus Sa (1).",
        defaultInstruction: "Tekan butang + atau - pada Rumah Puluh dan Rumah Sa untuk membina nombor yang diminta."
      };
    }

    // 16. PENYELESAIAN MASALAH / REKA CERITA
    if (/(reka cerita|selesaikan|menyelesaikan masalah|penyelesaian masalah)/i.test(focus)) {
      return {
        widgetType: "quiz_wheel",
        conceptFocus: `Bina 4 soalan cabaran pantas menyelesaikan masalah harian khusus untuk subtopik '${subtopic || topic}'.`,
        defaultInstruction: "Putar roda cabaran di bawah, kemudian pilih jawapan yang paling tepat!"
      };
    }

    // 17. OPERASI ASAS & NOMBOR BESAR (Tambah, Tolak, Darab, Bahagi, Tahun 2-6)
    if (/(tambah|tolak|darab|bahagi|berulang|berturut|operasi asas|1000|10,000|100,000|1,000,000)/i.test(focus)) {
      return {
        widgetType: "matching_cards",
        conceptFocus: `Padankan soalan, ayat matematik atau nilai nombor berkaitan '${subtopic || topic}' dengan jawapan yang tepat.`,
        defaultInstruction: "Ketik satu kad di sebelah kiri, kemudian ketik jawapannya yang tepat di sebelah kanan."
      };
    }

    // Fallback selamat untuk Matematik (sentiasa guna widget interaktif yang disokong penuh)
    return {
      widgetType: "matching_cards",
      conceptFocus: `Padankan konsep atau contoh berkaitan '${subtopic || topic}' dengan jawapan yang tepat.`,
      defaultInstruction: "Ketik satu kad di sebelah kiri, kemudian ketik pasangannya di sebelah kanan."
    };
  }

  const pedagogyCtx = getPedagogyContext(subject, grade, topic || spDescription);
  const mapped = pedagogyCtx?.default_widget_type;
  if (mapped && SUPPORTED_WIDGETS.includes(mapped)) {
    return {
      widgetType: mapped,
      conceptFocus: pedagogyCtx?.suggested_activity || `Latihan interaktif bagi ${subtopic || topic}.`,
      defaultInstruction: "Lengkapkan aktiviti interaktif di bawah."
    };
  }

  const subjectDefaults = {
    Matematik: "matching_cards",
    Sains: "drag_and_drop",
    "Bahasa Melayu": "sentence_builder",
    English: "sentence_builder"
  };

  return {
    widgetType: subjectDefaults[subject] || "drag_and_drop",
    conceptFocus: `Latihan interaktif mengikut konsep ${subtopic || topic}.`,
    defaultInstruction: "Lengkapkan aktiviti interaktif di bawah."
  };
}

export function resolveWidgetType(
  subject = "Matematik",
  grade = "Tahun 1",
  topic = "",
  subtopic = "",
  spCode = "",
  spDescription = ""
) {
  return resolvePracticeBlueprint(subject, grade, topic, subtopic, spCode, spDescription).widgetType;
}

/**
 * XP and coin reward schedule per block.
 * Deterministic — never AI-generated.
 */
const REWARD_SCHEDULE = [
  { xp: 10, coins: 0 },   // Block 1: STORY_HOOK
  { xp: 0, coins: 0 },    // Block 2: LEARNING_OBJECTIVE
  { xp: 15, coins: 0 },   // Block 3: CONCEPT_CPA
  { xp: 0, coins: 0 },    // Block 4: WORKED_EXAMPLE
  { xp: 25, coins: 10 },  // Block 5: INTERACTIVE_PRACTICE
  { xp: 50, coins: 15 },  // Block 6: KNOWLEDGE_CHECK
  { xp: 0, coins: 0 },    // Block 7: KEY_TAKEAWAY
  { xp: 0, coins: 0 }     // Block 8: MISSION_COMPLETE (totals filled at build time)
];

/**
 * The 8 block types in their fixed, deterministic order.
 */
const BLOCK_TYPES = [
  "STORY_HOOK",
  "LEARNING_OBJECTIVE",
  "CONCEPT_CPA",
  "WORKED_EXAMPLE",
  "INTERACTIVE_PRACTICE",
  "KNOWLEDGE_CHECK",
  "KEY_TAKEAWAY",
  "MISSION_COMPLETE"
];

/**
 * Builds a complete, empty 8-block lesson shell aligned with Pustaka KSSR standard.
 */
export function buildLessonShell({
  subject = "Matematik",
  grade = "Tahun 1",
  sk_code = "1.1",
  sk_title = "",
  sp_code = "1.1.1",
  sp_description = "",
  topic = "",
  subtopic = "",
  target_tp = "TP3"
}) {
  const mode = resolveMode(grade);
  const ageTier = resolveAgeTier(grade);
  const mascot = resolveMascot(mode);
  const practiceBlueprint = resolvePracticeBlueprint(
    subject,
    grade,
    topic,
    subtopic,
    sp_code,
    sp_description
  );
  const widgetType = practiceBlueprint.widgetType;
  const pedagogyCtx = getPedagogyContext(subject, grade, topic || sp_description);

  const totalXp = REWARD_SCHEDULE.reduce((sum, r) => sum + r.xp, 0);
  const totalCoins = REWARD_SCHEDULE.reduce((sum, r) => sum + r.coins, 0);

  const slugSub = String(subtopic || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 24);
  const lessonId = `lesson_${sp_code.replace(/\./g, "_")}${slugSub ? `_${slugSub}` : ""}_${Date.now()}`;
  const bankId = `ai-${String(subject).toLowerCase().slice(0, 3)}-${sp_code.replace(/\./g, "")}${slugSub ? `-${slugSub}` : ""}`;

  const shell = {
    version: "2.0",
    schema_version: "2.0",
    curriculum: String(grade).startsWith("Tingkatan") ? "KSSM" : "KSSR Semakan",
    lesson_id: lessonId,
    metadata: {
      subject,
      grade,
      age_tier: ageTier,
      sk_code,
      sk_title: sk_title || "",
      sp_code,
      sp_title: sp_description || topic,
      sp_description: sp_description || topic,
      topic: topic || sp_description,
      subtopic: subtopic || sk_title || topic,
      target_tp,
      tp_level: target_tp,
      mode,
      mascot,
      widget_type: widgetType,
      recommended_widget: widgetType,
      practice_focus_hint: practiceBlueprint.conceptFocus,
      practice_default_instruction: practiceBlueprint.defaultInstruction,
      estimated_duration_minutes: ageTier === "early_primary" ? 15 : ageTier === "upper_primary" ? 20 : 25,
      pedagogy_context: pedagogyCtx
        ? {
            teaching_strategy: Array.isArray(pedagogyCtx.teaching_strategy)
              ? pedagogyCtx.teaching_strategy
              : [pedagogyCtx.teaching_strategy].filter(Boolean),
            real_world_context: Array.isArray(pedagogyCtx.real_world_context)
              ? pedagogyCtx.real_world_context
              : [pedagogyCtx.real_world_context].filter(Boolean),
            visual_method: Array.isArray(pedagogyCtx.visual_method)
              ? pedagogyCtx.visual_method
              : [pedagogyCtx.visual_method].filter(Boolean),
            common_misconception: pedagogyCtx.common_misconception || "",
            suggested_activity: pedagogyCtx.suggested_activity || ""
          }
        : null
    },
    blocks: BLOCK_TYPES.map((blockType, index) => {
      const reward = REWARD_SCHEDULE[index];
      const blockNumber = index + 1;

      const block = {
        block_number: blockNumber,
        block_order: blockNumber,
        block_type: blockType,
        status: "filled",
        xp_reward: reward.xp,
        coin_reward: reward.coins,
        content: {}
      };

      switch (blockType) {
        case "STORY_HOOK":
          block.title = "Kisah Permulaan";
          block.content = {
            story_text: "",
            help_continuation: "",
            mascot_dialogue: "",
            tts_script: "",
            image_url: "",
            subject,
            grade,
            topic: topic || sp_description
          };
          break;

        case "LEARNING_OBJECTIVE":
          block.title = "Objektif Pembelajaran";
          block.content = {
            i_can_statement: "",
            tp_badge: target_tp,
            sp_code,
            sp_title: sp_description || topic
          };
          break;

        case "CONCEPT_CPA":
          block.title = "Nota Konsep (CPA)";
          block.content = {
            concrete: { title: "", explanation: "", visual: null },
            pictorial: { title: "", explanation: "", visual: null },
            abstract: { title: "", explanation: "", key_term: "", key_definition: "" }
          };
          break;

        case "WORKED_EXAMPLE":
          block.title = "Contoh Langkah demi Langkah";
          block.content = {
            problem_statement: "",
            visual: null,
            solution_steps: [],
            common_mistake: "",
            correct_reasoning: ""
          };
          break;

        case "INTERACTIVE_PRACTICE":
          block.title = "Latihan Interaktif";
          block.content = {
            widget_type: widgetType,
            instruction: "",
            seed_data: {}
          };
          break;

        case "KNOWLEDGE_CHECK":
          block.title = "Ujian Penguasaan PBD";
          block.content = {
            bank_id: bankId,
            quiz_round_size: 5,
            questions: []
          };
          break;

        case "KEY_TAKEAWAY":
          block.title = "Rumusan & Kad Imbas";
          block.content = {
            topic_title: subtopic || sp_description || topic,
            sp_code,
            poster: null,
            summary_points: [],
            memory_tip: "",
            flashcards: []
          };
          break;

        case "MISSION_COMPLETE":
          block.title = "Tamat Pelajaran";
          block.content = {
            celebration_message: "",
            badge_name: "",
            total_xp: totalXp,
            total_coins: totalCoins
          };
          break;

        default:
          break;
      }

      return block;
    })
  };

  return shell;
}

/**
 * Validates a completed lesson shell (after AI fill) against content constraints.
 */
export function validateLessonShell(shell) {
  const errors = [];
  const warnings = [];

  if (!shell || shell.version !== "2.0") {
    errors.push("Shell version mesti '2.0'");
    return { valid: false, errors, warnings };
  }

  if (!shell.metadata?.sp_code) {
    errors.push("Metadata SP code tidak wujud");
  }

  if (!Array.isArray(shell.blocks) || shell.blocks.length !== 8) {
    errors.push(`Shell mesti mempunyai tepat 8 blok. Ditemui: ${shell.blocks?.length}`);
    return { valid: false, errors, warnings };
  }

  shell.blocks.forEach((block, idx) => {
    const expectedType = BLOCK_TYPES[idx];
    if (block.block_type !== expectedType) {
      errors.push(`Blok ${idx + 1} mesti '${expectedType}', ditemui '${block.block_type}'`);
    }

    const c = block.content;
    if (!c || Object.keys(c).length === 0) {
      errors.push(`Blok ${idx + 1} (${expectedType}) tiada kandungan`);
      return;
    }

    switch (block.block_type) {
      case "STORY_HOOK":
        if (!c.story_text || c.story_text.length < 20) {
          errors.push("STORY_HOOK: story_text terlalu pendek atau kosong");
        }
        if (!c.mascot_dialogue) {
          errors.push("STORY_HOOK: mascot_dialogue kosong");
        }
        break;

      case "LEARNING_OBJECTIVE":
        if (!c.i_can_statement || c.i_can_statement.length < 10) {
          errors.push("LEARNING_OBJECTIVE: i_can_statement kosong atau terlalu pendek");
        }
        break;

      case "CONCEPT_CPA":
        ["concrete", "pictorial", "abstract"].forEach((phase) => {
          if (!c[phase]?.explanation || c[phase].explanation.length < 15) {
            errors.push(`CONCEPT_CPA: ${phase}.explanation kosong atau terlalu pendek`);
          }
        });
        break;

      case "WORKED_EXAMPLE":
        if (!c.problem_statement) {
          errors.push("WORKED_EXAMPLE: problem_statement kosong");
        }
        if (!Array.isArray(c.solution_steps) || c.solution_steps.length < 2) {
          errors.push("WORKED_EXAMPLE: solution_steps mesti ada sekurang-kurangnya 2 langkah");
        }
        break;

      case "INTERACTIVE_PRACTICE":
        if (!c.instruction) {
          errors.push("INTERACTIVE_PRACTICE: instruction kosong");
        }
        if (!c.seed_data || Object.keys(c.seed_data).length === 0) {
          warnings.push("INTERACTIVE_PRACTICE: seed_data kosong — widget mungkin gunakan default");
        }
        break;

      case "KNOWLEDGE_CHECK":
        if (!Array.isArray(c.questions) || c.questions.length < 3) {
          errors.push(`KNOWLEDGE_CHECK: Mesti ada sekurang-kurangnya 3 soalan (sasaran 10). Ditemui: ${c.questions?.length || 0}`);
        } else if (c.questions.length < 10) {
          warnings.push(`KNOWLEDGE_CHECK: Dijana ${c.questions.length} soalan (sasaran bank PBD penuh ialah 10 soalan).`);
        }
        c.questions?.forEach((q, qIdx) => {
          if (!q.stem) errors.push(`KNOWLEDGE_CHECK: Soalan ${qIdx + 1} tiada stem`);
          if (!Array.isArray(q.options) || q.options.length < 3) {
            errors.push(`KNOWLEDGE_CHECK: Soalan ${qIdx + 1} mesti ada 3-4 pilihan`);
          }
          if (q.correct_index === undefined || q.correct_index === null) {
            errors.push(`KNOWLEDGE_CHECK: Soalan ${qIdx + 1} tiada correct_index`);
          }
        });
        break;

      case "KEY_TAKEAWAY":
        if (!Array.isArray(c.summary_points) || c.summary_points.length < 3) {
          errors.push("KEY_TAKEAWAY: Mesti ada 3 summary_points");
        }
        if (!Array.isArray(c.flashcards) || c.flashcards.length < 2) {
          errors.push("KEY_TAKEAWAY: Mesti ada 2-3 flashcards");
        }
        if (!c.poster || !c.poster.posterTitle) {
          warnings.push("KEY_TAKEAWAY: poster rumusan tidak lengkap");
        }
        break;

      case "MISSION_COMPLETE":
        if (!c.celebration_message) {
          warnings.push("MISSION_COMPLETE: celebration_message kosong");
        }
        break;

      default:
        break;
    }
  });

  const BANNED_PATTERNS = [
    /Pilihan A \(Jawapan Tepat\)/i,
    /Pilihan B \(Kurang Tepat\)/i,
    /Pilihan C \(Salah\)/i,
    /Kategori \d/i,
    /Penerangan konsep asas/i,
    /Belajar tajuk ini/i,
    /\$\{.*?\}/
  ];

  const allText = JSON.stringify(shell.blocks);
  BANNED_PATTERNS.forEach((pattern) => {
    if (pattern.test(allText)) {
      errors.push(`Teks placeholder/generik dikesan: ${pattern.source}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Returns the widget seed data schema for a given widget type.
 */
export function getWidgetSeedSchema(widgetType) {
  return WIDGET_SEED_SCHEMAS[widgetType] || null;
}
