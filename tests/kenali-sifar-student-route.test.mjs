import test from "node:test";
import assert from "node:assert/strict";
import { findPublishedKenaliSifar, getKenaliSifarPath, isExpectedPublishedVersion } from "../src/lib/kenaliSifarStudentRoute.js";
const published = { topic_id: "topic1", content_status: "published", published_version_id: "v2", subject_name: "Matematik", topic_name: "Nombor hingga 100 — Kenali Sifar" };
test("only the exact published lesson, not a sibling sharing the SP", () => {
  const sibling = { ...published, topic_name: "Kenali 1 hingga 10", sp_code: "1.2.1" };
  assert.equal(findPublishedKenaliSifar([sibling, published], "topic1"), published);
  assert.equal(findPublishedKenaliSifar([sibling], "topic1"), null);
  assert.equal(findPublishedKenaliSifar([{ ...published, content_status: "draft" }], "topic1"), null);
  assert.equal(findPublishedKenaliSifar([{ ...published, published_version_id: "" }], "topic1"), null);
  assert.equal(findPublishedKenaliSifar([published, published], "topic1"), null);
  assert.equal(findPublishedKenaliSifar([published], "topic2"), null);
  assert.equal(getKenaliSifarPath("s", "topic1", "v2"), "/study/s/topic1?lesson_version_id=v2&module=kenali-sifar");
});
test("the learner never sees the old, draft, or mismatched package", () => {
  const payload = { version: { id: "v2" }, lesson: { status: "published" }, curriculum_context: { topic_id: "topic1", form_level: "Tahun 1", subject_name: "Matematik" } };
  assert.equal(isExpectedPublishedVersion(payload, "v2", "topic1"), true);
  assert.equal(isExpectedPublishedVersion(payload, "v1", "topic1"), false);
  assert.equal(isExpectedPublishedVersion(payload, "v2", "topic2"), false);
  assert.equal(isExpectedPublishedVersion({ ...payload, lesson: { status: "draft" } }, "v2", "topic1"), false);
  assert.equal(isExpectedPublishedVersion({ ...payload, curriculum_context: { ...payload.curriculum_context, form_level: "Tahun 2" } }, "v2", "topic1"), false);
});
