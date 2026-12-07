import test from "node:test";
import assert from "node:assert/strict";
import { validateKenaliSifarDraft, validateKenaliSifarQuestionBank } from "../src/lib/kenaliSifarDraftValidation.js";
import { getPublishedKenaliSifarJourney, normalizeKenaliSifarPracticeSeed } from "../src/lib/kenaliSifarPublishedJourney.js";
import { buildZeroReinforcementResult } from "../src/lib/kenaliSifarJourney.js";
import { KENALI_SIFAR_STORY } from "../src/lib/kenaliSifarStory.js";

function makeValidKenaliSifarDraft(questionCount = 10) {
  const stems = [
    "Bakul Adam tiada epal di dalamnya. Berapakah bilangan epal di dalam bakul Adam?",
    "Kotak pensel Sara kosong. Nombor manakah menunjukkan bilangan pensel di dalam kotak itu?",
    "Mangkuk biru di atas meja tidak berisi kuih. Apakah yang masih ada di atas meja?",
    "Angka 0 ditulis pada papan putih. Bagaimanakah kita menyebut angka itu?",
    "Di atas rak ada satu balang tanpa guli. Berapakah bilangan guli di dalam balang itu?",
    "Pinggan putih tiada biskut di atasnya. Pilih nombor yang tepat untuk bilangan biskut.",
    "Antara bekas berikut, yang manakah mempunyai sifar batang pensel?",
    "Ali menulis 1 untuk satu bakul kosong apabila ditanya bilangan buah. Apakah jawapan sebenar?",
    "Guru meminta contoh bilangan sifar. Situasi manakah paling tepat?",
    "Dua cawan di atas dulang tidak berisi air. Berapakah cawan yang berisi air?",
  ];

  const questions = stems.slice(0, questionCount).map((stem, i) => ({
    stem,
    visual: null,
    options: [
      `Jawapan betul ${i + 1}: 0`,
      `Pilihan salah A (${i + 1})`,
      `Pilihan salah B (${i + 1})`,
      `Pilihan salah C (${i + 1})`,
    ],
    correct_index: i % 4 === 0 ? 0 : 0,
    explanation: `Tiada objek bermaksud sifar bagi situasi ${i + 1}.`,
    round: i < 5 ? "core" : "practice",
    misconception_tag: "isi_vs_bekas",
  }));

  return {
    metadata: {
      subject: "Matematik",
      grade: "Tahun 1",
      topic: "Nombor hingga 100",
      subtopic: "Kenali Sifar",
      title: "Kenali Sifar",
      sp_code: "1.2.1",
    },
    is_fallback: false,
    ai_provider: "base44-gemini",
    blocks: [
      {
        block_order: 1,
        block_type: "STORY_HOOK",
        content: {
          story_text: KENALI_SIFAR_STORY.text,
          help_continuation: KENALI_SIFAR_STORY.question,
          mascot_dialogue: KENALI_SIFAR_STORY.narration,
          image_url: "",
        },
      },
      {
        block_order: 2,
        block_type: "LEARNING_OBJECTIVE",
        content: { i_can_statement: "Saya boleh menerangkan bahawa sifar bermaksud tiada objek." },
      },
      {
        block_order: 3,
        block_type: "CONCEPT_CPA",
        content: {
          concrete: { title: "Lihat bekas sebenar", explanation: "Bandingkan bakul Aina yang ada 5 epal merah dengan bakul Adam yang kosong.", visual: null },
          pictorial: { title: "Lihat rajah", explanation: "Rajah menunjukkan 5 epal di kiri dan tiada epal di kanan.", visual: null },
          abstract: { title: "Kenali simbol", explanation: "Apabila tiada epal di dalam bakul, kita tulis 0 dan sebut sifar.", key_term: "Sifar", key_definition: "Tiada objek." },
        },
      },
      {
        block_order: 4,
        block_type: "WORKED_EXAMPLE",
        content: {
          problem_statement: "Sebuah kotak tidak berisi pensel. Berapakah bilangan pensel di dalamnya?",
          visual: null,
          solution_steps: ["Lihat ke dalam kotak.", "Tiada pensel kelihatan, jadi bilangannya ialah 0."],
          common_mistake: "Mengira kotak sebagai satu pensel.",
          correct_reasoning: "Kotak masih ada, tetapi bilangan pensel ialah 0.",
        },
      },
      {
        block_order: 5,
        block_type: "INTERACTIVE_PRACTICE",
        content: {
          instruction: "Asingkan bekas yang ada isi dan bekas tanpa isi.",
          widget_type: "drag_and_drop",
          seed_data: {
            targets: [
              { category: "sifar", title: "Sifar (0)" },
              { category: "ada_objek", title: "Ada Objek" },
            ],
            items: [
              { id: "1", label: "Bakul tanpa epal", category: "sifar" },
              { id: "2", label: "Mangkuk tanpa buah", category: "sifar" },
              { id: "3", label: "Pinggan dengan 3 biskut", category: "ada_objek" },
              { id: "4", label: "Kotak dengan 2 pensel", category: "ada_objek" },
            ],
          },
        },
      },
      {
        block_order: 6,
        block_type: "KNOWLEDGE_CHECK",
        content: { questions },
      },
      {
        block_order: 7,
        block_type: "KEY_TAKEAWAY",
        content: {
          summary_points: [
            "Sifar bermaksud tiada objek.",
            "Bekas masih ada walaupun isinya 0.",
            "Angka 0 disebut sifar.",
          ],
          memory_tip: "Tiada isi dalam bekas bermaksud sifar.",
          flashcards: [
            { term: "Sifar", definition: "Tiada objek untuk dikira." },
            { term: "Angka 0", definition: "Simbol nombor bagi sifar." },
            { term: "Bekas kosong", definition: "Bekas masih ada tetapi bilangan isinya 0." },
          ],
          poster: {
            flashcardVisuals: [
              { symbol: "0", accent: "emerald" },
              { symbol: "SIFAR", accent: "amber" },
              { symbol: "KOSONG", accent: "sky" },
            ],
          },
        },
      },
      {
        block_order: 8,
        block_type: "MISSION_COMPLETE",
        content: {
          celebration_message: "Tahniah! Kamu selesai mengulang kaji Kenali Sifar.",
          badge_name: "Kenali Sifar",
          total_xp: 0,
          total_coins: 0,
        },
      },
    ],
  };
}

test("Valid Kenali Sifar draft passes validation and builds real draft preview (8 blocks, 3 flashcards, 5 core + 5 Laluan Rahsia)", () => {
  const draft = makeValidKenaliSifarDraft(10);
  const gate = validateKenaliSifarDraft(draft);
  assert.equal(gate.valid, true, "Expected valid draft: " + gate.errors.join("; "));

  const previewJourney = getPublishedKenaliSifarJourney(draft, { allowDraft: true });
  assert.ok(previewJourney, "Admin preview must build from actual draft even without lesson_version_id");
  assert.equal(previewJourney.flashcards.length, 3);
  assert.equal(previewJourney.coreQuestions.length, 5);
  assert.equal(previewJourney.optionalQuestions.length, 5);
  assert.equal(previewJourney.coreQuestions[0].prompt, draft.blocks[5].content.questions[0].stem);
  assert.equal(previewJourney.coreQuestions[0].sourceIndex, 0);
  assert.equal(previewJourney.optionalQuestions[0].sourceIndex, 5);
  assert.equal(previewJourney.flashcards[0].title, "Sifar");
});

test("2-question draft is strictly blocked from validation and blocked from preview fallback", () => {
  const twoQDraft = makeValidKenaliSifarDraft(2);
  const gate = validateKenaliSifarDraft(twoQDraft);
  assert.equal(gate.valid, false);
  assert.ok(gate.errors.some((e) => e.includes("10 soalan lengkap diperlukan (ditemui 2)")));

  const previewJourney = getPublishedKenaliSifarJourney(twoQDraft, { allowDraft: true });
  assert.equal(previewJourney, null, "Incomplete 2-question draft must not produce a preview journey");
});

test("Duplicate questions, contradictory image URL, and offline fallback template are all blocked", () => {
  const dupDraft = makeValidKenaliSifarDraft(10);
  dupDraft.blocks[5].content.questions[1].stem = dupDraft.blocks[5].content.questions[0].stem;
  assert.equal(validateKenaliSifarQuestionBank(dupDraft.blocks[5].content.questions).valid, false);
  assert.equal(getPublishedKenaliSifarJourney(dupDraft, { allowDraft: true }), null);

  const badImgDraft = makeValidKenaliSifarDraft(10);
  badImgDraft.blocks[0].content.image_url = "https://example.com/wrong-basket.png";
  const imgGate = validateKenaliSifarDraft(badImgDraft);
  assert.equal(imgGate.valid, false);
  assert.ok(imgGate.errors.some((e) => e.includes("URL gambar luar")));
  assert.equal(getPublishedKenaliSifarJourney(badImgDraft, { allowDraft: true }), null);

  const fallbackDraft = { ...makeValidKenaliSifarDraft(10), is_fallback: true };
  assert.equal(validateKenaliSifarDraft(fallbackDraft).valid, false);
  assert.equal(getPublishedKenaliSifarJourney(fallbackDraft, { allowDraft: true }), null);
});

test("Reinforcement result carries score and 5 core answers with ZERO XP and ZERO bonus coins", () => {
  const coreAnswers = [
    { question_index: 0, option_index: 0 },
    { question_index: 1, option_index: 0 },
    { question_index: 2, option_index: 0 },
    { question_index: 3, option_index: 0 },
    { question_index: 4, option_index: 1 },
  ];
  const res = buildZeroReinforcementResult(4, coreAnswers);
  assert.equal(res.activityType, "lesson_reinforcement");
  assert.equal(res.score, 80);
  assert.equal(res.answers.length, 5);
  assert.equal(res.totalXp, 0);
  assert.equal(res.totalCoins, 0);
});

test("stored Kenali Sifar draft with berisi previews without overwriting its data", () => {
  const draft = makeValidKenaliSifarDraft();
  draft.lesson_version_id = "stored-draft";
  const practice = draft.blocks.find(block => block.block_type === "INTERACTIVE_PRACTICE").content;
  for (const row of [...practice.seed_data.items, ...practice.seed_data.targets]) {
    if (row.category === "ada_objek") row.category = "berisi";
  }
  const canonical = normalizeKenaliSifarPracticeSeed(practice.seed_data);
  assert.deepEqual(canonical.targets.map(t => t.category), ["sifar", "ada_objek"]);
  assert.equal(canonical.items[2].category, "ada_objek");
  assert.equal(practice.seed_data.items[2].category, "berisi");
  const view = getPublishedKenaliSifarJourney(draft, { allowDraft: true });
  assert.equal(view.versionId, draft.lesson_version_id);
  assert.equal(view.practiceCards[2].count, 3);
  assert.equal(view.flashcards.length, 3);
  assert.equal(view.coreQuestions.length + view.optionalQuestions.length, 10);
  practice.seed_data.items[2].category = "tidak_dikenali";
  assert.equal(getPublishedKenaliSifarJourney(draft, { allowDraft: true }), null);
});
