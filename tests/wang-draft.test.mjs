import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {WANG_MISSIONS as m,WANG_STOPS} from "../src/data/kssr/wangTahun1.mjs";
const valid=new Set(["5 sen","10 sen","20 sen","50 sen","RM1","RM5","RM10"]);
const amount=g=>g.reduce((s,v)=>s+parseInt(v.replace("RM","")),0);
test("lima misi mengikut katalog dan aliran Jejak Suku",()=>{
 assert.deepEqual(m.map(l=>l.title),["Kenali Wang","Nilai Wang","Tukar Wang","Dapat Wang dan Catat Wang","Selesaikan"]);
 assert.deepEqual(WANG_STOPS,["Misi","Teroka","Cuba","Ingat","Pengukuhan"]);
});
for(const l of m)test(l.title+" · 5 teras, 5 bonus, dan satu Cuba",()=>{
 assert.equal(l.core.length,5);assert.equal(l.bonus.length,5);assert.ok(l.teach.length>=3);
 assert.ok(l.open.every(v=>valid.has(v))&&l.end.every(v=>valid.has(v)));
 assert.ok(l.story&&l.challenge&&l.result&&l.skill&&l.cards.length>=3);
 for(const q of [l.practice,...l.core,...l.bonus]){
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  assert.ok(q.ask&&q.hint&&q.why&&q.show.flat().every(v=>valid.has(v)));
  if(q.choices[0]==="Kumpulan A"){
   const flat=q.show.flat();
   assert.ok(flat.every(v=>v.startsWith("RM"))||flat.every(v=>v.endsWith("sen")));
   const [a,b,c]=q.show.map(amount);
   assert.notEqual(b,c);assert.equal(q.answer==="Kumpulan A"?b:c,a);
   assert.ok(a<=(flat[0].startsWith("RM")?10:100));
  }
  if(q.ask==="Berapa nilai wang ini?")assert.equal(parseInt(q.answer.replace("RM","")),amount(q.show[0]));
 }
});
test("laluan admin dan ganjaran hanyalah pratonton",()=>{
 const app=readFileSync("src/App.jsx","utf8"), page=readFileSync("src/pages/AdminWangPreview.jsx","utf8");
 assert.match(app,/<Route element=\{<AdminRoute \/>\}>[\s\S]*?admin\/content-studio\/wang/);
 assert.match(page,/previewMissionAward/);assert.match(page,/preview=\{true\}/);
 assert.doesNotMatch(page,/base44\.entities|base44\.functions/);
});
test("pembukaan ringkas, watak sejajar dengan gambar, penutup tidak guna semula babak pembukaan",()=>{
 const [kenali,nilai,tukar,catat,selesaikan]=m;
 assert.match(kenali.story,/Aina.*buku dan pensel.*kaunter.*bercampur/);
 assert.doesNotMatch(kenali.story+kenali.result,/Adam|\bunit\b/);
 assert.deepEqual(m.filter(x=>x.openingArt).map(x=>x.id),["kenali-wang"]);
 assert.match(nilai.story,/pemadam.*40 sen.*buku nota.*RM6/);
 assert.match(tukar.story,/20 sen.*syiling kecil.*nilai wangnya/);
 assert.doesNotMatch(tukar.story,/10 sen/);
 assert.match(catat.story,/RM5.*hadiah.*RM1.*penanda buku/);
 assert.match(selesaikan.story,/pensel 50 sen.*pemadam 20 sen.*80 sen/);
 for (const x of m) {
  assert.ok(x.story.split(/\s+/).length <= 25,x.id);
  assert.ok(x.challenge.split(/\s+/).length <= 21,x.id);
 }
 const story=readFileSync("src/components/wang/WangStory.jsx","utf8");
 assert.match(story,/!ending&&lesson\.openingArt/);
});
