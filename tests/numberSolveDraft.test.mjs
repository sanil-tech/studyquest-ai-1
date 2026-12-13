import test from "node:test";
import assert from "node:assert/strict";
import { SOLVE_DRAFT as d, roundingUpSet, solveNarration, solveSets, twoDigitRows, validateSolveDraft } from "../base44/shared/numberSolveDraft.mjs";
import { REVIEWED_NARRATION, narrationScript } from "../base44/shared/reviewedNumberNarration.mjs";
import { NUMBER_MISSION_SUCCESS } from "../base44/shared/numberMissionSuccess.mjs";

const answers=xs=>xs.map(q=>q.choices[q.answer]);
test("SP1.10.1 draft has five strategies, guided and fresh practice, and 5+5",()=>{
 assert.deepEqual(validateSolveDraft(),[]);
 assert.deepEqual(d.demos.map(x=>x.kind),solveSets);
 assert.deepEqual(d.practice.map(x=>x.length),[2,2,2,1,1]);
 assert.deepEqual(d.core.map(x=>x.kind),solveSets);
 assert.deepEqual(d.bonus.map(x=>x.kind),solveSets);
 assert.deepEqual(answers(d.core),["95","44 guli","33","1","89"]);
 assert.deepEqual(answers(d.bonus),["6","57 guli","81 dan 84","1","57"]);
});
test("ordered tables avoid repeated digits and capture both combinations per row",()=>{
 const rows=twoDigitRows(d.demos[0].visual.digits);
 assert.deepEqual(rows,[[24,26],[42,46],[62,64]]);
 assert.equal(new Set(rows.flat()).size,6);
 assert.equal(Math.max(...rows.flat()),64);
 assert.deepEqual(answers(d.practice[0]),["3","83"]);
});
test("inverse comparisons keep character roles and count no extra jump",()=>{
 const rows=[d.demos[1],d.practice[1][1],d.core[1],d.bonus[1]];
 assert.deepEqual(rows.map(({visual:v})=>v.start-v.delta),[32,25,44,57]);
 assert.deepEqual([d.bonus[1].visual.more,d.bonus[1].visual.less],["Adam","Aina"]);
});
test("nearest tense multiple outcomes keep below-target and halfway distractors distinct",()=>{
 assert.deepEqual(roundingUpSet(40),[41,42,43,44]);
 assert.equal(Math.round(45/10)*10,50);
 assert.ok(roundingUpSet(30).includes(Number(answers(d.core)[2])));
 assert.ok(answers(d.bonus)[2].split(" dan ").every(n=>roundingUpSet(80).includes(Number(n))));
});
test("two- and three-member repeats never reveal missing last groups in prompt visuals",()=>{
 for(const q of [d.recall[3],d.core[3],d.bonus[3],d.practice[3][0]]) assert.equal(q.visual.pattern.at(-1),null);
 assert.deepEqual(answers(d.practice[3]),["4"]);
});
test("place clues distinguish digit from digit value",()=>{
 assert.equal(d.demos[4].visual.tensValue+d.demos[4].visual.ones,76);
 for(const q of [d.core[4],d.practice[4][0]])assert.equal(Number(q.choices[q.answer]),q.visual.tensValue+q.visual.ones);
 assert.ok(d.bonus[4].visual.tensHint.includes("40 dan 60"));
});
test("speech plan preserves exact visible prompts and three neutral answer labels per question",()=>{
 const manifest=solveNarration();
 assert.equal(manifest.sapaan,d.opening);
 assert.equal(manifest.penutup,NUMBER_MISSION_SUCCESS.solve.speech);
 for(const q of [...d.practice.flat(),...d.core,...d.bonus]){
  assert.equal(manifest["soalan-"+q.key],q.prompt);
  assert.equal(manifest["petunjuk-"+q.key],q.hint);
  assert.equal(manifest["jawapan-"+q.key],q.feedback);
  assert.deepEqual(q.choices.map((_,i)=>manifest["pilihan-"+q.key+"-"+i]),q.choices);
 }
 assert.equal(Object.keys(manifest).length,132);
 assert.equal(Object.keys(REVIEWED_NARRATION.solve).length,132);
 assert.equal(narrationScript("solve:solve-pilihan-b3-2"),"lapan puluh satu dan lapan puluh empat");
 assert.ok(!/[0-9]/.test(narrationScript("solve:solve-soalan-t2")));
});
test("validation rejects absent textbook skill and malformed answer key",()=>{
 const bad=structuredClone(d);bad.reference.sp="1.2.1";bad.core[3].answer=5;bad.core[4].kind="digits";
 assert.deepEqual(validateSolveDraft(bad),["sp","sequence","invalid quiz"]);
});
