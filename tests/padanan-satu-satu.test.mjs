import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PADANAN_LATIHAN,PADANAN_JARAK,mulaPadanan,padananSelesai,sentuhObjek,beriPetunjuk} from "../src/lib/padananSatuSatu.mjs";
test("needs a top and a bottom fruit, cannot reuse either fruit, and can choose any partner",()=>{
 const model=PADANAN_LATIHAN[0];let s=mulaPadanan();
 s=sentuhObjek(s,model,"bawah",6);
 assert.equal(s.pesan,"atas-dahulu");assert.equal(s.pasangan.length,0);
 assert.deepEqual(beriPetunjuk(s,model),{baris:"atas",index:0});
 s=sentuhObjek(s,model,"atas",3);
 assert.equal(beriPetunjuk(s,model).baris,"bawah");
 s=sentuhObjek(s,model,"bawah",6);
 assert.deepEqual(s.pasangan,[{atas:3,bawah:6}]);
 assert.equal(sentuhObjek(s,model,"atas",3),s);
 assert.equal(sentuhObjek(s,model,"bawah",6),s);
});
test("guided and independent practice cover bottom surplus, equality and top surplus",()=>{
 const cases=[[0,3],[0,0],[3,0]];
 for(const [ix,model] of PADANAN_LATIHAN.entries()){
  let state=mulaPadanan();const pairs=Math.min(model.atas,model.bawah);
  for(let i=0;i<pairs;i++){state=sentuhObjek(state,model,"atas",i);state=sentuhObjek(state,model,"bawah",i);}
  assert.equal(padananSelesai(state,model),true);
  assert.equal(beriPetunjuk(state,model),null);
  assert.deepEqual([model.atas-pairs,model.bawah-pairs],cases[ix]);
 }
 assert.equal(PADANAN_JARAK.atas,PADANAN_JARAK.bawah);
});
test("this pilot has no student submission or wallet path, and the launch route is under AdminRoute",()=>{
 const read=name=>readFileSync(new URL(name,import.meta.url),"utf8");
 const page=read("../src/pages/AdminPadananPreview.jsx");
 assert.doesNotMatch(page,/\.invoke\(|onCoreComplete|child_session_token|CoinTransaction/);
 const app=read("../src/App.jsx");
 assert.match(app,/<Route element=\{<AdminRoute \/>\}>[\s\S]*?path="\/admin\/content-studio\/banyak-sedikit-pilot"[\s\S]*?\n\s*<\/Route>/);
});

test("every instruction and adaptive feedback slot has an app-owned Leda WAV clip",async()=>{
 const {PADANAN_COPY}=await import("../src/data/kssr/padananPilotCopy.mjs");
 const {PADANAN_AUDIO}=await import("../src/data/kssr/padananPilotAudio.mjs");
 assert.deepEqual(Object.keys(PADANAN_COPY).sort(),Object.keys(PADANAN_AUDIO).sort());
 assert.equal(Object.keys(PADANAN_COPY).length,38);
 assert.equal(new Set(Object.values(PADANAN_AUDIO)).size,38);
 for(const url of Object.values(PADANAN_AUDIO))assert.match(url,/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[\w.]+\.audio$/);
});

test("five main and five optional bonus prompts, each with one mathematically correct choice and Leda cues", async()=>{
 const {PADANAN_CORE,PADANAN_BONUS}=await import("../src/data/kssr/padananPilotQuiz.mjs");
 const {PADANAN_AUDIO}=await import("../src/data/kssr/padananPilotAudio.mjs");
 assert.equal(PADANAN_CORE.length,5);
 assert.equal(PADANAN_BONUS.length,5);
 for(const {type,model:{atas,bawah},choices,correct,feedback} of [...PADANAN_CORE,...PADANAN_BONUS]){
  const values={atas,bawah};
  const good=choices.filter(choice=>type==="sama"?((atas===bawah)===(choice==="sama")):
    type==="lebih"?values[choice]>values[choice==="atas"?"bawah":"atas"]:values[choice]<values[choice==="atas"?"bawah":"atas"]);
  assert.deepEqual(good,[correct]);
  assert.ok(PADANAN_AUDIO["quiz-"+type]&&PADANAN_AUDIO[feedback]);
 }
 for(const k of ["lebih","kurang","sama"]){assert.ok(PADANAN_AUDIO["kad-"+k]&&PADANAN_AUDIO["jawab-"+k]);}
});

test("only the three interior stops of the published comparison use the interactive learning section",async()=>{
 const student=readFileSync(new URL("../src/components/lesson/BanyakSedikitStudent.jsx",import.meta.url),"utf8");
 assert.match(student,/stage>=1&&stage<=3&&<PadananPilot learningStage=\{stage\}/);
 assert.match(student,/stage===0&&[\s\S]*?<MissionPersonalGreeting\/>/);
 assert.match(student,/practiceQuestions\(kind\)\[index\]/);
 assert.match(student,/index===4\?onCoreComplete:index===9\?onBonusComplete/);
 assert.match(student,/<SukuMissionSuccess mission="compare"/);
 const studio=readFileSync(new URL("../src/services/aiContentFiller.js",import.meta.url),"utf8");
 assert.match(studio,/CUBA: gunakan widget sedia ada untuk murid menyentuh/);
});

test("next action only pulses after the current clip and stays still without sound",async()=>{
 const {sukuActionCue}=await import("../src/lib/sukuActionCue.mjs");
 assert.equal(sukuActionCue({key:"second",endedKey:"first",enabled:true}),undefined);
 assert.equal(sukuActionCue({key:"second",endedKey:null,enabled:true}),undefined);
 assert.equal(sukuActionCue({key:"second",endedKey:"second",enabled:true}),"ready");
 assert.equal(sukuActionCue({key:"second",endedKey:"second",enabled:false}),"quiet");
 assert.equal(sukuActionCue({key:"second",endedKey:null,enabled:true,hasAudio:false}),"quiet");
});
