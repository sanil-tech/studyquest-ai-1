import test from "node:test";
import assert from "node:assert/strict";
import { skylerForYearOne, skylerStoryKey, SKYLER_MESSAGES } from "../src/lib/skylerPilot.mjs";
test("Skyler pilot follows the saved Year 1 companion, not all profiles", () => {
  assert.equal(skylerForYearOne("atlas", "Tahun 1"), true);
  assert.equal(skylerForYearOne("mat", "Tahun 1"), false);
  assert.equal(skylerForYearOne("atlas", "Tingkatan 1"), false);
});
test("the ending does not appear before Kenali Bundar is completed", () => {
  assert.equal(skylerStoryKey([]), "story");
  assert.equal(skylerStoryKey([{ title:"Kenali Bundar" }]), "story");
  assert.equal(skylerStoryKey([{ title:"Nombor hingga 100 — Kenali Bundar", completed_at:"2026-12-10T08:00:00Z" }]), "round");
  assert.doesNotMatch(SKYLER_MESSAGES.hint, /tiga puluh|30/);
});
