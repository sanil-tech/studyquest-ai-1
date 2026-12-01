// src/utils/visualDiagnosticsExtractor.js
// Pengekstrak Diagnostik Visual Deterministik untuk Pratonton Pelajaran KSSR
// Mengekstrak kata kunci tepat, entiti (watak, objek, bilangan, bekas, aksi, latar),
// dan rasional pemilihan elemen visual AI bagi setiap kad/blok sebelum imej dijana.

import { extractStoryImagePromptSchema } from "@/utils/storyImagePromptSchema";
import { analyzeStoryScene, resolveStoryBanner } from "@/utils/storyBannerResolver";
import { describeFlashcardVisualKind } from "@/components/lesson/FlashcardVisual";
import { getVisualStylePreset } from "@/utils/generateDynamicImagePrompt";

const KNOWN_CHARACTER_NAMES = [
  "Cikgu Farah",
  "Cikgu Aisyah",
  "Cikgu Hakim",
  "Cikgu",
  "Ibu",
  "Emak",
  "Pak Cik",
  "Mak Cik",
  "Mei Ling",
  "Aina",
  "Adam",
  "Amir",
  "Siti",
  "Farah",
  "Raju",
  "Ali",
  "Sara",
  "Haziq"
];

const OBJECT_LEXICON = [
  "guli",
  "epal",
  "rambutan",
  "pensel",
  "bola",
  "karipap",
  "kuih",
  "biskut",
  "gula-gula",
  "piza",
  "pizza",
  "kek",
  "lidi",
  "buku",
  "pemadam",
  "klip kertas",
  "cawan",
  "botol",
  "pisang",
  "tembikai",
  "mangga",
  "itik",
  "ayam",
  "ikan",
  "arnab",
  "kucing",
  "wang",
  "duit",
  "syiling",
  "blok",
  "batang puluh",
  "kubus sa",
  "jam",
  "jarum pendek",
  "jarum panjang",
  "kubus",
  "kuboid",
  "silinder",
  "sfera",
  "piramid",
  "kon",
  "segi empat sama",
  "segi empat tepat",
  "segi tiga",
  "bulatan"
];

const CONTAINER_LEXICON = [
  "bekas rujukan",
  "bekas besar",
  "bekas",
  "bakul kosong",
  "bakul penuh",
  "bakul",
  "balang",
  "beg sekolah",
  "beg",
  "pinggan",
  "dulang",
  "kotak",
  "meja",
  "papan putih"
];

const CONCEPT_ACTION_LEXICON = [
  "genggam",
  "menganggar",
  "anggaran",
  "rujukan",
  "lebih banyak",
  "lebih sedikit",
  "sama banyak",
  "sifar",
  "kosong",
  "tiada isi",
  "tiada",
  "bundar",
  "puluh terdekat",
  "nilai tempat",
  "nilai digit",
  "puluh",
  "sa",
  "ratus",
  "tambah",
  "jumlah",
  "tolak",
  "baki",
  "kumpul semula",
  "pinjam",
  "pecahan",
  "setengah",
  "separuh",
  "suku",
  "tiga suku",
  "sama besar",
  "tidak sama",
  "ringgit",
  "sen",
  "pukul",
  "minit",
  "panjang",
  "pendek",
  "berat",
  "ringan",
  "isi padu",
  "penuh",
  "piktograf",
  "gundal",
  "mengira",
  "membanding",
  "menyusun",
  "mengemas",
  "membayar",
  "mengukur",
  "mengelas"
];

const LOCATION_LEXICON = [
  "bilik darjah",
  "kelas",
  "bilik permainan",
  "bilik mereka",
  "bilik tidur",
  "di rumah",
  "kebun",
  "dusun",
  "taman permainan",
  "padang",
  "kantin",
  "kedai buku",
  "koperasi",
  "kaunter",
  "dapur",
  "sekolah"
];

const COLOR_LEXICON = ["merah", "kuning", "biru", "hijau", "ungu", "oren"];

const VISUAL_TYPE_LABELS = {
  compare_groups: "Perbandingan Kumpulan Objek (SVG)",
  place_value_blocks: "Blok Asas 10 · Rumah Puluh & Sa (SVG)",
  number_line_hill: "Bukit Garis Nombor · Pembundaran (SVG)",
  ten_frame_add: "Bingkai Sepuluh · Tambah (SVG)",
  vertical_subtraction: "Bentuk Lazim Tolak · Puluh & Sa (SVG)",
  fraction_visual: "Rajah Pecahan Piza/Kek (SVG)",
  money_visual: "Rajah Wang Syiling & Kertas Malaysia (SVG)",
  analog_clock: "Muka Jam Analog & Jarum (SVG)",
  measure_visual: "Rajah Sukatan Bukan Piawai (SVG)",
  shapes_visual: "Rajah Bentuk Geometri 3D & 2D (SVG)",
  pictograph_visual: "Rajah Piktograf & Gundal (SVG)"
};

const WIDGET_RATIONALE_MAP = {
  base_ten_blocks: "Membina nombor atau nilai tempat Puluh & Sa menggunakan blok asas sepuluh interaktif.",
  number_scale: "Membandingkan dua nilai atau kuantiti secara langsung dengan simbol <, >, atau =.",
  fraction_slicer: "Membahagikan dan melorek bahagian pecahan sama besar secara visual.",
  drag_and_drop: "Mengelaskan, memadan atau menyusun objek/konsep ke zon jawapan yang betul.",
  matching_cards: "Memadankan pasangan konsep, simbol, atau nilai yang sepadan.",
  quiz_wheel: "Cabaran pusingan soalan pantas yang menjana soalan khusus mengikut subtopik.",
  sentence_builder: "Menyusun perkataan atau ayat matematik mengikut urutan tatabahasa/konsep yang betul."
};

function stripMascotNames(raw = "") {
  return String(raw || "")
    .replace(/suku\s+penyu/gi, "")
    .replace(/ejen\s+suku/gi, "")
    .trim();
}

function uniqueStrings(arr = []) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const clean = String(item || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

function matchLexiconTerms(text, lexicon) {
  const clean = stripMascotNames(text);
  const found = [];
  for (const term of lexicon) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const rx = new RegExp(`\\b${escaped}\\b`, "i");
    const m = clean.match(rx);
    if (m) {
      found.push(m[0]);
    }
  }
  return uniqueStrings(found);
}

/**
 * Mengekstrak entiti dan kata kunci tepat daripada mana-mana teks kad pelajaran.
 */
export function extractMatchedEntitiesFromText(rawText = "") {
  const clean = stripMascotNames(rawText);

  // 1. Watak
  const characters = [];
  for (const name of KNOWN_CHARACTER_NAMES) {
    if (name === "Farah" && characters.includes("Cikgu Farah")) continue;
    if (name === "Cikgu" && characters.some((c) => c.startsWith("Cikgu "))) continue;
    const rx = new RegExp(`\\b${name.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (rx.test(clean)) {
      characters.push(name);
    }
  }

  // 2. Kumpulan objek berkuantiti (cth: "5 guli merah", "0 epal", "tiada epal")
  const quantifiedRegex =
    /(\d+|tiada|kosong|sifar)\s*(?:biji|batang|buah|ekor|keping|helai|ikat|berkas|bungkus|kotak|cawan|botol|klip(?:\s+kertas)?)?\s*(guli|pensel|epal|rambutan|bola|karipap|kuih|biskut|gula-gula|piza|pizza|kek|lidi|wang|duit|syiling|buku|itik|ayam|ikan|arnab|kucing|cawan|botol|klip\s+kertas|blok)\s*(merah|kuning|biru|hijau|ungu|oren)?/gi;
  const quantifiedItems = [];
  for (const m of clean.matchAll(quantifiedRegex)) {
    const qtyRaw = m[1].toLowerCase();
    const qty = /^(tiada|kosong|sifar)$/.test(qtyRaw) ? `0 (${m[1]})` : m[1];
    const obj = m[2];
    const col = m[3] ? ` ${m[3]}` : "";
    quantifiedItems.push(`${qty} ${obj}${col}`.trim());
  }

  // 3. Nombor, pecahan, mata wang & masa
  const currencyMatches = [...clean.matchAll(/\bRM\s*\d+(?:\.\d{2})?|\b\d+\s*sen\b/gi)].map((m) => m[0]);
  const fractionMatches = [...clean.matchAll(/\b\d+\s*\/\s*\d+\b/g)].map((m) => m[0].replace(/\s+/g, ""));
  const numberMatches = [...clean.matchAll(/\b\d+\b/g)].map((m) => Number(m[0]));

  // 4. Leksikon khusus
  const objects = matchLexiconTerms(clean, OBJECT_LEXICON);
  const containers = matchLexiconTerms(clean, CONTAINER_LEXICON);
  const colors = matchLexiconTerms(clean, COLOR_LEXICON);
  const concepts = matchLexiconTerms(clean, CONCEPT_ACTION_LEXICON);
  const locations = matchLexiconTerms(clean, LOCATION_LEXICON);

  const keywords = uniqueStrings([
    ...characters,
    ...quantifiedItems,
    ...objects,
    ...containers,
    ...colors,
    ...concepts,
    ...locations,
    ...currencyMatches,
    ...fractionMatches
  ]);

  return {
    characters: uniqueStrings(characters),
    quantifiedItems: uniqueStrings(quantifiedItems),
    objects,
    containers,
    colors,
    concepts,
    locations,
    numbers: Array.from(new Set(numberMatches)),
    currencyMatches: uniqueStrings(currencyMatches),
    fractionMatches: uniqueStrings(fractionMatches),
    keywords
  };
}

/**
 * Menghuraikan gambarajah MathVisualDiagram dan menyemak keselarasan dengan teks kad.
 */
export function extractVisualDiagramDiagnostics(visual, sourceText = "") {
  if (!visual || !visual.type) {
    return null;
  }

  const textEntities = extractMatchedEntitiesFromText(sourceText);
  const type = visual.type;
  const label = VISUAL_TYPE_LABELS[type] || `Rajah Visual (${type})`;
  const elements = [];
  let rationale = "";
  const visualNumbers = [];

  switch (type) {
    case "compare_groups": {
      const topCount = Number(visual.topCount ?? 0);
      const bottomCount = Number(visual.bottomCount ?? 0);
      visualNumbers.push(topCount);
      if (!visual.singleGroup) visualNumbers.push(bottomCount);

      elements.push({
        label: "Kumpulan Atas",
        value: `${visual.topLabel || "Kumpulan 1"}: ${topCount} × ${visual.topItem || "objek"}`
      });
      if (!visual.singleGroup) {
        elements.push({
          label: "Kumpulan Bawah",
          value:
            bottomCount === 0
              ? `${visual.bottomLabel || "Kumpulan 2"}: 0 (Paparan Kosong)`
              : `${visual.bottomLabel || "Kumpulan 2"}: ${bottomCount} × ${visual.bottomItem || "objek"}`
        });
      }
      if (visual.showPairing && !visual.singleGroup) {
        elements.push({ label: "Padanan 1-ke-1", value: "Aktif (garisan putus + sorotan baki)" });
      }
      rationale = visual.singleGroup
        ? `Rajah '${type}' dipilih untuk memaparkan tepat ${topCount} ikon '${visual.topItem || "objek"}' secara konkrit.`
        : `Rajah '${type}' dipilih untuk membandingkan '${visual.topLabel || "Atas"}' (${topCount} ${visual.topItem || "objek"}) dengan '${visual.bottomLabel || "Bawah"}' (${bottomCount} ${visual.bottomItem || "objek"}).`;
      break;
    }

    case "place_value_blocks": {
      const tens = Number(visual.tens ?? 0);
      const ones = Number(visual.ones ?? 0);
      const total = tens * 10 + ones;
      visualNumbers.push(tens, ones, total);
      elements.push({ label: "Rumah Puluh", value: `${tens} rod (${tens * 10})` });
      elements.push({ label: "Rumah Sa", value: `${ones} kubus (${ones})` });
      if (visual.highlight && visual.highlight !== "none") {
        elements.push({ label: "Sorotan Nilai", value: visual.highlight === "tens" ? "Puluh" : "Sa" });
      }
      rationale = `Blok asas sepuluh '${type}' dipilih bagi memvisualisasikan nilai ${total} kepada ${tens} Puluh dan ${ones} Sa.`;
      break;
    }

    case "number_line_hill": {
      const start = Number(visual.start ?? 20);
      const target = Number(visual.target ?? 27);
      const end = start + 10;
      visualNumbers.push(start, target, end);
      elements.push({ label: "Julat Garis", value: `${start} hingga ${end}` });
      elements.push({ label: "Nombor Sasaran", value: `${target}` });
      rationale = `Bukit nombor '${type}' menunjukkan kedudukan ${target} di antara ${start} dan ${end} untuk menentukan pembundaran.`;
      break;
    }

    case "ten_frame_add": {
      const a = Number(visual.a ?? 0);
      const b = Number(visual.b ?? 0);
      visualNumbers.push(a, b, a + b);
      elements.push({ label: "Bingkai 10", value: `${a} + ${visual.hideSecond ? "?" : b} = ${visual.showAnswer !== false ? a + b : "?"}` });
      rationale = `Bingkai sepuluh dipilih untuk memvisualisasikan gabungan ${a} pembilang hijau dan ${b} pembilang jingga.`;
      break;
    }

    case "vertical_subtraction": {
      const top = Number(visual.top ?? 0);
      const bottom = Number(visual.bottom ?? 0);
      visualNumbers.push(top, bottom, top - bottom);
      elements.push({ label: "Operasi Lazim", value: `${top} − ${bottom} = ${visual.showAnswer ? top - bottom : "?"}` });
      rationale = `Susunan lajur Puluh & Sa dipilih untuk menunjukkan proses tolak${top % 10 < bottom % 10 ? " dengan kumpul semula" : ""}.`;
      break;
    }

    case "fraction_visual": {
      const items = Array.isArray(visual.items) ? visual.items : [];
      items.forEach((it) => {
        if (Number.isFinite(Number(it.numerator))) visualNumbers.push(Number(it.numerator));
        if (Number.isFinite(Number(it.denominator))) visualNumbers.push(Number(it.denominator));
      });
      elements.push({
        label: "Bahagian Pecahan",
        value: items
          .map((it) => (it.unequal ? `${it.label || "Tidak sama"} (tak sama besar)` : `${it.numerator}/${it.denominator}${it.label ? ` (${it.label})` : ""}`))
          .join(" · ") || "Pecahan"
      });
      rationale = "Rajah bulatan pecahan dipilih supaya murid melihat pembahagian sama rata dan kawasan berlorek secara langsung.";
      break;
    }

    case "money_visual": {
      const items = Array.isArray(visual.items) ? visual.items : [];
      elements.push({ label: "Mata Wang", value: items.join(" + ") || "Wang Malaysia" });
      rationale = `Rajah wang '${items.join(", ")}' memadankan denominasi syiling/wang kertas Malaysia yang disebut dalam teks.`;
      break;
    }

    case "analog_clock": {
      const clocks = visual.clocks || [{ hour: visual.hour ?? 4, minute: visual.minute ?? 0, label: visual.label || "" }];
      elements.push({
        label: "Bacaan Jam",
        value: clocks.map((c) => `${c.hour}:${String(c.minute ?? 0).padStart(2, "0")}${c.label ? ` (${c.label})` : ""}`).join(" · ")
      });
      rationale = "Muka jam analog berkod warna dipilih untuk membezakan jarum pendek (jam) dan jarum panjang (minit).";
      break;
    }

    case "measure_visual": {
      const mode = visual.mode || "length_clips";
      elements.push({ label: "Mod Sukatan", value: mode });
      if (mode === "balance_scale") {
        elements.push({ label: "Neraca", value: `${visual.leftLabel || "Kiri"} vs ${visual.rightLabel || "Kanan"}` });
      } else if (mode === "volume_cups") {
        elements.push({ label: "Isi Padu", value: `${visual.bottles ?? 1} botol = ${visual.cups ?? 0} cawan` });
      } else {
        elements.push({ label: "Ukuran Klip", value: `${visual.labelTop || "Objek 1"} (${visual.clipsTop ?? 0}) · ${visual.labelBottom || "Objek 2"} (${visual.clipsBottom ?? 0})` });
      }
      rationale = `Rajah sukatan '${mode}' dipilih untuk menunjukkan perbandingan unit bukan piawai daripada teks.`;
      break;
    }

    case "shapes_visual": {
      const shapes = Array.isArray(visual.shapes) ? visual.shapes : [];
      elements.push({ label: "Bentuk", value: shapes.map((s) => s.label || s.shape).join(" · ") || "Bentuk geometri" });
      rationale = "Rajah bentuk geometri 2D/3D dipilih supaya murid dapat mengenal pasti sisi, bucu, dan permukaan.";
      break;
    }

    case "pictograph_visual": {
      const rows = Array.isArray(visual.rows) ? visual.rows : [];
      elements.push({
        label: visual.showTally ? "Data Gundal" : "Baris Piktograf",
        value: rows.map((r) => `${r.label}: ${r.count}`).join(" · ") || "Jadual data"
      });
      rationale = "Piktograf/gundal dipilih untuk memaparkan kekerapan setiap kategori data secara tersusun.";
      break;
    }

    default:
      rationale = `Komponen visual '${type}' dipaparkan berdasarkan struktur konsep kad.`;
  }

  // Semak padanan nombor antara teks dan visual
  const textNumSet = new Set(textEntities.numbers);
  const matchedNums = Array.from(new Set(visualNumbers.filter((n) => textNumSet.has(n))));
  const syncNote =
    matchedNums.length > 0
      ? `Disahkan: Kuantiti teks [${matchedNums.join(", ")}] sepadan dengan rajah visual.`
      : textEntities.numbers.length > 0
      ? `Nombor teks [${textEntities.numbers.join(", ")}] · Rajah memaparkan nilai perwakilan [${Array.from(new Set(visualNumbers)).join(", ")}].`
      : "Rajah dijana mengikut konsep topik kad.";

  return {
    type,
    label,
    elements,
    rationale,
    syncNote,
    caption: visual.caption || ""
  };
}

function traceBannerSelectionReason(content = {}, schema = {}) {
  const candidateImg = String(content?.image_url || content?.visual_url || "").trim();
  const storyOnly = stripMascotNames(`${content?.story_text || ""} ${content?.help_continuation || ""}`).toLowerCase();
  const rawTheme = String(content?.banner_theme || "").trim().toLowerCase();

  if (candidateImg) {
    return `Menggunakan imej tersuai (image_url) yang telah dijana/ditetapkan untuk cerita ini.`;
  }
  if (/(beg\s+sekolah|\bpensel\b)/i.test(storyOnly) && !/(wang|ringgit|\bsen\b|duit|syiling|bayar|kedai\s+buku|koperasi|kaunter)/i.test(storyOnly)) {
    return "Kata kunci cerita 'beg sekolah' / 'pensel' dikesan -> dipetakan ke tema 'beg_sekolah_pensel'.";
  }
  if (/\bguli\b/i.test(storyOnly)) {
    if (rawTheme === "guli_bakul_bilik" || (/(di\s+dalam\s+bilik|bilik\s+mereka|bilik\s+permainan|di\s+rumah)/i.test(storyOnly) && !/\bcikgu\b/i.test(storyOnly))) {
      return "Kata kunci 'guli' + latar rumah/bilik dikesan -> dipetakan ke tema 'guli_bakul_bilik'.";
    }
    return "Kata kunci 'guli' + konteks kelas/cikgu dikesan -> dipetakan ke tema 'cikgu_bekas_guli'.";
  }
  if (/(epal|apple)/i.test(storyOnly)) {
    return "Kata kunci objek 'epal' dikesan dalam cerita -> dipetakan ke tema 'bakul_epal'.";
  }
  if (/(rambutan|kebun|dusun|memetik\s+buah|pokok\s+buah)/i.test(storyOnly)) {
    return "Kata kunci 'rambutan' / 'kebun' dikesan -> dipetakan ke tema 'kebun_rambutan'.";
  }
  if (/(taman\s+permainan|padang|\bbola\b|gelongsor|rekreasi)/i.test(storyOnly)) {
    return "Kata kunci 'taman permainan' / 'bola' dikesan -> dipetakan ke tema 'taman_permainan_bola'.";
  }
  if (rawTheme) {
    return `Menggunakan kod tema banner eksplisit '${rawTheme}' daripada metadata cerita.`;
  }
  return `Dipetakan mengikut persekitaran '${schema?.environment?.setting_id || "classroom"}' daripada konteks subtopik.`;
}

/**
 * 1. Diagnostik Kad STORY_HOOK (Pengenalan Cerita & Pra-Penjanaan Imej)
 */
export function extractStoryHookDiagnostics(content = {}, meta = {}) {
  const storyText = `${content.story_text || ""} ${content.help_continuation || ""}`.trim();
  const schema =
    content?.image_prompt_schema?.characters && content?.image_prompt_schema?.environment
      ? content.image_prompt_schema
      : extractStoryImagePromptSchema(content, meta);
  const sceneInfo = analyzeStoryScene(content);
  const resolvedBanner = resolveStoryBanner({ ...content, topic: meta.topic, subtopic: meta.subtopic });
  const textEntities = extractMatchedEntitiesFromText(storyText);

  const keywords = uniqueStrings([
    ...(Array.isArray(content.context_keywords) ? content.context_keywords : []),
    ...textEntities.keywords
  ]);

  const charSummary = (schema.characters || [])
    .map((c) => `${c.name} (${c.role}, ${c.position})`)
    .join(" · ");

  const objectSummary = (schema.objects || [])
    .map((o) => {
      const countTxt = o.count !== null && o.count !== undefined ? `${o.count} ` : "";
      const colorTxt = o.color ? ` ${o.color}` : "";
      const ownerTxt = o.owner ? ` [${o.owner}]` : "";
      const contTxt = o.container ? ` dlm ${o.container}` : "";
      return `${countTxt}${o.item}${colorTxt}${ownerTxt}${contTxt}`;
    })
    .join(" · ");

  const hasCustomImage = Boolean(String(content?.image_url || content?.visual_url || "").trim());
  const bannerReason = traceBannerSelectionReason(content, schema);
  const stylePreset = getVisualStylePreset(content?.visual_style);

  return {
    cardType: "STORY_HOOK",
    cardLabel: "Kad 1 · Kisah Permulaan",
    visualStatus: hasCustomImage
      ? `Imej Tersuai Aktif · ${stylePreset.label}`
      : "Pratonton Pra-Jana Imej (Ilustrasi Pustaka)",
    visualStyleId: content?.visual_style || "watercolor_storybook",
    customStyleNote: content?.custom_style_note || "",
    hasCustomImage,
    sourceText: storyText,
    keywords,
    entities: [
      { label: "Watak", value: charSummary || "Tiada watak khusus" },
      { label: "Objek & Kuantiti", value: objectSummary || "Tiada objek kuantitatif" },
      { label: "Aksi", value: `${schema.action?.primary_verb || "counting"} — ${schema.action?.description_ms || ""}` },
      { label: "Persekitaran", value: `${schema.environment?.location_ms || sceneInfo.settingLabel} (${schema.environment?.setting_id || sceneInfo.setting})` },
      ...(sceneInfo.groups.length > 0
        ? [{ label: "Kumpulan Lencana", value: sceneInfo.groups.map((g) => `${g.owner}: ${g.summaryBadge}`).join(" · ") }]
        : [])
    ],
    visualElements: [
      { label: "Tema Banner", value: content.banner_theme || sceneInfo.setting },
      { label: "Sumber Imej", value: hasCustomImage ? content.image_url : String(resolvedBanner).split("/").pop() || "Aset Tempatan" }
    ],
    rationale: bannerReason,
    promptPreview: content.image_prompt_enriched || schema.compiled_prompt || ""
  };
}

/**
 * 2. Diagnostik Kad LEARNING_OBJECTIVE
 */
export function extractLearningObjectiveDiagnostics(content = {}, meta = {}) {
  const statement = content.i_can_statement || "";
  const textEntities = extractMatchedEntitiesFromText(statement);
  const verbs = uniqueStrings([
    ...(statement.match(/\b(mengenal|menyebut|menulis|membilang|mengira|menganggar|membanding|menyusun|melengkapkan|membundar|menambah|menolak|mengukur|menimbang|mengelas|mengenal\s+pasti|menyelesaikan)\b/gi) || [])
  ]);

  const keywords = uniqueStrings([
    ...verbs,
    ...textEntities.keywords,
    content.sp_code ? `SP ${content.sp_code}` : "",
    content.tp_badge || "TP3"
  ]);

  const hasCustomImage = Boolean(String(content?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(content?.visual_style);

  return {
    cardType: "LEARNING_OBJECTIVE",
    cardLabel: "Kad 2 · Objektif Pembelajaran",
    visualStatus: hasCustomImage ? `Imej Tersuai · ${stylePreset.label}` : "Kad Objektif Berstruktur",
    visualStyleId: content?.visual_style || "watercolor_storybook",
    customStyleNote: content?.custom_style_note || "",
    hasCustomImage,
    sourceText: statement,
    keywords,
    entities: [
      { label: "Kata Kerja Kemahiran", value: verbs.join(" · ") || "Menguasai konsep" },
      { label: "Standard & Tahap", value: `${content.sp_code || meta.sp_code || "KSSR"} · ${content.tp_badge || "TP3"}` },
      ...(textEntities.numbers.length > 0
        ? [{ label: "Julat / Nombor", value: textEntities.numbers.join(", ") }]
        : []),
      ...(textEntities.objects.length > 0
        ? [{ label: "Objek Konteks", value: textEntities.objects.join(" · ") }]
        : [])
    ],
    visualElements: [],
    rationale: `Objektif '${content.tp_badge || "TP3"}' menggariskan kemahiran teras (${verbs[0] || meta.subtopic || "subtopik"}) yang menjadi asas pemilihan rajah CPA dan latihan interaktif.`,
    promptPreview: content?.image_prompt_enriched || ""
  };
}

/**
 * 3. Diagnostik Kad CONCEPT_CPA (mengikut fasa aktif: Konkrit / Bergambar / Abstrak)
 */
export function extractCpaPhaseDiagnostics(phaseKey, phaseContent = {}, meta = {}) {
  const combinedText = [
    phaseContent.title || "",
    phaseContent.explanation || "",
    phaseContent.key_term || "",
    phaseContent.key_definition || "",
    phaseContent.visual?.caption || ""
  ]
    .filter(Boolean)
    .join(" ");

  const textEntities = extractMatchedEntitiesFromText(combinedText);
  const visualDiag = extractVisualDiagramDiagnostics(phaseContent.visual, combinedText);
  const phaseLabelMap = {
    concrete: "Fasa 1 · Konkrit",
    pictorial: "Fasa 2 · Bergambar",
    abstract: "Fasa 3 · Abstrak"
  };

  const entities = [];
  if (textEntities.quantifiedItems.length > 0) {
    entities.push({ label: "Objek & Kuantiti", value: textEntities.quantifiedItems.join(" · ") });
  } else if (textEntities.objects.length > 0) {
    entities.push({ label: "Objek Teks", value: textEntities.objects.join(" · ") });
  }
  if (textEntities.containers.length > 0) {
    entities.push({ label: "Bekas / Alat", value: textEntities.containers.join(" · ") });
  }
  if (textEntities.numbers.length > 0) {
    entities.push({ label: "Nilai Nombor", value: textEntities.numbers.join(", ") });
  }
  if (phaseKey === "abstract" && phaseContent.key_term) {
    entities.push({ label: "Istilah KSSR", value: phaseContent.key_term });
  }
  if (entities.length === 0) {
    entities.push({ label: "Fokus Konsep", value: meta.subtopic || phaseContent.title || "Konsep Teras" });
  }

  const abstractVisualKind =
    phaseKey === "abstract" && !visualDiag
      ? describeFlashcardVisualKind({
          symbol: phaseContent.key_term || "",
          term: phaseContent.title || "",
          definition: `${phaseContent.explanation || ""} ${phaseContent.key_definition || ""}`
        })
      : "";

  const hasCustomImage = Boolean(String(phaseContent?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(phaseContent?.visual_style);

  return {
    cardType: `CONCEPT_CPA_${phaseKey.toUpperCase()}`,
    cardLabel: `Kad 3 · ${phaseLabelMap[phaseKey] || phaseKey}`,
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : visualDiag
      ? visualDiag.label
      : abstractVisualKind || "Kad Teks & Simbol Abstrak",
    visualStyleId: phaseContent?.visual_style || "watercolor_storybook",
    customStyleNote: phaseContent?.custom_style_note || "",
    hasCustomImage,
    sourceText: combinedText,
    keywords: textEntities.keywords.length > 0 ? textEntities.keywords : [phaseContent.title || meta.subtopic || phaseKey].filter(Boolean),
    entities,
    visualElements: visualDiag ? visualDiag.elements : [],
    rationale: visualDiag
      ? `${visualDiag.rationale} ${visualDiag.syncNote}`
      : `Fasa Abstrak memaparkan '${abstractVisualKind}' berdasarkan simbol/istilah ('${phaseContent.key_term || "peraturan"}') dan penerangan nota.`,
    promptPreview: phaseContent?.image_prompt_enriched || ""
  };
}

/**
 * 4. Diagnostik Kad WORKED_EXAMPLE
 */
export function extractWorkedExampleDiagnostics(content = {}, meta = {}) {
  const combinedText = [
    content.problem_statement || "",
    ...(Array.isArray(content.solution_steps) ? content.solution_steps : []),
    content.common_mistake || "",
    content.correct_reasoning || ""
  ]
    .filter(Boolean)
    .join(" ");

  const textEntities = extractMatchedEntitiesFromText(combinedText);
  const visualDiag = extractVisualDiagramDiagnostics(content.visual, combinedText);

  const entities = [];
  if (textEntities.characters.length > 0) {
    entities.push({ label: "Watak", value: textEntities.characters.join(" · ") });
  }
  if (textEntities.quantifiedItems.length > 0) {
    entities.push({ label: "Objek & Kuantiti", value: textEntities.quantifiedItems.join(" · ") });
  }
  if (textEntities.numbers.length > 0) {
    entities.push({ label: "Nombor Masalah", value: textEntities.numbers.join(", ") });
  }
  entities.push({ label: "Langkah", value: `${(content.solution_steps || []).length} langkah berperingkat` });

  const hasCustomImage = Boolean(String(content?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(content?.visual_style);

  return {
    cardType: "WORKED_EXAMPLE",
    cardLabel: "Kad 4 · Contoh Terbimbing",
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : visualDiag
      ? visualDiag.label
      : "Perancah Penyelesaian Bertahap",
    visualStyleId: content?.visual_style || "watercolor_storybook",
    customStyleNote: content?.custom_style_note || "",
    hasCustomImage,
    sourceText: combinedText,
    keywords: textEntities.keywords.length > 0 ? textEntities.keywords : [meta.subtopic || "penyelesaian"].filter(Boolean),
    entities,
    visualElements: visualDiag ? visualDiag.elements : [],
    rationale: visualDiag
      ? `${visualDiag.rationale} ${visualDiag.syncNote}`
      : "Contoh terbimbing memadankan pernyataan masalah dengan langkah demi langkah dan semakan kesilapan lazim.",
    promptPreview: content?.image_prompt_enriched || ""
  };
}

/**
 * 5. Diagnostik Kad INTERACTIVE_PRACTICE
 */
export function extractInteractivePracticeDiagnostics(content = {}, meta = {}) {
  const widgetType = content.widget_type || "drag_and_drop";
  const seed = content.seed_data || {};
  const seedStrings = [];

  if (seed.target_number !== undefined) seedStrings.push(`Sasaran: ${seed.target_number}`);
  if (seed.left_val !== undefined && seed.right_val !== undefined) {
    seedStrings.push(`Banding: ${seed.left_val} vs ${seed.right_val} (${seed.correct_relation || ""})`);
  }
  if (seed.target_fraction) seedStrings.push(`Pecahan: ${seed.target_fraction}`);
  if (seed.shape_type) seedStrings.push(`Bentuk: ${seed.shape_type}`);
  if (Array.isArray(seed.items) && seed.items.length > 0) {
    seedStrings.push(`${seed.items.length} item seret`);
  }
  if (Array.isArray(seed.pairs) && seed.pairs.length > 0) {
    seedStrings.push(`${seed.pairs.length} pasangan padanan`);
  }
  if (Array.isArray(seed.questions) && seed.questions.length > 0) {
    seedStrings.push(`${seed.questions.length} pusingan kuiz roda`);
  }

  const combinedText = [
    content.instruction || "",
    seed.target_sentence || "",
    ...(Array.isArray(seed.items) ? seed.items.map((it) => it.label || it.text || "") : []),
    ...(Array.isArray(seed.pairs) ? seed.pairs.map((p) => `${p.left || ""} ${p.right || ""}`) : []),
    ...(Array.isArray(seed.questions) ? seed.questions.map((q) => q.question || q.stem || "") : [])
  ]
    .filter(Boolean)
    .join(" ");

  const textEntities = extractMatchedEntitiesFromText(combinedText);

  const entities = [
    { label: "Jenis Widget", value: widgetType },
    ...(seedStrings.length > 0 ? [{ label: "Parameter Benih", value: seedStrings.join(" · ") }] : []),
    ...(textEntities.numbers.length > 0 ? [{ label: "Nilai Berangka", value: textEntities.numbers.join(", ") }] : []),
    ...(textEntities.objects.length > 0 ? [{ label: "Objek Aktiviti", value: textEntities.objects.join(" · ") }] : [])
  ];

  const baseRationale =
    WIDGET_RATIONALE_MAP[widgetType] ||
    `Widget interaktif '${widgetType}' dipetakan mengikut fokus kemahiran subtopik.`;
  const hasCustomImage = Boolean(String(content?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(content?.visual_style);

  return {
    cardType: "INTERACTIVE_PRACTICE",
    cardLabel: "Kad 5 · Latihan Interaktif",
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : `Widget Aktif · ${widgetType}`,
    visualStyleId: content?.visual_style || "watercolor_storybook",
    customStyleNote: content?.custom_style_note || "",
    hasCustomImage,
    sourceText: combinedText,
    keywords: uniqueStrings([...textEntities.keywords, widgetType]),
    entities,
    visualElements: seedStrings.map((s, idx) => ({ label: `Data #${idx + 1}`, value: s })),
    rationale: `${baseRationale}${meta.practice_focus_hint ? ` Fokus subtopik: ${meta.practice_focus_hint}.` : ""}`,
    promptPreview: content?.image_prompt_enriched || ""
  };
}

/**
 * 6a. Diagnostik Poster Rumusan (KEY_TAKEAWAY -> SummaryPosterCard)
 */
export function extractKeyTakeawayPosterDiagnostics(poster = null, points = [], memoryTip = "", topicTitle = "", spCode = "") {
  const combinedText = [
    poster?.posterTitle || topicTitle || "",
    poster?.tagline || "",
    ...points,
    memoryTip || "",
    ...(poster?.posterCards || []).map((c) => `${c.badge || ""} ${c.label || ""} ${c.note || ""}`)
  ]
    .filter(Boolean)
    .join(" ");

  const textEntities = extractMatchedEntitiesFromText(combinedText);
  const visualDiag = extractVisualDiagramDiagnostics(poster?.heroVisual, combinedText);

  const entities = [
    { label: "Tema Poster", value: poster?.theme || "emerald" },
    { label: "Kad Konsep", value: `${poster?.posterCards?.length || points.length || 0} petak ringkas` },
    ...(textEntities.numbers.length > 0 ? [{ label: "Nombor Utama", value: textEntities.numbers.join(", ") }] : []),
    ...(textEntities.objects.length > 0 ? [{ label: "Objek", value: textEntities.objects.join(" · ") }] : [])
  ];

  const hasCustomImage = Boolean(String(poster?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(poster?.visual_style);

  return {
    cardType: "KEY_TAKEAWAY_POSTER",
    cardLabel: `Kad 6 · Poster Rumusan${spCode ? ` (${spCode})` : ""}`,
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : visualDiag
      ? visualDiag.label
      : "Poster Tipografi Dinding Kelas",
    visualStyleId: poster?.visual_style || "watercolor_storybook",
    customStyleNote: poster?.custom_style_note || "",
    hasCustomImage,
    sourceText: combinedText,
    keywords: textEntities.keywords.length > 0 ? textEntities.keywords : [topicTitle || "rumusan"].filter(Boolean),
    entities,
    visualElements: visualDiag ? visualDiag.elements : [],
    rationale: visualDiag
      ? `Tema '${poster?.theme || "emerald"}' dan hero visual dipilih untuk meringkaskan konsep utama. ${visualDiag.rationale}`
      : `Poster bergaya bilik darjah ('${poster?.theme || "emerald"}') merangkum ${points.length} isi penting dan Petua Emas Cikgu.`,
    promptPreview: poster?.image_prompt_enriched || ""
  };
}

/**
 * 6b. Diagnostik Setiap Kad Imbas (KEY_TAKEAWAY -> Flashcard)
 */
export function extractFlashcardDiagnostics(flashcard = {}, idx = 0) {
  const combined = `${flashcard.term || ""} ${flashcard.definition || ""}`;
  const textEntities = extractMatchedEntitiesFromText(combined);
  const visualKind = describeFlashcardVisualKind({
    symbol: flashcard.symbol || "",
    term: flashcard.term || "",
    definition: flashcard.definition || ""
  });
  const hasCustomImage = Boolean(String(flashcard?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(flashcard?.visual_style);

  return {
    cardType: "KEY_TAKEAWAY_FLASHCARD",
    cardLabel: `Kad Imbas #${idx + 1}`,
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : `${visualKind} · Aksen ${flashcard.accent || "emerald"}`,
    visualStyleId: flashcard?.visual_style || "watercolor_storybook",
    customStyleNote: flashcard?.custom_style_note || "",
    hasCustomImage,
    sourceText: combined,
    keywords: textEntities.keywords.length > 0 ? textEntities.keywords : [flashcard.term || `Kad ${idx + 1}`],
    entities: [
      { label: "Istilah", value: flashcard.term || "-" },
      { label: "Lencana Visual", value: flashcard.symbol || `#${idx + 1}` },
      ...(textEntities.numbers.length > 0 ? [{ label: "Nombor", value: textEntities.numbers.join(", ") }] : [])
    ],
    visualElements: [{ label: "Ilustrasi Kad", value: hasCustomImage ? `Imej Tersuai (${stylePreset.label})` : visualKind }],
    rationale: `Kad imbas menjana '${visualKind}' berserta simbol '${flashcard.symbol || `#${idx + 1}`}' dan warna aksen '${flashcard.accent || "emerald"}' supaya sepadan dengan istilah dan maksud kad.`,
    promptPreview: flashcard?.image_prompt_enriched || ""
  };
}

/**
 * 7. Diagnostik Setiap Kad Soalan Kuiz PBD (KNOWLEDGE_CHECK)
 */
export function extractKnowledgeCheckQuestionDiagnostics(question = {}, qIdx = 0) {
  const combinedText = [
    question.stem || question.question || "",
    ...(Array.isArray(question.options) ? question.options : []),
    question.explanation || ""
  ]
    .filter(Boolean)
    .join(" ");

  const textEntities = extractMatchedEntitiesFromText(combinedText);
  const visualDiag = extractVisualDiagramDiagnostics(question.visual, question.stem || question.question || "");
  const correctOpt = Array.isArray(question.options) ? question.options[question.correctIndex ?? question.correct_index ?? 0] : "";

  const entities = [
    ...(question.tpLevel || question.tp_level ? [{ label: "Tahap PBD", value: question.tpLevel || question.tp_level }] : []),
    ...(textEntities.quantifiedItems.length > 0 ? [{ label: "Objek & Kuantiti", value: textEntities.quantifiedItems.join(" · ") }] : []),
    ...(textEntities.numbers.length > 0 ? [{ label: "Nombor Soalan", value: textEntities.numbers.join(", ") }] : []),
    ...(correctOpt ? [{ label: "Entiti Jawapan", value: String(correctOpt) }] : []),
    ...(question.misconceptionTag || question.misconception_tag
      ? [{ label: "Tag Miskonsepsi", value: question.misconceptionTag || question.misconception_tag }]
      : [])
  ];

  const hasCustomImage = Boolean(String(question?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(question?.visual_style);

  return {
    cardType: "KNOWLEDGE_CHECK_QUESTION",
    cardLabel: `Kad Soalan PBD #${qIdx + 1}`,
    visualStatus: hasCustomImage
      ? `Imej Tersuai · ${stylePreset.label}`
      : visualDiag
      ? visualDiag.label
      : "Soalan Teks & Pilihan (Tanpa Rajah)",
    visualStyleId: question?.visual_style || "watercolor_storybook",
    customStyleNote: question?.custom_style_note || "",
    hasCustomImage,
    sourceText: combinedText,
    keywords: textEntities.keywords.length > 0 ? textEntities.keywords : [`Soalan ${qIdx + 1}`],
    entities,
    visualElements: visualDiag ? visualDiag.elements : [],
    rationale: visualDiag
      ? `${visualDiag.rationale} ${visualDiag.syncNote}`
      : "Soalan ini menilai pemahaman teks dan pilihan jawapan tanpa memerlukan gambarajah tambahan.",
    promptPreview: question?.image_prompt_enriched || ""
  };
}

/**
 * 8. Diagnostik Kad MISSION_COMPLETE
 */
export function extractMissionCompleteDiagnostics(content = {}, meta = {}) {
  const combined = `${content.celebration_message || ""} ${content.badge_name || ""}`;
  const textEntities = extractMatchedEntitiesFromText(combined);
  const hasCustomImage = Boolean(String(content?.custom_image_url || "").trim());
  const stylePreset = getVisualStylePreset(content?.visual_style);

  return {
    cardType: "MISSION_COMPLETE",
    cardLabel: "Kad 8 · Misi Selesai",
    visualStatus: hasCustomImage ? `Imej Tersuai · ${stylePreset.label}` : "Kad Ganjaran & Lencana",
    visualStyleId: content?.visual_style || "watercolor_storybook",
    customStyleNote: content?.custom_style_note || "",
    hasCustomImage,
    sourceText: combined,
    keywords: uniqueStrings([...textEntities.keywords, content.badge_name || "Lencana KSSR"]),
    entities: [
      { label: "Lencana", value: content.badge_name || "Wira Pembelajaran KSSR" },
      { label: "Ganjaran", value: `+${content.total_xp || 100} XP · +${content.total_coins || 25} Syiling` },
      { label: "Subtopik", value: meta.subtopic || meta.title || "KSSR" }
    ],
    visualElements: [],
    rationale: "Memaparkan trofi pencapaian dan ringkasan ganjaran berdasarkan penyelesaian blok pembelajaran.",
    promptPreview: content?.image_prompt_enriched || ""
  };
}

/**
 * 9. Diagnostik untuk Pratonton V1 Legacy Scenes (UniversalLessonPreview)
 */
export function extractLegacySceneDiagnostics(stepType, sceneData = {}, lessonPackage = {}) {
  const payload = sceneData?.payload || {};
  const meta = {
    topic: payload.topic || lessonPackage.subject || "",
    subtopic: payload.subtopic || lessonPackage.admin_metadata?.topic || ""
  };

  if (stepType === "BRIEFING") {
    return extractStoryHookDiagnostics(
      {
        story_text: payload.story_text || payload.story_hook || sceneData.description || "",
        help_continuation: payload.help_continuation || payload.help_guide || "",
        image_url: payload.image_url || "",
        banner_theme: payload.banner_theme || "",
        context_keywords: payload.context_keywords || []
      },
      meta
    );
  }

  if (stepType === "PRACTICE") {
    return extractInteractivePracticeDiagnostics(
      {
        widget_type: payload.widget_type || sceneData.widget_type || "base_ten_blocks",
        instruction: payload.instruction || sceneData.title || "",
        seed_data: payload.interactive_data || payload
      },
      meta
    );
  }

  const combinedText = JSON.stringify(payload).slice(0, 600);
  const textEntities = extractMatchedEntitiesFromText(combinedText);
  return {
    cardType: `LEGACY_${stepType}`,
    cardLabel: `Kad Legacy · ${stepType}`,
    visualStatus: payload.image_url ? "Imej Tersuai" : "Paparan Adegan Legacy",
    keywords: textEntities.keywords,
    entities: [
      ...(textEntities.characters.length > 0 ? [{ label: "Watak", value: textEntities.characters.join(" · ") }] : []),
      ...(textEntities.quantifiedItems.length > 0 ? [{ label: "Objek & Kuantiti", value: textEntities.quantifiedItems.join(" · ") }] : []),
      ...(textEntities.numbers.length > 0 ? [{ label: "Nombor", value: textEntities.numbers.join(", ") }] : [])
    ],
    visualElements: [],
    rationale: `Elemen visual dan teks adegan '${stepType}' diekstrak terus daripada muatan langkah pelajaran.`,
    promptPreview: ""
  };
}
