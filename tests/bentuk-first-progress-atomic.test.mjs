import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {serialBentukProvisioner,bentukProgressRoomId} from "../base44/shared/bentukFirstProgress.mjs";
import {BENTUK_TEST_PUPIL,BENTUK_DISPLAY,BENTUK_KEY,BENTUK_MARKER,bentukScopeFor,bentukReleaseEnvironment,
 bentukAssessmentAuthority,bentukExpectedBlocks,bentukManifest} from "../base44/shared/bentuk3dReleaseAuthority.mjs";
const testTopic={id:"shape-topic",name:"Bentuk",subject_id:"6b151e90593edb261e84dc83",form_level:"Tahun 1"};
const anchor={...testTopic,id:"6b1e0226738336d3a97a6083",name:"Masa dan Waktu"};
const first={mode:"test",studentId:BENTUK_TEST_PUPIL,topicId:testTopic.id,lessonId:"shape-lesson",versionId:"shape-version"};
const lessons={id:first.lessonId,topic_id:first.topicId,topic_name:BENTUK_DISPLAY,subject_name:"Matematik",sp_code:"7.1.1",published_version_id:first.versionId,content_status:"published",source_textbook_version:BENTUK_MARKER};
const student={id:first.studentId,app_role:"student",is_child_account:true,school_year:"Tahun 1",status:"active"};
function fixture({crash=null,firstWorkerBarrier=false}={}){
 let seq=0,creates=0,initial=0,unblock;
 const gate=new Promise(r=>{unblock=r;});
 const table={User:[{...student}],Topic:[anchor,testTopic],Lesson:[lessons],LessonVersion:[{id:first.versionId,lesson_id:first.lessonId,status:"published",year_level:"Tahun 1",sp_code:"7.1.1"}],
  LessonBlock:bentukExpectedBlocks().map(r=>({...r,lesson_version_id:first.versionId,status:"published"})),
  LessonProgress:[],Wallet:[],Progress:[],CoinTransaction:[]};
 const durable=new Map(),storage={get:async key=>structuredClone(durable.get(key)),put:async(key,v)=>{durable.set(key,structuredClone(v));}};
 const match=(record,query)=>Object.entries(query).every(([k,v])=>v==null?record[k]==null:v===record[k]);
 const db=Object.fromEntries(Object.entries(table).map(([name,rows])=>[name,{
  get:async id=>structuredClone(rows.find(x=>x.id===id)),
  filter:async(q,_sort,limit)=>{const found=structuredClone(rows.filter(x=>match(x,q)).slice(0,limit??rows.length));
   if(firstWorkerBarrier&&name==="LessonProgress"&&q.lesson_id&&initial<2){if(++initial===2)unblock();await gate;}return found;},
  create:async b=>{if(name==="LessonProgress"){creates++;if(crash==="before")throw Error("timeout before DB write");}
   const row={id:"record-"+ ++seq,...structuredClone(b)};rows.push(row);
   if(name==="LessonProgress"&&crash==="after")throw Error("timeout after DB write");
   return structuredClone(row);},
  update:async(id,patch)=>{const row=rows.find(x=>x.id===id);return row?structuredClone(Object.assign(row,patch)):null;},
  updateMany:async(q,patch)=>{const found=rows.filter(x=>match(x,q));for(const row of found){
   Object.assign(row,patch.$set??{});for(const [k,v] of Object.entries(patch.$inc??{}))row[k]=Number(row[k]??0)+v;
  }return {success:true,updated:found.length};}
 }]));
 return {db,table,storage,creates:()=>creates};
}
const disk=new URL("../base44/shared/",import.meta.url);
const asModule=src=>"data:text/javascript;base64,"+Buffer.from(src).toString("base64");
const rewrite=(src,overrides={})=>src.replace(/from ["'](\.\/[^"']+)["']/g,(_,p)=>"from "+JSON.stringify(overrides[p]??new URL(p,disk).href));
const isolatedWorker=async tag=>{
 const files=["studioVerifiedProgress.mjs","subtopicCompletionReward.mjs"];
 const [src,reward]=await Promise.all(files.map(n=>readFile(new URL(n,disk),"utf8")));
 return import(asModule(rewrite(src,{"./subtopicCompletionReward.mjs":asModule(rewrite(reward)+"\n// "+tag)})+"\n// "+tag));
};
test("two workers with empty reads share one Actor room and one first-creation; core and bonus settle once",async()=>{
 const {db,table,storage,creates}=fixture({firstWorkerBarrier:true});
 const actor=serialBentukProvisioner(storage);
 const env=await bentukReleaseEnvironment(db),scope=bentukScopeFor(testTopic,env);
 const authority={...bentukAssessmentAuthority(scope,first.versionId),prepareProgress:async()=>{
  const p=await actor(first,db);
  return p.status==="ready"?db.LessonProgress.get(p.rowId):null;
 }};
 const [a,b]=await Promise.all([isolatedWorker("worker-A"),isolatedWorker("worker-B")]);
 const proof=await a.studioCoreProofSigner("fixture-only-not-a-real-child-credential-123");
 const all=bentukManifest.privateBank.map(q=>q.answer);
 const run=(w,mode)=>w.studioVerifiedProgressOperation(db,first.studentId,{mode,lesson_id:first.lessonId,lesson_version_id:first.versionId,mission_key:BENTUK_KEY,
  answers:mode==="bonus"?all.slice(5):all.slice(0,5)},proof,authority);
 const requests=await Promise.allSettled([run(a,"complete"),run(b,"complete")]);
 assert.ok(requests.some(v=>v.status==="fulfilled"&&v.value.body?.reward?.status==="awarded"));
 assert.equal(creates(),1);
 assert.equal((await run(b,"read")).body.lesson_status,"completed");
 await Promise.allSettled([run(a,"bonus"),run(b,"bonus")]);
 assert.equal((await run(a,"complete")).body.reward.xp,0);
 assert.equal((await run(b,"bonus")).body.reward.coins,0);
 assert.equal(table.LessonProgress.length,1); assert.equal(table.Progress[0].total_xp,15);
 assert.equal(table.Wallet[0].balance,10);
 assert.deepEqual(table.CoinTransaction.map(t=>t.reference_id).sort(),["subtopic-bonus:"+table.LessonProgress[0].id,"subtopic-core:"+table.LessonProgress[0].id]);
});
test("Actor restart reconciles an ambiguous successful write without creating twice",async()=>{
 const {db,table,storage,creates}=fixture({crash:"after"});
 assert.equal((await serialBentukProvisioner(storage)(first,db)).status,"pending_review");
 const retry=await serialBentukProvisioner(storage)(first,db);
 assert.equal(retry.rowId,table.LessonProgress[0].id); assert.equal(creates(),1);
});
test("Actor restart after uncertain uncommitted create holds for reconciliation, not a duplicate",async()=>{
 const {db,table,storage,creates}=fixture({crash:"before"});
 assert.equal((await serialBentukProvisioner(storage)(first,db)).status,"pending_review");
 assert.equal((await serialBentukProvisioner(storage)(first,db)).status,"pending_review");
 assert.equal(creates(),1); assert.equal(table.LessonProgress.length,0);
});
test("existing in-progress row survives; wrong pupil, year, version, lesson and environment cannot write",async()=>{
 const {db,table,storage,creates}=fixture();
 table.LessonProgress.push({id:"existing-row",student_id:first.studentId,lesson_id:first.lessonId,completion_status:"in_progress"});
 const ensure=serialBentukProvisioner(storage);
 assert.deepEqual(await ensure(first,db),{status:"ready",rowId:"existing-row"});
 for(const x of [{...first,studentId:"unrelated"},{...first,versionId:"stale"},{...first,lessonId:"other-lesson"},{...first,mode:"production"}])
  assert.equal((await ensure(x,db)).status,"denied");
 table.User[0].school_year="Tahun 2";
 assert.equal((await ensure(first,db)).status,"denied");
 table.User[0].school_year="Tahun 1";
 table.Topic.splice(0,1);
 assert.equal((await ensure(first,db)).status,"denied");
 assert.notEqual(bentukProgressRoomId({...first,lessonId:"other-lesson"}),bentukProgressRoomId(first));
 assert.equal(creates(),0);
});

test("pre-provisioned row: independent workers contest core and bonus; no runtime row creation",async()=>{
 const {db,table,creates}=fixture({firstWorkerBarrier:true});
 table.LessonProgress.push({id:"provisioned-by-admin",student_id:first.studentId,lesson_id:first.lessonId,sp_code:"7.1.1",completion_status:"in_progress"});
 const scope=bentukScopeFor(testTopic,await bentukReleaseEnvironment(db));
 const authority={...bentukAssessmentAuthority(scope,first.versionId),prepareProgress:async()=>null};
 const [a,b]=await Promise.all([isolatedWorker("fallback-A"),isolatedWorker("fallback-B")]);
 const proof=await a.studioCoreProofSigner("fallback-test-not-a-real-credential-0000");
 const all=bentukManifest.privateBank.map(q=>q.answer);
 const run=(w,mode,forced)=>w.studioVerifiedProgressOperation(db,first.studentId,{mode,lesson_id:first.lessonId,
 lesson_version_id:first.versionId,mission_key:BENTUK_KEY,answers:forced??(mode==="bonus"?all.slice(5):all.slice(0,5))},proof,authority);
 const core=await Promise.allSettled([run(a,"complete"),run(b,"complete")]);
 assert.equal(core.filter(v=>v.status==="fulfilled"&&v.value.body?.reward?.status==="awarded").length,1);
 const bonus=await Promise.allSettled([run(a,"bonus"),run(b,"bonus")]);
 assert.equal(bonus.filter(v=>v.status==="fulfilled"&&v.value.body?.reward?.status==="awarded").length,1);
 assert.equal((await run(a,"complete")).body.reward.xp,0);
 assert.equal((await run(b,"bonus")).body.reward.coins,0);
 assert.equal(creates(),0);
 assert.equal(table.LessonProgress.length,1);
 assert.equal(table.Progress[0].total_xp,15);
 assert.equal(table.Wallet[0].balance,10);
 assert.deepEqual(table.CoinTransaction.map(x=>x.reference_id).sort(),["subtopic-bonus:provisioned-by-admin","subtopic-core:provisioned-by-admin"]);
});
test("pre-provisioned fallback rejects missing or duplicate row without any awards or creates",async()=>{
 for(const count of [0,2]){
  const {db,table,creates}=fixture();
  for(let i=0;i<count;i++)table.LessonProgress.push({id:"fixture-"+i,student_id:first.studentId,lesson_id:first.lessonId,completion_status:"in_progress"});
  const scope=bentukScopeFor(testTopic,await bentukReleaseEnvironment(db));
  const authority={...bentukAssessmentAuthority(scope,first.versionId),prepareProgress:async()=>null};
  const w=await isolatedWorker("fallback-closed-"+count);
  const proof=await w.studioCoreProofSigner("fallback-test-not-a-real-credential-0000");
  const r=await w.studioVerifiedProgressOperation(db,first.studentId,{mode:"complete",lesson_id:first.lessonId,
   lesson_version_id:first.versionId,mission_key:BENTUK_KEY,answers:bentukManifest.privateBank.slice(0,5).map(q=>q.answer)},proof,authority);
  assert.equal(r.status,409);
  assert.equal(creates(),0);
  assert.equal(table.CoinTransaction.length+table.Progress.length+table.Wallet.length,0);
 }
});
test("Test Data pilot route pins exact published package and never calls Actor or creates first progress",async()=>{
 const route=await readFile(new URL("../base44/functions/bentuk3dRelease/entry.ts",import.meta.url),"utf8");
 assert.match(route,/if\(!bentukReleaseOpen\(environment\)\)return fail/);
 assert.match(route,/if\(auth\.sub!==BENTUK_TEST_PUPIL&&!isolatedQA&&!isolatedFullQa\)return fail/);
 assert.match(route,/topic\?\.id!==TEST_PILOT_PIN\.topic\|\|lesson\?\.id!==TEST_PILOT_PIN\.lesson\|\|versionId!==TEST_PILOT_PIN\.version/);
 assert.match(route,/const prepareProgress=async\(\)=>null;/);
 assert.match(route,/\.\.\.authority,prepareProgress/);
 assert.doesNotMatch(route,/\.actors\.|LessonProgress\.create/);
});
