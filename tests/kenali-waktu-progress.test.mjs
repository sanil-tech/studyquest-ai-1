import {KENALI_JAM_DRAFT} from "../src/data/kssr/kenaliJamDraft.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {KENALI_WAKTU_DRAFT as draft} from "../src/data/kssr/kenaliWaktuDraft.mjs";
import {kenaliWaktuProgressOperation,kenaliJamProgressOperation,KENALI_JAM_COMPLETION,KENALI_WAKTU_COMPLETION} from "../base44/shared/kenaliWaktuProgress.mjs";

const qa="qa-pupil", other="other-pupil", lessonId="verified-time", version="published-time";
const options=(round)=>draft.questions.filter(q=>q.round===round).map(q=>q.correct_index);
function fixture(){
 const rows={
  User:[qa,other].map(id=>({id,app_role:"student",is_child_account:true,school_year:"Tahun 1"})),
  Lesson:[{id:lessonId,topic_id:"6a67751abb108f8219842e86",topic_name:"Masa dan Waktu — Kenali Waktu",sp_code:"5.1.1",content_status:"published",published_version_id:version}],
  LessonVersion:[{id:version,lesson_id:lessonId,year_level:"Tahun 1",sp_code:"5.1.1",status:"published"}],
  LessonBlock:[
   {lesson_version_id:version,status:"published",block_type:"STORY_HOOK",payload:{suku_journey:{completionMode:KENALI_WAKTU_COMPLETION}}},
   {lesson_version_id:version,status:"published",block_type:"KNOWLEDGE_CHECK",payload:{questions:draft.questions}},
  ],
  LessonProgress:[],Progress:[],Wallet:[],CoinTransaction:[],
 };
 let id=0, omitCompletion=false;
 const match=(row,q)=>Object.entries(q).every(([k,v])=>v===null?row[k]==null:row[k]===v);
 const db=Object.fromEntries(Object.entries(rows).map(([key,table])=>[key,{
  async get(id){return structuredClone(table.find(r=>r.id===id));},
  async filter(q){return structuredClone(table.filter(row=>match(row,q)));},
  async create(data){const x={id:"fixture-"+ ++id,...data};table.push(x);return structuredClone(x);},
  async update(id,data){
   const x=table.find(r=>r.id===id);
   if(key==="LessonProgress"&&omitCompletion&&data.completion_status==="completed")return {...x,...data};
   Object.assign(x,data);return structuredClone(x);
  },
  async updateMany(q,data){
   const hits=table.filter(r=>match(r,q));
   for(const x of hits){Object.assign(x,data.$set);for(const [k,n] of Object.entries(data.$inc||{}))x[k]=(x[k]||0)+n;}
   return {success:true,updated:hits.length};
  }
 }]));
 const apply=(mode,answers=options(mode==="bonus"?"practice":"core"),student=qa,id=version)=>kenaliWaktuProgressOperation(db,student,{mode,answers,lesson_version_id:id});
 return {rows,apply,db,simulateUnconfirmedWrite:()=>{omitCompletion=true;}};
}
test("wrong answers, wrong version, draft records and incompatible roles never write progress",async()=>{
 const {rows,apply}=fixture();
 assert.equal((await apply("complete",[3,3,3,3,3])).status,422);
 assert.equal((await apply("complete",undefined,qa,"stale")).status,404);
 rows.LessonVersion[0].status="draft";
 assert.equal((await apply("complete")).status,404);
 rows.LessonVersion[0].status="published";
 rows.LessonBlock[0].payload.suku_journey={};
 assert.equal((await apply("complete")).status,404);
 rows.User[0].app_role="parent";
 assert.equal((await apply("complete")).status,403);
 assert.equal(rows.LessonProgress.length,0);
});
test("an unconfirmed write cannot report completion or award coins and XP",async()=>{
 const {rows,apply,simulateUnconfirmedWrite}=fixture();
 simulateUnconfirmedWrite();
 await assert.rejects(apply("complete"),/belum disahkan/);
 assert.equal(rows.LessonProgress[0].completion_status,"in_progress");
 assert.equal(rows.CoinTransaction.length,0);
 assert.equal(rows.Progress.length,0);
});
test("verified core and bonus award once, and another pupil is unaffected",async()=>{
 const {rows,apply}=fixture();
 assert.equal((await apply("bonus")).status,409);
 const core=await Promise.all([apply("complete"),apply("complete")]);
 assert.deepEqual(core.map(x=>x.body.reward.status).sort(),["already_completed","awarded"]);
 assert.ok(core.every(x=>x.body.completed));
 const bonus=await Promise.all([apply("bonus"),apply("bonus")]);
 assert.deepEqual(bonus.map(x=>x.body.reward.status).sort(),["already_claimed","awarded"]);
 assert.equal((await apply("bonus",undefined,other)).status,409);
 assert.equal(rows.Progress[0].total_xp,15);
 assert.equal(rows.Wallet[0].balance,10);
 assert.equal(rows.CoinTransaction.length,2);
 assert.equal(rows.LessonProgress.length,1);
 assert.equal(rows.LessonProgress[0].student_id,qa);
});

test("Kenali Jam requires its own published release and cannot claim Kenali Waktu rewards",async()=>{
 const {rows,apply,db}=fixture();
 const request={mode:"complete",lesson_version_id:version,answers:KENALI_JAM_DRAFT.questions.filter(q=>q.round==="core").map(q=>q.correct_index)};
 assert.equal((await kenaliJamProgressOperation(db,qa,request)).status,404);
 assert.equal(rows.LessonProgress.length,0);
 rows.Lesson[0].topic_name="Masa dan Waktu — Kenali Jam dan Masa";
 rows.Lesson[0].sp_code=rows.LessonVersion[0].sp_code="5.2.2";
 rows.LessonBlock[0].payload.suku_journey.completionMode=KENALI_JAM_COMPLETION;
 rows.LessonBlock[1].payload.questions=KENALI_JAM_DRAFT.questions;
 assert.equal((await apply("complete")).status,404);
 const pending={...request,mode:"bonus",answers:KENALI_JAM_DRAFT.questions.filter(q=>q.round==="practice").map(q=>q.correct_index)};
 assert.equal((await kenaliJamProgressOperation(db,qa,pending)).status,409);
 assert.equal((await kenaliJamProgressOperation(db,qa,request)).body.reward.status,"awarded");
 assert.equal((await kenaliJamProgressOperation(db,qa,request)).body.reward.status,"already_completed");
 assert.equal((await kenaliJamProgressOperation(db,qa,pending)).body.reward.status,"awarded");
 assert.equal((await kenaliJamProgressOperation(db,qa,pending)).body.reward.status,"already_claimed");
 assert.equal(rows.Progress[0].total_xp,15);
 assert.equal(rows.Wallet[0].balance,10);
});

test("Time island catalogue reads an authenticated pupil's own status without creating rewards",async()=>{
 const {rows,apply}=fixture();
 assert.equal((await apply("read")).body.lesson_status,"not_started");
 assert.equal(rows.LessonProgress.length,0);
 await apply("complete");
 assert.equal((await apply("read")).body.lesson_status,"completed");
 assert.equal((await apply("read",undefined,other)).body.lesson_status,"not_started");
 assert.equal(rows.CoinTransaction.length,1);
});

test("Sebut dan Tulis Waktu has an independent authenticated award and cannot claim from an older mission",async()=>{
 const {sebutWaktuProgressOperation,SEBUT_WAKTU_COMPLETION}=await import("../base44/shared/kenaliWaktuProgress.mjs");
 const {READ_QUESTIONS}=await import("../src/data/kssr/sebutTulisWaktuDraft.mjs");
 const {rows,db}=fixture();
 const call=(mode,student=qa,answers=READ_QUESTIONS.filter(q=>q.round===(mode==="bonus"?"practice":"core")).map(q=>q.correct_index))=>
  sebutWaktuProgressOperation(db,student,{mode,lesson_version_id:version,answers});
 assert.equal((await call("complete")).status,404);
 rows.Lesson[0].topic_name="Masa dan Waktu — Sebut dan Tulis Waktu";
 rows.Lesson[0].sp_code=rows.LessonVersion[0].sp_code="5.2.3";
 rows.LessonBlock[0].payload.suku_journey.completionMode=SEBUT_WAKTU_COMPLETION;
 rows.LessonBlock[1].payload.questions=READ_QUESTIONS;
 assert.equal((await call("read")).body.lesson_status,"not_started");
 assert.equal((await call("complete",qa,[9,9,9,9,9])).status,422);
 rows.User[1].is_child_account=false;
 assert.equal((await call("complete",other)).status,403);
 rows.User[1].is_child_account=true;
 assert.equal((await call("bonus")).status,409);
 const core=await Promise.all([call("complete"),call("complete")]);
 assert.deepEqual(core.map(r=>r.body.reward.status).sort(),["already_completed","awarded"]);
 assert.equal((await call("read")).body.lesson_status,"completed");
 assert.equal((await call("read",other)).body.lesson_status,"not_started");
 const bonus=await Promise.all([call("bonus"),call("bonus")]);
 assert.deepEqual(bonus.map(r=>r.body.reward.status).sort(),["already_claimed","awarded"]);
 assert.equal(rows.Progress[0].total_xp,15);
 assert.equal(rows.Wallet[0].balance,10);
 assert.equal(rows.CoinTransaction.length,2);
 assert.equal(rows.LessonProgress.length,1);
});
