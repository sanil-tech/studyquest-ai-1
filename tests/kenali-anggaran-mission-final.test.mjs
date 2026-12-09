import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ANGGARAN_FINAL, ANGGARAN_STORY, ANGGARAN_VOICE } from "../base44/shared/kenaliAnggaranLearning.mjs";

test("the mission compares known references and checks the estimate against a separate exact count",()=>{
  const [min,max] = ANGGARAN_STORY.anchorCounts;
  assert.deepEqual(ANGGARAN_FINAL.options.filter(n=>n>min&&n<max),[ANGGARAN_FINAL.suggested]);
  assert.equal(ANGGARAN_STORY.target,16);
  assert.notEqual(ANGGARAN_FINAL.suggested,ANGGARAN_STORY.target);
  assert.doesNotMatch(ANGGARAN_STORY.mission,/dulang|15|16/);
  assert.match(ANGGARAN_FINAL.reveal,/16 penutup botol/);
  assert.match(ANGGARAN_VOICE.clips["final-count"],/enam belas/);
});

test("the exact count and success are gated behind an estimate and the count button",()=>{
  const view=readFileSync(new URL("../src/components/lesson/KenaliAnggaranDraftPreview.jsx",import.meta.url),"utf8");
  assert.match(view,/reveal=\{counted\}/);
  assert.match(view,/reasonable&&!counted&&<button[\s\S]*?setCounted\(true\)/);
  assert.match(view,/counted&&<button[^>]*onClick=\{onComplete\}/);
  assert.match(view,/stage===6&&!finalDone&&<KitKrafFinal/);
  assert.match(view,/stage===6&&finalDone&&<SukuMissionSuccess/);
  assert.match(view,/pembukaan-kenali-anggaran.webp/);
});
