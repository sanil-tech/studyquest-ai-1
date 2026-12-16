import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {buildDataStudioSpec,dataPracticeFeedback} from "../src/data/kssr/dataStudioSpec.mjs";
import {dataTeacherPlan,dataTeacherBeat} from "../src/data/kssr/dataTeacherCue.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url)));
const clips=read("dataLedaClips"),takes=read("dataGroupedTakes");
const media=Object.fromEntries(read("draf-studio-bab8").map(d=>[d.id,buildDataStudioSpec(d,clips[d.id],takes[d.id]).story.sukuJourney]));
test("teacher mode uses one current authored card, exact script and clip",()=>{
 const tally=media["bab8-kumpul-data"], p=dataTeacherPlan(tally,2);
 assert.equal(p.target,"tally");
 assert.equal(dataTeacherPlan(tally,1),null);
 assert.equal(dataTeacherPlan({...tally,clips:{...tally.clips,"teroka-2":"https://example.invalid/old.wav"}},2),null);
 assert.equal(dataTeacherPlan({...tally,scripts:{...tally.scripts,"teroka-2":"Teks tidak sepadan."}},2),null);
 const bad=structuredClone(tally);bad.explore[2].visual.groups.Mangga=4;
 assert.equal(dataTeacherPlan(bad,2),null);
 assert.equal(dataTeacherPlan(media["bab8-selesaikan"],0),null);
});
test("the four strokes precede the diagonal; pauses do not flash ahead",()=>{
 const p=dataTeacherPlan(media["bab8-kumpul-data"],2);
 const expected=[[0.1,0,null],[.17,1,"four"],[2.5,1,null],[3.13,1,null],[3.14,2,"diagonal"],[5.1,2,null],[5.42,3,"five"],[8,3,null]];
 for(const [sec,progress,focus] of expected)assert.deepEqual(dataTeacherBeat(p,sec),{progress,focus});
});
test("look at the actual title once; later navigation prompt must not highlight it again",()=>{
 const p=dataTeacherPlan(media["bab8-piktograf"],0);
 for(const [sec,focus] of [[0,null],[4.8,null],[5.04,"title"],[7.21,"title"],[8.14,null]])assert.equal(dataTeacherBeat(p,sec).focus,focus);
});


test("only completed Data practice gains missing visual praise, retaining authored audio",()=>{
 for(const [id,index] of [["bab8-piktograf",2],["bab8-selesaikan",1]]){
  const journey=media[id], task=journey.practice[index], slot="cuba-"+index+"-betul";
  assert.equal(dataPracticeFeedback(journey,task,false),null);
  assert.equal(dataPracticeFeedback(journey,task,true),"Betul! "+task.feedback);
  assert.ok(journey.scripts[slot].startsWith(task.feedback));
  assert.equal(journey.clips[slot],clips[id][slot].url);
  assert.equal(dataPracticeFeedback(journey,journey.practice[0],true),journey.practice[0].feedback);
 }
});
