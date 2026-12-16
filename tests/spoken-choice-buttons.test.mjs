import test from "node:test";
import assert from "node:assert/strict";
import {spokenChoicePlan,spokenChoiceState} from "../src/lib/spokenChoicePlan.mjs";
import {JAM_QUESTIONS,JAM_AUDIO_SCRIPTS,JAM_CLIPS} from "../src/data/kssr/kenaliJamDraft.mjs";
test("all core and bonus options map to a complete ordered sequence, without an answer key",()=>{
 for(const [i,q] of JAM_QUESTIONS.entries()){
  const sequence=spokenChoicePlan(JAM_CLIPS,"soalan-"+i,q.options);
  assert.equal(sequence.length,1+q.options.length);
  assert.deepEqual(sequence.map(s=>s.option),[null,...q.options.map((_,i)=>i)]);
  assert.deepEqual(sequence.slice(1).map(s=>JAM_AUDIO_SCRIPTS[s.key]),q.options.map(v=>v+"."));
 }
 assert.equal(spokenChoicePlan({},"test",["A","B"]),null);
 assert.equal(spokenChoicePlan({"test-stem":"abc","test-pilihan-0":"a"},"test",["A","B"]),null);
});
test("only current audio events move the sequence forward; blocking and buffering clear the active cue",()=>{
 const reduce=(state,step,status)=>spokenChoiceState(state,{step,status},3);
 let s={step:0,status:"playing"};
 s=reduce(s,0,"ended");assert.deepEqual(s,{step:1,status:"loading"});
 s=reduce(s,1,"playing");assert.deepEqual(s,{step:1,status:"playing"});
 assert.equal(reduce(s,0,"ended"),s);
 s=reduce(s,1,"loading");assert.equal(s.status,"loading");
 s=reduce(s,1,"blocked");assert.equal(s.status,"blocked");
 s=reduce(s,1,"ended");assert.deepEqual(s,{step:2,status:"loading"});
 s=reduce(s,2,"ended");assert.deepEqual(s,{step:2,status:"ended"});
});

test("repeated clip placement retains the narration player, while explicit replay and feedback stay available",async()=>{
 const {readFile}=await import("node:fs/promises");
 const button=await readFile(new URL("../src/components/lesson/SpokenChoiceButtons.jsx",import.meta.url),"utf8");
 const journey=await readFile(new URL("../src/components/lesson/StudioDraftJourney.jsx",import.meta.url),"utf8");
 assert.match(button,/if\(!retainAudioOnAction\)\{setClock\(0\);setNow\(initial\);onChoose\(i\);return;\}/);
 assert.match(button,/if\(onChoose\(i\)==="retry"\)setNow\(\{step:plan\?\.length\?\?0,status:"ended"\}\)/);
 assert.match(button,/function replayChoices\(\)\{[\s\S]*?setNow\(initial\);[\s\S]*?setReplay/);
 assert.match(journey,/repeatedMeasure=.*measure-build-compare.*step<task\.visual\.rows\.length/);
 assert.match(journey,/!taskWrong\|\|repeatedMeasure/);
 // Only the empty-jug step is allowed to keep choice playback during a retry.
 assert.match(journey,/const emptyJugRetry=!live&&media\.kind==="kenali-cecair"&&taskIndex===0&&step===0/);
 assert.match(journey,/active=\{!taskWrong\|\|emptyJugRetry\}[^\n]+retainAudioOnAction=\{repeatedMeasure\}/);
 // The current resolver uses cueUrl so practice praise and standard narration
 // share a single player, including the separate repeated-measure retry cue.
 assert.match(journey,/\(!taskPlan\|\|repeatedMeasure&&taskWrong\)&&cueUrl&&<WangNarration/);
 assert.match(journey,/const cueUrl=playsPracticePraise\?praise\.url:media\.clips\?\.\[cue\]/);
});
