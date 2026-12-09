import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {BANDING_MISSION,BANDING_TITLE,buildBandingDraft} from "../base44/shared/lebihKurang.mjs";
const file=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("mission matches the baskets and all stages use the shared spacing container",()=>{
 const jsx=file("src/components/lesson/LebihKurangJourney.jsx");
 assert.match(BANDING_TITLE,/Bekalan Benih/);
 assert.match(BANDING_MISSION,/satu benih dari Bakul A dengan satu benih dari Bakul B/);
 assert.match(jsx,/<SukuTrail[\s\S]*data-lk-stage=\{phase\}/);
 assert.match(jsx,/data-value=\{n===kecil\?"smaller":n===besar\?"larger"/);
 assert.match(jsx,/Kecil di kiri[\s\S]*Besar di kanan/);
 assert.match(jsx,/Bonus pilihan/);
});
test("child-facing quantity and number comparison gives one correct answer for ten items",()=>{
 const input=JSON.parse(file("src/data/lebih-atau-kurang-pelan-disemak.json"));
 const quiz=buildBandingDraft(input).find(b=>b.block_type==="KNOWLEDGE_CHECK").content;
 assert.equal(quiz.questions.length,10);
 assert.equal(quiz.core,5);
 for(const {a,b,format,options,correctIndex,instruction} of quiz.questions){
  const expected=format==="ayat"?(a>b?"lebih daripada":"kurang daripada"):String(format==="lebih"?Math.max(a,b):Math.min(a,b));
  assert.equal(options[correctIndex],expected);
  assert.equal(options.filter(x=>x===expected).length,1);
  assert.match(instruction,/^(Pilih nombor|Lengkapkan ayat)/);
 }
});
