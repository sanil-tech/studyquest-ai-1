import { reviewKenaliSifarLesson, ZERO_CAPSTONE } from "./kenaliSifarLessonReview.mjs";
import { reviewKenaliSifarTeroka } from "./kenaliSifarTerokaReview.mjs";

export const ZERO_ACCESS_REVIEW = "kenali-sifar-pembaca-awal-r1";
export const ZERO_ACCESS_SOURCE = "6b17c0e55ccd2b7d4f7c1eaa";
export const ZERO_BOWL_ACTION_TEXT = "Tekan satu nombor.";
export const ZERO_QUIZ_DEFAULT_HINT = "Cuba lagi. Lihat apa yang soalan minta kamu kira.";
export const zeroQuizHint = q => typeof q?.hint === "string" && q.hint.trim() ? q.hint.trim() : ZERO_QUIZ_DEFAULT_HINT;

export function makeKenaliSifarAccessibleDraft(rows) {
  const payload = b => {
    const value = b?.payload ?? b?.content;
    return typeof value === "string" ? JSON.parse(value) : value;
  };
  const get = type => payload(rows.find(b => b.block_type === type));
  const { revision } = reviewKenaliSifarTeroka(get("CONCEPT_CPA"), get("WORKED_EXAMPLE"));
  const approved = reviewKenaliSifarLesson({
    story: get("STORY_HOOK"), objective: get("LEARNING_OBJECTIVE"), practice: get("INTERACTIVE_PRACTICE"),
    recap: get("KEY_TAKEAWAY"), quiz: get("KNOWLEDGE_CHECK"), terokaRevision: revision,
  });
  if (!revision || !approved.archived || rows.length !== 8) throw Error("Sumber bukan nota Kenali Sifar v6 yang disemak.");
  const { suku_audio: previousAudio, ...story } = approved.story;
  // The draft has no files of its own until the audio preparer verifies and reuses each hash.
  if (!previousAudio || Object.keys(previousAudio).length < 51) throw Error("Audio sumber v6 belum dapat disahkan.");
  const questions = approved.quiz.questions.map((q, i) => i === 4 ? {
    ...q, stem: "Berapa keping biskut di atas pinggan?",
    visual: { type: "zero_container", container: "pinggan", item: "biskut", count: 0, target: "isi" },
    hint: "Lihat atas pinggan. Cari biskut sahaja.",
  } : i === 9 ? {
    ...q, stem: "Adam keluarkan semua epal. Bagaimana keadaan bakul Adam?",
    options: ["Bakul berisi epal", "Bakul berisi guli", "Bakul hilang", "Bakul kosong"],
  } : q);
  const replacements = {
    STORY_HOOK: { ...story, zero_revision: ZERO_CAPSTONE, zero_access_revision: ZERO_ACCESS_REVIEW },
    LEARNING_OBJECTIVE: approved.objective,
    INTERACTIVE_PRACTICE: approved.practice,
    KNOWLEDGE_CHECK: { ...approved.quiz, questions },
    KEY_TAKEAWAY: approved.recap,
  };
  return [...rows].sort((a,b) => a.order_number - b.order_number).map((row,i) => ({
    block_type: row.block_type, order_number: i + 1, title: row.title, status: "filled",
    content: replacements[row.block_type] ?? payload(row),
  }));
}

export function mayContinueZeroTeroka(index, completed, accessible) {
  return !accessible || index === 2 || completed[index] === true;
}
