import test from "node:test";
import assert from "node:assert/strict";
import {core as review,bonus,SCOPE} from "../base44/shared/kp2027KedudukanModel.mjs";
import * as R from "../base44/shared/kp2027KedudukanRelease.mjs";
import {kedudukanProgress} from "../base44/shared/kp2027KedudukanProgress.mjs";
const answers=set=>set.map(q=>({id:q.id,answer:q.answer,independent:true}));
const core=answers(review),extra=answers(bonus);
const hook={kedudukan_revision:R.KEDUDUKAN_MARKER,curriculum_edition:"KP2027",bank_revision:SCOPE.revision,core_count:12,bonus_count:3};
const lesson={id:R.KEDUDUKAN_LESSON,topic_id:R.KEDUDUKAN_TOPIC,published_version_id:R.KEDUDUKAN_VERSION,content_status:"published",subject_name:"Matematik",sp_code:R.KEDUDUKAN_SP,topic_name:R.KEDUDUKAN_NAME};
const version={id:R.KEDUDUKAN_VERSION,lesson_id:R.KEDUDUKAN_LESSON,status:"published",year_level:"Tahun 1",sp_code:R.KEDUDUKAN_SP};
function fixture(){
 let id=0;
 const rows={User:[{id:"p",is_child_account:true,app_role:"student",school_year:"Tahun 1"}],Lesson:[structuredClone(lesson)],LessonVersion:[structuredClone(version)],LessonBlock:[{lesson_version_id:R.KEDUDUKAN_VERSION,block_type:"STORY_HOOK",status:"published",payload:hook}],QuestionBank:R.kedudukanBank("published"),LessonProgress:[],Wallet:[],Progress:[],CoinTransaction:[]};
 let fail=false;
 const matches=(r,q)=>Object.entries(q).every(([k,v])=>v===null?r[k]==null:r[k]===v);
 const db=Object.fromEntries(Object.keys(rows).map(k=>[k,{
  async get(i){return structuredClone(rows[k].find(r=>r.id===i));},
  async filter(q){return structuredClone(rows[k].filter(r=>matches(r,q)));},
  async create(p){if(fail&&k==="CoinTransaction")throw Error("lost");const r={...p,id:"t"+ ++id};rows[k].push(r);return structuredClone(r);},
  async update(i,p){const r=rows[k].find(r=>r.id===i);Object.assign(r,p);return structuredClone(r);},
  async updateMany(q,p){const rs=rows[k].filter(r=>matches(r,q));for(const r of rs){Object.assign(r,p.$set||{});for(const [k,v] of Object.entries(p.$inc||{}))r[k]=(r[k]||0)+v;}return {success:true,updated:rs.length};}
 }]));
 return {rows,fail:()=>fail=true,invoke:(mode,answers,patch={})=>kedudukanProgress(db,"p",{mode,lesson_version_id:R.KEDUDUKAN_VERSION,...(answers===undefined?{}:{answers}),...patch})};
}
test("canonical bank all 15 exact, gap sort and tamper rejection",()=>{
 assert.equal(R.kedudukanBank().length,15);assert.ok(R.matchesKedudukanBank(R.kedudukanBank("published")));
 for(const key of ["correct_answer","options_json","question","lesson_version_id","standard_pembelajaran","skill_tag"]){const b=R.kedudukanBank("published");b[0][key]="tampered";assert.equal(R.matchesKedudukanBank(b),false);}
 assert.ok(R.correctKedudukanAnswers(core,"complete"));assert.ok(R.correctKedudukanAnswers(extra,"bonus"));
 const wrong=structuredClone(core);wrong[0].answer="wrong";assert.equal(R.correctKedudukanAnswers(wrong,"complete"),false);
 assert.equal(R.correctKedudukanAnswers(core.slice(1),"complete"),false);
 const guided=structuredClone(core);guided[0].independent=false;assert.ok(R.correctKedudukanAnswers(guided,"complete"));
});
test("version, lesson, topic, marker and eligibility fail closed",async()=>{
 const f=fixture();assert.ok(R.matchesKedudukanVersion(lesson,version));assert.equal(R.matchesKedudukanVersion({...lesson,published_version_id:"old"},version),false);
 assert.equal((await f.invoke("complete",core,{lesson_version_id:"old"})).status,400);
 f.rows.User[0].school_year="Tahun 2";assert.equal((await f.invoke("complete",core)).status,403);
 f.rows.User[0].school_year="Tahun 1";f.rows.LessonBlock[0].payload={...hook,kedudukan_revision:"old"};assert.equal((await f.invoke("complete",core)).status,503);
 assert.equal(f.rows.CoinTransaction.length,0);
});
test("skip, correct, parallel retry, replay and bonus once; no mastery claim",async()=>{
 const f=fixture();assert.equal((await f.invoke("bonus",extra)).status,409);
 const wrong=structuredClone(core);wrong[0].answer="wrong";assert.equal((await f.invoke("complete",wrong)).status,422);
 const replies=await Promise.all([f.invoke("complete",core),f.invoke("complete",core),f.invoke("complete",core)]);
 assert.deepEqual(replies.map(x=>x.body.reward.status),["awarded","already_completed","already_completed"]);
 assert.equal(f.rows.Wallet[0].balance,5);assert.equal(f.rows.Progress[0].total_xp,15);assert.equal(f.rows.LessonProgress[0].score,undefined);
 assert.equal((await f.invoke("read")).body.bonusClaimed,false);
 const b=await Promise.all([f.invoke("bonus",extra),f.invoke("bonus",extra)]);assert.deepEqual(b.map(x=>x.body.reward.status),["awarded","already_claimed"]);
 assert.equal(f.rows.Wallet[0].balance,10);assert.equal(f.rows.CoinTransaction.length,2);assert.equal((await f.invoke("read")).body.bonusClaimed,true);
});
test("prior completion not rewarded again; unsettled response retry does not double-credit",async()=>{
 const old=fixture();old.rows.LessonProgress.push({id:"old",student_id:"p",lesson_id:R.KEDUDUKAN_LESSON,completion_status:"completed",sp_code:"1.5.1"});
 assert.equal((await old.invoke("complete",core)).body.reward.status,"already_completed");assert.equal(old.rows.CoinTransaction.length,0);
 const f=fixture();f.fail();assert.equal((await f.invoke("complete",core)).body.reward.status,"pending_review");assert.equal((await f.invoke("complete",core)).body.reward.status,"pending_review");assert.equal(f.rows.Wallet[0].balance,5);
});

test("published Kedudukan is the eighth mission and Susunan links to exact new slot",async()=>{
 const {numberLiveCatalog,numberAdventureStop,nextPublishedNumberSibling}=await import("../src/lib/numberLiveCatalog.mjs");
 const {BANDING_LESSON,BANDING_VERSION,BANDING_NAME}=await import("../base44/shared/kp2027CompareRelease.mjs");
 const {SUSUNAN_LESSON,SUSUNAN_VERSION,SUSUNAN_NAME}=await import("../base44/shared/kp2027SusunanRelease.mjs");
 const banding={id:BANDING_LESSON,topic_id:R.KEDUDUKAN_TOPIC,topic_name:BANDING_NAME,published_version_id:BANDING_VERSION,content_status:"published"};
 const susunan={id:SUSUNAN_LESSON,topic_id:R.KEDUDUKAN_TOPIC,topic_name:SUSUNAN_NAME,published_version_id:SUSUNAN_VERSION,content_status:"published"};
 const live=numberLiveCatalog([lesson,susunan,banding,{...lesson,id:"duplicate"},{...lesson,id:"draft",content_status:"draft"}]);
 assert.deepEqual(live.map(x=>x.id),[BANDING_LESSON,SUSUNAN_LESSON,R.KEDUDUKAN_LESSON]);
 assert.equal(numberAdventureStop(lesson,true).stop,8);
 assert.equal(nextPublishedNumberSibling(live.map(l=>({id:l.id,title:l.topic_name,student_ready:true})),SUSUNAN_LESSON).id,R.KEDUDUKAN_LESSON);
 assert.equal(nextPublishedNumberSibling(live.map(l=>({id:l.id,title:l.topic_name,student_ready:true})),R.KEDUDUKAN_LESSON),null);
});
