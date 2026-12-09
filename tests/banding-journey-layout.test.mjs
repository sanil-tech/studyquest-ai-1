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

test("Teroka separates what to touch, what to compare, and what was learned from the example",()=>{
 const jsx=file("src/components/lesson/LebihKurangJourney.jsx");
 assert.match(jsx,/Ketik benih bergaris biru di Bakul A/);
 assert.match(jsx,/Ketik benih bergaris biru di Bakul B/);
 assert.match(jsx,/Lihat benih tanpa pasangan/);
 assert.match(jsx,/Satu dulang penuh ada 10 benih/);
 assert.match(jsx,/A ada \{aTrays\} dulang penuh\. B ada \{bTrays\} dulang penuh/);
 assert.match(jsx,/Kedua-dua bekalan ada \{aTrays\} dulang penuh\. Di luar dulang, A ada \{a%10\} benih dan B ada \{b%10\} benih/);
 assert.match(jsx,/Lihat dua nombor yang ditanda/);
});

test("Ingat depicts equal tens and reveals only the loose seed counts with the answer",()=>{
 const jsx=file("src/components/lesson/LebihKurangJourney.jsx");
 const input=JSON.parse(file("src/data/lebih-atau-kurang-pelan-disemak.json"));
 const {a,b}=buildBandingDraft(input).find(x=>x.block_type==="CONCEPT_CPA").content.compareOnes;
 assert.equal(Math.floor(a/10),Math.floor(b/10));
 assert.deepEqual([a%10,b%10],[3,8]);
 assert.match(jsx,/lk-recall-visual[\s\S]*?concept.compareOnes.a[\s\S]*?showTotal=\{false\} highlight=\{recall\?"sa":undefined\} showLooseCount=\{recall\}/);
 assert.match(jsx,/concept.compareOnes.b[^\n]*showLooseCount=\{recall\}/);
});
