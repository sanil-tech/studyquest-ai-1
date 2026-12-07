import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(new URL("../src/components/lesson/KenaliSifarJourney.jsx", import.meta.url), "utf8");
const server = readFileSync(new URL("../base44/functions/generateSukuPenyuVoice/entry.ts", import.meta.url), "utf8");
const snippet = source.slice(source.indexOf("function playCelebrationBeforeVoice("), source.indexOf("function Guide("));
function harness() {
  const timers = new Set();
  const window = { setTimeout(fn) { timers.add(fn); return fn; }, clearTimeout(fn) { timers.delete(fn); } };
  const play = vm.runInNewContext(snippet + "\nplayCelebrationBeforeVoice", { window });
  const sound = new EventTarget();
  sound.ended = false;
  const log = [];
  sound.play = () => { log.push("celebration"); return Promise.resolve(); };
  sound.pause = () => log.push("pause");
  return { timers, play, sound, log };
}
test("answer narration waits for applause and starts once", () => {
  const { play, sound, log, timers } = harness();
  play(sound, () => log.push("narration"));
  assert.deepEqual(log, ["celebration"]);
  sound.ended = true;
  sound.dispatchEvent(new Event("ended"));
  assert.deepEqual(log, ["celebration", "narration"]);
  assert.equal(timers.size, 0);
});
test("moving away cancels pending narration", () => {
  const { play, sound, log, timers } = harness();
  const cancel = play(sound, () => log.push("narration"));
  cancel();
  sound.dispatchEvent(new Event("ended"));
  assert.deepEqual(log, ["celebration"]);
  assert.equal(timers.size, 0);
});
test("all fixed feedback clips are allowlisted and obsolete per-card control is gone", () => {
  for (const key of ["mission-result", "mission-retry", "practice-feedback-empty", "practice-feedback-full", "practice-feedback-retry"]) {
    assert.ok(server.includes(JSON.stringify(key) + ":"), key);
  }
  assert.ok(!source.includes("Dengar penerangan Suku Penyu"));
  assert.equal((source.match(/aria-label="Senyapkan audio Suku Penyu"/g) || []).length, 1);
});
