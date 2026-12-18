import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {bentukProgressIdentity,isolateBentukProgress} from "../base44/shared/bentukIsolatedProgress.mjs";
import {bentukAssessmentAuthority,bentukManifest,bentukExpectedBlocks,BENTUK_DISPLAY,BENTUK_MARKER,BENTUK_KEY} from "../base44/shared/bentuk3dReleaseAuthority.mjs";
import {studioCoreProofSigner,studioVerifiedProgressOperation} from "../base44/shared/studioVerifiedProgress.mjs";
const pupil={id:"fresh-synthetic",app_role:"student",is_child_account:true,status:"active",school_year:"Tahun 1"};
const scope={studentId:pupil.id,lessonId:"bentuk-test-only",versionId:"bentuk-test-v1"};
const topicScope={sp:"7.1.1",key:BENTUK_KEY,title:"Bentuk 3D",topicId:"test-bentuk-topic",displayName:BENTUK_DISPLAY};
const identity=bentukProgressIdentity(scope);
const progress=(id,extra={})=>({id,...identity,completion_status:"in_progress",...extra});
function fixture(){
 const table={
  User:[pupil],Lesson:[{id:scope.lessonId,topic_id:topicScope.topicId,sp_code:"7.1.1",subject_name:"Matematik",topic_name:BENTUK_DISPLAY,
   source_textbook_version:BENTUK_MARKER,content_status:"published",published_version_id:scope.versionId}],
  LessonVersion:[{id:scope.versionId,lesson_id:scope.lessonId,sp_code:"7.1.1",year_level:"Tahun 1",status:"published"}],
  LessonBlock:bentukExpectedBlocks().map(x=>({...x,status:"published",lesson_version_id:scope.versionId})),
  LessonProgress:[],BentukVerifiedProgress:[],Wallet:[],Progress:[],CoinTransaction:[]};
 const match=(row,q)=>Object.entries(q).every(([k,v])=>v==null?row[k]==null:row[k]===v);
 let seq=0;const copy=structuredClone;
 const db=Object.fromEntries(Object.entries(table).map(([name,rows])=>[name,{
  get:async id=>copy(rows.find(x=>x.id===id)),
  filter:async(q,_sort,lim)=>copy(rows.filter(x=>match(x,q)).slice(0,lim??rows.length)),
  create:async v=>{const r={id:"row-"+ ++seq,...copy(v)};rows.push(r);return copy(r);},
  update:async(id,v)=>{const r=rows.find(x=>x.id===id);return r?copy(Object.assign(r,v)):null;},
  updateMany:async(q,v)=>{const found=rows.filter(x=>match(x,q));for(const x of found){
   Object.assign(x,v.$set??{});for(const [k,a] of Object.entries(v.$inc??{}))x[k]=(x[k]??0)+a;
  }return {success:true,updated:found.length};},
 }]));
 const authority={...bentukAssessmentAuthority(topicScope,scope.versionId),prepareProgress:async()=>null};
 return {table,db,run:async(mode)=>{
  const proof=await studioCoreProofSigner("test-fixture-only-not-a-session-credential");
  const answer=bentukManifest.privateBank.map(x=>x.answer);
  return studioVerifiedProgressOperation(isolateBentukProgress(db,scope),pupil.id,
   {mode,lesson_id:scope.lessonId,lesson_version_id:scope.versionId,mission_key:BENTUK_KEY,answers:mode==="bonus"?answer.slice(5):answer.slice(0,5)},proof,authority);
 }};
}
test("normal learner API uses only private canonical row; generic progress is not accepted",async()=>{
 const {db,table,run}=fixture();
 table.LessonProgress.push(progress("generic-row"));
 assert.equal((await run("read")).body.lesson_status,"not_started");
 assert.equal((await run("complete")).status,409);
 assert.equal(table.CoinTransaction.length,0);
 await db.BentukVerifiedProgress.create({...identity,completion_status:"in_progress"});
 assert.equal((await run("read")).body.lesson_status,"in_progress");
 assert.equal((await run("complete")).body.reward.xp,15);
 assert.equal((await run("bonus")).body.reward.coins,5);
 assert.equal((await run("complete")).body.reward.xp,0);
 assert.equal((await run("bonus")).body.reward.coins,0);
 assert.equal(table.BentukVerifiedProgress.length,1);
 assert.equal(table.LessonProgress[0].completion_status,"in_progress");
 assert.equal(table.Progress[0].total_xp,15);assert.equal(table.Wallet[0].balance,10);
 assert.equal(new Set(table.CoinTransaction.map(x=>x.reference_id)).size,2);
});
test("duplicate, stale, or unreadable canonical row blocks settlement",async()=>{
 for(const variant of ["duplicate","stale","unreadable"]){
  const {db,table,run}=fixture();
  if(variant==="duplicate")table.BentukVerifiedProgress.push(progress("a"),progress("b"));
  if(variant==="stale")table.BentukVerifiedProgress.push(progress("a",{lesson_version_id:"old"}));
  if(variant==="unreadable")db.BentukVerifiedProgress.filter=async()=>{throw Error("unknown response");};
  await assert.rejects(run("complete"),/scope unavailable|unknown response/);
  assert.equal(table.Wallet.length+table.Progress.length+table.CoinTransaction.length,0);
 }
});
test("only exact conditional core and bonus transitions reach store and no runtime create exists",async()=>{
 const {table,db}=fixture();table.BentukVerifiedProgress.push(progress("a"));
 const verified=isolateBentukProgress(db,scope).LessonProgress;
 assert.throws(()=>verified.create(identity),/scope unavailable/);
 await assert.rejects(verified.update("a",{completion_status:"in_progress",lesson_id:"unrelated"}),/scope unavailable/);
 await assert.rejects(verified.filter({student_id:"other",lesson_id:scope.lessonId}),/scope unavailable/);
 await assert.rejects(verified.updateMany({id:"a",student_id:pupil.id,lesson_id:scope.lessonId,completion_status:"in_progress",bonus_reward_state:null},{$set:{bonus_reward_state:"processing"}}),/scope unavailable/);
 const query={id:"a",student_id:pupil.id,lesson_id:scope.lessonId,completion_status:"in_progress",completion_reward_state:null};
 const results=await Promise.all([1,2].map(()=>verified.updateMany(query,{$set:{completion_reward_state:"processing"}})));
 assert.deepEqual(results.map(x=>x.updated).sort(),[0,1]);
});
test("candidate table requires binding fields and does not grant an application account access",async()=>{
 const schema=JSON.parse(await readFile(new URL("../base44/entities/BentukVerifiedProgress.jsonc",import.meta.url),"utf8"));
 assert.equal(schema.rls.read,false);assert.equal(schema.rls.delete,false);
 for(const op of ["create","update"]){
  for(const role of ["user","admin",undefined])assert.equal(schema.rls[op].$and.every(x=>x.user_condition.role===role),false);
 }
 assert.ok(schema.required.includes("lesson_version_id"));
});

import {prepareBentukFromQueue} from "../base44/shared/bentukIsolatedProgress.mjs";
const testJournal=()=>{
 const durable=new Map();
 return {claimOnce:async(k,v)=>{if(durable.has(k))return false;durable.set(k,v);return true;}};
};
test("two admin jobs for a new pupil publish at most one record; an existing record is reused",async()=>{
 const {table,db}=fixture();
 const journal=testJournal();
 const results=await Promise.all([prepareBentukFromQueue(db,scope,journal),prepareBentukFromQueue(db,scope,journal)]);
 assert.equal(table.BentukVerifiedProgress.length,1);
 assert.ok(results.some(x=>x.state==="ready"));
 assert.equal((await prepareBentukFromQueue(db,scope,journal)).rowId,table.BentukVerifiedProgress[0].id);
});
test("before-write uncertainty stops later attempts; after-write uncertainty is reconciled read-only",async()=>{
 for(const committed of [false,true]){
  const {table,db}=fixture(),journal=testJournal();
  const original=db.BentukVerifiedProgress.create;
  let attempts=0;
  db.BentukVerifiedProgress.create=async data=>{
   attempts++;if(committed)await original(data);
   throw Error("uncertain write");
  };
  assert.equal((await prepareBentukFromQueue(db,scope,journal)).state,"pending_review");
  assert.equal((await prepareBentukFromQueue(db,scope,journal)).state,committed?"ready":"pending_review");
  assert.equal(attempts,1);
  assert.equal(table.BentukVerifiedProgress.length,committed?1:0);
 }
});

test("isolated learner QA is gated by verified Test Data and cannot submit or earn again",async()=>{
 const route=await readFile(new URL("../base44/functions/bentuk3dRelease/entry.ts",import.meta.url),"utf8");
 const ui=await readFile(new URL("../src/pages/Bentuk3dStudent.jsx",import.meta.url),"utf8");
 const env=route.indexOf("if(!bentukReleaseOpen(environment)&&!production)");
 const guard=route.indexOf('if(pupil.status!=="active"||!["lesson","read"].includes(body.mode))');
 const award=route.indexOf("await studioVerifiedProgressOperation");
 assert.ok(env>=0 && guard>env && award>guard);
 assert.match(route,/const isolatedQA=auth\.sub===ISOLATED_READ_QA&&!production/);
 assert.match(route,/Rekod kemajuan murid QA belum disediakan/);
 assert.match(ui,/state\.pack\.qa_read_only/);
});
