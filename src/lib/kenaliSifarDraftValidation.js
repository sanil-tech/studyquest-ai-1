import { readZeroDiagram, ZERO_CAPSTONE } from "../../base44/shared/kenaliSifarLessonReview.mjs";
import { isKenaliSifarStory, KENALI_SIFAR_STORY } from "./kenaliSifarStory.js";

const normalize = (value) => typeof value === "string"
  ? value.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{S}]+/gu, " ").replace(/\s+/g, " ").trim()
  : "";

const PLACEHOLDER = /^(?:\[?\s*(?:todo|tbd|placeholder|lorem ipsum)\b|pilihan\s+[1-4a-d][.!]?$|jawapan\s+[a-d][.!]?$|label item sebenar[.!]?$|tajuk kumpulan\s+[a-b][.!]?$|kod_kategori_[a-b]$|soalan yang boleh dijawab daripada teks sahaja[.!]?$|satu ayat maklum balas[.!]?$|satu contoh berpandu dengan objek harian lain[.!]?$|arahan pendek khusus untuk widget ini[.!]?$|rumusan ringkas[.!]?$|petua ringkas tanpa emoji[.!]?$|(?:label|tajuk ringkas|penerangan ringkas|simbol atau istilah ringkas|istilah|maksud ringkas)[.!]?$)/i;

const EXPECTED_BLOCKS = [
  "STORY_HOOK", "LEARNING_OBJECTIVE", "CONCEPT_CPA", "WORKED_EXAMPLE",
  "INTERACTIVE_PRACTICE", "KNOWLEDGE_CHECK", "KEY_TAKEAWAY", "MISSION_COMPLETE"
];

const OUT_OF_SCOPE = /\b(?:nilai tempat|nilai digit|cerakin(?:kan|an)?|puluh dan sa|operasi (?:tambah|tolak|darab|bahagi))\b|\d\s*(?:[+×÷−]|\s-\s)\s*\d/i;

function presentText(value) {
  return typeof value === "string" && /\p{L}|\p{N}/u.test(value.trim());
}

export function validateKenaliSifarQuestionBank(questions, { revised = false } = {}) {
  const errors = [];
  if (!Array.isArray(questions)) {
    return { valid: false, errors: ["Bank PBD: 10 soalan lengkap diperlukan (ditemui 0)."] };
  }
  if (questions.length !== 10) {
    errors.push("Bank PBD: 10 soalan lengkap diperlukan (ditemui " + questions.length + ").");
  }
  const seenStems = new Set();
  questions.forEach((question, index) => {
    const prefix = "Soalan " + (index + 1) + ": ";
    const stem = question?.stem || question?.question;
    const key = normalize(stem);
    if (!presentText(stem) || PLACEHOLDER.test(stem.trim())) {
      errors.push(prefix + "teks soalan kosong atau masih menggunakan teks contoh.");
    } else if (seenStems.has(key)) {
      errors.push(prefix + "teks soalan berulang.");
    }
    if (key) seenStems.add(key);
    const options = question?.options;
    if (!Array.isArray(options) || options.length !== 4 ||
        options.some((option) => !presentText(option) || PLACEHOLDER.test(option.trim())) ||
        new Set(options.map(normalize)).size !== 4) {
      errors.push(prefix + "mesti mempunyai empat pilihan jawapan sebenar yang berbeza.");
    }
    if (!Number.isInteger(question?.correct_index) || question.correct_index < 0 || question.correct_index > 3) {
      errors.push(prefix + "indeks jawapan mesti integer antara 0 dan 3.");
    }
    const explanation = question?.explanation;
    if (!presentText(explanation) || PLACEHOLDER.test(explanation.trim())) {
      errors.push(prefix + "penerangan jawapan tidak lengkap.");
    }
    if (question?.visual != null) {
      const visual = readZeroDiagram(question.visual);
      const answer = visual?.target === "bekas" ? 1 : visual?.count;
      if (!visual || options?.[question.correct_index] !== String(answer)) errors.push(prefix + "rajah tidak sah atau jawapan tidak sepadan dengan rajah.");
    }
    if (revised && !presentText(question?.hint)) errors.push(prefix + "petunjuk selepas jawapan salah diperlukan.");
    if ([stem, explanation, ...(Array.isArray(options) ? options : [])]
        .some((entry) => typeof entry === "string" && OUT_OF_SCOPE.test(entry))) {
      errors.push(prefix + "melibatkan operasi atau konsep di luar skop Kenali Sifar.");
    }
  });
  if (revised) {
    const visuals = questions.slice(0,5).map(q => readZeroDiagram(q?.visual)).filter(Boolean);
    if (!visuals.some(v => v.target === "bekas" && v.count === 0) ||
        !visuals.some(v => v.target === "isi" && v.count === 0) ||
        !visuals.some(v => v.target === "isi" && v.count > 0)) {
      errors.push("Soalan teras perlu rajah bagi satu bekas kosong, sifar isi dan isi bukan sifar.");
    }
  }
  return { valid: errors.length === 0, errors };
}

function hasPlaceholder(value) {
  if (typeof value === "string") return PLACEHOLDER.test(value.trim());
  if (Array.isArray(value)) return value.some(hasPlaceholder);
  if (value && typeof value === "object") return Object.values(value).some(hasPlaceholder);
  return false;
}

/** Only gates the exact Kenali Sifar pilot; unrelated subtopics keep their existing flow. */
export function validateKenaliSifarDraft(lesson) {
  if (![lesson?.metadata, lesson?.meta].some((meta) => meta && isKenaliSifarStory(meta))) {
    return { valid: true, errors: [] };
  }
  const errors = [];
  if (lesson.is_fallback === true || lesson.ai_provider === "offline-template") {
    errors.push("Draf ini menggunakan templat luar talian, bukan hasil penjanaan AI yang disahkan.");
  }
  const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
  if (blocks.length !== EXPECTED_BLOCKS.length || EXPECTED_BLOCKS.some((type, index) => blocks[index]?.block_type !== type)) {
    errors.push("Draf Kenali Sifar mesti mengandungi lapan blok yang tersusun dan tidak berulang.");
  }
  const content = (type) => blocks.find((block) => block?.block_type === type)?.content;
  const story = content("STORY_HOOK");
  if (normalize(story?.story_text) !== normalize(KENALI_SIFAR_STORY.text) ||
      normalize(story?.help_continuation) !== normalize(KENALI_SIFAR_STORY.question)) {
    errors.push("Kisah dan soalan pembuka mesti sepadan dengan ilustrasi Kenali Sifar yang diluluskan.");
  }
  if (presentText(story?.image_url)) {
    errors.push("Ilustrasi Kenali Sifar tidak boleh digantikan dengan URL gambar luar yang bercanggah.");
  }
  const validateText = (type, label, values) => {
    const block = content(type);
    const fields = values(block);
    if (!block || fields.some((field) => !presentText(field))) {
      errors.push(label + ": ada teks yang belum lengkap.");
    }
    if (hasPlaceholder(block)) errors.push(label + ": ada teks contoh atau pemegang tempat.");
    if (fields.some((field) => typeof field === "string" && OUT_OF_SCOPE.test(field))) {
      errors.push(label + ": kandungan di luar skop Kenali Sifar.");
    }
  };
  validateText("LEARNING_OBJECTIVE", "Objektif", (c) => [c?.i_can_statement]);
  validateText("CONCEPT_CPA", "Nota CPA", (c) => [
    c?.concrete?.explanation, c?.pictorial?.explanation, c?.abstract?.explanation,
    c?.abstract?.key_term, c?.abstract?.key_definition
  ]);
  validateText("WORKED_EXAMPLE", "Contoh", (c) => [
    c?.problem_statement, ...(Array.isArray(c?.solution_steps) ? c.solution_steps : []),
    c?.common_mistake, c?.correct_reasoning
  ]);
  const example = content("WORKED_EXAMPLE");
  if (!Array.isArray(example?.solution_steps) || example.solution_steps.length < 2) {
    errors.push("Contoh: sekurang-kurangnya dua langkah diperlukan.");
  }
  validateText("INTERACTIVE_PRACTICE", "Latihan", (c) => [c?.instruction]);
  const practice = content("INTERACTIVE_PRACTICE");
  if (practice?.widget_type === "drag_and_drop") {
    const { items, targets } = practice.seed_data || {};
    const categories = new Set(Array.isArray(targets) ? targets.map((target) => target?.category).filter(presentText) : []);
    if (!Array.isArray(items) || items.length < 4 || !Array.isArray(targets) || targets.length !== 2 ||
        categories.size !== 2 || targets.some((target) => !presentText(target?.title)) ||
        items.some((item) => !presentText(item?.label) || !categories.has(item?.category)) ||
        new Set(items.map((item) => normalize(item?.label))).size !== items.length ||
        [...categories].some((key) => !items.some((item) => item?.category === key))) {
      errors.push("Latihan: perlu sekurang-kurangnya empat item berbeza, dengan item dalam setiap kumpulan.");
    }
  }
  errors.push(...validateKenaliSifarQuestionBank(content("KNOWLEDGE_CHECK")?.questions, { revised:story?.zero_revision === ZERO_CAPSTONE }).errors);
  validateText("KEY_TAKEAWAY", "Rumusan", (c) => [
    c?.memory_tip, ...(Array.isArray(c?.summary_points) ? c.summary_points : []),
    ...(Array.isArray(c?.flashcards) ? c.flashcards.flatMap((card) => [card?.term, card?.definition]) : [])
  ]);
  const takeaway = content("KEY_TAKEAWAY");
  if (!Array.isArray(takeaway?.summary_points) || takeaway.summary_points.length !== 3 ||
      !Array.isArray(takeaway?.flashcards) || takeaway.flashcards.length !== 3) {
    errors.push("Rumusan: perlu tepat tiga isi rumusan dan tiga kad imbas.");
  }
  validateText("MISSION_COMPLETE", "Penutup", (c) => [c?.celebration_message, c?.badge_name]);
  return { valid: errors.length === 0, errors };
}
