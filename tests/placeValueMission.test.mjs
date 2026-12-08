import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlaceValueMission, makePlacePack, makePlaceQuestion, validatePlacePlan } from "../base44/shared/placeValueMission.mjs";

const plan={guided:35,pair:42,ones:76,zero:30,tens:54,mirror:27};
test("draft scoped to the exact SP and subtopic",()=>{
 const m={subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Kenali Nilai Tempat dan Nilai Digit",sp_code:"1.6.1"};
 assert.equal(isPlaceValueMission(m),true);
 assert.equal(isPlaceValueMission({...m,grade:"Tahun 2"}),false);
 assert.equal(isPlaceValueMission({...m,subtopic:"Lebih atau Kurang"}),false);
});
test("AI only selects six unique eligible integers",()=>{
 assert.deepEqual(validatePlacePlan(plan),plan);
 for(const bad of [{...plan,extra:2},{...plan,pair:35},{...plan,zero:31},{...plan,ones:72},{...plan,guided:46},{...plan,mirror:33},{...plan,tens:55},{...plan,guided:"35"},null]) assert.equal(validatePlacePlan(bad),null);
});
test("two sets of five independently calculated questions with homogeneous options",()=>{
 const p=makePlacePack(plan);
 assert.deepEqual(p.questionSets.map(s=>s.length),[5,5]);
 assert.equal(p.flash.length,4);
 for (const q of p.questionSets.flat()){
  assert.equal(q.options.filter(x=>x===q.answer).length,1);
  assert.equal(new Set(q.options).size,q.options.length);
  for (const item of q.options) assert.equal(q.kind==="tempat"?["ratus","puluh","sa"].includes(item):!Number.isNaN(Number(item)),true);
 }
 assert.deepEqual(p.questionSets[0].slice(0,2).map(q=>[q.number,q.digit,q.answer]),[[42,4,"puluh"],[42,4,"40"]]);
 assert.deepEqual(p.questionSets[1].slice(0,2).map(q=>[q.number,q.digit,q.answer]),[[27,7,"7"],[72,7,"70"]]);
});
test("zeros use one highlighted place, and 100 introduces ratus explicitly",()=>{
 const qs=[makePlaceQuestion(100,"ratus","nilai"),makePlaceQuestion(100,"puluh","nilai"),makePlaceQuestion(100,"sa","nilai")];
 assert.deepEqual(qs.map(q=>q.answer),["100","0","0"]);
 assert.match(qs[1].prompt,/digaris/);
 assert.throws(()=>makePlaceQuestion(97,"ratus","nilai"));
});
