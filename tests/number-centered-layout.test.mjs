import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NUMBER_REVIEW } from "../src/lib/numberChapterReview.mjs";

const read = name => readFileSync(new URL("../src/" + name, import.meta.url), "utf8");
test("all 15 subtopics use the shared centered card frame and answer or writing layout", () => {
  const renderers = {
    "Banyak dan Sedikit": "admin/NumberChapterReview", "Kenali Sifar": "lesson/KenaliSifarJourney",
    "Kenali 1 hingga 10": "lesson/KenaliTenJourney", "Tulis 0 hingga 10": "admin/NumberBatchReview",
    "Kombinasi Nombor": "admin/NumberBatchReview", "Kenali 11 hingga 20": "lesson/KenaliTwentyJourney",
    "Tulis 11 hingga 20": "lesson/TulisTwentyJourney", "Kenali 21 hingga 100": "lesson/KenaliHundredJourney",
    "Kenali Nilai Tempat dan Nilai Digit": "lesson/PlaceValueMissionPreview", "Lebih atau Kurang": "lesson/LebihKurangJourney",
    "Susunan Nombor": "lesson/SusunanNomborPreview", "Pola Nombor": "lesson/PolaNomborDraftPreview",
    "Kenali Anggaran": "lesson/KenaliAnggaranDraftPreview", "Kenali Bundar": "admin/NumberChapterReview",
    "Selesaikan": "admin/NumberBatchReview",
  };
  assert.deepEqual(Object.keys(renderers).sort(), Object.keys(NUMBER_REVIEW).sort());
  for (const [subtopic, renderer] of Object.entries(renderers)) {
    const source = read("components/" + renderer + ".jsx");
    assert.match(source, /sq-lesson-frame/, subtopic);
    assert.match(source, /sq-choice-(?:stack|row)/, subtopic);
  }
  assert.match(read("components/lesson/blocks/KnowledgeCheckBlock.jsx"), /sq-choice-stack/);
});

test("number boards are equally wide and choices wrap about the center", () => {
  const css = read("index.css");
  assert.match(css, /\.sq-choice-row\s*\{[^}]*flex-wrap:wrap;[^}]*justify-content:center;/);
  assert.match(css, /\.sq-choice-stack\s*\{[^}]*margin-inline:auto;/);
  assert.match(css, /\.sq-sign-track > li\s*\{[^}]*flex:1 1 0;/);
  assert.match(css, /\.sq-sign-arrow\s*\{[^}]*position:absolute;/);
  assert.match(css, /\.sq-choice-row > button\s*\{[^}]*min-height:44px;/);
});
