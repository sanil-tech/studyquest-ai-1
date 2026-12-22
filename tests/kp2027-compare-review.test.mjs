import assert from "node:assert/strict";
import {test} from "node:test";
import {core,bonus,practice,demos,expected,groups} from "../src/lib/kp2027CompareDraft.mjs";
test("all questions are within 100, have unique options and exactly one correct choice",()=>{
 for(const q of [...core,...bonus,practice]){
  assert.ok(q.values.every(x=>Number.isInteger(x)&&x>=0&&x<=100));
  assert.equal(new Set(q.options).size,q.options.length);
  assert.equal(q.options.filter(x=>x===expected(q)).length,1);
 }
 assert.deepEqual(core.map(expected),["Sama banyak",25,63,24,87]);
 assert.deepEqual(bonus.map(expected),[100,12,"Tidak sama banyak",67,83]);
});
test("representation conserves quantity, including 100 and equal sets",()=>{
 for(const {values} of [...demos,...core,...bonus,practice])for(const x of values){
  const {trays,loose}=groups(x);assert.ok(loose>=0&&loose<=9);assert.equal(trays*10+loose,x);
 }
 assert.deepEqual(groups(100),{trays:10,loose:0});
 assert.equal(demos[0].values[0],demos[0].values[1]);
});
test("speech plan preserves option order and visual cue without revealing the key",async()=>{
 const {numberSpoken,compareVoicePlan,listenPlan}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 assert.deepEqual([0,10,11,12,29,100].map(numberSpoken),["sifar","sepuluh","sebelas","dua belas","dua puluh sembilan","seratus"]);
 assert.equal(compareVoicePlan.soalan.length,11);
 for(const q of [practice,...core,...bonus]){
  const clips=listenPlan(q);
  assert.equal(clips[0].focus,null);
  assert.deepEqual(clips.slice(1).map(x=>x.focus),q.options.map((_,i)=>"option:"+i));
  assert.deepEqual(clips.slice(1).map(Object.keys),q.options.map(()=>["text","focus"]));
  assert.ok(clips.slice(1).every(x=>!/(betul|jawapannya)/i.test(x.text)));
 }
});
test("counting back uses one fewer object on each step from 10 to 0",async()=>{
 const {countBackStart,removeOne}=await import("../src/lib/kp2027CountBackDraft.mjs");
 const counts=[countBackStart];
 for(let i=0;i<10;i++) counts.push(removeOne(counts.at(-1)));
 assert.deepEqual(counts,[10,9,8,7,6,5,4,3,2,1,0]);
 assert.equal(removeOne(0),0);
});
test("concrete pairing precedes numeric comparison and stops at the smaller basket",async()=>{
 const {bandingPairingState,markBandingSeed}=await import("../src/lib/bandingPairing.mjs");
 assert.deepEqual(demos.map(d=>d.cue),["pair","pair","puluh","sa","tiga"]);
 for(const d of demos.slice(0,2)){
  const [a,b]=d.values;
  let mark=[0,0];
  for(let i=0;i<Math.min(a,b);i++){
   assert.deepEqual(markBandingSeed(mark,a,b,1,i),mark);
   mark=markBandingSeed(mark,a,b,0,i);
   mark=markBandingSeed(mark,a,b,1,i);
  }
  assert.equal(bandingPairingState(mark,a,b).done,true);
  assert.deepEqual(markBandingSeed(mark,a,b,0,mark[0]),mark);
  assert.equal(mark[0],Math.min(a,b));
  if(a!==b){assert.equal(a-mark[0],4);assert.equal(b-mark[1],0);}
 }
});
test("comparison asks for the named supply instead of its number",async()=>{
 const {questionOptions,supplyName}=await import("../src/lib/kp2027CompareDraft.mjs");
 const {listenPlan}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 for(const q of [practice,...core,...bonus]){
  const options=questionOptions(q);
  assert.equal(options.filter(x=>x.value===expected(q)).length,1);
  assert.deepEqual(listenPlan(q).slice(1).map(c=>c.text),options.map(o=>o.label));
  if(q.kind==="sama")assert.deepEqual(options.map(o=>o.label),q.options);
  else assert.deepEqual(options.map(o=>o.label),q.values.map((_,i)=>supplyName(i)));
 }
 assert.equal(questionOptions(practice).find(o=>o.value===64).label,"Bekalan pertama");
});
test("recall cards supply their own quantities and reasoning cues",async()=>{
 const {recall}=await import("../src/lib/kp2027CompareDraft.mjs");
 assert.equal(recall.length,3);
 assert.notEqual(groups(recall[0].values[0]).trays,groups(recall[0].values[1]).trays);
 assert.equal(groups(recall[1].values[0]).trays,groups(recall[1].values[1]).trays);
 assert.notEqual(groups(recall[1].values[0]).loose,groups(recall[1].values[1]).loose);
 assert.equal(recall[2].values[0],recall[2].values[1]);
 assert.ok(recall.every(c=>/[?]$/.test(c.prompt)));
});
test("guided demo first chooses the smallest, then resolves two equal tens by sa",async()=>{
 const {chooseDemo}=await import("../src/lib/kp2027CompareDraft.mjs");
 const d=demos.at(-1),first=chooseDemo(d),later=chooseDemo(d,true);
 assert.deepEqual(demos[0].values,[3,3]);
 assert.deepEqual(demos[1].values,[7,3]);
 assert.equal(first.cue,"puluh");assert.equal(d.values[first.answerIndex],38);
 assert.equal(later.cue,"sa");assert.deepEqual(later.options,[0,1]);assert.equal(d.values[later.answerIndex],47);
 for(const step of [first,later])assert.ok(step.options.includes(step.answerIndex));
});
