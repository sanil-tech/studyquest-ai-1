import test from "node:test";
import assert from "node:assert/strict";
import { NUMBER_LESSON_TOTAL, numberLiveCatalog } from "../src/lib/numberLiveCatalog.mjs";
import { NUMBER_CHAPTER, NUMBER_REVIEW } from "../src/lib/numberChapterReview.mjs";
import { NUMBER_PRODUCTION_TOPIC, NUMBER_TEST_TOPIC } from "../base44/shared/reviewedNumberRelease.mjs";
const names = Object.keys(NUMBER_REVIEW).filter((name) => name !== "Selesaikan");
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
