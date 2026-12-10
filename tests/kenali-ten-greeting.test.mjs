import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {TEN_COPY} from "../base44/shared/kenaliTenAudio.mjs";
const source=readFileSync(new URL("../src/components/lesson/KenaliTenJourney.jsx",import.meta.url),"utf8");
test("the subtopic opens directly in Misi with no preliminary card",()=>{
  assert.match(source,/\[stage,setStage\]=useState\(0\)/);
  assert.doesNotMatch(source,/Mula pengembaraan|Terus ke misi|stage<0/);
  assert.match(source,/alt="Suku Penyu"/);
});
test("Misi text and automatic greeting use the same published narration; Teroka starts its own audio",()=>{
  assert.match(source,/\{TEN_COPY\.mission\}/);
  assert.match(TEN_COPY.mission,/Suku Penyu.*Aina dan Adam.*guli/);
  assert.doesNotMatch(source,/Dengar sapaan/);
  assert.match(source,/afterMissionPicturesPaint\(\[storyPicture.current,guidePicture.current\]/);
  assert.equal([...source.matchAll(/play\("mission"/g)].length,1);
  assert.match(source,/onClick=\{\(\)=>go\(1,"demo"\)\}>Ke Teroka/);
});
import {afterMissionPicturesPaint} from "../src/lib/missionPictureAudio.mjs";
test("waits for both pictures and a paint; leaving Misi cancels delayed playback",async()=>{
  const doc=new EventTarget();doc.hidden=false;let calls=0;const tasks=[];
  const options={doc,frame:fn=>(tasks.push(fn),tasks.length),cancelFrame:()=>{}};
  const ready={complete:true,naturalWidth:20,decode:async()=>{}};
  assert.equal(afterMissionPicturesPaint([ready,{complete:false}],()=>calls++,options),undefined);
  const cleanup=afterMissionPicturesPaint([ready,ready],()=>calls++,options);
  await Promise.resolve();await Promise.resolve();
  assert.equal(calls,0);
  tasks.shift()();
  assert.equal(calls,0);
  tasks.shift()();
  assert.equal(calls,1);
  cleanup();
  const cancel=afterMissionPicturesPaint([ready,ready],()=>calls++,options);
  await Promise.resolve();await Promise.resolve();cancel();tasks.shift()();
  if(tasks.length) tasks.shift()();
  assert.equal(calls,1);
});
