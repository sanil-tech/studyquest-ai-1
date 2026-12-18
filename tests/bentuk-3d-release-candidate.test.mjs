import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {buildBentukReleaseCandidate} from "../scripts/studyquest/prepare-bentuk-3d-release.mjs";
import {ISLAND_SECRETS} from "../src/data/islandSecrets.mjs";
test("Pulau Bentuk uses a distinct Sabah island secret without changing Pulau Masa",()=>{
 assert.equal(ISLAND_SECRETS.time.name,"Pulau Sulug");
 assert.equal(ISLAND_SECRETS.bentuk.name,"Pulau Tiga");
 const names=Object.values(ISLAND_SECRETS).map(x=>x.name);
 assert.equal(new Set(names).size,names.length);
});
test("approved Bentuk 3D seed preserves three Teroka, four Cuba, 5+5 questions and 111 audio slots",async()=>{
 const c=await buildBentukReleaseCandidate();
 assert.equal(c.approved.media.explore.length,3);
 assert.equal(c.approved.media.practice.length,4);
 assert.equal(c.approved.media.cards.length,6);
 assert.equal(c.scriptCount,111);
 assert.deepEqual(c.approved.media.practice[2].items,["Tin","Topi pesta","Dadu"]);
 assert.ok(c.approved.media.practice[0].feedback.startsWith("Wah, pandainya!"));
 assert.deepEqual(c.approved.questions.map(x=>x.round),[...Array(5).fill("core"),...Array(5).fill("practice")]);
 assert.equal(c.privateBank.length,10);
 for (const [i,q] of c.approved.questions.entries()){
  assert.equal("correct_index" in q,false);
  assert.equal("explanation" in q,false);
  assert.equal("feedbackRows" in q.visual,false);
  assert.ok(c.privateBank[i].successAudio);
  assert.equal("soalan-"+i+"-betul" in c.approved.media.clips,false);
 }
 assert.doesNotMatch(c.approved.questions[4].visual.accessibleBrief,/piramid/i);
 assert.doesNotMatch(c.approved.questions[6].visual.accessibleBrief,/silinder/i);
 assert.doesNotMatch(c.approved.questions[7].visual.accessibleBrief,/sfera/i);
 assert.deepEqual(c.privateBank[9].afterRows,[["kotak-pensel"]]);
 assert.match(c.packageHash,/^[a-f0-9]{64}$/);
});

import {bentukIslandCatalog, BENTUK_RELEASE_MARKER, bentukMapVisible, islandMissionAction} from "../src/lib/adventureIslandMaps.mjs";
test("Pulau Bentuk shows only a single, marked, published SP 7.1.1 mission",()=>{
 const v={id:"lesson11",topic_id:"bab7",topic_name:"Bentuk — Bentuk 3D",sp_code:"7.1.1",subject_name:"Matematik",content_status:"published",published_version_id:"v11",source_textbook_version:BENTUK_RELEASE_MARKER};
 const rows=bentukIslandCatalog([{...v,sp_code:"7.1.2"},{...v,id:"draft",content_status:"draft"},v],"bab7");
 assert.deepEqual(rows.map(x=>x.lesson.id),["lesson11"]);
 assert.deepEqual(bentukIslandCatalog([v],"bab6"),[]);
 assert.deepEqual(bentukIslandCatalog([v,{...v,id:"duplicate"}],"bab7"),[]);
 assert.deepEqual(bentukIslandCatalog([{...v,source_textbook_version:"legacy"}],"bab7"),[]);
 assert.equal(islandMissionAction("math","bab7",rows[0].lesson.id,"not_started","bentuk").to,"/study/bentuk?topicId=bab7&lessonId=lesson11&subjectId=math");
});
import {studioCoreProofSigner,studioVerifiedProgressOperation} from "../base44/shared/studioVerifiedProgress.mjs";
import {bentukAssessmentAuthority,bentukExpectedBlocks,bentukManifest,bentukScopeFor,validateBentukBlocks,
 bentukReleaseEnvironment,bentukReleaseOpen,BENTUK_DISPLAY,BENTUK_KEY,BENTUK_MARKER,BENTUK_SUBJECT} from "../base44/shared/bentuk3dReleaseAuthority.mjs";

test("Bentuk release binds the exact version and withholds quiz answers, success clips and reveal rows",async()=>{
 const staged=bentukExpectedBlocks().map(x=>({...x,status:"draft",lesson_version_id:"v-3d"}));
 assert.ok(validateBentukBlocks(staged,"v-3d","draft"));
 assert.equal(validateBentukBlocks(staged,"v-other","draft"),false);
 const leaked=structuredClone(staged);leaked[5].payload.questions[0].correct_index=0;
 assert.equal(validateBentukBlocks(leaked,"v-3d","draft"),false);
 const changed=structuredClone(staged);changed[0].payload.suku_journey.clips.opening="https://example.com/other.wav";
 assert.equal(validateBentukBlocks(changed,"v-3d","draft"),false);
 const rebuilt=await buildBentukReleaseCandidate();
 assert.deepEqual(bentukManifest.approved,rebuilt.approved);
 assert.deepEqual(bentukManifest.privateBank,rebuilt.privateBank);
 assert.equal(bentukManifest.packageHash,rebuilt.packageHash);
});

function testDb(seed){
 let seq=0;
 const db={},table={};
 const match=(row,q)=>Object.entries(q).every(([k,v])=>v==null?row[k]==null:row[k]===v);
 for(const name of ["User","Lesson","LessonVersion","LessonBlock","LessonProgress","Wallet","Progress","CoinTransaction"]){
  const rows=table[name]=structuredClone(seed[name]??[]);
  db[name]={
   get:async id=>structuredClone(rows.find(r=>r.id===id)),
   filter:async(q,_sort,limit)=>structuredClone(rows.filter(r=>match(r,q)).slice(0,limit??rows.length)),
   create:async body=>{const row={id:name+"-"+(++seq),...structuredClone(body)};rows.push(row);return structuredClone(row);},
   update:async(id,body)=>{const row=rows.find(x=>x.id===id);return row?structuredClone(Object.assign(row,body)):null;},
   updateMany:async(q,body)=>{const hit=rows.filter(x=>match(x,q));for(const row of hit){
    Object.assign(row,body.$set??{});
    for(const [k,v] of Object.entries(body.$inc??{}))row[k]=Number(row[k]??0)+v;
   }return {success:true,updated:hit.length};},
  };
 }
 return {db,table};
}
test("synthetic Tahun 1 journey grades only server answers, blocks early bonus and awards each reward once",async()=>{
 const topic={id:"t-3d",subject_id:BENTUK_SUBJECT,name:"Bentuk",form_level:"Tahun 1"};
 const scope=bentukScopeFor(topic);assert.ok(scope);
 assert.equal(bentukScopeFor({...topic,form_level:"Tahun 2"}),null);
 const lesson={id:"l-3d",topic_id:topic.id,topic_name:BENTUK_DISPLAY,subject_name:"Matematik",sp_code:"7.1.1",
  published_version_id:"v-3d",content_status:"published",source_textbook_version:BENTUK_MARKER};
 const {db,table}=testDb({User:[{id:"qa-child",is_child_account:true,app_role:"student",year_level:"Tahun 1"},
 {id:"qa-other",is_child_account:true,app_role:"student",year_level:"Tahun 2"}],Lesson:[lesson],
 LessonVersion:[{id:"v-3d",lesson_id:lesson.id,status:"published",sp_code:"7.1.1",year_level:"Tahun 1"}],
 LessonBlock:bentukExpectedBlocks().map(x=>({...x,status:"published",lesson_version_id:"v-3d"}))});
 const proof=await studioCoreProofSigner("test-only-local-fixture-secret-never-production-1234");
 const pin=bentukAssessmentAuthority(scope,"v-3d");
 const run=(mode,data={},pupil="qa-child")=>studioVerifiedProgressOperation(db,pupil,
  {mode,lesson_id:lesson.id,lesson_version_id:"v-3d",mission_key:BENTUK_KEY,...data},proof,pin);
 const all=bentukManifest.privateBank.map(x=>x.answer);
 assert.equal((await run("read")).body.lesson_status,"not_started");
 assert.equal((await run("check",{index:0,choice:all[0]},"qa-other")).status,403);
 assert.equal((await run("check",{index:0,choice:all[0],lesson_version_id:"old-version"})).status,404);
 assert.deepEqual((await run("check",{index:0,choice:(all[0]+1)%3})).body,{success:true,correct:false});
 assert.equal((await run("check",{index:5,choice:all[5]})).status,409);
 assert.equal((await run("bonus",{answers:all.slice(5)})).status,409);
 const correct=await run("check",{index:0,choice:all[0]});
 assert.equal(correct.body.correct,true);assert.match(correct.body.successAudio,/^https:\/\/media\.base44\.com/);
 const bad=all.slice(0,5);bad[0]=(bad[0]+1)%3;
 assert.equal((await run("complete",{answers:bad})).status,422);
 assert.equal(table.CoinTransaction.length,0);
 const core=await Promise.all([run("complete",{answers:all.slice(0,5)}),run("complete",{answers:all.slice(0,5)})]);
 assert.deepEqual(core.map(x=>x.body.reward.status),["awarded","already_completed"]);
 assert.equal((await run("read")).body.lesson_status,"completed");
 const last=await run("check",{index:9,choice:all[9]});
 assert.deepEqual(last.body.afterRows,[["kotak-pensel"]]);
 const bonus=await Promise.all([run("bonus",{answers:all.slice(5)}),run("bonus",{answers:all.slice(5)})]);
 assert.deepEqual(bonus.map(x=>x.body.reward.status),["awarded","already_claimed"]);
 assert.equal(table.Wallet[0].balance,10);
 assert.equal(table.Progress[0].total_xp,15);
 assert.equal(table.CoinTransaction.length,2);
 table.LessonBlock[0].payload.package_hash="tampered";
 assert.equal((await run("read")).status,404);
});

test("test and production anchors cannot be interchanged and the Test map is limited to the named QA pupils",async()=>{
 const p={id:"6a67751abb108f8219842e86",name:"Masa dan Waktu",subject_id:BENTUK_SUBJECT,form_level:"Tahun 1"};
 const t={...p,id:"6b1e0226738336d3a97a6083",subject_id:"6b151e90593edb261e84dc83"};
 const records=(rows)=>({Topic:{filter:async ({id})=>rows.filter(x=>x.id===id)}});
 assert.equal((await bentukReleaseEnvironment(records([p]))).mode,"production");
 assert.equal((await bentukReleaseEnvironment(records([t]))).mode,"test");
 assert.equal(await bentukReleaseEnvironment(records([p,t])),null);
 assert.equal(await bentukReleaseEnvironment(records([{...t,subject_id:BENTUK_SUBJECT}])),null);
 assert.equal(await bentukReleaseEnvironment(records([])),null);
 assert.equal(bentukMapVisible(t.subject_id,"another-pupil"),false);
 assert.equal(bentukMapVisible(t.subject_id,"6b1a33b9f2b0ef04d316906d"),true);
 assert.equal(bentukMapVisible(t.subject_id,"6b15252462601b532f25bbd1"),true);
 assert.equal(bentukMapVisible(p.subject_id,"6b15252462601b532f25bbd1"),false);
 assert.equal(bentukMapVisible(t.subject_id,"6b1a31d3238548efccc56988"),true);
 assert.equal(bentukMapVisible(p.subject_id,"any"),false);
 assert.equal(bentukMapVisible(p.subject_id,"6b1a31d3238548efccc56988"),false);
 assert.equal(bentukMapVisible(p.subject_id,"6b1a33b9f2b0ef04d316906d"),false);
 assert.equal(bentukReleaseOpen(await bentukReleaseEnvironment(records([p]))),false);
 assert.equal(bentukReleaseOpen(await bentukReleaseEnvironment(records([t]))),true);
 assert.equal(bentukReleaseOpen({mode:"test",anchor:p}),false);
 assert.equal(bentukReleaseOpen(null),false);
});

test("Production draft-only staging and pinned publication keep learner completion scoped",async()=>{
 const read=name=>readFile(new URL(`../base44/functions/${name}/entry.ts`,import.meta.url),"utf8");
 const [release,publish]=await Promise.all([read("bentuk3dRelease"),read("publishLessonVersion")]);
 assert.match(release,/productionDraftOnly=body\.mode==="stage-production-draft"&&body\.confirm_draft_only===true&&[\s\S]*?environment\.mode==="production"/);
 assert.match(release,/if\(!\(productionDraftOnly\|\|body\.mode==="stage"&&bentukReleaseOpen\(environment\)\)\)[\s\S]*?db\.Topic\.create/);
 assert.match(release,/productionDraftOnly&&\(lesson\.content_status!=="draft"\|\|lesson\.published_version_id\|\|newest\.status!=="draft"\)/);
 assert.match(release,/if\(!bentukReleaseOpen\(environment\)&&!production\)return fail\("Misi Bentuk 3D belum tersedia\.",404\);[\s\S]*?studioVerifiedProgressOperation\(publicQaStore\?\?db,auth\.sub/);
 assert.match(publish,/if\(isBentuk&&\(\(!bentukReleaseOpen\(bentukEnvironment\)&&!productionBentuk\)\|\|!strictStudio/);
});
