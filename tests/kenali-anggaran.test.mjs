import test from "node:test";
import assert from "node:assert/strict";
import {ANGGARAN_DRAFT,ANGGARAN_QUESTIONS,ANGGARAN_STORY,ANGGARAN_STEPS,ANGGARAN_VOICE,reviewAnggaranPractice} from "../base44/shared/kenaliAnggaranLearning.mjs";
test("misi tidak membocorkan jumlah sebenar, draf diasingkan",()=>{
 assert.equal(ANGGARAN_DRAFT.metadata.sp_code,"1.7.1");
 assert.equal(ANGGARAN_DRAFT.metadata.status,"qa_only");
 assert.equal(ANGGARAN_DRAFT.blocks.length,8);
 assert.doesNotMatch(ANGGARAN_STORY.mission,/16|enam belas|Saya boleh/i);
 assert.deepEqual(ANGGARAN_STORY.anchorCounts,[10,20]);
 assert.equal(ANGGARAN_STEPS.at(-1).id,"semak");
});
test("5+5 pilihan, ID unik, gambar dan jawapan sah",()=>{
 assert.equal(ANGGARAN_QUESTIONS.length,10);
 assert.equal(new Set(ANGGARAN_QUESTIONS.map(x=>x.id)).size,10);
 for(const x of ANGGARAN_QUESTIONS){
  assert.equal(new Set(x.choices).size,3); assert.ok(x.choices[x.correct]);
  assert.ok(x.hint && x.feedback); assert.ok(ANGGARAN_VOICE.clips[x.id+"-ask"]);
  if(x.visual){assert.ok(x.visual.actual>0);assert.ok(x.visual.anchors.every(n=>n>0));}
 }
});
test("anggaran terbuka bukan satu angka wajib atau bundar",()=>{
 for(const n of ["12","15","16"," 19 "])assert.equal(reviewAnggaranPractice(n),"reasonable");
 assert.equal(reviewAnggaranPractice("11"),"discuss");
 assert.equal(reviewAnggaranPractice("23"),"retry");
 assert.equal(reviewAnggaranPractice(""),"invalid");
 assert.equal(reviewAnggaranPractice("15.5"),"invalid");
 assert.equal(ANGGARAN_VOICE.status,"script_only");
});

test("pratonton menunjukkan cerita berilustrasi sebelum rajah dan label tepat hanya selepas semak",async()=>{
 const {readFile}=await import("node:fs/promises");
 const view=await readFile(new URL("../src/components/lesson/KenaliAnggaranDraftPreview.jsx",import.meta.url),"utf-8");
 const art=await readFile(new URL("../src/assets/images/kenali-anggaran-kit-kraf.svg",import.meta.url),"utf-8");
 assert.match(art,/viewBox="0 0 960 480"/);
 const opening=view.slice(view.indexOf("{stage===0"),view.indexOf("{stage===2"));
 assert.match(opening,/Cerita permulaan/);
 assert.match(opening,/Misi Suku Penyu/);
 assert.match(opening,/src=\{storyArt\}/);
 assert.doesNotMatch(opening,/<Trays/);
 assert.match(view,/label|aria-label/);
 assert.match(view,/reveal=\{step===3\}/);
 assert.match(view,/reveal=\{revealed\}/);
});
