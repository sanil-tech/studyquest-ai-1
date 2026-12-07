// Curated teaching material for the Year 1 Kenali Sifar pilot only.
export const ZERO_STAGES = Object.freeze(["Misi", "Teroka", "Cuba", "Ingat", "Pengukuhan"]);

export const ZERO_PRACTICE = Object.freeze([
  { id: "basket", title: "Bakul di beranda", container: "bakul", item: "epal", count: 0 },
  { id: "plate", title: "Pinggan di meja", container: "pinggan", item: "biskut", count: 3 },
  { id: "box", title: "Kotak alat tulis", container: "kotak", item: "pensel", count: 2 },
  { id: "bowl", title: "Mangkuk buah", container: "mangkuk", item: "epal", count: 0, answerType: "quantity" },
]);

export const ZERO_FLASHCARDS = Object.freeze([
  { title: "Lihat", prompt: "Berapa biji epal di dalam mangkuk?", visual: "mangkuk", answer: "Tiada epal. Bilangan epal ialah 0." },
  { title: "Padankan", prompt: "Nombor mana sepadan dengan kotak tanpa pensel?", visual: "kotak", answer: "Nombor 0. Kita sebut sifar." },
  { title: "Terangkan", prompt: "Aina kata bakul itu sudah tiada kerana kosong. Betulkah?", visual: "bakul", answer: "Tidak. Bakul masih ada. Yang tiada ialah epal." },
]);

const question = (id, prompt, choices, correct, feedback, picture = null, tag = "isi_vs_bekas") =>
  Object.freeze({ id, prompt, choices: Object.freeze(choices), correct, feedback, picture, tag });

export const ZERO_QUIZ = Object.freeze([
  question("identify", "Pinggan manakah yang tiada biskut?", ["Pinggan A", "Pinggan B", "Kedua-duanya"], 1, "Pinggan B masih ada, tetapi tiada biskut di atasnya.", "plates"),
  question("symbol", "Kotak Rizal tidak berisi pensel. Pilih nombor yang menunjukkan bilangan pensel.", ["0", "1", "2"], 0, "Apabila tiada pensel, bilangan pensel ialah 0.", "box", "simbol_sifar"),
  question("explain", "Alya nampak mangkuk kosong. Apakah yang masih ada?", ["Buah sahaja", "Buah dan mangkuk", "Mangkuk sahaja"], 2, "Mangkuk masih ada. Yang tiada ialah buah.", "bowl"),
  question("match-word", "Kad menunjukkan angka 0. Bagaimanakah kita menyebut nombor itu?", ["Satu", "Sifar", "Dua"], 1, "Angka 0 disebut sifar.", null, "simbol_sifar"),
  question("one-box", "Di atas meja ada satu kotak tanpa pensel. Berapakah bilangan pensel di dalamnya?", ["Satu pensel", "Dua pensel", "Sifar pensel"], 2, "Satu ialah bilangan kotak. Bilangan pensel ialah sifar."),
  question("register", "Guru mahu merekod bilangan guli dalam beg kosong. Apakah yang ditulis?", ["0", "1", "3"], 0, "Beg itu ada, tetapi bilangan gulinya ialah 0."),
  question("distinguish", "Yang manakah bukan sifar biskut?", ["Pinggan tanpa biskut", "Pinggan dengan satu biskut", "Kotak tanpa biskut"], 1, "Satu biskut bermaksud ada isi, jadi bilangannya bukan sifar."),
  question("select-container", "Suku Penyu meminta kamu tunjuk bekas yang mempunyai sifar epal. Bekas mana patut dipilih?", ["Bakul dengan dua epal", "Mangkuk dengan satu epal", "Mangkuk tanpa epal"], 2, "Mangkuk tanpa epal mempunyai sifar epal."),
  question("spot-error", "Irfan tulis 1 kerana nampak satu pinggan kosong. Dia diminta merekod bilangan kuih. Apakah yang betul?", ["0, kerana tiada kuih", "1, kerana ada pinggan", "2, kerana pinggan itu bulat"], 0, "Soalan meminta bilangan kuih, bukan bilangan pinggan."),
  question("make-example", "Suku Penyu mahu satu contoh yang sepadan dengan nombor 0. Pernyataan mana betul?", ["Ada dua buku dalam beg.", "Tiada pemadam dalam bekas.", "Ada satu bola di dalam bakul."], 1, "Tiada pemadam bermaksud bilangan pemadam ialah sifar."),
]);

export const ZERO_ROUND_SIZE = 5;
export const ZERO_ROUND_GUIDES = Object.freeze({
  core: "Jawab lima soalan untuk ingat apa yang kamu belajar. Ini bukan ujian. Selepas itu, kamu boleh tamat atau buka Laluan Rahsia.",
  practice: "Selamat datang ke Laluan Rahsia! Ada lima soalan bonus. Kamu boleh berhenti bila-bila masa. Hasil pengukuhan kamu tetap sama.",
});

export const ZERO_CORE_QUESTIONS = Object.freeze(ZERO_QUIZ.slice(0, ZERO_ROUND_SIZE));
export const ZERO_OPTIONAL_QUESTIONS = Object.freeze(ZERO_QUIZ.slice(ZERO_ROUND_SIZE));

export function buildZeroReinforcementResult(coreCorrect, coreAnswers = []) {
  if (!Number.isInteger(coreCorrect) || coreCorrect < 0 || coreCorrect > ZERO_CORE_QUESTIONS.length) return null;
  const score = Math.round((coreCorrect * 100) / ZERO_CORE_QUESTIONS.length);
  return {
    activityType: "lesson_reinforcement",
    score,
    answers: Array.isArray(coreAnswers) ? coreAnswers : [],
    reinforcement: { correct: coreCorrect, total: ZERO_CORE_QUESTIONS.length },
    completedCount: 8,
    totalBlocks: 8,
    totalXp: 0,
    totalCoins: 0,
  };
}

export function recordZeroFirstAnswer(answers, questionId, selected) {
  return Object.hasOwn(answers, questionId) ? answers : { ...answers, [questionId]: selected };
}

export function zeroQuizVoiceText(prompt, choices) {
  const stem = /(?:menyebut|sebutan|disebut)/i.test(prompt) && /\b(?:angka|nombor)\s+0\b/i.test(prompt)
    ? "Lihat angka dalam soalan. Bagaimanakah kita menyebut nombor ini?" : prompt;
  return (stem + (/[.!?]$/.test(stem) ? " " : ". ") +
    "Pilihan jawapan. " + choices.map(choice => choice.replace(/[.!?]$/, "")).join(". ") + ".").replace(/\b0\b/g, "sifar");
}

export function scoreZeroRound(questions, answers) {
  if (!questions.length || !questions.every(q => Number.isInteger(answers[q.id]) && answers[q.id] >= 0 && answers[q.id] < q.choices.length)) return null;
  return questions.filter(q => q.correct === answers[q.id]).length;
}

const guliGuide = {
  key: "guli",
  steps: ["Lihat bekas Adam.", "Ada guli di dalamnya? Tiada.", "Jadi, Adam ada 0 guli. Kita sebut sifar."],
};
export const ZERO_PENCIL_GUIDE = {
  key: "pencil",
  steps: ["Lihat Kotak B.", "Ada pensel di dalamnya? Tiada.", "Jadi, ada 0 batang pensel dalam Kotak B."],
};

export function getKenaliSifarWorkedGuide(card) {
  if (!card?.steps?.length) return null;
  const cue = card.text || "";
  const steps = card.steps.map(step => step.replace(/^\s*(?:langkah\s*\d+\s*[.:)-]?|\d+[.)])\s*/i, ""));
  const evidence = steps.join(" ") + " " + (card.reasoning || "");
  // Only substitute the reviewed steps when the shown example actually matches.
  if (/\bguli\b/i.test(cue) && /\badam\b/i.test(cue) && /\bbekas\b/i.test(cue) &&
    /\b(?:kosong|tiada)\b/i.test(cue) && /\b(?:sifar|0)\b/i.test(evidence)) return guliGuide;
  return { key: null, steps, reasoning: card.reasoning };
}

export function startKenaliSifarWorkedVoice(guide, play, selectStep, reportUnavailable = () => {}) {
  let active = true;
  const next = index => {
    if (!active) return;
    if (index === guide.steps.length) {
      selectStep(null);
      return;
    }
    const fail = (unavailable = true) => {
      if (!active) return;
      active = false;
      selectStep(null);
      if (unavailable) reportUnavailable();
    };
    const clipName = guide.clipPrefix
      ? guide.clipPrefix + (index + 1)
      : "worked-" + guide.key + "-" + (index + 1);
    void play(clipName, guide.steps[index], {
      onPlaying: () => { if (active) selectStep(index); },
      onEnded: () => next(index + 1),
      onError: () => fail(),
    }).then(status => {
      if (status === "unavailable") fail();
      else if (status === "cancelled") fail(false);
    }, () => fail());
  };
  next(0);
  return () => { active = false; };
}
