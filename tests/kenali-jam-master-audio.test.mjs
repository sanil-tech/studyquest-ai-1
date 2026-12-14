import test from "node:test";
import assert from "node:assert/strict";
import pin from "../src/data/kssr/kenaliJamMasterPin.json" with {type:"json"};
import {JAM_CLIPS,JAM_QUESTIONS,JAM_TASKS,JAM_STORY,JAM_CLOSING} from "../src/data/kssr/kenaliJamDraft.mjs";
import {kenaliJamMasterAudio} from "../src/lib/kenaliJamMasterAudio.mjs";
import {spokenChoiceMasterOption} from "../src/lib/spokenChoicePlan.mjs";

test("all 10 questions and two spoken-choice Cuba steps use a single matching WAV",()=>{
 const stages=[...JAM_QUESTIONS.map((q,i)=>["soalan-"+i,q.stem,q.options]), ...JAM_TASKS.slice(0,2).map((q,i)=>["cuba-"+i,q.prompt,["Jarum pendek","Jarum panjang"]])];
 assert.equal(Object.keys(pin.takes).length,12);
 for(const [slot,stem,options] of stages){
  const master=kenaliJamMasterAudio(JAM_CLIPS,slot,stem,options);
  assert.ok(master,slot);
  assert.equal(master.voice,"Leda");
  assert.equal(master.windows.length,options.length);
  assert.equal(kenaliJamMasterAudio(JAM_CLIPS,slot,stem,[...options].reverse()),null,slot);
  assert.equal(kenaliJamMasterAudio({},slot,stem,options),null,slot);
  assert.equal(kenaliJamMasterAudio(JAM_CLIPS,slot,stem+" berubah",options),null,slot);
  assert.equal(spokenChoiceMasterOption(master,0,true),null,slot);
  for(const [i,[start,end]] of master.windows.entries()){
   assert.equal(spokenChoiceMasterOption(master,(start+end)/2,true),i,slot);
   assert.equal(spokenChoiceMasterOption(master,(start+end)/2,false),null,slot);
  }
 }
 assert.match(JAM_STORY,/dua jarum/);
 assert.match(JAM_CLOSING,/kedua-dua jarum/);
 for(const term of ["suku jam","setengah jam","tiga suku jam"])assert.ok(JAM_CLOSING.includes(term));
});
