import { test } from "node:test";
import assert from "node:assert/strict";
import { kenaliSifarPublishedVersion, readKenaliSifarCatalogStatus } from "../src/lib/kenaliSifarCatalogStatus.mjs";
import { ZERO_AUDIO_LESSON_ID } from "../base44/shared/kenaliSifarAudioPlan.mjs";

test("catalog only looks up the exact published Kenali Sifar lesson, not other SP 1.2.1 entries", () => {
  const lesson = { id: ZERO_AUDIO_LESSON_ID, content_status: "published", published_version_id: "v6", sp_code: "1.2.1" };
  assert.equal(kenaliSifarPublishedVersion(lesson), "v6");
  assert.equal(kenaliSifarPublishedVersion({ ...lesson, id: "kenali-1-10" }), null);
  assert.equal(kenaliSifarPublishedVersion({ ...lesson, content_status: "draft" }), null);
  assert.equal(kenaliSifarPublishedVersion({ ...lesson, published_version_id: null }), null);
});

test("catalog reads server status without writing progress and keeps pupils isolated", async () => {
  const requests = [];
  const invoke = (name, body) => {
    requests.push({ name, body });
    return { data: { success: true, completed: body.child_session_token === "test-completed" } };
  };
  assert.equal(await readKenaliSifarCatalogStatus(invoke, "test-completed", "v6"), "completed");
  assert.equal(await readKenaliSifarCatalogStatus(invoke, "test-new", "v6"), "not_started");
  assert.equal(await readKenaliSifarCatalogStatus(invoke, null, "v6"), "unknown");
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[0], { name: "completeKenaliSifarPractice", body: {
    mode: "read", lesson_version_id: "v6", child_session_token: "test-completed",
  } });
});

test("network and invalid results do not claim the child has not started", async () => {
  const getStatus = fn => readKenaliSifarCatalogStatus(fn, "test", "v6");
  assert.equal(await getStatus(() => { throw Error("offline"); }), "unknown");
  assert.equal(await getStatus(() => ({ data: { success: false, completed: false } })), "unknown");
  assert.equal(await getStatus(() => ({ data: { success: true } })), "unknown");
});
