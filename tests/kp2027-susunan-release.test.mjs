import test from "node:test";
import assert from "node:assert/strict";
import {review,bonus} from "../base44/shared/kp2027SusunanModel.mjs";
import * as R from "../base44/shared/kp2027SusunanRelease.mjs";
import {susunanProgress} from "../base44/shared/kp2027SusunanProgress.mjs";
const answers=set=>set.map(q=>({answer:[...q.answer],independent:true}));
const core=answers(review),extra=answers(bonus);
const hook={susunan_revision:R.SUSUNAN_MARKER,curriculum_edition:"KP2027",core_count:12,bonus_count:3};
const lesson={id:R.SUSUNAN_LESSON,topic_id:R.SUSUNAN_TOPIC,published_version_id:R.SUSUNAN_VERSION,content_status:"published",subject_name:"Matematik",sp_code:R.SUSUNAN_SP,topic_name:R.SUSUNAN_NAME};
const version={id:R.SUSUNAN_VERSION,lesson_id:R.SUSUNAN_LESSON,status:"published",year_level:"Tahun 1",sp_code:R.SUSUNAN_SP};
function fixture(){
 let id=0;
 const rows={User:[{id:"p",is_child_account:true,app_role:"student",school_year:"Tahun 1"}],Lesson:[structuredClone(lesson)],LessonVersion:[structuredClone(version)],LessonBlock:[{lesson_version_id:R.SUSUNAN_VERSION,block_type:"STORY_HOOK",status:"published",payload:hook}],QuestionBank:R.susunanBank("published"),LessonProgress:[],Wallet:[],Progress:[],CoinTransaction:[]};
 let fail=false;
 const matches=(r,q)=>Object.entries(q).every(([k,v])=>v===null?r[k]==null:r[k]===v);
 const db=Object.fromEntries(Object.keys(rows).map(k=>[k,{
  async get(i){return structuredClone(rows[k].find(r=>r.id===i));},
  async filter(q){return structuredClone(rows[k].filter(r=>matches(r,q)));},
  async create(p){if(fail&&k==="CoinTransaction")throw Error("lost");const r={...p,id:"t"+ ++id};rows[k].push(r);return structuredClone(r);},
  async update(i,p){const r=rows[k].find(r=>r.id===i);Object.assign(r,p);return structuredClone(r);},
  async updateMany(q,p){const rs=rows[k].filter(r=>matches(r,q));for(const r of rs){Object.assign(r,p.$set||{});for(const [k,v] of Object.entries(p.$inc||{}))r[k]=(r[k]||0)+v;}return {success:true,updated:rs.length};}
 }]));
 return {rows,fail:()=>fail=true,invoke:(mode,answers,patch={})=>susunanProgress(db,"p",{mode,lesson_version_id:R.SUSUNAN_VERSION,...(answers===undefined?{}:{answers}),...patch})};
}
test("canonical bank all 15 exact, gap sort and tamper rejection",()=>{
 assert.equal(R.susunanBank().length,15);assert.ok(R.matchesSusunanBank(R.susunanBank("published")));
 for(const key of ["correct_answer","options_json","question","lesson_version_id","standard_pembelajaran","skill_tag"]){const b=R.susunanBank("published");b[0][key]="tampered";assert.equal(R.matchesSusunanBank(b),false);}
 assert.ok(R.correctSusunanAnswers(core,"complete"));assert.ok(R.correctSusunanAnswers(extra,"bonus"));
 const wrong=structuredClone(core);wrong[0].answer.reverse();assert.equal(R.correctSusunanAnswers(wrong,"complete"),false);
 assert.equal(R.correctSusunanAnswers(core.slice(1),"complete"),false);
 const guided=structuredClone(core);guided[0].independent=false;assert.ok(R.correctSusunanAnswers(guided,"complete"));
});
test("version, lesson, topic, marker and eligibility fail closed",async()=>{
 const f=fixture();assert.ok(R.matchesSusunanVersion(lesson,version));assert.equal(R.matchesSusunanVersion({...lesson,published_version_id:"old"},version),false);
 assert.equal((await f.invoke("complete",core,{lesson_version_id:"old"})).status,400);
 f.rows.User[0].school_year="Tahun 2";assert.equal((await f.invoke("complete",core)).status,403);
 f.rows.User[0].school_year="Tahun 1";f.rows.LessonBlock[0].payload={...hook,susunan_revision:"old"};assert.equal((await f.invoke("complete",core)).status,503);
 assert.equal(f.rows.CoinTransaction.length,0);
});
test("skip, correct, parallel retry, replay and bonus once; no mastery claim",async()=>{
 const f=fixture();assert.equal((await f.invoke("bonus",extra)).status,409);
 const wrong=structuredClone(core);wrong[0].answer.reverse();assert.equal((await f.invoke("complete",wrong)).status,422);
 const replies=await Promise.all([f.invoke("complete",core),f.invoke("complete",core),f.invoke("complete",core)]);
 assert.deepEqual(replies.map(x=>x.body.reward.status),["awarded","already_completed","already_completed"]);
 assert.equal(f.rows.Wallet[0].balance,5);assert.equal(f.rows.Progress[0].total_xp,15);assert.equal(f.rows.LessonProgress[0].score,undefined);
 assert.equal((await f.invoke("read")).body.bonusClaimed,false);
 const b=await Promise.all([f.invoke("bonus",extra),f.invoke("bonus",extra)]);assert.deepEqual(b.map(x=>x.body.reward.status),["awarded","already_claimed"]);
 assert.equal(f.rows.Wallet[0].balance,10);assert.equal(f.rows.CoinTransaction.length,2);assert.equal((await f.invoke("read")).body.bonusClaimed,true);
});
test("prior completion not rewarded again; unsettled response retry does not double-credit",async()=>{
 const old=fixture();old.rows.LessonProgress.push({id:"old",student_id:"p",lesson_id:R.SUSUNAN_LESSON,completion_status:"completed",sp_code:"1.5.1"});
 assert.equal((await old.invoke("complete",core)).body.reward.status,"already_completed");assert.equal(old.rows.CoinTransaction.length,0);
 const f=fixture();f.fail();assert.equal((await f.invoke("complete",core)).body.reward.status,"pending_review");assert.equal((await f.invoke("complete",core)).body.reward.status,"pending_review");assert.equal(f.rows.Wallet[0].balance,5);
});
