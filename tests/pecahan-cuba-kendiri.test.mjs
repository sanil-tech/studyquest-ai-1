import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {FRAC_CHAPTER} from "../src/data/kssr/pecahanTahun1.mjs";
import {pecahanLedaPlan} from "../src/data/kssr/pecahanLedaPlan.mjs";
import {PECAHAN_CUBA_KENDIRI,describePecahanCompareCard,pecahanCubaScripts,togglePecahanPart} from "../src/data/kssr/pecahanCuba.mjs";
import {PECAHAN_LIVE_AUDIO} from "../src/data/kssr/pecahanLiveAudio.mjs";

test("all three approved Pecahan missions retain their assessment banks and get a different independently touchable shape",()=>{
 assert.deepEqual(Object.keys(PECAHAN_CUBA_KENDIRI),FRAC_CHAPTER.map(lesson=>lesson.id));
 for(const lesson of FRAC_CHAPTER){
  assert.equal(lesson.core.length,5);assert.equal(lesson.bonus.length,5);
  for(const card of PECAHAN_CUBA_KENDIRI[lesson.id].filter(card=>card.kind==="mark")){
   assert.notDeepEqual(card.board,lesson.practice.board);
   assert.equal(card.board.paint.length,0);
   assert.ok(card.target>0&&card.target<card.board.n);
   assert.equal(card.board.unequal,false);
  }
 }
});
test("halves are compared by size, not by the number of pieces, without preselection",()=>{
 const [contrast,shading]=PECAHAN_CUBA_KENDIRI["satu-perdua"];
 assert.equal(contrast.kind,"compare");
 assert.deepEqual(contrast.options.map(({n,paint})=>[n,paint]),[[2,[]],[2,[]]]);
 assert.deepEqual(contrast.options.map(({unequal})=>unequal),[true,false]);
 assert.equal(contrast.answer,1);
 assert.equal(shading.board.cut,"diagonal");
});
test("compare controls describe the cut without naming the fraction or marking a correct card",()=>{
 const {options}=PECAHAN_CUBA_KENDIRI["satu-perdua"][0];
 assert.deepEqual(options.map(describePecahanCompareCard),[
  "Garisan tegak lebih dekat dengan tepi kiri kad.",
  "Garisan tegak berada di tengah kad.",
 ]);
 const source=readFileSync(new URL("../src/pages/PecahanStudent.jsx",import.meta.url),"utf8");
 assert.ok(source.includes('aria-describedby={cardDescriptionId+"-"+index}'));
 assert.ok(source.includes('id={cardDescriptionId+"-"+index} className="sr-only">{describePecahanCompareCard(option)}'));
});
test("a quiz does not reveal the half label before a correct response; teaching keeps labels",()=>{
 const source=readFileSync(new URL("../src/pages/PecahanStudent.jsx",import.meta.url),"utf8");
 assert.ok(source.includes('<Figures list={q.diagram} showFractionLabels={correct}/>'));
 for(const side of ["left","right"]) assert.ok(source.includes('selected==="'+side+'"&&showFractionLabels?"1/2"'));
 assert.ok(source.includes('function ToastDiagram({model,story=false,showFractionLabels=true})'));
});
test("quarter teaching shows the first cut, the second cut, then the selected quarter and unequal fourths",()=>{
 const {teach}=FRAC_CHAPTER.find(m=>m.id==="satu-perempat");
 assert.deepEqual(teach[0].steps.map(s=>s.diagram[0].n),[1,2,4,4]);
 assert.deepEqual(teach[0].steps.map(s=>s.diagram[0].paint.length),[0,0,0,1]);
 assert.equal(teach[0].steps[1].diagram[0].cut,"vertical");
 for(const s of teach[3].steps)assert.deepEqual(s.diagram.map(d=>[d.n,d.unequal]),[[4,true],[4,false]]);
 assert.deepEqual(teach[3].steps.map(s=>s.diagram.map(d=>d.paint.length)),[[0,0],[1,0],[0,1]]);
});
test("a quarter is marked once on a new shape and the two-to-three challenge keeps the same board and two selected parts",()=>{
 const [single]=PECAHAN_CUBA_KENDIRI["satu-perempat"];
 assert.equal(single.target,1);
 assert.equal(single.board.n,4);assert.equal(single.board.form,"strip");
 const [two,three]=PECAHAN_CUBA_KENDIRI["dua-tiga-perempat"];
 assert.equal(two.board,three.board);assert.equal(three.retain,true);
 assert.equal(three.board.n,4);assert.equal(three.target,two.target+1);
 const marked=togglePecahanPart(togglePecahanPart([],0,4),2,4);
 assert.deepEqual(marked,[0,2]);
 assert.deepEqual(togglePecahanPart(marked,3,4),[0,2,3]);
 assert.deepEqual(togglePecahanPart(marked,2,4),[0]);
 assert.equal(togglePecahanPart(marked,4,4),marked);
});
test("halves and fourths hold their coloured region steady before the equivalent-fractions summary",()=>{
 const lesson=FRAC_CHAPTER.find(m=>m.id==="dua-tiga-perempat");
 const demo=lesson.teach[3];
 assert.equal(demo.steady,true);
 assert.deepEqual(demo.steps.map(s=>[s.diagram[0].form,s.diagram[0].n,s.diagram[0].paint]),[["square",2,[0]],["square",4,[0,2]],["square",4,[0,2]]]);
 assert.equal(demo.steps[0].equalParts,undefined);
 assert.equal(demo.steps[1].equalParts,undefined);
 assert.deepEqual(demo.steps[2].equalParts,["1/2","2/4"]);
 assert.equal(lesson.bonus[0].answer,"Ya");
});
test("every new instruction and feedback has a fixed Leda asset; previous slots still exist",()=>{
 const planned=new Set(pecahanLedaPlan.map(row=>row.id));
 assert.equal(pecahanCubaScripts.length,11);
 for(const row of pecahanCubaScripts){
  assert.ok(row.text);
  assert.equal(planned.has(row.id),false);
  assert.match(PECAHAN_LIVE_AUDIO[row.id],/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/.+\.audio$/);
 }
 for(const id of planned)assert.ok(PECAHAN_LIVE_AUDIO[id],id);
 const source=readFileSync(new URL("../src/pages/PecahanStudent.jsx",import.meta.url),"utf8");
 assert.match(source,/<VoiceText>\{prompt\}<\/VoiceText>/);
 assert.match(source,/<StageNarration slot=\{slot\} onStatus=/);
 assert.match(source,/if\(!first&&!nextCard\?\.retain\)set\(\[\]\)/);
});