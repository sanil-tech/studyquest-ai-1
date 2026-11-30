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
 * Resolves the most pedagogically accurate widget type for a specific subtopic / SP.
 * Subtopic & SP keywords take priority over broad topic defaults so every subtopic
 * gets an authentic interactive widget (just like Pustaka KSSR).
 */
export function resolveWidgetType(
  subject = "Matematik",
  grade = "Tahun 1",
  topic = "",
  subtopic = "",
  spCode = "",
  spDescription = ""
) {
  const subj = String(subject || "").toLowerCase();
  const focus = `${subtopic} ${spDescription} ${topic}`.toLowerCase();

  if (subj.includes("bahasa melayu") || subj.includes("english") || subj.includes("bahasa inggeris")) {
    if (/(kosa kata|antonim|sinonim|padan|peribahasa|simpulan bahasa)/i.test(focus)) {
      return "matching_cards";
    }
    if (/(golongan kata|kata nama|kata kerja|kata adjektif|klasifikasi|kumpul)/i.test(focus)) {
      return "drag_and_drop";
    }
    return "sentence_builder";
  }

  if (subj.includes("sains")) {
    if (/(kumpul|kelaskan|ciri|hidup|bukan hidup|magnet|tenggelam|timbul|asid|alkali)/i.test(focus)) {
      return "drag_and_drop";
    }
    return "matching_cards";
  }

  if (subj.includes("matematik")) {
    // 1. Pecahan
    if (/(pecahan|perdua|perempat|setengah|suku|tiga suku|wajar|tak wajar)/i.test(focus)) {
      return "fraction_slicer";
    }
    // 2. Banding kuantiti / lebih banyak / kurang / tertib
    if (/(banyak atau sedikit|banding|lebih banyak|lebih sedikit|lebih besar|lebih kecil|sama banyak|kuantiti secara intuitif)/i.test(focus)) {
      return "number_scale";
    }
    // 3. Nilai tempat, nilai digit, cerakin, komposisi puluh & sa (Tahun 1-3)
    if (/(nilai tempat|nilai digit|puluh dan sa|cerakin|kombinasi nombor|kenali nombor|tulis nombor|membilang)/i.test(focus)) {
      const ageTier = resolveAgeTier(grade);
      return ageTier === "secondary" ? "matching_cards" : "base_ten_blocks";
    }
    // 4. Bundar / Pengelasan / Bentuk / Sukatan / Wang
    if (/(bundar|bentuk 3d|bentuk 2d|kubus|kuboid|silinder|kon|sfera|piramid|panjang|jisim|isi padu|berat|ringan|syiling|wang kertas|sumber wang|simpanan)/i.test(focus)) {
      return "drag_and_drop";
    }
    // 5. Data / Piktograf / Penyelesaian masalah / Wang harian
    if (/(piktograf|gundal|data|selesaikan masalah|reka cerita|belanja|tukar wang)/i.test(focus)) {
      return "quiz_wheel";
    }
    // 6. Tambah, Tolak, Darab, Bahagi, Masa, Pola nombor
    if (/(tambah|tolak|darab|bahagi|masa|waktu|jam|hari|bulan|pola|anggaran|turutan|susun)/i.test(focus)) {
      return "matching_cards";
    }
  }

  const pedagogyCtx = getPedagogyContext(subject, grade, topic || spDescription);
  const mapped = pedagogyCtx?.default_widget_type;
  if (mapped && SUPPORTED_WIDGETS.includes(mapped)) {
    return mapped;
  }

  const subjectDefaults = {
    Matematik: "matching_cards",
    Sains: "drag_and_drop",
    "Bahasa Melayu": "sentence_builder",
    English: "sentence_builder"
  };

  return subjectDefaults[subject] || "drag_and_drop";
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
  const widgetType = resolveWidgetType(subject, grade, topic, subtopic, sp_code, sp_description);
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
