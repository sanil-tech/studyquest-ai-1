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

import { claimSkylerDailyGreeting, SKYLER_GUIDE } from "../src/lib/skylerPilot.mjs";
test("one passive greeting per pupil and Malaysian date, including across midnight MYT", () => {
  const record = new Map();
  const storage = {getItem: key => record.get(key), setItem: (key, value) => record.set(key, value)};
  const before = Date.parse("2026-12-10T15:59:30Z");
  const after = Date.parse("2026-12-10T16:00:00Z");
  assert.equal(claimSkylerDailyGreeting("synthetic-1", before, storage), true);
  assert.equal(claimSkylerDailyGreeting("synthetic-1", before + 2000, storage), false);
  assert.equal(claimSkylerDailyGreeting("synthetic-2", before, storage), true);
  assert.equal(claimSkylerDailyGreeting("synthetic-1", after, storage), true);
  assert.equal(claimSkylerDailyGreeting("synthetic-1", after + 1000, storage), false);
  assert.equal(claimSkylerDailyGreeting(null, after, storage), false);
  assert.deepEqual(Object.values(SKYLER_GUIDE).map(x=>x.path), ["/study","/wallet","/achievements"]);
});
