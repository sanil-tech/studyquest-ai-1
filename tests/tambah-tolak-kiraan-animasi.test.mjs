import test from "node:test";
import assert from "node:assert/strict";
import {teachingCountSequence,demonstrationCountSequence} from "../src/data/kssr/tambahTolakUrutanKiraan.mjs";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {buildAddSubDemo,buildPencilPlaceIntro,buildPracticeDemo} from "../src/data/kssr/tambahTolakDemo.mjs";

test("count objects one by one and restart for the second dish",()=>{
 assert.deepEqual(teachingCountSequence({kind:"groups",values:[3,2]}),[
  {id:"g0-0",number:1},{id:"g0-1",number:2},{id:"g0-2",number:3},
  {id:"g1-0",number:1},{id:"g1-1",number:2},
 ]);
 const frames=buildAddSubDemo({kind:"join",values:[3,2],icon:"🍓"},"kenali-tambah");
 assert.deepEqual(demonstrationCountSequence(frames[2]),[{id:"b0",number:4},{id:"b1",number:5}]);
});
test("tens stay bundled, loose objects continue from their group total",()=>{
 assert.deepEqual(teachingCountSequence({kind:"places",values:[24,13]}).map(t=>t.number),[10,20,21,22,23,24,10,11,12,13]);
 assert.deepEqual(demonstrationCountSequence(buildPencilPlaceIntro()[3]).map(t=>t.number),[21,22,23,24]);
});
test("subtraction does not count removed or already paired objects as the answer",()=>{
 const remaining=buildAddSubDemo({kind:"remove",values:[7,3],icon:"🍪"},"kenali-tolak").at(-1);
 const unpaired=buildAddSubDemo({kind:"compare",values:[6,2],icon:"🍪"},"kenali-tolak").at(-1);
 assert.deepEqual(demonstrationCountSequence(remaining).map(t=>t.id),["a3","a4","a5","a6"]);
 assert.deepEqual(demonstrationCountSequence(unpaired).map(t=>t.id),["a2","a3","a4","a5"]);
});
test("all worked visuals are covered and prompt blanks never reveal the answer",()=>{
 for(const t of ADD_SUB_CHAPTER){
  for(const item of t.worked){
   assert.ok(buildAddSubDemo(item.visual,t.id)||teachingCountSequence(item.visual).length>0,t.id+":"+item.visual.kind);
  }
  for(const frame of buildPracticeDemo(t.practice,t.id)||[]){
   const seq=demonstrationCountSequence(frame);
   assert.equal(new Set(seq.map(x=>x.id)).size,seq.length,t.id);
  }
 }
 assert.deepEqual(teachingCountSequence({kind:"equation-prompt",values:[25,"−",9]}).map(t=>t.number),[25,9]);
});

import {audioCountCueAt} from "../src/data/kssr/tambahTolakLedaCuePoints.mjs";
test("strawberry highlights follow the five spoken word onsets, not time since opening the card",()=>{
 const points=teachingCountSequence({kind:"groups",values:[3,2]});
 const cue=(time,status="playing")=>audioCountCueAt("kenali-tambah:teroka-1",points,{time,status,duration:14.36});
 assert.deepEqual(cue(5),{tick:-1,shown:false});
 for(const [i,mark] of [5.64,7,8.28,12.36,13.4].entries()){
  assert.deepEqual(cue(mark+.1),{tick:i,shown:true});
  assert.deepEqual(cue(mark+.1,"paused"),{tick:i,shown:true});
 }
 assert.deepEqual(cue(10),{tick:2,shown:false});
 assert.deepEqual(cue(14.36,"ended"),{tick:5,shown:false});
});
