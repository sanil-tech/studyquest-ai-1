import test from "node:test";
import assert from "node:assert/strict";
import { NUMBER_LESSON_TOTAL, numberLiveCatalog, numberTextbookStop } from "../src/lib/numberLiveCatalog.mjs";
import { NUMBER_CHAPTER, NUMBER_REVIEW } from "../src/lib/numberChapterReview.mjs";
import { NUMBER_PRODUCTION_TOPIC, NUMBER_TEST_TOPIC } from "../base44/shared/reviewedNumberRelease.mjs";
const names = [
  "Banyak dan Sedikit", "Kenali 1 hingga 10", "Kenali Sifar", "Tulis 0 hingga 10", "Kombinasi Nombor",
  "Kenali 11 hingga 20", "Tulis 11 hingga 20", "Kenali 21 hingga 100", "Kenali Nilai Tempat dan Nilai Digit",
  "Lebih atau Kurang", "Susunan Nombor", "Pola Nombor", "Kenali Anggaran", "Kenali Bundar",
];
function row(name, x={}) {
  return {id: NUMBER_REVIEW[name]?.mode === "published" ? NUMBER_REVIEW[name].id : name,
    topic_id: NUMBER_PRODUCTION_TOPIC, topic_name: NUMBER_CHAPTER+" — "+name,
    content_status:"published", published_version_id:"version-"+name, ...x};
}
test("all fourteen published lessons show in the curriculum order regardless of DB order", () => {
  assert.equal(NUMBER_LESSON_TOTAL,14);
  const expected=names.map(n=>row(n));
  assert.deepEqual(numberLiveCatalog([...expected].reverse()),expected);
});
test("drafts, missing pointers, generic chapter, Test Data and PBD are not counted", () => {
  const zero=row("Kenali Sifar");
  assert.deepEqual(numberLiveCatalog([zero, row("Banyak dan Sedikit",{content_status:"draft"}), row("Tulis 0 hingga 10",{published_version_id:null}), row("Selesaikan"), row("Pola Nombor",{topic_id:NUMBER_TEST_TOPIC}), row("Umum",{topic_name:NUMBER_CHAPTER})]),[zero]);
});
test("ambiguous new duplicate routes stay hidden and existing lesson identity is preserved", () => {
  const ten=row("Kenali 1 hingga 10");
  const pattern=row("Pola Nombor");
  assert.deepEqual(numberLiveCatalog([ten,{...ten,id:"other"},{...pattern,id:"two"},pattern]),[ten]);
});

test("a missing lesson never changes the printed number of a later stop", () => {
  const lessons = numberLiveCatalog([row("Kenali Bundar"), row("Kenali Sifar")]);
  assert.deepEqual(lessons.map(numberTextbookStop), [{name: "Kenali Sifar", stop: 3}, {name: "Kenali Bundar", stop: 14}]);
  assert.equal(numberTextbookStop(row("Selesaikan")), null);
});
