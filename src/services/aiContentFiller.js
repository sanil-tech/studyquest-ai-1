import { ZERO_CAPSTONE, ZERO_PRACTICE_R2, ZERO_FLASH_R2, ZERO_SUMMARY, ZERO_MISSION_QUESTION, ZERO_QUESTIONS_R2 } from "../../base44/shared/kenaliSifarLessonReview.mjs";
import { KENALI_SIFAR_TEROKA } from "../../base44/shared/kenaliSifarTerokaReview.mjs";
import { validateKenaliSifarDraft, validateKenaliSifarQuestionBank } from "../lib/kenaliSifarDraftValidation.js";
import { normalizeKenaliSifarPracticeSeed } from "../lib/kenaliSifarPublishedJourney.js";
// src/services/aiContentFiller.js
// Phase 2 of the Hybrid Pipeline: AI Content Fill (Diselaraskan dengan Standard Pustaka KSSR Rasmi)
// Menjana draf 8 blok lengkap: Kisah Harian Malaysia + Visual SVG MathVisualDiagram +
// Nota CPA (Konkrit-Bergambar-Abstrak) + Contoh Terbimbing + Latihan Interaktif tepat subtopik +
// Bank 10 Soalan PBD Bergambar + Poster Rumusan Bilik Darjah + 3 Kad Imbas Interaktif.

import { base44 } from "../api/base44Client.js";
import {
  buildLessonShell,
  validateLessonShell,
  getWidgetSeedSchema,
  resolveAgeTier
} from "./lessonShellBuilder.js";
import {
  extractStoryImagePromptSchema,
  compileImagePromptFromSchema
} from "../utils/storyImagePromptSchema.js";

import {
  getKenaliSifarStoryPrompt,
  isKenaliSifarStory,
  KENALI_SIFAR_STORY,
} from "../lib/kenaliSifarStory.js";

const ALLOWED_VISUAL_TYPES = new Set([
  "compare_groups",
  "place_value_blocks",
  "number_line_hill",
  "ten_frame_add",
  "vertical_subtraction",
  "fraction_visual",
  "money_visual",
  "analog_clock",
  "measure_visual",
  "shapes_visual",
  "pictograph_visual"
]);

const ALLOWED_MINI_ICONS = new Set([
  "rambutan",
  "apple",
  "ball_yellow",
  "ball_green",
  "duck",
  "chicken",
  "candy",
  "banana",
  "watermelon",
  "cat",
  "fish",
  "rabbit",
  "pencil_red",
  "pencil_blue",
  "marble_red",
  "marble_yellow",
  "marble_blue"
]);

const ALLOWED_MONEY_CODES = new Set([
  "5sen",
  "10sen",
  "20sen",
  "50sen",
  "RM1",
  "RM5",
  "RM10"
]);

const ALLOWED_SHAPES = new Set([
  "kubus",
  "kuboid",
  "silinder",
  "kon",
  "piramid",
  "sfera",
  "segi_empat_sama",
  "segi_empat_tepat",
  "segi_tiga",
  "bulatan"
]);

const ALLOWED_THEMES = new Set(["emerald", "sky", "amber", "coral", "teal", "plum"]);

function parseClampedInt(val, min, max, fallback) {
  if (val === null || val === undefined || val === "") return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

/**
 * Membersihkan & menormalkan objek `visual` agar 100% selamat dirender oleh MathVisualDiagram.jsx
 * (tiada rajah rosak, nilai luar julat, atau kod ikon tidak sah).
 */
export function sanitizeVisualObject(raw) {
  if (!raw || typeof raw !== "object" || !ALLOWED_VISUAL_TYPES.has(raw.type)) {
    return null;
  }

  const caption = typeof raw.caption === "string" ? raw.caption.trim() : "";

  switch (raw.type) {
    case "compare_groups": {
      const topCount = parseClampedInt(raw.topCount, 0, 10, 5);
      const hasBottom =
        (raw.bottomCount !== undefined && raw.bottomCount !== null && raw.bottomCount !== "") ||
        (typeof raw.bottomLabel === "string" && raw.bottomLabel.trim() !== "");
      const singleGroup = Boolean(raw.singleGroup) || !hasBottom;
      const bottomCount = singleGroup ? 0 : parseClampedInt(raw.bottomCount, 0, 10, 3);
      const topItem = ALLOWED_MINI_ICONS.has(raw.topItem) ? raw.topItem : "apple";
      const bottomItem = ALLOWED_MINI_ICONS.has(raw.bottomItem) ? raw.bottomItem : topItem;
      return {
        type: "compare_groups",
        topLabel: String(raw.topLabel || "Kumpulan A"),
        topCount,
        topItem,
        bottomLabel: singleGroup ? "" : String(raw.bottomLabel || "Kumpulan B"),
        bottomCount,
        bottomItem,
        singleGroup,
        showPairing: singleGroup ? false : raw.showPairing !== false,
        ...(caption ? { caption } : {})
      };
    }

    case "place_value_blocks": {
      const hasTens =
        raw.tens !== null &&
        raw.tens !== undefined &&
        raw.tens !== "" &&
        Number.isFinite(Number(raw.tens));
      const hasOnes =
        raw.ones !== null &&
        raw.ones !== undefined &&
        raw.ones !== "" &&
        Number.isFinite(Number(raw.ones));
      if (!hasTens && !hasOnes) return null;
      const tens = parseClampedInt(raw.tens, 0, 9, 0);
      const ones = parseClampedInt(raw.ones, 0, 9, 0);
      const highlight = ["tens", "ones", "none"].includes(raw.highlight) ? raw.highlight : "none";
      return {
        type: "place_value_blocks",
        tens,
        ones,
        highlight,
        showTotal: raw.showTotal !== false,
        ...(caption ? { caption } : {})
      };
    }

    case "number_line_hill": {
      const target = parseClampedInt(raw.target, 0, 99, 27);
      const rawStart = Number(raw.start);
      const start = Number.isFinite(rawStart)
        ? Math.floor(rawStart / 10) * 10
        : Math.floor(target / 10) * 10;
      return {
        type: "number_line_hill",
        start: Math.max(0, Math.min(90, start)),
        target,
        showArrow: raw.showArrow !== false,
        ...(caption ? { caption } : {})
      };
    }

    case "ten_frame_add": {
      const a = parseClampedInt(raw.a, 0, 10, 7);
      const b = parseClampedInt(raw.b, 0, 10, 5);
      return {
        type: "ten_frame_add",
        a,
        b,
        showAnswer: raw.showAnswer !== false,
        hideSecond: Boolean(raw.hideSecond),
        ...(caption ? { caption } : {})
      };
    }

    case "vertical_subtraction": {
      let top = parseClampedInt(raw.top, 0, 99, 45);
      let bottom = parseClampedInt(raw.bottom, 0, 99, 12);
      if (bottom > top) [top, bottom] = [bottom, top];
      return {
        type: "vertical_subtraction",
        top,
        bottom,
        showAnswer: Boolean(raw.showAnswer),
        ...(caption ? { caption } : {})
      };
    }

    case "fraction_visual": {
      const items = Array.isArray(raw.items)
        ? raw.items
            .slice(0, 4)
            .map((it) => {
              const denom = [2, 3, 4].includes(Number(it?.denominator)) ? Number(it.denominator) : 4;
              const numer = parseClampedInt(it?.numerator, 0, denom, 1);
              return {
                numerator: numer,
                denominator: denom,
                unequal: Boolean(it?.unequal),
                label: String(it?.label || `${numer}/${denom}`)
              };
            })
        : [];
      if (items.length === 0) return null;
      return {
        type: "fraction_visual",
        items,
        ...(caption ? { caption } : {})
      };
    }

    case "money_visual": {
      const items = Array.isArray(raw.items)
        ? raw.items.filter((code) => ALLOWED_MONEY_CODES.has(String(code))).slice(0, 8)
        : [];
      if (items.length === 0) return null;
      return {
        type: "money_visual",
        items,
        ...(caption ? { caption } : {})
      };
    }

    case "analog_clock": {
      const clocks = Array.isArray(raw.clocks) && raw.clocks.length > 0
        ? raw.clocks.slice(0, 3).map((c) => ({
            hour: parseClampedInt(c?.hour, 1, 12, 3),
            minute: [0, 15, 30, 45].includes(Number(c?.minute)) ? Number(c.minute) : 0,
            label: String(c?.label || "")
          }))
        : [
            {
              hour: parseClampedInt(raw.hour, 1, 12, 3),
              minute: [0, 15, 30, 45].includes(Number(raw.minute)) ? Number(raw.minute) : 0,
              label: String(raw.label || "")
            }
          ];
      return {
        type: "analog_clock",
        clocks,
        ...(caption ? { caption } : {})
      };
    }

    case "measure_visual": {
      const mode = ["length_clips", "balance_scale", "volume_cups"].includes(raw.mode)
        ? raw.mode
        : "length_clips";
      if (mode === "balance_scale") {
        return {
          type: "measure_visual",
          mode,
          leftLabel: String(raw.leftLabel || "Objek Berat"),
          rightLabel: String(raw.rightLabel || "Objek Ringan"),
          ...(caption ? { caption } : {})
        };
      }
      if (mode === "volume_cups") {
        return {
          type: "measure_visual",
          mode,
          bottles: parseClampedInt(raw.bottles, 1, 3, 1),
          cups: parseClampedInt(raw.cups, 0, 10, 5),
          ...(caption ? { caption } : {})
        };
      }
      return {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: String(raw.labelTop || "Pensel"),
        clipsTop: parseClampedInt(raw.clipsTop, 1, 9, 6),
        labelBottom: String(raw.labelBottom || "Pemadam"),
        clipsBottom: parseClampedInt(raw.clipsBottom, 0, 9, 0),
        ...(caption ? { caption } : {})
      };
    }

    case "shapes_visual": {
      const shapes = Array.isArray(raw.shapes)
        ? raw.shapes
            .filter((s) => ALLOWED_SHAPES.has(String(s?.shape)))
            .slice(0, 6)
            .map((s) => ({
              shape: String(s.shape),
              label: String(s.label || s.shape)
            }))
        : [];
      if (shapes.length === 0) return null;
      return {
        type: "shapes_visual",
        shapes,
        ...(caption ? { caption } : {})
      };
    }

    case "pictograph_visual": {
      const rows = Array.isArray(raw.rows)
        ? raw.rows.slice(0, 5).map((r) => ({
            label: String(r?.label || "Item"),
            count: parseClampedInt(r?.count, 0, 10, 3),
            icon: ALLOWED_MINI_ICONS.has(r?.icon) ? r.icon : "apple",
            hideCount: Boolean(r?.hideCount)
          }))
        : [];
      if (rows.length === 0) return null;
      return {
        type: "pictograph_visual",
        title: String(raw.title || "Piktograf"),
        rows,
        showTally: Boolean(raw.showTally),
        legend: String(raw.legend || "1 gambar mewakili 1 murid")
      };
    }

    default:
      return null;
  }
}

/**
 * Membersihkan emoji & simbol pelik daripada skrip suara cikgu (Gemini TTS Cikgu Aisyah / Hakim).
 */
function cleanSpeechText(str) {
  return String(str || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Rujukan katalog 11 gambarajah SVG MathVisualDiagram untuk Matematik.
 */
function buildMathVisualGuide() {
  return `
KATALOG GAMBARAJAH VISUAL SVG (WAJIB GUNA UNTUK MATEMATIK):
Setiap objek "visual" / "story_visual" / "heroVisual" MESTI memilih SATU daripada 11 jenis sah di bawah mengikut kesesuaian subtopik (jangan reka jenis baharu!):
1. "compare_groups": {"type":"compare_groups","topLabel":"Bakul Aina","topCount":8,"topItem":"rambutan","bottomLabel":"Bakul Adam","bottomCount":5,"bottomItem":"rambutan","showPairing":true,"caption":"..."}
   - topItem/bottomItem SAH SAHAJA: "rambutan","apple","ball_yellow","ball_green","duck","chicken","candy","banana","watermelon","cat","fish","rabbit","pencil_red","pencil_blue","marble_red","marble_yellow","marble_blue" (count 0-10; GUNA 0 jika kumpulan atau bakul itu kosong/sifar!)
2. "place_value_blocks": {"type":"place_value_blocks","tens":3,"ones":4,"highlight":"tens","showTotal":true,"caption":"34 = 3 Puluh (30) + 4 Sa (4)"}
   - tens: 0-9, ones: 0-9, highlight: "tens" | "ones" | "none"
3. "number_line_hill": {"type":"number_line_hill","start":20,"target":27,"showArrow":true,"caption":"..."}
   - start: gandaan 10 (0..90), target: nombor dalam julat start..start+10 (0..99)
4. "ten_frame_add": {"type":"ten_frame_add","a":8,"b":6,"showAnswer":true,"caption":"..."}
   - a: 0-10, b: 0-10 (terbaik untuk tambah fakta asas, tambah dengan sifar, kombinasi 10 & Rakan 10)
5. "vertical_subtraction": {"type":"vertical_subtraction","top":52,"bottom":17,"showAnswer":false,"caption":"..."}
   - top >= bottom (0..99), showAnswer: true untuk nota/poster, false untuk soalan kuiz!
6. "fraction_visual": {"type":"fraction_visual","items":[{"numerator":1,"denominator":2,"unequal":false,"label":"1/2 Setengah"}],"caption":"..."}
   - denominator: 2, 3, atau 4 (1 hingga 4 item)
7. "money_visual": {"type":"money_visual","items":["50sen","20sen","RM1"],"caption":"..."}
   - kod SAH SAHAJA: "5sen","10sen","20sen","50sen","RM1","RM5","RM10"
8. "analog_clock": {"type":"analog_clock","clocks":[{"hour":3,"minute":0,"label":"Pukul 3:00"}],"caption":"..."}
   - hour: 1-12, minute: 0, 15, 30, atau 45
9. "measure_visual":
   - panjang: {"type":"measure_visual","mode":"length_clips","labelTop":"Pensel","clipsTop":6,"labelBottom":"Pemadam","clipsBottom":3,"caption":"..."}
   - jisim: {"type":"measure_visual","mode":"balance_scale","leftLabel":"Tembikai","rightLabel":"Epal","caption":"Sebelah kiri lebih berat"}
   - isi padu: {"type":"measure_visual","mode":"volume_cups","bottles":1,"cups":5,"caption":"1 botol = 5 cawan"}
10. "shapes_visual": {"type":"shapes_visual","shapes":[{"shape":"kubus","label":"Kubus"},{"shape":"silinder","label":"Silinder"}],"caption":"..."}
    - shape SAH SAHAJA: "kubus","kuboid","silinder","kon","piramid","sfera","segi_empat_sama","segi_empat_tepat","segi_tiga","bulatan"
11. "pictograph_visual": {"type":"pictograph_visual","title":"Buah Kegemaran","rows":[{"label":"Epal","count":5,"icon":"apple","hideCount":false}],"showTally":false,"legend":"1 gambar mewakili 1 murid"}
    - count: 0-10

PERATURAN VISUAL:
- PENTING UNTUK KONSEP SIFAR / KOSONG (0): Jika teks atau kapsyen menyebut "0", "sifar", "kosong", atau "tiada", nilai count (seperti topCount, bottomCount, b, atau row.count) MESTI tepat 0 (bukan 1, bukan 3).
- JANGAN guna "shapes_visual" sebagai pemegang simbol operasi (+, -, =) atau nombor (contohnya jangan letak label "+" di bawah bentuk segi tiga). "shapes_visual" HANYA untuk subtopik Bentuk 3D & 2D; untuk soalan simbol operasi, guna "ten_frame_add" atau "visual": null.
- Untuk "compare_groups", tetapkan "showPairing": true HANYA apabila membandingkan lebih/kurang/beza. Jika mengumpul atau menambah dua kumpulan ("5 dan 2", "4 + 4"), tetapkan "showPairing": false supaya tidak muncul label "Baki".
- Untuk soalan kuiz, JANGAN bocorkan jawapan di dalam "caption" atau set showAnswer:false / hideCount:true apabila soalan meminta murid mengira sendiri!
- Untuk soalan kuiz yang guna 'vertical_subtraction', tanya pengiraan baki atau langkah kumpul semula (JANGAN tanya "Pilih bentuk lazim yang betul" jika rajah sudah memaparkan lajur Puluh dan Sa).
- Untuk soalan kuiz Tahun 1 yang guna 'compare_groups', JANGAN guna pilihan "Semua di atas" jika rajah hanya memaparkan satu pasangan nombor sahaja.
- Pastikan kuantiti, bilangan objek, label kumpulan ("topLabel"/"bottomLabel"), dan kapsyen dalam "visual" SEPADAN 100% dengan nombor/objek dalam teks cerita, nota, contoh, dan soalan.`;
}

const YEAR_ONE_TEACHER_CHECKS = `
SEMAKAN GURU MATEMATIK TAHUN 1 — WAJIB SEBELUM MEMULANGKAN JSON:
1. Rancang satu kemahiran bagi SP ini. Gunakan urutan objek sebenar → rajah yang sepadan → angka/simbol. Satu arahan atau satu idea setiap ayat. Jangan tambah operasi, istilah atau aras yang belum diajar hanya untuk memenuhi label TP.
2. Untuk setiap adegan, tetapkan fakta dahulu: watak/pemilik, kiri/kanan, nama objek, warna (jika dinyatakan), kuantiti dan bekas. Rujuk fakta yang sama dalam story_text, image_prompt_schema, visual, label, kapsyen, narasi dan penerangan jawapan yang merujuk adegan tersebut. Adegan baharu boleh menggunakan objek lain, tetapi semua bahagiannya mesti sepadan.
3. Bezakan bekas daripada isi: bekas kosong masih wujud tetapi mengandungi tepat 0 objek sasaran. Dalam image_prompt_schema, rekod objek sasaran dengan count: 0 dan nyatakan bekasnya; jangan gantikan objek dengan nama bekas. Jangan tambah objek sasaran sebagai hiasan, corak, bayang, pantulan atau objek di luar bekas. Tunjukkan objek secara berasingan dan tidak terlindung supaya boleh dikira.
4. Gunakan rajah MathVisualDiagram untuk maklumat yang menentukan jawapan: bilangan, kumpulan, nilai tempat, masa, pecahan atau warna. Gambar cerita hanya boleh menjadi rujukan bilangan jika ilustrasi khusus itu sudah disahkan untuk adegan tersebut; gambar katalog bukan bukti bilangan. Jika banner katalog tidak sepadan dengan fakta cerita, jangan arahkan murid mengira daripada banner; arahkan kepada rajah yang sepadan. Jika tiada jenis visual yang boleh menunjukkan fakta dengan tepat, guna visual: null dan jadikan soalan boleh dijawab daripada teks.
5. Jangan tukar nama ikon, objek, warna atau label di tengah penerangan. Petunjuk piktograf mesti menyebut unit sebenar, contohnya “1 gambar epal mewakili 1 biji epal” bagi rajah bilangan epal. Untuk jam analog, pada pukul 1:30 jarum minit di 6 dan jarum jam di antara 1 dan 2. Jika perbezaan warna penting, gunakan juga label atau kedudukan, bukan warna sahaja.
6. Bina soalan daripada kemahiran yang sudah diajar. Untuk setiap soalan, jawab sendiri daripada teks dan rajah, kemudian sahkan satu dan hanya satu daripada empat pilihan unik itu tepat; correct_index ialah integer 0–3 yang menunjuk pilihan itu. Agihkan correct_index secara seimbang merentasi 0, 1, 2 dan 3 (jangan kumpulkan jawapan betul pada indeks yang sama lebih dua kali berturut-turut). DILARANG mengulang templat ayat soalan yang sama dengan hanya menukar nama watak; pelbagaikan mengenal konsep, memadan simbol/rajah, membanding situasi harian dan membetulkan salah faham lazim. Penerangan (explanation) mestilah 1 ayat pendek membimbing yang lembut (8–12 patah perkataan, mesra murid 7 tahun), menggunakan objek dan kuantiti yang sama tanpa nada menghukum atau mendakwa skor peperiksaan TP. Jangan dedahkan jawapan melalui label, kapsyen, nombor, audio atau sorotan sebelum murid menjawab.
7. Had beban kognitif murid Tahun 1 (7 tahun): setiap penerangan kad CPA (concrete, pictorial, abstract) dan setiap langkah solution_steps mestilah maksimum 1–2 ayat pendek (8–12 patah perkataan seayat), satu tindakan setiap langkah. Untuk subtopik Matematik Tahun 1 umum (selain adegan tetap Kenali Sifar), wajib isi visual MathVisualDiagram yang sah pada concept_cpa.concrete.visual, concept_cpa.pictorial.visual dan worked_example.visual supaya murid tidak pernah melihat kad nota kosong tanpa rajah.
8. Buat semakan akhir: kira setiap kumpulan, baca teks dan kapsyen bersama, semak perkataan dalam narasi (tiada slanga Indonesia seperti kalian/banget/nggak/bisa/keranjang/apel/kelereng/toples/uang — wajib guna Bahasa Melayu Malaysia: kamu/adik, sangat, tidak, boleh, bakul, epal, guli, bekas/balang, wang), kira semula jawapan, dan betulkan sebarang perbezaan sebelum output. Jangan tambah medan baharu atau ulasan semakan ke dalam JSON.
`;

/**
 * Membina Master Prompt rasmi StudyQuest AI — diselaraskan 100% dengan standard Pustaka KSSR.
 *
 * @param {object} metadata - shell.metadata
 * @returns {string}
 */
/** Dedicated prompt for Year 1 Kenali Sifar. Keep the shared response contract. */
function buildKenaliSifarContentPrompt(metadata) {
  const target = /^(TP[1-6])$/.test(String(metadata.target_tp)) ? metadata.target_tp : "TP3";
  const widgetType = metadata.widget_type || "drag_and_drop";
  const seedSchema = getWidgetSeedSchema(widgetType);
  const schema = {
    lesson_title: "Kenali Sifar",
    story_hook: {
      banner_theme: "",
      story_text: KENALI_SIFAR_STORY.text,
      help_continuation: KENALI_SIFAR_STORY.question,
      mascot_dialogue: KENALI_SIFAR_STORY.narration,
      tts_script: "Bacakan cerita dan sapaan sahaja; jangan beritahu jawapan.",
    },
    learning_objective: { i_can_statement: "Saya boleh menerangkan bahawa sifar bermaksud tiada objek." },
    concept_cpa: {
      concrete: { title: "Lihat bekas sebenar", explanation: "Minta murid melihat satu bekas berisi dan satu bekas tanpa objek.", visual: null },
      pictorial: { title: "Lihat rajah", explanation: "Hubungkan gambar bekas berisi dan bekas kosong selepas murid mencuba.", visual: null },
      abstract: { title: "Kenali simbol", explanation: "Bakul itu masih ada. Tiada epal di dalamnya. Kita tulis 0.", key_term: "Sifar", key_definition: "Tiada objek." },
    },
    worked_example: {
      problem_statement: "Satu contoh berpandu dengan objek harian lain.",
      visual: null,
      solution_steps: ["Lihat bekas.", "Semak apa yang ada di dalamnya.", "Hubungkan bilangan objek dengan simbol yang betul."],
      common_mistake: "Membilang bekas, bukan isi bekas.",
      correct_reasoning: "Bekas masih ada walaupun tiada objek di dalamnya.",
    },
    practice: { instruction: "Arahan pendek khusus untuk widget ini.", seed_data: seedSchema || {} },
    quiz: {
      questions: [
        {
          ...ZERO_QUESTIONS_R2[0]
        }
      ]
    },
    key_takeaway: {
      poster: {
        theme: "emerald", posterTitle: "KENALI SIFAR", tagline: "Tiada objek bermaksud sifar.", heroVisual: null,
        posterCards: [{ badge: "LABEL", label: "Tajuk ringkas", note: "Penerangan ringkas." }],
        flashcardVisuals: [{ symbol: "Simbol atau istilah ringkas", accent: "emerald" }],
      },
      summary_points: ["Rumusan ringkas."],
      memory_tip: "Petua ringkas tanpa emoji.",
      flashcards: [{ term: "Istilah", definition: "Maksud ringkas." }],
    },
    celebration: { celebration_message: "Lihat bakul Adam. Tiada epal. Bilangannya sifar.", mission_outcome: { resolved_scene: "Bakul Adam pada bahagian kanan dengan dasar anyaman kelihatan dan tiada epal.", evidence_caption: "Bakul Adam · 0 epal", objects: [{ owner: "Adam", item: "epal", container: "bakul", count: 0 }], visual_direction: "Adegan penutup baharu; bukti sifar muncul di dalam bakul, bukan dalam rajah yang terpisah." }, badge_name: "Kenali Sifar", total_xp: 0, total_coins: 0 },
  };
  return [
    "KAD ARAHAN: KENALI SIFAR — MATEMATIK TAHUN 1 (KSSR Semakan).",
    "Dalam celebration.celebration_message, tulis ucapan Suku yang merujuk kepada penyelesaian Misi tentang bakul Adam. Isi mission_outcome dengan adegan penutup baharu dan bukti tepat yang boleh dilihat di dalam adegan, bukan gambar pembukaan atau rajah terpisah yang memerlukan tekaan murid. Jangan perkenalkan Suku semula. Letak Saya boleh hanya dalam learning_objective; tiada janji ganjaran atau dakwaan tahap penguasaan.",
    "SK 1.2 Nilai Nombor. Rujukan SP 1.2.1 Menamakan nombor hingga 100; fokus subtopik ini sahaja ialah menerangkan sifar sebagai tiada objek. Ini ialah latihan ingatan, BUKAN penilaian TP. Jangan sebut markah TP, XP atau syiling bonus.",
    getKenaliSifarStoryPrompt(),
    "Untuk paparan Misi: " + ZERO_MISSION_QUESTION + " Nota Teroka, latihan Cuba dan kad imbas menggunakan rangka visual yang disemak guru. Tumpukan pada bank soalan yang membezakan isi dan bekas.",
    "Guna ayat pendek Bahasa Melayu Malaysia yang sesuai untuk murid Tahun 1 (maksimum 1-2 ayat pendek, 8-12 patah perkataan seayat, tiada perkataan Indonesia seperti apel/keranjang/bisa/kalian), satu tindakan setiap arahan. Jangan masukkan operasi aritmetik atau nilai tempat. Bezakan 'bakul kosong' (keadaan bekas) daripada 'sifar epal' (bilangan isi). Sebelum murid mencuba, jangan beri angka, kapsyen atau narasi yang menjawab soalan. Gunakan 0 dalam penerangan dan 'sifar' dalam audio penerangan.",
    "Konkrit: gunakan objek sebenar jika ada, atau pemerhatian dua bekas yang ditunjukkan. Bergambar: sambungkan dengan adegan yang sama selepas murid mencuba. Abstrak: kaitkan tiada isi dengan simbol 0. Contoh berpandu guna satu konteks baharu. Betulkan salah faham 'satu bekas bermaksud satu objek'.",
    "Latihan: widget " + widgetType + ". Gunakan struktur seed_data dalam contoh. Untuk seret dan lepas, sediakan sekurang-kurangnya empat label item unik. Guna hanya kod kategori sifar dan ada_objek yang sama untuk items dan targets. Bezakan jenis bekas dan isinya; jangan gunakan nilai tempat.",
    "WAJIB: quiz.questions MESTI mengandungi TEPAT 10 objek soalan unik yang sepadan dengan nota: 5 soalan pertama (indeks 0-4, round: \"core\") ialah Pengukuhan Utama, dan 5 soalan berikutnya (indeks 5-9, round: \"practice\") ialah soalan pilihan dalam Laluan Rahsia. Satu entri dalam contoh hanyalah format, BUKAN jumlah! JANGAN berhenti pada 2 atau 3 soalan. Ini latihan ingatan, bukan penilaian TP. Pelbagaikan mengenal bekas tanpa isi, memadankan keadaan itu dengan simbol 0, membezakan bekas dengan isi, dan menggunakan konsep pada bekas baharu. Setiap soalan mesti cukup maklumat dalam teks, mempunyai empat pilihan berbeza (tiada pilihan berulang), satu jawapan betul (correct_index integer 0 hingga 3), dan explanation satu ayat maklum balas pendek Bahasa Melayu sesuai untuk Tahun 1. Pelbagaikan kedudukan jawapan dan elakkan soalan yang sama dengan hanya menukar nama. Tiga soalan teras WAJIB menggunakan rajah berstruktur: isi sifar, satu bekas kosong, dan isi bukan sifar. Bentuk visual {type:zero_container,container:bakul/kotak/mangkuk/pinggan,item:epal/pensel/guli/biskut/buku/pemadam,count:0..5,target:isi/bekas}. Bagi rajah, beri pilihan jawapan dalam bentuk angka teks. Jawapan bagi target bekas ialah 1, bagi isi ialah count. Untuk soalan teks guna visual:null. Isi hint dengan petunjuk khusus tanpa membocorkan jawapan.",
    "Rumusan: tepat 3 isi pendek, 3 posterCards, 3 flashcardVisuals sepadan dengan tepat 3 flashcards. Bezakan bekas, isi, dan simbol 0. Jangan dakwa murid sudah menguasai TP atau mendapat XP/syiling bonus.",
    "Untuk nota pengembaraan Tahun 1, setiap item Pengukuhan perlukan sebab ringkas bagi jawapan betul melalui medan explanation, dan petunjuk lembut tanpa membocorkan jawapan melalui hint. Selepas jawapan lengkap betul, aplikasi sahaja mengurus konfeti ringkas, tepukan, kemudian narasi jika ada; jangan jana aset/URL, jangan letak sorakan sebagai isi explanation, jangan beri ganjaran TP/XP/syiling. Jawapan salah kekal pada soalan tanpa sorakan. Kawalan senyap dan kurang gerak dihormati.",
    "Pulangkan satu objek JSON sah, tanpa Markdown. Contoh struktur di bawah menunjukkan satu entri bagi setiap tatasusunan; isi jumlah sebenar (tepat 10 soalan, 3 kad imbas, 3 rumusan) mengikut arahan. Ganti semua teks contoh generik dengan kandungan sebenar. Jangan reka fail, URL gambar atau kod banner.",
    JSON.stringify(schema, null, 2),
  ].join("\n\n");
}

export function buildContentFillPrompt(metadata) {
  if (isKenaliSifarStory(metadata)) return buildKenaliSifarContentPrompt(metadata);

  const {
    subject = "Matematik",
    grade = "Tahun 1",
    age_tier,
    sk_code = "1.1",
    sk_title = "",
    sp_code = "1.1.1",
    sp_description = "",
    topic = "",
    subtopic = "",
    target_tp = "TP3",
    mascot = "Suku Penyu",
    widget_type = "matching_cards",
    practice_focus_hint = "",
    practice_default_instruction = "",
    pedagogy_context
  } = metadata;

  const resolvedAgeTier = age_tier || resolveAgeTier(grade);
  const curriculumName = String(grade).startsWith("Tingkatan") ? "KSSM" : "KSSR Semakan";
  const isMath = String(subject).toLowerCase().includes("matematik");
  const focusSubtopic = subtopic || sk_title || topic;
  const officialSpText = sp_description || focusSubtopic;
  const isYearOneMath = isMath && /^tahun\s+1$/i.test(String(grade).trim());
  const yearOneTeacherChecks = isYearOneMath ? YEAR_ONE_TEACHER_CHECKS : "";

  const widgetSeedSchema = getWidgetSeedSchema(widget_type);
  const widgetSchemaStr = widgetSeedSchema
    ? JSON.stringify(widgetSeedSchema, null, 2)
    : '{ "instruction_context": "string" }';

  const pedagogyBlock = pedagogy_context
    ? `
KONTEKS PEDAGOGI DSKP:
- Strategi Pengajaran: ${pedagogy_context.teaching_strategy?.join(", ") || "CPA & Pembelajaran Aktif"}
- Konteks Dunia Sebenar Malaysia: ${pedagogy_context.real_world_context?.join(", ") || "Situasi harian murid di sekolah/rumah"}
- Kaedah Visual: ${pedagogy_context.visual_method?.join(", ") || "Gambarajah konkrit & bergambar"}
- Kesilapan Lazim Murid (WAJIB DITANGANI): ${pedagogy_context.common_misconception || "Keliru konsep asas subtopik"}
- Cadangan Aktiviti: ${pedagogy_context.suggested_activity || "Latihan interaktif terbimbing"}`
    : "";

  let ageGuidanceBlock = "";
  if (resolvedAgeTier === "early_primary") {
    ageGuidanceBlock = `
PROFIL UMUR: TAHAP 1 AWAL (${grade}, Umur 7–8 tahun) — WAJIB DIPATUHI:
- Gunakan Bahasa Melayu Malaysia yang sangat mesra, ceria, sabar dan mudah difahami murid 7 tahun (DILARANG slanga/kosa kata Indonesia seperti "kalian/banget/nggak/bisa/keranjang/apel/kelereng/toples/uang"; wajib guna "kamu/adik, sangat, tidak, boleh, bakul, epal, guli, bekas/balang, wang", TIADA istilah akademik kaku).
- Had beban kognitif 7 tahun: 1–2 ayat pendek sahaja setiap kad/langkah/maklum balas (8–12 patah perkataan setiap ayat, satu tindakan setiap langkah) supaya tidak membosankan dan mudah dibaca mengikut suara watak.
- Gunakan konteks harian Malaysia sebenar: kebun rambutan, kantin sekolah (karipap, nasi lemak), kedai buku (pensel, pemadam), pasar malam, piza, duit syiling 50 sen/RM1, nama tempatan (Aina, Adam, Farah, Amir, Siti, Mei Ling, Raju, Cikgu Farah, Pak Cik Samad).
- Tekankan kata kunci penting dengan huruf besar secara strategik (contoh: PULUH, SA, LEBIH BANYAK, SAMA BESAR) supaya jelas semasa dibaca oleh Suara Guru (Cikgu Aisyah).
- DILARANG menyalin kod/ayat mentah DSKP dalam teks murid; olah semula menjadi bahasa mesra kanak-kanak.
- DILARANG menggunakan emoji di dalam "tts_script", "memory_tip", dan teks soalan kuiz supaya bacaan suara cikgu lancar dan semula jadi. Dalam "tts_script", tulis angka 0 sebagai "sifar" (atau "kosong" jika merujuk bekas/keadaan kosong).`;
  } else if (resolvedAgeTier === "upper_primary") {
    ageGuidanceBlock = `
PROFIL UMUR: TAHAP 2 SEKOLAH RENDAH (${grade}, Umur 9–12 tahun):
- Gunakan Bahasa Melayu Malaysia yang kemas, mesra, jelas, dan mula memperkenalkan istilah kurikulum yang tepat dengan penerangan visual.
- Gunakan konteks kehidupan harian Malaysia (koperasi sekolah, sukan tahunan, lawatan sambil belajar, resit kedai).
- Sertakan 2–3 soalan berbentuk penyelesaian masalah harian & KBAT aras sederhana dalam bank 10 soalan PBD.
- DILARANG teks placeholder generik atau slanga bukan Malaysia; TIADA emoji dalam "tts_script", dan tulis angka 0 sebagai "sifar" (atau "kosong" mengikut konteks).`;
  } else {
    ageGuidanceBlock = `
PROFIL UMUR: SEKOLAH MENENGAH (${grade}, KSSM, Umur 13–17 tahun):
- Gunakan Bahasa Melayu Malaysia akademik yang jelas, tepat, tersusun, dan berfokuskan penaakulan konsep, formula, serta aplikasi dunia sebenar.
- Dalam fasa CPA: Konkrit = Fenomena/Situasi Nyata, Bergambar = Model/Rajah/Jadual Analisis, Abstrak = Formula/Prinsip/Hukum.
- Sertakan soalan KBAT (menganalisis, menilai, menyelesaikan masalah bukan rutin) dalam bank 10 soalan PBD.
- TIADA emoji dalam teks rasmi atau "tts_script"; tulis angka 0 dalam "tts_script" sebagai "sifar" (atau "kosong" mengikut konteks).`;
  }

  const mathVisualSection = isMath
    ? buildMathVisualGuide()
    : `
VISUAL (SUBJEK BUKAN MATEMATIK):
- Tetapkan "story_visual": null, "visual": null pada CPA/contoh/kuiz, dan "heroVisual": null pada poster (kecuali jika sesuai menggunakan pictograph_visual atau shapes_visual).`;

  return `Anda ialah Pakar Kurikulum KPM (${curriculumName} Malaysia) dan Penulis Modul Pembelajaran Rasmi StudyQuest AI.

TUGAS ANDA:
Menjana modul nota pembelajaran 8 blok berkualiti PUSTAKA KSSR RASMI untuk SATU subtopik & Standard Pembelajaran (SP) tertentu, supaya hasilnya setaraf 100% dengan modul kurasi terbaik StudyQuest AI (ada kisah situasi harian Malaysia, gambarajah visual SVG berwarna, nota CPA 3 fasa, contoh langkah demi langkah, latihan interaktif tepat subtopik, bank 10 soalan PBD bergambar dengan taburan TP, Poster Rumusan Bilik Darjah, dan 3 Kad Imbas Interaktif).

SPESIFIKASI KURIKULUM RASMI (SINGLE SOURCE OF TRUTH — DSKP KPM):
- Kurikulum: ${curriculumName}
- Tahun / Tingkatan: ${grade}
- Mata Pelajaran: ${subject}
- Topik Utama: ${topic}
- Subtopik Rasmi Buku Teks: ${focusSubtopic}
- Standard Kandungan (SK): ${sk_code}${sk_title ? ` — ${sk_title}` : ""}
- Standard Pembelajaran (SP): ${sp_code} — ${officialSpText}
- Sasaran Tahap Penguasaan (PBD): ${target_tp}
- Maskot Pelajar: ${mascot}
- Widget Latihan Interaktif (DITETAPKAN SISTEM): ${widget_type}
- Fokus Konsep Latihan Subtopik (WAJIB DIPATUHI): ${practice_focus_hint || `Latihan interaktif mengikut konsep ${focusSubtopic}`}

MANDAT FOKUS SUBTOPIK (KRITIKAL):
- Keseluruhan 8 blok MESTI menumpukan 100% kepada Subtopik "${focusSubtopic}" dan SP "${sp_code}: ${officialSpText}".
- JANGAN tulis nota umum tentang keseluruhan topik "${topic}". Contohnya jika subtopik ialah "Tolak Lagi" (SP 2.3.2), SEMUA cerita, visual, contoh, latihan, poster dan 10 soalan kuiz mesti betul-betul melatih kemahiran menolak dalam lingkungan 100 (bentuk lazim / kumpul semula).

KATALOG ILUSTRASI BUKU CERITA KISAH PERMULAAN (WAJIB SELARAS 100%):
Pilih TEPAT SATU kod "banner_theme" daripada 11 ilustrasi buku cerita Malaysia di bawah yang paling sesuai dengan subtopik "${focusSubtopic}". Watak, latar tempat, dan objek di dalam "story_text" mesti sepadan. Untuk Matematik Tahun 1, angka contoh dalam katalog bukan angka wajib; jika banner tidak menggambarkan kuantiti yang sama, gunakan banner sebagai hiasan sahaja dan jadikan rajah berstruktur rujukan mengira:
1. "kebun_rambutan": Aina dan Adam di kebun buah sekolah dengan dua bakul rotan berisi buah rambutan merah.
2. "bakul_epal": Aina dan Adam menyusun epal merah dan epal hijau di dalam dua bakul rotan di atas meja kayu di halaman sekolah/rumah.
3. "guli_bakul_bilik": Aina (kiri) dan Adam (kanan) di dalam bilik permainan menyusun guli merah (8 biji) dan guli kuning (5 biji) di dalam dua bakul rotan di atas meja kayu.
4. "cikgu_bekas_guli": Cikgu Farah bertudung meletakkan satu balang/bekas kaca besar berisi banyak guli berwarna-warni di atas meja kelas bersama Adam dan Aina untuk aktiviti mengira.
5. "beg_sekolah_pensel": Aina (kiri, beg merah) dan Adam (kanan, beg biru) mengemas beg sekolah di meja belajar dengan susunan 8 batang pensel dan 5 batang pensel.
6. "kelas_berkas_lidi": Cikgu di dalam kelas menunjukkan ikatan berkas lidi puluh dan batang lidi sa di atas meja bersama murid-murid.
7. "taman_permainan_bola": Murid-murid di taman permainan sekolah mengira bola kuning dan bola hijau di dalam dua bakul rotan di atas bangku kayu.
8. "kantin_karipap": Murid-murid di kaunter kantin sekolah melihat dulang karipap dan kuih bersama mak cik kantin.
9. "dapur_piza_pecahan": Ibu bersama Adam dan Aina di dapur memotong piza bulat kepada bahagian sama besar (pecahan 1/2, 1/4, 2/4, 3/4).
10. "kedai_buku_wang": Seorang murid perempuan (Alya/Aina) di kaunter kedai buku sekolah membayar menggunakan wang kertas Ringgit Malaysia dan syiling kepada mak cik kedai buku untuk membeli buku dan pensel.
11. "meja_jam_bentuk": Jam dinding/meja dan bongkah bentuk 3D kayu (kubus, silinder, kon, sfera) tersusun di atas meja bilik darjah.
${pedagogyBlock}
${ageGuidanceBlock}
${mathVisualSection}
${yearOneTeacherChecks}

PULANGKAN OBJEK JSON YANG SAH SAHAJA (tiada teks pengenalan, tiada blok markdown).
Struktur JSON WAJIB menepati skema tepat berikut:

{
  "lesson_title": "Tajuk pelajaran mesra murid yang ringkas & menarik (cth: 'Tolak Lagi: Bentuk Lazim Dalam Lingkungan 100')",
  "story_hook": {
    "banner_theme": "WAJIB pilih SATU kod tepat daripada 11 katalog di atas (cth: 'beg_sekolah_pensel', 'bakul_epal', 'cikgu_bekas_guli', 'taman_permainan_bola', 'kantin_karipap', 'dapur_piza_pecahan', 'kedai_buku_wang', 'kelas_berkas_lidi', 'meja_jam_bentuk', 'kebun_rambutan', atau 'guli_bakul_bilik')",
    "story_text": "2-3 ayat kisah harian Malaysia yang konkrit dan SEPADAN 100% dengan watak, tempat, dan objek dalam ilustrasi 'banner_theme' yang dipilih serta tepat dengan subtopik '${focusSubtopic}'. Jika perlu mengira atau membanding, nyatakan bilangan tepat dan gunakan rajah berstruktur sebagai rujukan apabila banner hanya hiasan.",
    "help_continuation": "1-2 ayat cabaran hari ini yang mengajak murid membantu watak menggunakan kemahiran SP ${sp_code}.",
    "mascot_dialogue": "1 ayat sapaan mesra daripada ${mascot} menggunakan placeholder {student_name}.",
    "tts_script": "Gabungan bersih story_text dan mascot_dialogue untuk bacaan Suara Guru (Bahasa Melayu semula jadi, tulis angka 0 sebagai 'sifar' atau 'kosong' mengikut konteks, TIADA emoji, TIADA simbol pelik).",
    "image_prompt_schema": {
      "characters": [
        { "name": "Nama watak", "role": "student | teacher | parent | vendor", "age_group": "child_7_9 | preteen_10_12 | teen_13_17 | adult", "appearance": "Penerangan rupa Bahasa Inggeris untuk pelukis", "position": "left | center | right" }
      ],
      "objects": [
        { "item": "nama_objek", "count": 8, "color": "merah", "container": "woven rattan basket", "owner": "Aina", "visual_arrangement": "Exactly 8 glossy red objects clearly countable inside Aina's basket on the left" }
      ],
      "action": {
        "primary_verb": "counting | sorting | packing | comparing | sharing | slicing | paying | measuring",
        "description_en": "Short English visual action description matching story_text",
        "description_ms": "Penerangan ringkas aksi dalam Bahasa Melayu",
        "interaction_focus": "Specific visual focus of characters interacting with the objects"
      },
      "environment": {
        "setting_id": "bedroom_study | classroom | school_orchard | school_playground | school_canteen | school_bookshop | home_kitchen",
        "setting_name": "English visual description of the Malaysian setting",
        "location_ms": "Nama tempat dalam Bahasa Melayu",
        "props": ["prop 1", "prop 2"],
        "lighting": "warm natural daylight",
        "mood": "cheerful and educational"
      }
    }
  },
  "learning_objective": {
    "i_can_statement": "1 ayat bermula dengan 'Saya boleh ...' yang tepat menggambarkan SP '${officialSpText}' dalam bahasa mesra ${grade}."
  },
  "concept_cpa": {
    "concrete": {
      "title": "Tajuk ringkas fasa Konkrit (Objek Sebenar)",
      "explanation": "2-3 ayat penerangan menggunakan objek fizikal harian yang murid boleh sentuh/lihat untuk memahami '${focusSubtopic}'.",
      "visual": ${isMath ? "Objek visual MathVisualDiagram fasa konkrit yang sepadan 100% dengan explanation" : "null"}
    },
    "pictorial": {
      "title": "Tajuk ringkas fasa Bergambar (Rajah & Visual)",
      "explanation": "2-3 ayat penerangan melalui rajah, jadual, atau perwakilan bergambar bagi '${focusSubtopic}'.",
      "visual": ${isMath ? "Objek visual MathVisualDiagram fasa bergambar yang menunjukkan langkah visual dengan jelas" : "null"}
    },
    "abstract": {
      "title": "Tajuk ringkas fasa Abstrak (Simbol & Petua)",
      "explanation": "2-3 ayat menerangkan peraturan, simbol, atau langkah rasmi KSSR bagi '${focusSubtopic}'.",
      "key_term": "1 istilah kata kunci utama KSSR bagi subtopik ini",
      "key_definition": "Definisi ringkas mesra murid bagi istilah tersebut."
    }
  },
  "worked_example": {
    "problem_statement": "1 soalan contoh realistik yang khusus menguji '${focusSubtopic}' (bukan generik).",
    "visual": ${isMath ? "Objek visual MathVisualDiagram bagi soalan contoh ini" : "null"},
    "solution_steps": [
      "Langkah 1 yang jelas dan spesifik...",
      "Langkah 2 yang jelas dan spesifik...",
      "Langkah 3 hingga jawapan akhir yang jelas..."
    ],
    "common_mistake": "Kesilapan lazim yang kerap dilakukan murid Malaysia untuk subtopik ini.",
    "correct_reasoning": "Cara semakan dan penaakulan betul supaya murid tidak mengulangi kesilapan tersebut."
  },
  "practice": {
    "instruction": "${practice_default_instruction || `1 ayat arahan jelas & mesra murid yang tepat dengan cara main widget '${widget_type}' berkaitan '${focusSubtopic}'`} (WAJIB sepadan 100% dengan cara interaksi widget '${widget_type}': jika 'base_ten_blocks', WAJIB guna ayat seperti 'Tekan butang + atau - pada Rumah Puluh dan Rumah Sa...' — JANGAN tulis 'seret' kerana widget ini tiada fungsi seret!; jika 'matching_cards', minta padankan kad kiri dan kanan; jika 'drag_and_drop', minta ketik atau seret kad ke kumpulan betul; jika 'number_scale', minta lihat neraca dan pilih '>', '<', atau '='; jika 'fraction_slicer', minta ketik bahagian bentuk untuk melorek pecahan; jika 'quiz_wheel', minta putar roda cabaran dan pilih jawapan betul).",
    "seed_data": ${widgetSchemaStr}
  },
  "quiz": {
    "questions": [
      {
        "stem": "Soalan PBD 1 (Aras TP1 - Mengingat/Asas) khusus bagi '${focusSubtopic}'",
        "visual": ${isMath ? "Objek visual MathVisualDiagram khusus soalan ini (JANGAN bocor jawapan dalam visual!)" : "null"},
        "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        "correct_index": 0,
        "explanation": "Penerangan mesra & tepat mengapa jawapan ini betul.",
        "tp_level": "TP1",
        "misconception_tag": "tag_kesilapan_ringkas"
      }
    ]
  },
  "key_takeaway": {
    "poster": {
      "theme": "Pilih satu: emerald | sky | amber | coral | teal | plum",
      "posterTitle": "TAJUK POSTER BESAR RINGKAS (2-5 PERKATAAN HURUF BESAR)",
      "tagline": "1 ayat slogan visual pendek & menarik gaya poster bilik darjah!",
      "heroVisual": ${isMath ? "Objek visual MathVisualDiagram utama untuk poster rumusan (showAnswer:true)" : "null"},
      "posterCards": [
        { "badge": "LABEL PENDEK 1", "label": "Tajuk Konsep 1", "note": "1 ayat sangat ringkas (maks 10 patah perkataan)." },
        { "badge": "LABEL PENDEK 2", "label": "Tajuk Konsep 2", "note": "1 ayat sangat ringkas (maks 10 patah perkataan)." },
        { "badge": "LABEL PENDEK 3", "label": "Tajuk Konsep 3", "note": "1 ayat sangat ringkas (maks 10 patah perkataan)." }
      ],
      "flashcardVisuals": [
        { "symbol": "Simbol/Nombor ringkas kad 1 (cth: '34 = 3P + 4S' atau '1/2')", "accent": "emerald" },
        { "symbol": "Simbol/Nombor ringkas kad 2", "accent": "amber" },
        { "symbol": "Simbol/Nombor ringkas kad 3", "accent": "sky" }
      ]
    },
    "summary_points": [
      "Isi rumusan lengkap 1 berkaitan '${focusSubtopic}'.",
      "Isi rumusan lengkap 2 berkaitan '${focusSubtopic}'.",
      "Isi rumusan lengkap 3 berkaitan '${focusSubtopic}'."
    ],
    "memory_tip": "1 ayat Petua Emas Cikgu yang berima/mudah dihafal oleh murid (TIADA emoji).",
    "flashcards": [
      { "term": "Istilah / Konsep 1", "definition": "Maksud tepat dan mudah difahami 1." },
      { "term": "Istilah / Konsep 2", "definition": "Maksud tepat dan mudah difahami 2." },
      { "term": "Istilah / Konsep 3", "definition": "Maksud tepat dan mudah difahami 3." }
    ]
  },
  "celebration": {
    "celebration_message": "Ucapan ringkas Suku: tunjuk hasil misi dan satu sebab yang murid boleh lihat. Jangan mengisytihar TP.",
    "mission_outcome": {
      "resolved_scene": "Adegan baharu menunjukkan bagaimana masalah pembukaan selesai; watak, objek dan tempat kekal selaras.",
      "evidence_caption": "Label pendek dengan hasil sebenar yang boleh dilihat.",
      "objects": [{"owner":"Pemilik jika berkaitan","item":"Objek pembelajaran","container":"Bekas atau lokasi sebenar dalam gambar","count":0}],
      "visual_direction": "Letakkan bukti seperti padanan tepat, bilangan, susunan, label atau tanda arah di dalam adegan. Gunakan rajah berstruktur pada ruang adegan yang sesuai supaya murid tidak perlu meneka kaitannya. Jika tidak berkenaan dengan kuantiti, guna objects: []."
    },
    "badge_name": "Nama lencana pencapaian menarik (2-4 patah perkataan, cth: 'Jaguh Tolak Pantas')"
  }
}

SYARAT KUALITI MANDATORI (SEMAK SEBELUM PULANGKAN JSON):
1. "quiz.questions" WAJIB mengandungi TEPAT 10 SOALAN PBD yang pelbagai untuk penggiliran ulangkaji murid:
   - 2 soalan TP1 (asas/mengenal), 3 soalan TP2 (memahami), 3 soalan TP3 (mengaplikasi), 2 soalan TP4 (penyelesaian masalah harian/KBAT).
   - Setiap soalan WAJIB ada 4 pilihan jawapan yang realistik (distractor berdasarkan kesilapan lazim murid Malaysia).
   - Pelbagaikan "correct_index" secara seimbang antara 0, 1, 2, dan 3 (JANGAN letak 0 pada semua soalan!).
   - Semak semula setiap pengiraan matematik supaya 100% tepat tanpa ralat aritmetik!
2. "key_takeaway.poster" WAJIB lengkap dengan "posterTitle", "tagline", 3 "posterCards", dan 3 "flashcardVisuals" yang sepadan dengan 3 "flashcards".
3. "practice.seed_data" dan "practice.instruction" WAJIB menepati struktur widget "${widget_type}" DAN fokus konsep "${practice_focus_hint || focusSubtopic}":
   - Untuk "drag_and_drop" & "matching_cards": minimum 4 item/pasangan yang UNIK labelnya dan tepat melatih konsep "${focusSubtopic}" (cth: jika Menulis Nombor 0-10, padankan angka dengan perkataan seperti '0' ↔ 'sifar', '4' ↔ 'empat', '7' ↔ 'tujuh', '10' ↔ 'sepuluh').
   - Untuk "quiz_wheel": WAJIB ada TEPAT 4 soalan berbeza tentang "${focusSubtopic}" di dalam array "questions" (JANGAN guna soalan topik lain).
   - Untuk "base_ten_blocks": pastikan target_number berada dalam julat subtopik (11-19 untuk 11 hingga 20; 21-99 untuk 21 hingga 100) dan arahan menyebut butang + / - (BUKAN seret).
4. Semua teks dalam Bahasa Melayu Malaysia yang betul (kecuali jika subjek ialah English). TIADA placeholder seperti "Pilihan A (Jawapan Tepat)" atau "Kategori 1".
5. Untuk nota pengembaraan Matematik Tahun 1, isi celebration.celebration_message dengan satu atau dua ayat ringkas diucapkan Suku Penyu yang menunjukkan hasil misi pembukaan. Rujuk objek atau tindakan sebenar, jangan perkenalkan Suku sekali lagi dan jangan ulang ayat Saya boleh. Aplikasi memaparkan Misi berjaya selepas lima latihan teras, dengan kembali ke peta dan bonus pilihan. Penutup mesti mempunyai adegan baharu dalam mission_outcome dan bukti yang tepat dalam adegan; jangan guna semula ilustrasi pembukaan dan jangan bocor jawapan sebelum selesai. Semak nombor, objek, pemilik, susun atur, kapsyen dan ucapan pada paparan telefon. Kembali ke bab asal, bukan halaman utama; bonus kekal pilihan. Jangan jana URL audio atau gambar; semak skrip sebelum pra-jana Leda.
6. Untuk nota pengembaraan Tahun 1, setiap item Pengukuhan perlukan sebab ringkas bagi jawapan betul melalui medan explanation, dan petunjuk lembut tanpa membocorkan jawapan melalui hint. Selepas jawapan lengkap betul, aplikasi sahaja mengurus konfeti ringkas, tepukan, kemudian narasi jika ada; jangan jana aset/URL, jangan letak sorakan sebagai isi explanation, jangan beri ganjaran TP/XP/syiling. Jawapan salah kekal pada soalan tanpa sorakan. Kawalan senyap dan kurang gerak dihormati.`;
}

/**
 * Menormalkan poster rumusan supaya sentiasa selamat dirender oleh SummaryPosterCard & KeyTakeawayBlock.
 */
function normalizePoster(rawPoster, fallbackTitle, summaryPoints = []) {
  if (!rawPoster || typeof rawPoster !== "object") {
    return {
      theme: "emerald",
      posterTitle: String(fallbackTitle || "POSTER RUMUSAN KSSR").toUpperCase().slice(0, 48),
      tagline: "Lihat gambarajah dan ingat 3 perkara penting hari ini!",
      heroVisual: null,
      posterCards: summaryPoints.slice(0, 3).map((pt, i) => ({
        badge: `ISI ${i + 1}`,
        label: `Konsep ${i + 1}`,
        note: pt
      })),
      flashcardVisuals: [
        { symbol: "01", accent: "emerald" },
        { symbol: "02", accent: "amber" },
        { symbol: "03", accent: "sky" }
      ]
    };
  }

  const theme = ALLOWED_THEMES.has(rawPoster.theme) ? rawPoster.theme : "emerald";
  const rawHeroVisual = sanitizeVisualObject(rawPoster.heroVisual);
  const heroVisual = rawHeroVisual
    ? syncVisualWithText(
        `${rawPoster.posterTitle || ""} ${rawPoster.tagline || ""} ${rawHeroVisual.caption || ""}`,
        rawHeroVisual
      )
    : null;
  const posterCards = Array.isArray(rawPoster.posterCards) && rawPoster.posterCards.length > 0
    ? rawPoster.posterCards.slice(0, 3).map((c, idx) => ({
        badge: String(c?.badge || `ISI ${idx + 1}`).slice(0, 20),
        label: String(c?.label || `Konsep ${idx + 1}`),
        note: String(c?.note || summaryPoints[idx] || "")
      }))
    : summaryPoints.slice(0, 3).map((pt, i) => ({
        badge: `ISI ${i + 1}`,
        label: `Konsep ${i + 1}`,
        note: pt
      }));

  const defaultAccents = ["emerald", "amber", "sky", "coral"];
  const flashcardVisuals = Array.isArray(rawPoster.flashcardVisuals) && rawPoster.flashcardVisuals.length > 0
    ? rawPoster.flashcardVisuals.map((fv, idx) => ({
        symbol: String(fv?.symbol || `#${idx + 1}`).slice(0, 14),
        accent: ALLOWED_THEMES.has(fv?.accent) ? fv.accent : defaultAccents[idx % defaultAccents.length]
      }))
    : defaultAccents.slice(0, 3).map((acc, idx) => ({
        symbol: `#${idx + 1}`,
        accent: acc
      }));

  return {
    theme,
    posterTitle: String(rawPoster.posterTitle || fallbackTitle || "POSTER RUMUSAN").toUpperCase(),
    tagline: String(rawPoster.tagline || "Ingat 3 konsep utama di bawah!"),
    heroVisual,
    posterCards,
    flashcardVisuals
  };
}

const WIDGET_INSTRUCTION_DEFAULTS = {
  base_ten_blocks:
    "Tekan butang + atau - pada Rumah Puluh dan Rumah Sa untuk membina nombor yang diminta.",
  number_scale:
    "Lihat neraca timbangan nombor di bawah, kemudian pilih Lebih Banyak (>), Sama Banyak (=), atau Lebih Sedikit (<).",
  fraction_slicer:
    "Ketik bahagian bentuk di bawah untuk melorek pecahan yang diminta.",
  matching_cards:
    "Ketik satu kad di sebelah kiri, kemudian ketik pasangannya yang tepat di sebelah kanan.",
  drag_and_drop:
    "Ketik atau seret setiap kad ke dalam kumpulan yang betul.",
  quiz_wheel:
    "Putar roda cabaran di bawah, kemudian pilih jawapan yang paling tepat!",
  sentence_builder:
    "Ketik perkataan mengikut susunan yang betul untuk membina ayat lengkap."
};

function buildSubtopicAlignedFallbackSeed(widgetType, focusSubtopic = "", metadata = {}) {
  const focus = `${focusSubtopic} ${metadata.sp_description || ""} ${metadata.topic || ""}`.toLowerCase();

  switch (widgetType) {
    case "matching_cards": {
      if (/(tulis\s*0|0 hingga 10|menulis nombor.*10)/i.test(focus)) {
        return {
          pairs: [
            { left: "0", right: "sifar" },
            { left: "4", right: "empat" },
            { left: "7", right: "tujuh" },
            { left: "10", right: "sepuluh" }
          ]
        };
      }
      if (/(11 hingga 20|tulis\s*11)/i.test(focus)) {
        return {
          pairs: [
            { left: "11", right: "sebelas" },
            { left: "14", right: "empat belas" },
            { left: "17", right: "tujuh belas" },
            { left: "20", right: "dua puluh" }
          ]
        };
      }
      if (/(kenali 1 hingga 10)/i.test(focus)) {
        return {
          pairs: [
            { left: "2 biji epal", right: "2 (dua)" },
            { left: "5 batang pensel", right: "5 (lima)" },
            { left: "8 biji guli", right: "8 (lapan)" },
            { left: "10 buah buku", right: "10 (sepuluh)" }
          ]
        };
      }
      if (/(kombinasi nombor)/i.test(focus)) {
        return {
          pairs: [
            { left: "3 dan 4", right: "7" },
            { left: "5 dan 5", right: "10" },
            { left: "2 dan 6", right: "8" },
            { left: "0 dan 9", right: "9" }
          ]
        };
      }
      if (/(susunan nombor|pola nombor|tertib)/i.test(focus)) {
        return {
          pairs: [
            { left: "1, 2, ___, 4", right: "3" },
            { left: "10, 9, ___, 7", right: "8" },
            { left: "12, 13, ___, 15", right: "14" },
            { left: "20, 18, ___, 14", right: "16" }
          ]
        };
      }
      if (/(jarum|muka jam|kenali jam|sebut dan tulis waktu)/i.test(focus)) {
        return {
          pairs: [
            { left: "Jarum pendek di 3, jarum panjang di 12", right: "Pukul 3:00" },
            { left: "Jarum minit di angka 6", right: "Setengah jam" },
            { left: "Jarum minit di angka 3", right: "Suku jam" },
            { left: "Jarum pendek di 8, jarum panjang di 12", right: "Pukul 8:00" }
          ]
        };
      }
      if (/(nilai wang|syiling|ringgit|abakus)/i.test(focus)) {
        return {
          pairs: [
            { left: "50 sen", right: "Lima keping syiling 10 sen" },
            { left: "20 sen", right: "Dua keping syiling 10 sen" },
            { left: "RM1", right: "Dua keping syiling 50 sen" },
            { left: "RM5", right: "Lima keping wang kertas RM1" }
          ]
        };
      }
      return {
        pairs: [
          { left: `Konsep A (${focusSubtopic})`, right: "Contoh tepat A" },
          { left: `Konsep B (${focusSubtopic})`, right: "Contoh tepat B" },
          { left: `Konsep C (${focusSubtopic})`, right: "Contoh tepat C" },
          { left: `Konsep D (${focusSubtopic})`, right: "Contoh tepat D" }
        ]
      };
    }

    case "drag_and_drop": {
      if (/(isi padu|cecair)/i.test(focus)) {
        return {
          items: [
            { id: "1", label: "Botol air berisi penuh hingga penutup", category: "penuh" },
            { id: "2", label: "Gelas diisi susu sehingga aras atas", category: "penuh" },
            { id: "3", label: "Cawan tiada setitik air", category: "kosong" },
            { id: "4", label: "Jug minuman yang sudah habis diminum", category: "kosong" }
          ],
          targets: [
            { category: "penuh", title: "Bekas Penuh" },
            { category: "kosong", title: "Bekas Kosong" }
          ]
        };
      }
      if (/(kenali sifar|konsep sifar|tiada objek)/i.test(focus) && !/(isi padu|cecair)/i.test(focus)) {
        return {
          items: [
            { id: "1", label: "Bakul kosong (tiada epal)", category: "sifar" },
            { id: "2", label: "Pinggan kosong (0 kuih)", category: "sifar" },
            { id: "3", label: "Balang ada 4 biji guli", category: "ada_objek" },
            { id: "4", label: "Kotak ada 6 batang pensel", category: "ada_objek" }
          ],
          targets: [
            { category: "sifar", title: "Sifar (0) — Tiada Objek" },
            { category: "ada_objek", title: "Ada Objek (Bukan Sifar)" }
          ]
        };
      }
      if (/(jisim|berat|ringan)/i.test(focus)) {
        return {
          items: [
            { id: "1", label: "Sebiji buah tembikai", category: "berat" },
            { id: "2", label: "Sebuah beg sekolah penuh buku", category: "berat" },
            { id: "3", label: "Sehelai bulu ayam", category: "ringan" },
            { id: "4", label: "Sebatang pemadam kecil", category: "ringan" }
          ],
          targets: [
            { category: "berat", title: "Objek Berat" },
            { category: "ringan", title: "Objek Ringan" }
          ]
        };
      }
      if (/(panjang|tinggi|rendah|jauh|dekat)/i.test(focus)) {
        return {
          items: [
            { id: "1", label: "Pembaris panjang 30 cm", category: "panjang" },
            { id: "2", label: "Tali skipping", category: "panjang" },
            { id: "3", label: "Klip kertas", category: "pendek" },
            { id: "4", label: "Pengasah pensel", category: "pendek" }
          ],
          targets: [
            { category: "panjang", title: "Panjang / Tinggi" },
            { category: "pendek", title: "Pendek / Rendah" }
          ]
        };
      }
      return {
        items: [
          { id: "1", label: `Situasi 1 (${focusSubtopic})`, category: "kumpulan_a" },
          { id: "2", label: `Situasi 2 (${focusSubtopic})`, category: "kumpulan_b" },
          { id: "3", label: `Situasi 3 (${focusSubtopic})`, category: "kumpulan_a" },
          { id: "4", label: `Situasi 4 (${focusSubtopic})`, category: "kumpulan_b" }
        ],
        targets: [
          { category: "kumpulan_a", title: "Kumpulan A" },
          { category: "kumpulan_b", title: "Kumpulan B" }
        ]
      };
    }

    case "quiz_wheel":
      return {
        questions: [
          {
            question: `Soalan 1: Apakah kemahiran utama dalam subtopik ${focusSubtopic}?`,
            options: [
              `Mengaplikasikan konsep ${focusSubtopic} dengan tepat`,
              "Meneka jawapan tanpa mengira",
              "Mengabaikan arahan soalan"
            ],
            correct_index: 0,
            explanation: `Subtopik ${focusSubtopic} melatih murid memahami dan mengira dengan tepat.`
          },
          {
            question: `Soalan 2: Sebelum menjawab soalan ${focusSubtopic}, apakah langkah terbaik?`,
            options: [
              "Baca situasi dengan teliti dan kenal pasti nilai yang diberi",
              "Pilih jawapan paling panjang",
              "Langkau langkah semakan"
            ],
            correct_index: 0,
            explanation: "Membaca soalan dengan teliti membantu mengelakkan kesilapan."
          },
          {
            question: `Soalan 3: Selepas selesai menyelesaikan masalah ${focusSubtopic}, kita perlu...`,
            options: [
              "Terus menghantar tanpa melihat",
              "Menyemak semula jawapan langkah demi langkah",
              "Menukar semua nombor"
            ],
            correct_index: 1,
            explanation: "Semakan langkah demi langkah memastikan jawapan sentiasa betul."
          }
        ]
      };

    case "base_ten_blocks": {
      const isTeen = /(11 hingga 20|kumpulan 10)/i.test(focus);
      return {
        target_number: isTeen ? 14 : 34,
        hint: `Tekan butang + atau - pada Rumah Puluh dan Rumah Sa untuk membina nombor bagi ${focusSubtopic}.`
      };
    }

    case "number_scale":
      return {
        left_val: 8,
        right_val: 5,
        correct_relation: "GREATER_THAN"
      };

    case "fraction_slicer":
      return {
        target_fraction: "1/2",
        shape_type: "circle"
      };

    case "sentence_builder":
      return {
        target_sentence: "Saya suka belajar Matematik setiap hari",
        word_bank: ["Saya", "suka", "belajar", "Matematik", "setiap", "hari", "tidur"]
      };

    default:
      return {};
  }
}

function sanitizePracticeInstruction(widgetType, rawInstruction, metadata = {}) {
  const defaultInstr =
    metadata.practice_default_instruction ||
    WIDGET_INSTRUCTION_DEFAULTS[widgetType] ||
    "Lengkapkan aktiviti interaktif di bawah.";
  const instr = String(rawInstruction || "").trim();
  if (!instr) return defaultInstr;

  // Jangan benarkan arahan widget lain terbawa ke widget yang berbeza
  if (
    widgetType !== "base_ten_blocks" &&
    /(blok asas|rumah puluh|rumah sa|puluh dan sa)/i.test(instr)
  ) {
    return defaultInstr;
  }
  if (widgetType === "base_ten_blocks" && /(seret|tarik|drag)/i.test(instr)) {
    return defaultInstr;
  }
  if (
    widgetType === "number_scale" &&
    /(seret|tarik|padan|kawasan tengah|roda|pusing|lorek|potong)/i.test(instr)
  ) {
    return defaultInstr;
  }
  if (
    widgetType === "quiz_wheel" &&
    /(seret|tarik|drag|padan|neraca|timbang|lorek|potong)/i.test(instr)
  ) {
    return defaultInstr;
  }
  if (
    widgetType === "matching_cards" &&
    /(seret|tarik|drag|roda|pusing|neraca|timbang|lorek|potong)/i.test(instr)
  ) {
    return defaultInstr;
  }
  if (
    widgetType === "drag_and_drop" &&
    /(roda|pusing|neraca|timbang|lorek|potong)/i.test(instr)
  ) {
    return defaultInstr;
  }
  if (
    widgetType === "fraction_slicer" &&
    /(seret|tarik|drag|roda|pusing|neraca|timbang)/i.test(instr)
  ) {
    return defaultInstr;
  }

  return instr;
}

/**
 * Menormalkan seed_data widget latihan interaktif supaya tidak gagal render
 * dan sentiasa menepati skema widget serta konsep subtopik.
 */
export function normalizeWidgetSeedData(widgetType, rawSeed, focusSubtopic = "", metadata = {}) {
  const seed = rawSeed && typeof rawSeed === "object" ? { ...rawSeed } : {};
  const focus = `${focusSubtopic} ${metadata.sp_description || ""} ${metadata.topic || ""}`.toLowerCase();

  if (widgetType === "quiz_wheel") {
    // Sokong jika AI tersilap guna `segments` menggantikan `questions`
    const rawQs = Array.isArray(seed.questions)
      ? seed.questions
      : Array.isArray(seed.segments)
      ? seed.segments
      : [];
    const normalizedQs = rawQs
      .filter((q) => q && (q.question || q.stem) && Array.isArray(q.options) && q.options.length >= 2)
      .map((q) => {
        const opts = q.options.map((o) => String(o));
        const corr = Number(q.correct_index);
        return {
          question: String(q.question || q.stem),
          options: opts,
          correct_index: Number.isFinite(corr) && corr >= 0 && corr < opts.length ? corr : 0,
          explanation: String(q.explanation || "Jawapan tepat!")
        };
      });
    if (normalizedQs.length > 0) {
      return { questions: normalizedQs };
    }
    return buildSubtopicAlignedFallbackSeed("quiz_wheel", focusSubtopic, metadata);
  }

  if (widgetType === "matching_cards") {
    const rawPairs = Array.isArray(seed.pairs) ? seed.pairs : [];
    const normalizedPairs = rawPairs
      .filter((p) => p && p.left !== undefined && p.right !== undefined && String(p.left).trim() && String(p.right).trim())
      .map((p) => ({
        left: String(p.left).trim(),
        right: String(p.right).trim()
      }));
    if (normalizedPairs.length >= 2) {
      return { pairs: normalizedPairs };
    }
    return buildSubtopicAlignedFallbackSeed("matching_cards", focusSubtopic, metadata);
  }

  if (widgetType === "drag_and_drop") {
    const rawItems = Array.isArray(seed.items) ? seed.items : [];
    const rawTargets = Array.isArray(seed.targets) ? seed.targets : [];
    const validTargets = rawTargets
      .filter((t) => t && t.category && t.title)
      .map((t) => ({ category: String(t.category), title: String(t.title) }));
    const targetCats = new Set(validTargets.map((t) => t.category));
    const validItems = rawItems
      .filter((it) => it && it.label && it.category && targetCats.has(String(it.category)))
      .map((it, idx) => ({
        id: String(it.id || idx + 1),
        label: String(it.label).trim(),
        category: String(it.category),
        ...(it.hint ? { hint: String(it.hint) } : {})
      }));
    if (validTargets.length >= 2 && validItems.length >= 2) {
      return { items: validItems, targets: validTargets };
    }
    return buildSubtopicAlignedFallbackSeed("drag_and_drop", focusSubtopic, metadata);
  }

  if (widgetType === "number_scale") {
    const leftVal = Number(seed.left_val);
    const rightVal = Number(seed.right_val);
    const l = Number.isFinite(leftVal) ? leftVal : 8;
    const r = Number.isFinite(rightVal) ? rightVal : 5;
    const relation = l > r ? "GREATER_THAN" : l < r ? "LESS_THAN" : "EQUAL";
    return { left_val: l, right_val: r, correct_relation: relation };
  }

  if (widgetType === "base_ten_blocks") {
    const isTeen = /(11 hingga 20|kumpulan 10)/i.test(focus);
    const num = Number(seed.target_number);
    let safeNum = Number.isFinite(num) && num >= 10 && num <= 99 ? Math.round(num) : isTeen ? 14 : 34;
    if (isTeen && (safeNum < 11 || safeNum > 19)) {
      safeNum = 14;
    }
    const rawHint = String(seed.hint || "").trim();
    const safeHint =
      !rawHint || /(seret|tarik|drag)/i.test(rawHint)
        ? `Tekan butang + atau - pada Rumah Puluh dan Rumah Sa untuk membina nombor ${safeNum}.`
        : rawHint;
    return {
      target_number: safeNum,
      hint: safeHint
    };
  }

  if (widgetType === "fraction_slicer") {
    const allowed = ["1/2", "1/4", "2/4", "3/4"];
    const tf = allowed.includes(String(seed.target_fraction)) ? String(seed.target_fraction) : "1/2";
    const shape = seed.shape_type === "rectangle" ? "rectangle" : "circle";
    return { target_fraction: tf, shape_type: shape };
  }

  if (widgetType === "sentence_builder") {
    const targetSentence = String(seed.target_sentence || "").trim();
    if (targetSentence) {
      const sentenceWords = targetSentence.split(/\s+/).filter(Boolean);
      const rawBank = Array.isArray(seed.word_bank) && seed.word_bank.length > 0
        ? seed.word_bank.map((w) => String(w).trim()).filter(Boolean)
        : sentenceWords;
      return {
        target_sentence: targetSentence,
        word_bank: rawBank
      };
    }
    return buildSubtopicAlignedFallbackSeed("sentence_builder", focusSubtopic, metadata);
  }

  return seed;
}

function syncVisualWithText(text, visual) {
  if (!visual || typeof visual !== "object") return visual;
  const rawText = String(text || "");
  const clone = JSON.parse(JSON.stringify(visual));
  const combinedSource = `${rawText} ${clone.caption || ""}`.trim();
  const t = rawText.toLowerCase();
  const combinedLower = combinedSource.toLowerCase();

  let detectedTopItem = null;
  let detectedBottomItem = null;

  if (/guli merah/i.test(combinedLower)) {
    detectedTopItem = "marble_red";
  } else if (/guli kuning/i.test(combinedLower)) {
    detectedTopItem = "marble_yellow";
  } else if (/guli biru/i.test(combinedLower)) {
    detectedTopItem = "marble_blue";
  } else if (/rambutan/i.test(combinedLower)) {
    detectedTopItem = "rambutan";
  } else if (/epal|apple/i.test(combinedLower)) {
    detectedTopItem = "apple";
  } else if (/pisang/i.test(combinedLower)) {
    detectedTopItem = "banana";
  } else if (/tembikai/i.test(combinedLower)) {
    detectedTopItem = "watermelon";
  } else if (/gula-gula/i.test(combinedLower)) {
    detectedTopItem = "candy";
  } else if (/pensel/i.test(combinedLower)) {
    detectedTopItem = "pencil_red";
  } else if (/bola/i.test(combinedLower)) {
    detectedTopItem = "ball_yellow";
  } else if (/itik/i.test(combinedLower)) {
    detectedTopItem = "duck";
  } else if (/ayam/i.test(combinedLower)) {
    detectedTopItem = "chicken";
  } else if (/kucing/i.test(combinedLower)) {
    detectedTopItem = "cat";
  } else if (/ikan/i.test(combinedLower)) {
    detectedTopItem = "fish";
  } else if (/arnab/i.test(combinedLower)) {
    detectedTopItem = "rabbit";
  } else if (/guli/i.test(combinedLower)) {
    detectedTopItem = "marble_red";
  }

  if (/guli kuning/i.test(combinedLower) && detectedTopItem === "marble_red") {
    detectedBottomItem = "marble_yellow";
  } else if (/guli biru/i.test(combinedLower) && detectedTopItem === "marble_red") {
    detectedBottomItem = "marble_blue";
  } else if (/bola hijau/i.test(combinedLower) && detectedTopItem === "ball_yellow") {
    detectedBottomItem = "ball_green";
  } else if (/pensel biru/i.test(combinedLower) && detectedTopItem === "pencil_red") {
    detectedBottomItem = "pencil_blue";
  } else {
    detectedBottomItem = detectedTopItem;
  }

  if (clone.type === "compare_groups") {
    const isArithmeticOrMulti = /(tambah|tolak|beza|jumlah|hilang)/i.test(t);
    const captionLower = String(clone.caption || "").toLowerCase();
    const captionPair = captionLower.match(
      /(\d+)\s*[a-z\s-]{0,20}\b(?:berbanding|dengan|dan|vs)\b\s*(\d+)/i
    );

    const cleanedForCount = t
      .replace(/\b\d+\s+(?:bakul|kumpulan|pinggan|kotak|beg|bekas|fasa|langkah|soalan|tahun|orang)\b/gi, " ")
      .replace(/\btahun\s+\d+\b/gi, " ");
    const numbers = cleanedForCount.match(/\d+/g)?.map(Number) || [];

    if (!isArithmeticOrMulti && captionPair) {
      clone.topCount = parseClampedInt(captionPair[1], 0, 10, clone.topCount);
      clone.bottomCount = parseClampedInt(captionPair[2], 0, 10, clone.bottomCount);
    } else if (!isArithmeticOrMulti && numbers.length === 2) {
      clone.topCount = parseClampedInt(numbers[0], 0, 10, clone.topCount);
      clone.bottomCount = parseClampedInt(numbers[1], 0, 10, clone.bottomCount);
    }

    // Semak jika label atau kapsyen menyatakan kumpulan/bakul kosong atau sifar
    if (
      /\b(?:kosong|sifar|tiada)\b/i.test(String(clone.bottomLabel || "")) &&
      /\b(?:0|sifar|kosong|tiada)\b/i.test(combinedLower) &&
      clone.bottomCount !== 0 &&
      !captionPair
    ) {
      clone.bottomCount = 0;
    }
    if (
      /\b(?:kosong|sifar|tiada)\b/i.test(String(clone.topLabel || "")) &&
      /\b(?:0|sifar|kosong|tiada)\b/i.test(combinedLower) &&
      clone.topCount !== 0 &&
      !captionPair
    ) {
      clone.topCount = 0;
    }

    if (detectedTopItem) {
      clone.topItem = detectedTopItem;
    } else if (!clone.topItem || !ALLOWED_MINI_ICONS.has(clone.topItem)) {
      clone.topItem = "apple";
    }
    if (detectedBottomItem) {
      clone.bottomItem = detectedBottomItem;
    } else if (!clone.bottomItem || !ALLOWED_MINI_ICONS.has(clone.bottomItem)) {
      clone.bottomItem = clone.topItem;
    }
    if (
      /(tambah|jumlah|\+|ayat\s+matematik)/i.test(combinedLower) &&
      !/(beza|lebih\s+banyak|lebih\s+sedikit|kurang|berbanding|banding)/i.test(combinedLower)
    ) {
      clone.showPairing = false;
    }
    if (
      (/\bgundal\b/i.test(String(clone.bottomLabel || "")) ||
        /\bgundal\b/i.test(String(clone.topLabel || ""))) &&
      (clone.bottomCount === 0 || clone.topCount === 0) &&
      !/\b(?:sifar|kosong|tiada)\b/i.test(combinedLower)
    ) {
      const tallyCount = Math.max(1, Math.min(10, Math.max(clone.topCount, clone.bottomCount)));
      return {
        type: "pictograph_visual",
        title: "Jadual Gundal",
        rows: [
          {
            label: clone.topLabel && !/gundal/i.test(clone.topLabel) ? clone.topLabel : "Objek",
            count: tallyCount,
            icon: clone.topItem || "apple",
            hideCount: false
          }
        ],
        showTally: true,
        legend: "4 palang tegak + 1 palang melintang = 5"
      };
    }
  } else if (clone.type === "shapes_visual") {
    const isShapeContext = /(bentuk|segi|bulat|kubus|kuboid|silinder|kon|piramid|sfera|bucu|sisi|permukaan)/i.test(
      combinedLower
    );
    const hasOnlySymbolLabels =
      Array.isArray(clone.shapes) &&
      clone.shapes.length > 0 &&
      clone.shapes.every((s) => /^[+\-=×÷x?]+$/i.test(String(s?.label || "").trim()));
    if (!isShapeContext && hasOnlySymbolLabels) {
      return null;
    }
  } else if (clone.type === "ten_frame_add") {
    const addMatch = t.match(/(\d{1,2})\s*(?:\+|tambah)\s*(\d{1,2})/i);
    if (addMatch) {
      const a = Number(addMatch[1]);
      const b = Number(addMatch[2]);
      if (a >= 0 && a <= 10 && b >= 0 && b <= 10) {
        clone.a = a;
        clone.b = b;
      }
    }
  } else if (clone.type === "vertical_subtraction") {
    // Hanya selaraskan jika teks mengandungi ungkapan tolak eksplisit (cth: "52 - 17" atau "52 tolak 17")
    const subMatch = t.match(/(\d{1,2})\s*(?:-|−|tolak)\s*(\d{1,2})/);
    if (subMatch) {
      const a = Number(subMatch[1]);
      const b = Number(subMatch[2]);
      if (a >= b && a >= 1 && a <= 99 && b >= 0) {
        clone.top = a;
        clone.bottom = b;
      }
    }
  } else if (clone.type === "place_value_blocks") {
    // Elak tertipu oleh nombor konseptual "10" (cth: "ikatan 10 batang lidi", "10 sa")
    const cleanedForPlaceValue = t
      .replace(/(?:ikatan|kumpulan|berkas|tukar(?:kan)?|jadi)\s*10\b/gi, " ")
      .replace(/\b10\s*(?:batang|lidi|sa|puluh|biji|blok)\b/gi, " ");
    const pvNumbers = (cleanedForPlaceValue.match(/\d+/g)?.map(Number) || []).filter(
      (n) => n >= 11 && n <= 99
    );
    if (pvNumbers.length === 1 && clone.tens === 0 && clone.ones === 0) {
      clone.tens = Math.floor(pvNumbers[0] / 10);
      clone.ones = pvNumbers[0] % 10;
    }
  }
  return clone;
}

function syncStoryToImageParams(storyHook, metadata = {}) {
  const structuredSchema = extractStoryImagePromptSchema(storyHook || {}, metadata);
  const entities = (structuredSchema.objects || []).map((obj) => ({
    entity: obj.item,
    type: "object",
    count: obj.count,
    color: obj.color || "",
    container: obj.container || "",
    owner: obj.owner || ""
  }));
  const attributes = Array.from(
    new Set((structuredSchema.objects || []).map((o) => o.color).filter(Boolean))
  );

  return {
    schema_version: structuredSchema.schema_version,
    characters: structuredSchema.characters,
    objects: structuredSchema.objects,
    action: structuredSchema.action,
    environment: structuredSchema.environment,
    entities,
    attributes,
    setting: structuredSchema.environment?.location_ms || "bilik darjah",
    generated_at: new Date().toISOString()
  };
}

function runContextValidation(aiContent, metadata = {}) {
  if (!aiContent || !aiContent.story_hook) return aiContent;
  const storyText = String(aiContent.story_hook.story_text || "").trim();
  
  const keywords = [];
  if (/epal|apple/i.test(storyText)) keywords.push("epal", "buah", "bakul");
  if (/rambutan/i.test(storyText)) keywords.push("rambutan", "kebun", "bakul");
  if (/guli/i.test(storyText)) keywords.push("guli", /cikgu|kelas/i.test(storyText) ? "kelas" : "bilik");
  if (/pensel|beg\s+sekolah/i.test(storyText)) keywords.push("pensel", "beg sekolah");
  if (/bola|taman/i.test(storyText)) keywords.push("bola", "taman permainan");
  if (/wang|ringgit|sen|beli|duit/i.test(storyText)) keywords.push("wang", "kedai buku", "syiling");
  if (/kantin|karipap|makan/i.test(storyText)) keywords.push("kantin", "karipap", "sekolah");
  if (/piza|pecahan|potong/i.test(storyText)) keywords.push("piza", "pecahan", "dapur");
  if (/lidi|berkas|puluh/i.test(storyText)) keywords.push("lidi", "puluh", "kelas");

  const structuredSchema = extractStoryImagePromptSchema(aiContent.story_hook, metadata);
  const imageParams = syncStoryToImageParams(aiContent.story_hook, metadata);

  aiContent.story_hook.context_keywords = keywords;
  aiContent.story_hook.image_prompt_schema = structuredSchema;
  aiContent.story_hook.image_generation_params = imageParams;
  aiContent.story_hook.image_prompt_enriched =
    structuredSchema.compiled_prompt || compileImagePromptFromSchema(structuredSchema);
  return aiContent;
}

/**
 * Merges AI-generated content into a pre-built lesson shell (Pustaka KSSR schema).
 */
function mergeContentIntoShell(shell, aiContent) {
  const filled = JSON.parse(JSON.stringify(shell));
  const focusSubtopic = filled.metadata.subtopic || filled.metadata.sp_description || filled.metadata.topic;
  const studentFriendlyTitle =
    (typeof aiContent.lesson_title === "string" && aiContent.lesson_title.trim()) ||
    focusSubtopic ||
    filled.metadata.sp_description;

  filled.metadata.title = studentFriendlyTitle;

  // Block 1: STORY_HOOK (with Context Validation step)
  const fixedKenaliSifar = isKenaliSifarStory(filled.metadata);
  if (aiContent.story_hook || fixedKenaliSifar) {
    const storyInput = fixedKenaliSifar
      ? { ...aiContent, story_hook: {
          story_text: KENALI_SIFAR_STORY.text,
          help_continuation: KENALI_SIFAR_STORY.question,
          mascot_dialogue: KENALI_SIFAR_STORY.narration,
          image_prompt_schema: {
            characters: [
              { name: "Aina", role: "student", age_group: "child_7_9", appearance: "Baju kurung biru kehijauan", position: "left" },
              { name: "Adam", role: "student", age_group: "child_7_9", appearance: "Baju kuning", position: "right" },
            ],
            objects: KENALI_SIFAR_STORY.objects,
            action: { primary_verb: "observing", description_ms: "Adam menjenguk ke dalam bakulnya.", description_en: "Adam peers into his basket.", interaction_focus: "Both basket interiors are visible." },
            environment: { setting_id: "home_kitchen", setting_name: "Beranda rumah", location_ms: "Beranda rumah", props: ["Meja kayu", "Dua bakul anyaman"], lighting: "Cahaya siang", mood: "Ingin tahu" },
          },
        } }
      : aiContent;
    const validatedStory = runContextValidation(storyInput, filled.metadata);
    const sh = validatedStory.story_hook;
    const storyText = String(sh.story_text || "").trim();
    const helpContinuation = String(sh.help_continuation || "").trim();
    const mascotDialogue = String(sh.mascot_dialogue || "").trim();
    const ttsScript = cleanSpeechText(
      sh.tts_script || `${storyText} ${mascotDialogue}`
    );

    filled.blocks[0].content.story_text = storyText;
    filled.blocks[0].content.help_continuation = helpContinuation;
    filled.blocks[0].content.mascot_dialogue = mascotDialogue;
    filled.blocks[0].content.tts_script = ttsScript;
    filled.blocks[0].content.image_url = sh.image_url || "";
    filled.blocks[0].content.banner_theme = sh.banner_theme || "";
    filled.blocks[0].content.image_prompt_schema = sh.image_prompt_schema || {};
    filled.blocks[0].content.image_generation_params = sh.image_generation_params || {};
    filled.blocks[0].content.context_keywords = sh.context_keywords || [];
    filled.blocks[0].content.image_prompt_enriched = sh.image_prompt_enriched || "";
  }

  // Block 2: LEARNING_OBJECTIVE
  if (aiContent.learning_objective) {
    filled.blocks[1].content.i_can_statement = String(
      aiContent.learning_objective.i_can_statement || ""
    ).trim();
  }

  // Block 3: CONCEPT_CPA
  if (aiContent.concept_cpa) {
    ["concrete", "pictorial", "abstract"].forEach((phase) => {
      if (aiContent.concept_cpa[phase]) {
        const src = aiContent.concept_cpa[phase];
        const target = filled.blocks[2].content[phase];
        target.title = String(src.title || target.title || "").trim();
        target.explanation = String(src.explanation || "").trim();
        if (phase === "concrete" || phase === "pictorial") {
          target.visual = syncVisualWithText(
            `${target.title} ${target.explanation}`,
            sanitizeVisualObject(src.visual)
          );
        } else if (phase === "abstract") {
          target.key_term = String(src.key_term || "").trim();
          target.key_definition = String(src.key_definition || "").trim();
        }
      }
    });
  }

  // Block 4: WORKED_EXAMPLE
  if (aiContent.worked_example) {
    const probStmt = String(aiContent.worked_example.problem_statement || "").trim();
    filled.blocks[3].content.problem_statement = probStmt;
    filled.blocks[3].content.visual = syncVisualWithText(
      probStmt,
      sanitizeVisualObject(aiContent.worked_example.visual)
    );
    filled.blocks[3].content.solution_steps = Array.isArray(aiContent.worked_example.solution_steps)
      ? aiContent.worked_example.solution_steps.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    filled.blocks[3].content.common_mistake = String(
      aiContent.worked_example.common_mistake || ""
    ).trim();
    filled.blocks[3].content.correct_reasoning = String(
      aiContent.worked_example.correct_reasoning || ""
    ).trim();
  }

  // Block 5: INTERACTIVE_PRACTICE
  if (aiContent.practice) {
    const wType = filled.blocks[4].content.widget_type;
    filled.blocks[4].content.instruction = sanitizePracticeInstruction(
      wType,
      aiContent.practice.instruction,
      filled.metadata
    );
    filled.blocks[4].content.seed_data = normalizeWidgetSeedData(
      wType,
      fixedKenaliSifar ? normalizeKenaliSifarPracticeSeed(aiContent.practice.seed_data) : aiContent.practice.seed_data,
      focusSubtopic,
      filled.metadata
    );
  }

  // Block 6: KNOWLEDGE_CHECK (Bank 10 Soalan Pengukuhan)
  if (Array.isArray(aiContent.quiz?.questions)) {
    filled.blocks[5].content.questions = aiContent.quiz.questions
      .filter((q) => q && (q.stem || q.question))
      .map((q, qIdx) => {
        const opts = Array.isArray(q.options) ? q.options.map((o) => String(o)) : [];
        const rawIdx = Number(q.correct_index);
        const safeIdx = Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < opts.length ? rawIdx : 0;
        const stemText = String(q.stem || q.question || "").trim();
        return {
          stem: stemText,
          visual: fixedKenaliSifar ? (q.visual ?? null) : syncVisualWithText(stemText, sanitizeVisualObject(q.visual)),
          ...(fixedKenaliSifar ? {hint:String(q.hint || "").trim()} : {}),
          options: opts,
          correct_index: safeIdx,
          explanation: String(q.explanation || "").trim(),
          round: fixedKenaliSifar ? (qIdx < 5 ? "core" : "practice") : (q.round || undefined),
          tp_level: fixedKenaliSifar ? "" : String(q.tp_level || shell.metadata.target_tp || "TP2"),
          misconception_tag: String(q.misconception_tag || "").trim()
        };
      });
  }

  // Block 7: KEY_TAKEAWAY (Poster Rumusan Bilik Darjah + Kad Imbas Interaktif)
  if (aiContent.key_takeaway) {
    const summaryPoints = Array.isArray(aiContent.key_takeaway.summary_points)
      ? aiContent.key_takeaway.summary_points.map((p) => String(p || "").trim()).filter(Boolean)
      : [];
    const flashcards = Array.isArray(aiContent.key_takeaway.flashcards)
      ? aiContent.key_takeaway.flashcards
          .filter((fc) => fc && fc.term)
          .map((fc) => ({
            term: String(fc.term || "").trim(),
            definition: String(fc.definition || "").trim()
          }))
      : [];

    filled.blocks[6].content.topic_title = studentFriendlyTitle;
    filled.blocks[6].content.sp_code = filled.metadata.sp_code;
    filled.blocks[6].content.summary_points = summaryPoints;
    filled.blocks[6].content.memory_tip = cleanSpeechText(aiContent.key_takeaway.memory_tip || "");
    filled.blocks[6].content.flashcards = flashcards;
    filled.blocks[6].content.poster = normalizePoster(
      aiContent.key_takeaway.poster,
      focusSubtopic,
      summaryPoints
    );
  }

  // Block 8: MISSION_COMPLETE
  if (aiContent.celebration) {
    filled.blocks[7].content.celebration_message = String(
      aiContent.celebration.celebration_message || ""
    ).trim();
    filled.blocks[7].content.badge_name = String(aiContent.celebration.badge_name || "").trim();
    const outcome=aiContent.celebration.mission_outcome;
    if (outcome && typeof outcome === "object") {
      const clean = (v) => typeof v === "string" ? v.trim().slice(0,600) : "";
      const objects = Array.isArray(outcome.objects) ? outcome.objects.slice(0,16)
        .filter(x => x && Number.isInteger(x.count) && x.count >= 0 && x.count <= 100 && clean(x.item))
        .map(x => ({owner:clean(x.owner), item:clean(x.item), container:clean(x.container), count:x.count})) : [];
      const scene=clean(outcome.resolved_scene);
      const caption=clean(outcome.evidence_caption);
      const direction=clean(outcome.visual_direction);
      if (scene && caption && direction) filled.blocks[7].content.mission_outcome = {
        resolved_scene:scene, evidence_caption:caption, objects, visual_direction:direction,
      };
    }

  }

  if (fixedKenaliSifar) {
    filled.blocks[0].content.zero_revision = ZERO_CAPSTONE;
    filled.blocks[1].content.i_can_statement = "Saya boleh kenal angka 0 dan bezakan bekas dengan isinya.";
    const {example,...concept} = KENALI_SIFAR_TEROKA;
    Object.assign(filled.blocks[2].content, structuredClone(concept));
    Object.assign(filled.blocks[3].content, structuredClone(example));
    Object.assign(filled.blocks[4].content, structuredClone(ZERO_PRACTICE_R2));
    Object.assign(filled.blocks[6].content, {summary_points:[...ZERO_SUMMARY],flashcards:structuredClone(ZERO_FLASH_R2),
      memory_tip:"Jika tiada benda yang kita kira, bilangannya sifar."});
  }
  return filled;
}

function parseJsonLoose(raw) {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  let cleaned = String(raw).trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error("JSON daripada model AI tidak lengkap.");
  }
}

/**
 * Calls the LLM to generate full Pustaka-grade content for a lesson shell.
 * Priority:
 *   1. Direct server-side Gemini 4 Hydrogen endpoint (/api/generate-lesson-draft)
 *   2. Base44 hosted function (generateAIContent, CONTENT_FILL_V2)
 *   3. Base44 Core.generateText
 */
async function callLLMForContent(metadata, promptOverride) {
  const prompt = promptOverride || buildContentFillPrompt(metadata);
  let lastError = null;

  // 1. Primary: Express Server Gemini 4 Hydrogen API
  try {
    const resp = await fetch("/api/generate-lesson-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        sp_code: metadata.sp_code,
        subject: metadata.subject,
        grade: metadata.grade,
        topic: metadata.topic,
        subtopic: metadata.subtopic
      })
    });

    if (resp.ok) {
      const data = await resp.json();
      if (data?.success && data?.content) {
        return {
          content: parseJsonLoose(data.content),
          provider: data.model || "gemini-4-hydrogen"
        };
      }
    } else {
      const errJson = await resp.json().catch(() => ({}));
      lastError = errJson?.error || `HTTP ${resp.status}`;
      console.warn("[aiContentFiller] /api/generate-lesson-draft failed:", lastError);
    }
  } catch (err) {
    lastError = err?.message || "Pelayan Gemini setempat tidak dapat dihubungi.";
    console.warn("[aiContentFiller] Local server draft endpoint unavailable:", lastError);
  }

  // 2. Fallback #1: Base44 backend function invoke
  if (base44?.functions?.invoke) {
    try {
      const res = await base44.functions.invoke("generateAIContent", {
        prompt,
        sp_code: metadata.sp_code,
        subject: metadata.subject,
        grade: metadata.grade,
        topic: metadata.topic,
        subtopic: metadata.subtopic,
        mode: "CONTENT_FILL_V2"
      });

      if (res?.data?.content) {
        return {
          content: parseJsonLoose(res.data.content),
          provider: "base44-gemini"
        };
      }
      if (res?.data?.error && !lastError) {
        lastError = res.data.error;
      }
    } catch (invokeErr) {
      if (!lastError) {
        lastError = invokeErr?.message || "Perkhidmatan penjanaan AI tidak dapat dihubungi.";
      }
      console.warn("[aiContentFiller] Base44 generateAIContent fallback failed:", invokeErr.message);
    }
  }

  return { content: null, provider: null, error: lastError };
}

/**
 * Deterministic fallback template ONLY when all AI providers are unreachable.
 */
function buildFallbackContent(metadata) {
  const { topic, subtopic, sk_title, sp_description, mascot, widget_type } = metadata;
  const focusSubtopic = subtopic || sp_description || sk_title || topic || "Pelajaran KSSR";

  return {
    lesson_title: focusSubtopic,
    story_hook: {
      story_text: `Hari ini ${mascot} sedang meneroka subtopik ${focusSubtopic} bersama rakan-rakan di sekolah dan memerlukan bantuan anda.`,
      help_continuation: `Mari kita bantu ${mascot} menguasai kemahiran ${focusSubtopic} langkah demi langkah.`,
      mascot_dialogue: `Hai {student_name}! Jom kita teroka subtopik ${focusSubtopic} bersama hari ini.`,
      tts_script: `Hari ini ${mascot} sedang meneroka subtopik ${focusSubtopic}. Hai kawan! Jom kita belajar bersama hari ini.`
    },
    learning_objective: {
      i_can_statement: `Saya boleh memahami dan menguasai ${focusSubtopic}.`
    },
    concept_cpa: {
      concrete: {
        title: "Peringkat Konkrit (Objek Sebenar)",
        explanation: `Mari kita gunakan objek sebenar di sekeliling kita untuk memahami ${focusSubtopic} secara jelas.`,
        visual: null
      },
      pictorial: {
        title: "Peringkat Bergambar (Rajah & Visual)",
        explanation: `Perhatikan susunan dan gambar rajah bagi melihat bagaimana ${focusSubtopic} berfungsi.`,
        visual: null
      },
      abstract: {
        title: "Peringkat Abstrak (Simbol & Petua)",
        explanation: `Gunakan simbol, nombor, dan istilah rasmi KSSR untuk menulis jawapan bagi ${focusSubtopic} dengan tepat.`,
        key_term: focusSubtopic,
        key_definition: `Konsep utama yang dipelajari dalam subtopik ${focusSubtopic}.`
      }
    },
    worked_example: {
      problem_statement: `Selesaikan soalan contoh berikut bagi ${focusSubtopic}.`,
      visual: null,
      solution_steps: [
        `Langkah 1: Baca soalan dan kenal pasti maklumat penting berkaitan ${focusSubtopic}.`,
        "Langkah 2: Susun maklumat atau kira dengan teliti.",
        "Langkah 3: Semak dan tulis jawapan akhir dengan tepat."
      ],
      common_mistake: "Tergesa-gesa menjawab tanpa menyemak semula langkah pengiraan.",
      correct_reasoning: "Semak setiap langkah secara teratur supaya jawapan sentiasa tepat."
    },
    practice: {
      instruction:
        metadata.practice_default_instruction ||
        WIDGET_INSTRUCTION_DEFAULTS[widget_type] ||
        `Lengkapkan aktiviti interaktif bagi ${focusSubtopic} di bawah.`,
      seed_data: buildSubtopicAlignedFallbackSeed(widget_type, focusSubtopic, metadata)
    },
    quiz: {
      questions: [
        {
          stem: `Soalan draf 1 bagi ${focusSubtopic} (sila sunting sebelum terbit).`,
          visual: null,
          options: ["Jawapan 1", "Jawapan 2", "Jawapan 3", "Jawapan 4"],
          correct_index: 0,
          explanation: "Penerangan jawapan 1.",
          tp_level: "TP1",
          misconception_tag: "asas"
        },
        {
          stem: `Soalan draf 2 bagi ${focusSubtopic} (sila sunting sebelum terbit).`,
          visual: null,
          options: ["Jawapan 1", "Jawapan 2", "Jawapan 3", "Jawapan 4"],
          correct_index: 1,
          explanation: "Penerangan jawapan 2.",
          tp_level: "TP2",
          misconception_tag: "faham"
        },
        {
          stem: `Soalan draf 3 bagi ${focusSubtopic} (sila sunting sebelum terbit).`,
          visual: null,
          options: ["Jawapan 1", "Jawapan 2", "Jawapan 3", "Jawapan 4"],
          correct_index: 2,
          explanation: "Penerangan jawapan 3.",
          tp_level: "TP3",
          misconception_tag: "aplikasi"
        }
      ]
    },
    key_takeaway: {
      poster: {
        theme: "emerald",
        posterTitle: focusSubtopic.toUpperCase(),
        tagline: "Ingat 3 konsep utama subtopik ini!",
        heroVisual: null,
        posterCards: [
          { badge: "ISI 1", label: "Kenali Konsep", note: `Fahami maksud asas ${focusSubtopic}.` },
          { badge: "ISI 2", label: "Langkah Betul", note: "Ikut langkah secara tersusun." },
          { badge: "ISI 3", label: "Semak Semula", note: "Sentiasa semak jawapan akhir." }
        ],
        flashcardVisuals: [
          { symbol: "01", accent: "emerald" },
          { symbol: "02", accent: "amber" },
          { symbol: "03", accent: "sky" }
        ]
      },
      summary_points: [
        `Memahami konsep asas ${focusSubtopic} dengan jelas.`,
        "Menggunakan langkah yang tersusun untuk menyelesaikan soalan.",
        "Mengaplikasikan kemahiran ini dalam situasi harian."
      ],
      memory_tip: "Fahami konsep dahulu, semak langkah satu demi satu, pasti jawapan tepat!",
      flashcards: [
        { term: focusSubtopic, definition: `Asas penguasaan subtopik ${focusSubtopic} mengikut DSKP.` },
        { term: "Langkah Semakan", definition: "Semak semula setiap jawapan sebelum hantar." },
        { term: "Aplikasi Harian", definition: "Gunakan kemahiran ini dalam kehidupan seharian." }
      ]
    },
    celebration: {
      celebration_message: `Tahniah {student_name}! Anda telah berjaya menyelesaikan subtopik ${focusSubtopic}.`,
      badge_name: `Wira ${focusSubtopic}`
    }
  };
}

/**
 * Main entry point: Generates a complete, Pustaka-aligned, validated 8-block lesson.
 */
export async function generateLesson({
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
  // PHASE 1: Deterministic Shell Assembly (aligned with Pustaka KSSR)
  const shell = buildLessonShell({
    subject,
    grade,
    sk_code,
    sk_title,
    sp_code,
    sp_description,
    topic,
    subtopic,
    target_tp
  });

  if (isKenaliSifarStory(shell.metadata)) return generateValidatedKenaliSifar(shell);

  // PHASE 2: AI Content Fill via Gemini 4 Hydrogen (/api/generate-lesson-draft)
  const { content: aiContentRaw, provider, error: llmError } = await callLLMForContent(shell.metadata);
  let aiContent = aiContentRaw;
  let usedFallback = false;

  if (!aiContent) {
    console.warn("[aiContentFiller] AI content generation offline. Using editable draft template.", llmError);
    aiContent = buildFallbackContent(shell.metadata);
    usedFallback = true;
  }

  const filledShell = mergeContentIntoShell(shell, aiContent);
  filledShell.is_fallback = usedFallback;
  filledShell.ai_provider = provider || "offline-template";

  // PHASE 3: Validation
  const validation = validateLessonShell(filledShell);
  const prompt = buildContentFillPrompt(shell.metadata);

  return {
    success: validation.valid,
    lesson: filledShell,
    validation,
    prompt_used: prompt,
    ai_provider: provider,
    ai_error: llmError,
    ai_content_received: !usedFallback,
    is_fallback: usedFallback,
    metadata: shell.metadata
  };
}

/**
 * Scoped retry: use the stricter pilot prompt and validate both raw provider data
 * and the merged editor shape. Other subjects keep the original pipeline.
 */
async function generateValidatedKenaliSifar(shell) {
  const basePrompt = buildContentFillPrompt(shell.metadata);
  let prompt = basePrompt;
  let repairBase = null;
  let lastErrors = [];
  const trace = { attempts: 0, raw_question_counts: [], repair_used: false, provider: null };

  for (let attempt = 0; attempt < 3; attempt++) {
    trace.attempts = attempt + 1;
    const generated = await callLLMForContent(shell.metadata, prompt);
    trace.provider = generated.provider || trace.provider;
    if (!generated.content) {
      trace.raw_question_counts.push(0);
      lastErrors = ["Tiada hasil penjanaan AI diterima. Sila cuba semula apabila penjana tersedia."];
    } else {
      const rawQs = generated.content?.quiz?.questions;
      trace.raw_question_counts.push(Array.isArray(rawQs) ? rawQs.length : 0);
      const candidate = repairBase
        ? { ...repairBase, quiz: generated.content.quiz }
        : generated.content;
      const rawBank = validateKenaliSifarQuestionBank(candidate.quiz?.questions);
      if (!rawBank.valid) {
        // The general merger normalizes indices to zero; reject bad raw answers before it can hide them.
        lastErrors = rawBank.errors;
        if (!repairBase &&
            ["learning_objective", "concept_cpa", "worked_example", "practice", "key_takeaway", "celebration"]
              .every((key) => candidate[key] && typeof candidate[key] === "object")) {
          repairBase = candidate;
        }
      } else {
        const filledShell = mergeContentIntoShell(shell, candidate);
        filledShell.is_fallback = false;
        filledShell.ai_provider = generated.provider;
        if (filledShell.blocks?.[7]?.content) {
          filledShell.blocks[7].content.total_xp = 0;
          filledShell.blocks[7].content.total_coins = 0;
        }
        const standard = validateLessonShell(filledShell);
        const pilot = validateKenaliSifarDraft(filledShell);
        lastErrors = [...new Set([...pilot.errors, ...standard.errors])];
        if (lastErrors.length === 0) {
          return {
            success: true,
            lesson: filledShell,
            validation: { valid: true, errors: [], warnings: standard.warnings },
            prompt_used: basePrompt,
            ai_provider: generated.provider,
            ai_error: null,
            ai_content_received: true,
            is_fallback: false,
            generation_trace: trace,
            metadata: shell.metadata
          };
        }
      }
    }

    if (attempt < 2) {
      const diagnostics = lastErrors.slice(0, 6).join(" ");
      if (repairBase) {
        trace.repair_used = true;
        prompt = buildKenaliSifarQuizRepairPrompt(diagnostics);
      } else {
        prompt =
          basePrompt +
          "\n\nSEMAKAN PERCUBAAN SEBELUMNYA GAGAL. Jana semula satu objek JSON lengkap dengan semua 8 blok. Utamakan tepat 10 soalan sebenar (5 pengukuhan utama + 5 Laluan Rahsia), berbeza, dengan empat pilihan unik dan indeks jawapan integer 0 hingga 3. Baiki perkara berikut: " +
          diagnostics;
      }
    }
  }

  const error = new Error(
    "Draf Kenali Sifar tidak lulus selepas cubaan pembaikan (" +
      trace.attempts +
      " cubaan; bilangan soalan mentah: " +
      trace.raw_question_counts.join(" -> ") +
      "). " +
      lastErrors.slice(0, 2).join(" ")
  );
  error.validation = { valid: false, errors: lastErrors, warnings: [] };
  error.generation_trace = trace;
  throw error;
}

/**
 * Regenerates ONLY the 10-question bank for an existing Kenali Sifar draft,
 * preserving all other 7 valid blocks untouched.
 */
export async function regenerateKenaliSifarQuestionBankOnly(lesson, diagnostics = "") {
  if (!lesson || !Array.isArray(lesson.blocks)) {
    throw new Error("Draf pelajaran tidak sah.");
  }
  const metadata = lesson.metadata || lesson.meta || {};
  const prompt = buildKenaliSifarQuizRepairPrompt(
    diagnostics || "Jana tepat 10 soalan unik (5 pengukuhan utama + 5 pilihan Laluan Rahsia)."
  );

  let lastErrors = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const repairPrompt =
      attempt === 0
        ? prompt
        : buildKenaliSifarQuizRepairPrompt(lastErrors.slice(0, 6).join(" "));
    const generated = await callLLMForContent(metadata, repairPrompt);
    const rawQuestions = generated?.content?.quiz?.questions;
    const check = validateKenaliSifarQuestionBank(rawQuestions, { revised:true });
    if (check.valid) {
      const updated = JSON.parse(JSON.stringify(lesson));
      const quizIdx = updated.blocks.findIndex((b) => b?.block_type === "KNOWLEDGE_CHECK");
      if (quizIdx === -1) throw new Error("Blok KNOWLEDGE_CHECK tidak dijumpai dalam draf.");
      const normalizedQuestions = rawQuestions.map((q, idx) => ({
        stem: String(q.stem || q.question || "").trim(),
        visual: q.visual ?? null,
        hint: String(q.hint || "").trim(),
        options: q.options.map((o) => String(o).trim()),
        correct_index: Number(q.correct_index),
        explanation: String(q.explanation || "").trim(),
        round: idx < 5 ? "core" : "practice",
        tp_level: "",
        misconception_tag: String(q.misconception_tag || "isi_vs_bekas").trim(),
      }));
      updated.blocks[quizIdx].content = {
        ...(updated.blocks[quizIdx].content || {}),
        questions: normalizedQuestions,
      };
      if (updated.blocks[quizIdx].payload) {
        updated.blocks[quizIdx].payload = updated.blocks[quizIdx].content;
      }
      return {
        success: true,
        lesson: updated,
        question_count: normalizedQuestions.length,
        provider: generated.provider,
      };
    }
    lastErrors = check.errors;
  }

  const err = new Error(
    "Gagal menjana semula 10 soalan Kenali Sifar: " + lastErrors.slice(0, 3).join(" ")
  );
  err.validation = { valid: false, errors: lastErrors };
  throw err;
}

function buildKenaliSifarQuizRepairPrompt(diagnostics) {
  return [
    "TUGAS RINGKAS: baiki bank soalan Kenali Sifar sahaja untuk Matematik Tahun 1, SP 1.2.1.",
    "Pulangkan hanya satu objek JSON berbentuk {\"quiz\":{\"questions\":[...]}}. questions MESTI mengandungi TEPAT 10 soalan lengkap: 5 soalan pertama (round: \"core\") ialah Pengukuhan Utama, dan 5 soalan berikutnya (round: \"practice\") ialah soalan pilihan dalam Laluan Rahsia. Jangan jana semula kisah, nota, latihan, atau rumusan.",
    "Ini ialah latihan ingatan, BUKAN penilaian TP. Setiap soalan menggunakan stem, visual (rajah berstruktur atau null), hint (petunjuk), options (empat teks berbeza), correct_index (integer 0–3), explanation (satu ayat maklum balas pendek Bahasa Melayu sesuai untuk Tahun 1), round (\"core\" atau \"practice\"), dan misconception_tag.",
    "Gunakan ayat ringkas Bahasa Melayu Malaysia. Tiga soalan teras WAJIB menggunakan rajah berstruktur: isi sifar, satu bekas kosong, dan isi bukan sifar. Bentuk visual {type:zero_container,container:bakul/kotak/mangkuk/pinggan,item:epal/pensel/guli/biskut/buku/pemadam,count:0..5,target:isi/bekas}. Bagi rajah, beri pilihan jawapan dalam bentuk angka teks. Jawapan bagi target bekas ialah 1, bagi isi ialah count. Untuk soalan teks guna visual:null. Isi hint dengan petunjuk khusus tanpa membocorkan jawapan. Jangan guna operasi, nilai tempat, gambar bebas, TP, XP atau syiling bonus.",
    "Untuk nota pengembaraan Tahun 1, setiap item Pengukuhan perlukan sebab ringkas bagi jawapan betul melalui medan explanation, dan petunjuk lembut tanpa membocorkan jawapan melalui hint. Selepas jawapan lengkap betul, aplikasi sahaja mengurus konfeti ringkas, tepukan, kemudian narasi jika ada; jangan jana aset/URL, jangan letak sorakan sebagai isi explanation, jangan beri ganjaran TP/XP/syiling. Jawapan salah kekal pada soalan tanpa sorakan. Kawalan senyap dan kurang gerak dihormati.",
    "Jika menggunakan adegan asal, Aina ada 5 epal merah di dalam bakul kirinya dan bakul Adam di kanan tiada epal. Jangan kelirukan isi dan bekas.",
    "Baiki isu penghasilan sebelum ini: " + diagnostics
  ].join("\n");
}

/**
 * Retry-per-field: Regenerates specific blocks if validation failed.
 */
export async function retryFailedBlocks(lesson, failedFields = []) {
  if (!lesson || failedFields.length === 0) return lesson;

  const metadata = lesson.metadata;
  const { content: aiContent } = await callLLMForContent(metadata);
  if (!aiContent) return lesson;

  const updated = JSON.parse(JSON.stringify(lesson));
  const fieldToBlockIndex = {
    story_hook: 0,
    learning_objective: 1,
    concept_cpa: 2,
    worked_example: 3,
    practice: 4,
    quiz: 5,
    key_takeaway: 6,
    celebration: 7
  };

  const tempFilled = mergeContentIntoShell(lesson, aiContent);

  failedFields.forEach((field) => {
    const idx = fieldToBlockIndex[field];
    if (idx !== undefined && tempFilled.blocks[idx]) {
      updated.blocks[idx].content = tempFilled.blocks[idx].content;
    }
  });

  return updated;
}

/**
 * Generates the exact aligned AI prompt text without calling the LLM.
 * Used in Admin Content Studio so admin can inspect the exact prompt for any selected subtopic.
 */
export function previewPrompt(params) {
  const shell = buildLessonShell(params);
  return buildContentFillPrompt(shell.metadata);
}
