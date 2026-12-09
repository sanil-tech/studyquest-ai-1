import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { patternDraft, patternMissionRoute, patternQuestions, patternCore, patternBonus } from "../base44/shared/polaNomborDraft.mjs";
import { CHAPTER_FINALE_ART } from "../base44/shared/numberFinaleArt.mjs";

test("Misi and Cuba use the same missing-board sequence without revealing 28", () => {
  const guided = patternQuestions.find(q => q.id === "guided-step");
  assert.deepEqual(patternMissionRoute, [22, 24, 26, null, 30]);
  assert.deepEqual(guided.shown, patternMissionRoute);
  assert.equal(guided.answer, 28);
  assert.doesNotMatch(patternDraft.openingVoice + patternDraft.art.alt, /28/);
  assert.match(CHAPTER_FINALE_ART.pattern[3], /22, 24, 26, 28, 30/);
  const component = readFileSync(new URL("../src/components/lesson/PolaNomborDraftPreview.jsx", import.meta.url), "utf8");
  assert.match(component, /<SukuMissionBrief actionLabel=\{lesson.action\} onStart=\{go\}>\{patternDraft.mission\}/);
  assert.doesNotMatch(component, /<Signs values=\{patternMissionRoute\}/);
  assert.match(component, /useState\(-1\)/);
  assert.match(component, /stage<0&&<SukuWelcome[\s\S]*?Mula pengembaraan[\s\S]*?stage===0&&/);
  assert.match(patternDraft.story, /papan tanda tadi.*anak sayur.*label belum ada nombor/);
  assert.equal(patternDraft.openingVoice, patternDraft.story + " " + patternDraft.mission);
  assert.equal(patternDraft.greeting, "Hai, kawan! Jom ikut Suku ke kebun. Boleh tolong Suku?");
  assert.equal(patternDraft.mission, "Jom bantu Suku isi nombor pada label yang kosong!");
  assert.equal(guided.prompt, "Ketik nombor yang hilang.");
});

test("Teroka distinguishes repeating groups from steps; 5 + 5 remains", () => {
  assert.deepEqual(patternDraft.steps[1].visual, [3, 2, 3, 2]);
  assert.equal(patternDraft.examples.repeat.copies, 2);
  assert.deepEqual(patternDraft.examples.repeat.group.map(({count,noun}) => [count,noun]), [[3,"daun"],[2,"bunga"]]);
  assert.match(patternDraft.steps[1].text, /Kumpulan yang sama muncul lagi/);
  const component = readFileSync(new URL("../src/components/lesson/PolaNomborDraftPreview.jsx", import.meta.url), "utf8");
  assert.match(component, /Dua kumpulan yang sama/);
  assert.doesNotMatch(component, /repeatThree|Ulang dari 1/);
  assert.deepEqual(patternDraft.steps[2].visual, patternMissionRoute.slice(0, 3));
  assert.equal(patternDraft.steps[2].delta, 2);
  assert.equal(patternDraft.steps[3].delta, -5);
  assert.equal(patternCore.length, 5);
  assert.equal(patternBonus.length, 5);
});
