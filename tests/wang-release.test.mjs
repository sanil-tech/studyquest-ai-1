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
