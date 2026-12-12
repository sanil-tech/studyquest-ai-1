import test from "node:test";
import assert from "node:assert/strict";
import {WANG_MISSIONS} from "../src/data/kssr/wangTahun1.mjs";
import {WANG_LEDA_PLAN,spokenWang} from "../src/data/kssr/wangLedaPlan.mjs";
import {WANG_TEROKA_CUES} from "../src/data/kssr/wangCuePlan.mjs";
import {WANG_BANK,validWangAnswers,wangProgressOperation} from "../base44/shared/wangProgress.mjs";
test("jawapan produksi tepat pada semua pilihan misi Wang",()=>{
 for(const m of WANG_MISSIONS)for(const kind of ["core","bonus"]){
  assert.equal(WANG_BANK[m.id].title,m.title);
  const keys=m[kind].map(q=>q.choices.indexOf(q.answer));
  assert.ok(validWangAnswers(m.id,kind,keys));
  assert.ok(!validWangAnswers(m.id,kind,keys.slice(1)));
  assert.ok(!validWangAnswers(m.id,kind,[(keys[0]+1)%m[kind][0].choices.length,...keys.slice(1)]));
 }
});
test("pelan suara tepat, unik pada slot dan tiada nama akaun murid",()=>{
 assert.equal(WANG_LEDA_PLAN.length,273);
 assert.equal(new Set(WANG_LEDA_PLAN.map(x=>x.id)).size,273);
 assert.equal(spokenWang("50 sen + 50 sen = RM1"),"lima puluh sen tambah lima puluh sen sama dengan satu ringgit");
 assert.ok(WANG_LEDA_PLAN.every(x=>x.text&&!/student_name|Morry|\d/.test(x.text)));
 assert.equal(WANG_TEROKA_CUES["kenali-wang"].flat().filter(x=>x.target).length,9);
});
test("katalog Wang tidak dibuka sehingga rekod pelajaran semua diterbitkan",async()=>{
 let progressRead=0;
 const db={User:{get:async()=>({id:"demo",is_child_account:true,app_role:"student",school_year:"Tahun 1"})},
 Lesson:{filter:async()=>[]},LessonProgress:{filter:async()=>{progressRead++}}};
 const r=await wangProgressOperation(db,"demo",{mode:"catalog"});
 assert.equal(r.status,404);assert.equal(progressRead,0);
});

test("bonus Kenali Wang: susunan pelbagai, audio dan markah kekal padan",async()=>{
 const {wangQuestionPresentation}=await import("../src/data/kssr/wangQuestionPresentation.mjs");
 const {WANG_ANSWER_PLAN}=await import("../src/data/kssr/wangAnswerCuePlan.mjs");
 const {WANG_AUDIO_CORRECTIONS}=await import("../src/data/kssr/wangAudioCorrections.mjs");
 const {WANG_ANSWER_AUDIO}=await import("../src/data/kssr/wangAnswerCueAudio.mjs");
 const audio={...WANG_ANSWER_AUDIO,...WANG_AUDIO_CORRECTIONS};
 const mission=WANG_MISSIONS[0];
 const positions=[],recorded=[];
 mission.bonus.forEach((q,i)=>{
  const {options}=wangQuestionPresentation(mission.id,"bonus-"+i,q.choices);
  assert.deepEqual(options.map(o=>o.value).sort(),[...q.choices].sort());
  for(const {value,audioSlot} of options){
   const id=mission.id+"--"+audioSlot;
   assert.ok(WANG_ANSWER_PLAN.some(x=>x.id===id));
   assert.ok(audio[id]);
   assert.equal(Number(audioSlot.split("-").at(-1)),q.choices.indexOf(value));
  }
  const correct=options.findIndex(o=>o.value===q.answer);
  positions.push(correct); recorded.push(q.choices.indexOf(options[correct].value));
 });
 assert.deepEqual(positions,[0,1,2,0,1]);
 assert.ok(validWangAnswers(mission.id,"bonus",recorded));
 const q=WANG_MISSIONS[1].bonus[0];
 assert.deepEqual(wangQuestionPresentation(WANG_MISSIONS[1].id,"bonus-0",q.choices).options.map(x=>x.value),q.choices);
});

test("latihan keperluan dan kehendak: gambar dua pilihan mengikut objek sebenar",async()=>{
 const {readFileSync}=await import("node:fs");
 const {WANG_CUBA}=await import("../src/data/kssr/wangTahun1.mjs");
 const {wangStationeryPanel}=await import("../src/data/kssr/wangQuestionPresentation.mjs");
 const mission="dapat-dan-catat-wang", q=WANG_CUBA[mission][3];
 assert.deepEqual(q.choices.map(x=>wangStationeryPanel(mission,"cuba-3",x)),[0,1]);
 assert.equal(wangStationeryPanel(mission,"cuba-2","Pensel"),null);
 assert.equal(wangStationeryPanel("kenali-wang","cuba-3","Pensel"),null);
 const asset=readFileSync("src/assets/images/catat-wang-pensel-pelekat.jpg");
 assert.deepEqual([...asset.subarray(0,3)],[255,216,255]);
 assert.equal(q.answer,"Pensel");
});
