import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {bentukSolidToken} from "../src/data/kssr/bentukSolidTokens.mjs";

const all=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-visual-bab7.json",import.meta.url),"utf8"));
const id="kenali-bentuk-3d";
test("all Bentuk 3D Studio diagrams have supported model tokens, without expanding to other subtopics",()=>{
 const counts={teroka:3,cuba:4,ingat:6,core:5,bonus:5};
 for(const [phase,expected] of Object.entries(counts)){
  const specs=all[id][phase];
  assert.equal(specs.length,expected);
  for(const s of specs){
   assert.equal(s.solidModels,true);
   const tokens=s.type==="shape-zones"?[s.form]:[...(s.rows??[]),...(s.feedbackRows??[])].flat();
   assert.ok(tokens.length);
   assert.ok(tokens.every(t=>bentukSolidToken(t)),phase+":"+tokens.join(","));
  }
 }
 for(const [other,phases] of Object.entries(all).filter(([k])=>k!==id)){
  assert.ok(Object.values(phases).flat().every(s=>!s?.solidModels),other);
 }
});
test("the second die is the same solid from another angle; the flat circle is not a solid",()=>{
 assert.deepEqual(bentukSolidToken("dadu"),{kind:"dadu",alternateView:false});
 assert.deepEqual(bentukSolidToken("dadu@pusing"),{kind:"dadu",alternateView:true});
 assert.equal(bentukSolidToken("bulatan"),null);
 assert.ok(bentukSolidToken("piramid-model"));
 assert.deepEqual(all[id].bonus[4].feedbackRows,[["kotak-pensel"]]);
});

import {buildBentukStudioSpec} from "../src/data/kssr/bentukStudioSpec.mjs";
import {bentukChoiceIndices,bentukTaskReducer,emptyBentukTask} from "../src/data/kssr/bentukTask.mjs";
import {dataTakeFrame,validateDataTakes} from "../src/lib/dataGroupedTake.mjs";
const readBentuk=name=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+name+".json",import.meta.url),"utf8"));
test("Cuba 3 keeps visual options neutral and does not replay the selected hat",()=>{
 const d=readBentuk("draf-studio-bab7").find(x=>x.id===id);
 const grouped=readBentuk("bentukGroupedTakes")[id];
 const j=buildBentukStudioSpec(d,all[id],readBentuk("bentukLedaClips")[id],grouped).story.sukuJourney;
 const task=j.practice[2];
 assert.deepEqual(task.items,["Tin","Topi pesta","Dadu"]);
 assert.deepEqual(task.tapOrder,["Topi pesta","Tin"]);
 const wrong=bentukTaskReducer(task,emptyBentukTask(),{type:"pick",value:"Tin"});
 assert.ok(wrong.wrong);assert.equal(wrong.done,false);
 const first=bentukTaskReducer(task,wrong,{type:"pick",value:"Topi pesta"});
 assert.deepEqual(bentukChoiceIndices(task,first),[0,2]);
 assert.ok(bentukTaskReducer(task,first,{type:"pick",value:"Tin"}).done);
 for(let i=0;i<2;i++){
  const key="cuba-2-"+i, take=j.groupedTakes[key];
  assert.equal(take.model,"gemini_3_8_flash_tts");
  assert.deepEqual(take.parts.slice(1),["Tin.","Topi pesta.","Dadu."]);
  assert.equal(validateDataTakes({[key]:take},j.scripts)[key],undefined);
 }
 const second=j.groupedTakes["cuba-2-1"];
 assert.deepEqual(dataTakeFrame(second,second.windows[1][0],[1]),{option:null,jump:second.windows[1][3]});
 assert.deepEqual(dataTakeFrame(second,second.windows[2][1],[1]),{option:2,jump:null});
});

test("Bentuk 3D uses distinct visual and spoken praise only on completion",()=>{
 const draft=readBentuk("draf-studio-bab7").find(x=>x.id===id);
 const j=buildBentukStudioSpec(draft,all[id],readBentuk("bentukLedaClips")[id],readBentuk("bentukGroupedTakes")[id]).story.sukuJourney;
 for(const [i,task] of j.practice.entries()){
  const key="cuba-"+i, prefix=["Wah, pandainya!","Bagus!","Wah, bijak!","Syabas!"][i];
  assert.ok(task.feedback.startsWith(prefix));
  assert.equal(j.scripts[key+"-betul"],task.feedback+(i===3?" Tekan Pergi ke Ingat.":" Tekan Cuba seterusnya."));
  assert.match(j.clips[key+"-betul"],/^https:/);
  assert.ok(!j.scripts[key+"-cuba"].includes(prefix));
  let state=emptyBentukTask();
  for(const pick of task.tapOrder){assert.equal(state.done,false);state=bentukTaskReducer(task,state,{type:"pick",value:pick});}
  assert.equal(state.done,true);
 }
 assert.deepEqual(all[id].cuba[0].feedbackRows,[["dadu"]]);
});
