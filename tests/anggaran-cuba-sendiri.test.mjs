import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ANGGARAN_PRACTICE, ANGGARAN_STORY, ANGGARAN_VOICE, reviewAnggaranPractice } from "../base44/shared/kenaliAnggaranLearning.mjs";

test("Cuba sendiri uses a new comparison and keeps its exact number for the reveal",()=>{
  assert.deepEqual(ANGGARAN_PRACTICE.anchors,[20,30]);
  assert.equal(ANGGARAN_PRACTICE.actual,24);
  assert.notEqual(ANGGARAN_PRACTICE.actual,ANGGARAN_STORY.target);
  assert.doesNotMatch(ANGGARAN_PRACTICE.stem,/24/);
  assert.match(ANGGARAN_PRACTICE.reveal,/24 blok/);
  assert.match(ANGGARAN_VOICE.clips.practiceReveal,/dua puluh empat blok/);
  for(const n of [21,24,25,29]) assert.equal(reviewAnggaranPractice(String(n)),"reasonable");
  for(const n of [15,20,30,true]) assert.notEqual(reviewAnggaranPractice(String(n)),"reasonable");
});
test("realistic wooden blocks only render as individual countable pieces after revealing",()=>{
  const view=readFileSync(new URL("../src/components/lesson/KenaliAnggaranDraftPreview.jsx",import.meta.url),"utf8");
  assert.match(view,/obscure\?<AnggaranPile[\s\S]*?Array\.from\(\{length:count\}[\s\S]*?object==="blok"\?<image href=\{WOODEN_BLOCK_ART\}/);
  assert.match(view,/if\(reveal\) return[\s\S]*?role="Bilangan sebenar"/);
  assert.match(view,/Anggaran kamu: \{Number\(raw\)\} blok/);
});
