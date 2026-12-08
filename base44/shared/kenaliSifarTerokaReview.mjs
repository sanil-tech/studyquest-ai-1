// Reviewed Kenali Sifar r1. Explicit legacy signatures keep unrelated generated content unchanged.
export const KENALI_SIFAR_TEROKA_REVISION = "kenali-sifar-teroka-r1";

export const KENALI_SIFAR_TEROKA = {
  "concrete": {
    "title": "Keluarkan pensel",
    "explanation": "Tekan satu pensel untuk mengeluarkannya.",
    "visual": null
  },
  "pictorial": {
    "title": "Lihat bakul Adam",
    "explanation": "Tadi kotak pensel kosong. Sekarang lihat bakul Adam. Ada epal di dalamnya?",
    "visual": null
  },
  "abstract": {
    "title": "Kenali angka 0",
    "explanation": "Bakul Adam masih ada. Tiada epal di dalamnya. Kita tulis 0 dan sebut sifar.",
    "key_term": "Sifar",
    "key_definition": "Bilangan epal di dalam bakul ialah 0."
  },
  "example": {
    "problem_statement": "Berapa biji guli di dalam mangkuk?",
    "visual": null,
    "solution_steps": [
      "Lihat mangkuk itu.",
      "Cari guli di dalam mangkuk.",
      "Tiada guli. Bilangannya sifar."
    ],
    "common_mistake": "Mengira bekas, bukan isinya.",
    "correct_reasoning": "Mangkuk masih ada. Kita mengira guli, bukan mangkuk."
  }
};

const before = {
  concrete: "Letak dua pensel dalam kotak, kemudian keluarkan satu demi satu sehingga kotak itu kosong.",
  pictorial: "Aina ada bakul berisi epal. Adam ada bakul tanpa epal di dalamnya.",
  abstract: "Bakul itu tetap ada, tetapi tiada isi. Kita tulis simbol 0 untuk sifar.",
  worked: "Ada sebuah kotak pensel kosong di atas meja.",
};

const clean = value => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";

export function reviewKenaliSifarTeroka(concept, example) {
  const matches = (reference, worked) =>
    ["concrete","pictorial","abstract"].every(key => clean(concept?.[key]?.explanation) === reference[key]) &&
    clean(example?.problem_statement) === worked;
  const steps = Array.isArray(example?.solution_steps) ? example.solution_steps.map(clean) : null;
  const alreadyReviewed = matches(Object.fromEntries(
    ["concrete","pictorial","abstract"].map(k => [k,KENALI_SIFAR_TEROKA[k].explanation])
  ),KENALI_SIFAR_TEROKA.example.problem_statement) &&
    JSON.stringify(steps) === JSON.stringify(KENALI_SIFAR_TEROKA.example.solution_steps);
  if (!alreadyReviewed && !matches(before, before.worked)) return { concept, example, revision: null };
  if (!alreadyReviewed && (concept?.concrete?.visual || concept?.pictorial?.visual || concept?.abstract?.visual || example?.visual ||
      JSON.stringify(steps) !== JSON.stringify([
        "Lihat kotak pensel itu.", "Periksa sama ada terdapat pensel di dalamnya.",
        "Katakan sifar kerana kotak itu tidak mempunyai pensel.",
      ]))) return { concept, example, revision: null };
  return {
    concept: { ...concept, ...Object.fromEntries(["concrete","pictorial","abstract"].map(k => [k, { ...concept[k], ...KENALI_SIFAR_TEROKA[k] }])) },
    example: { ...example, ...KENALI_SIFAR_TEROKA.example },
    revision: KENALI_SIFAR_TEROKA_REVISION,
  };
}

// Only affected clips need replacing. Keep the original files and every unrelated clip.
export const TEROKA_EXPECTED_AUDIO_HASHES = {
  "concept-0": "9919cfd96ebf1b06143834e03b2ec98bb898a8275e2bb4ca6b294feaff991338",
  "concept-1": "139ed7c12949778a9f8f18def2d0b1afeed1a4e4d8c12c34aabe39106147fcb1",
  "concept-2": "506ed3a52abc2b7e8e2aeea1085e232f8160aa6d141e610cf31dfc74872540de",
  "concept-3": "c0c09c80621938470d2a799949749875fa50294a23197b92fffa863c20687700",
  "worked-step-1": "25e2238f9fa7d077ac94f0dd099a9ee476922afbc347bba09b48da1ccd4544f1",
  "worked-step-2": "ddf3a6ae43454359db043996bc677d410bd8a54294ce37d974f69c876a6e8ee7",
  "worked-step-3": "e49bb9a1ab718359d522b470bd6bc4c15fa0e368e50c4e79f82149a630845f85"
};

export function reviewedTerokaPlaybackManifest(manifest, revision) {
  if (!manifest || revision !== KENALI_SIFAR_TEROKA_REVISION) return manifest;
  return Object.fromEntries(Object.entries(manifest).filter(([key, clip]) =>
    !Object.hasOwn(TEROKA_EXPECTED_AUDIO_HASHES,key) || clip?.hash === TEROKA_EXPECTED_AUDIO_HASHES[key]
  ));
}
