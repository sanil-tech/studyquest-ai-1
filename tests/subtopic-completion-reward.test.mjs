import test from "node:test";
import assert from "node:assert/strict";
import { finishValidatedSubtopic, finishValidatedSubtopicBonus } from "../base44/shared/subtopicCompletionReward.mjs";
import { correctNumberCore } from "../base44/shared/reviewedNumberStorage.mjs";
import bank from "../base44/shared/reviewedNumberBankSnapshot.mjs";

function fixture(fail=null) {
 const rows={LessonProgress:[],Wallet:[],Progress:[],CoinTransaction:[]};
 let n=0;
 const db=Object.fromEntries(Object.keys(rows).map(k=>[k,{
  async filter(q){if(fail==="read"&&k==="Wallet")throw Error("unavailable");return structuredClone(rows[k].filter(r=>Object.entries(q).every(([f,v])=>r[f]===v)));},
  async get(id){return structuredClone(rows[k].find(r=>r.id===id));},
  async updateMany(q,p){const hit=rows[k].filter(r=>Object.entries(q).every(([key,v])=>r[key]===v)); for(const row of hit){for(const [key,v] of Object.entries(p.$inc||{})) row[key]=(row[key]||0)+v;} return {success:true,updated:hit.length};},
  async create(p){if(fail==="ledger"&&k==="CoinTransaction")throw Error("unavailable");const r={...p,id:"qa-"+ ++n};rows[k].push(r);return structuredClone(r);},
  async update(id,p){const r=rows[k].find(x=>x.id===id);assert.ok(r);Object.assign(r,p);return structuredClone(r);},
 }]));
 return { rows, bonus:(lessonId="L1",studentId="P1")=>finishValidatedSubtopicBonus({db,studentId,lessonId,title:"Misi QA"}), finish:(lessonId="L1",studentId="P1")=>finishValidatedSubtopic({db,studentId,lessonId,sp:"1.2.1",title:"Misi QA"}),
 totals:()=>[rows.Progress.reduce((v,r)=>v+r.total_xp,0),rows.Wallet.reduce((v,r)=>v+r.balance,0),rows.CoinTransaction.length] };
}

test("four answers are insufficient; five verified answers earn 15 XP and 5 coins",async()=>{
 const f=fixture(), a=bank.order.slice(0,5).map(q=>q.correct);
 assert.equal(correctNumberCore("order",a.slice(0,4)),false);
 assert.equal(correctNumberCore("order",a),true);
 const done=await f.finish();
 assert.deepEqual(done.reward,{status:"awarded",xp:15,coins:5});
 assert.deepEqual(done.celebration,{receipt:f.rows.CoinTransaction[0].id,xpBefore:0,xpAfter:15,coinsBefore:0,coinsAfter:5,badge:"first_mission"});
 assert.deepEqual(f.totals(),[15,5,1]);
 assert.equal(f.rows.CoinTransaction[0].reference_id,"subtopic-core:"+f.rows.LessonProgress[0].id);
});

test("parallel repeat and reopening add no credit",async()=>{
 const f=fixture(), r=await Promise.all([f.finish(),f.finish(),f.finish()]);
 assert.deepEqual(r.map(x=>x.reward.status),["awarded","already_completed","already_completed"]);
 assert.deepEqual((await f.finish()).reward,{status:"already_completed",xp:0,coins:0});
 assert.deepEqual(f.totals(),[15,5,1]);
});

test("subtopics with the same SP and different pupils remain independent",async()=>{
 const f=fixture();
 await Promise.all([f.finish(),f.finish("L2"),f.finish("L1","P2")]);
 assert.equal(f.rows.Progress.find(r=>r.student_id==="P1").total_xp,30);
 assert.equal(f.rows.Progress.find(r=>r.student_id==="P2").total_xp,15);
 assert.deepEqual(f.totals(),[45,15,3]);
});

test("existing completed subtopics receive no retrospective reward",async()=>{
 const f=fixture();f.rows.LessonProgress.push({id:"old",student_id:"P1",lesson_id:"L1",completion_status:"completed"});
 assert.equal((await f.finish()).reward.status,"already_completed");
 assert.deepEqual(f.totals(),[0,0,0]);
});

test("failed settlement preserves completion, and retry does not credit again",async()=>{
 for(const fail of ["ledger"]){
  const f=fixture(fail), r=await f.finish(), totals=f.totals();
  assert.equal(r.completed,true);assert.equal(r.reward.status,"pending_review");
  assert.equal((await f.finish()).reward.status,"pending_review");
  assert.deepEqual(f.totals(),totals);
  assert.equal(f.rows.LessonProgress[0].completion_reward_state,"needs_review");
 }
});

test("unavailable reads or duplicate wallets leave the core and bonus retryable without writing",async()=>{
 const unavailable=fixture("read");
 await assert.rejects(unavailable.finish(),/unavailable/);
 assert.deepEqual(unavailable.rows.LessonProgress,[]);
 const f=fixture();
 f.rows.Wallet.push({id:"a",student_id:"P1",balance:0},{id:"b",student_id:"P1",balance:0});
 await assert.rejects(f.finish(),/tidak tunggal/);
 assert.deepEqual(f.rows.LessonProgress,[]);
 assert.deepEqual(f.totals(),[0,0,0]);
 f.rows.Wallet.pop();
 assert.equal((await f.finish()).reward.status,"awarded");
 f.rows.Wallet.push({id:"c",student_id:"P1",balance:0});
 await assert.rejects(f.bonus(),/tidak tunggal/);
 assert.equal(f.rows.LessonProgress[0].bonus_reward_state,undefined);
 f.rows.Wallet.pop();
 assert.equal((await f.bonus()).status,"awarded");
 assert.deepEqual(f.totals(),[15,10,2]);
});

test("five bonus answers pay five coins once, only after core completion",async()=>{
 const f=fixture();
 assert.equal((await f.bonus()).status,"core_required");
 assert.deepEqual(f.totals(),[0,0,0]);
 await f.finish();
 const result=await Promise.all([f.bonus(),f.bonus(),f.bonus()]);
 assert.deepEqual(result.map(x=>x.status),["awarded","already_claimed","already_claimed"]);
 assert.deepEqual(result[0],{status:"awarded",coins:5,xp:0,celebration:{receipt:f.rows.CoinTransaction[1].id,coinsBefore:5,coinsAfter:10}});
 assert.deepEqual(f.totals(),[15,10,2]);
 assert.notEqual(f.rows.CoinTransaction[0].reference_id,f.rows.CoinTransaction[1].reference_id);
 assert.equal((await f.bonus("L1","P2")).status,"core_required");
 assert.deepEqual(f.totals(),[15,10,2]);
});


test("lencana pertama tidak bergantung pada XP atau ulang misi, dan kekal selepas rekod misi dipadam", async()=>{
 const f=fixture();
 f.rows.Progress.push({id:"old-xp",student_id:"P1",total_xp:450,level:3});
 const first=await f.finish("L1");
 assert.equal(first.celebration.badge,"first_mission");
 assert.equal(f.rows.Progress[0].first_mission_completed,true);
 assert.equal((await f.finish("L1")).celebration,undefined);
 f.rows.LessonProgress.length=0;
 assert.equal((await f.finish("L2")).celebration.badge,undefined);
});

test("rekod misi terdahulu tidak mencetuskan sambutan lencana baru", async()=>{
 const f=fixture();
 f.rows.LessonProgress.push({id:"old",student_id:"P1",lesson_id:"history",completion_status:"completed"});
 const next=await f.finish("L2");
 assert.equal(next.celebration.badge,undefined);
 assert.equal(f.rows.Progress[0].first_mission_completed,true);
});
