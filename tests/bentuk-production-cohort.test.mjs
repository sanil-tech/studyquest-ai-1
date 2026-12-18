import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {eligibleProductionBentuk, productionBentukCohort,prepareProductionBentukPupil,PRODUCTION_BENTUK_PIN as pin,
 productionBentukEnvironment,productionBentukPinMatches,productionBentukMorryPreview} from "../base44/shared/bentukProductionCohort.mjs";
const student=(id,patch={})=>({id,is_child_account:true,app_role:"student",status:"active",school_year:"Tahun 1",...patch});
const fixture=(users=[student("pupil-x")])=>{
 const rows=[];let serial=0;
 const matches=(x,q)=>Object.entries(q).every(([k,v])=>(x[k]??null)===v);
 const db={User:{get:async id=>users.find(x=>x.id===id),filter:async(q,_sort,n,skip)=>users.filter(x=>matches(x,q)).slice(skip,skip+n)},
 BentukVerifiedProgress:{
  filter:async(q,_sort,n)=>structuredClone(rows.filter(x=>matches(x,q)).slice(0,n)),
  create:async x=>{const saved={...x,id:"row-"+ ++serial};rows.push(saved);return structuredClone(saved);},
  updateMany:async(q,patch)=>{const found=rows.filter(x=>matches(x,q));for(const r of found)Object.assign(r,patch.$set);return {success:true,updated:found.length};},
 }};
 return {rows,db};
};
test("production qualification excludes only ineligible and known synthetic accounts",()=>{
 assert.equal(eligibleProductionBentuk(student("new-pupil")),true);
 for(const p of [student("n",{school_year:"Tahun 2"}),student("l",{account_locked:true}),student("i",{status:"inactive"}),
 student("s",{status:null}),student("p",{is_child_account:false}),student("t",{app_role:"teacher"}),
 student("6b1a33b9f2b0ef04d316906d"),student("6b15252462601b532f25bbd1")])
 assert.equal(eligibleProductionBentuk(p),false);
 assert.equal(productionBentukEnvironment({mode:"production",anchor:{}}),false);
 assert.equal(productionBentukPinMatches(pin.topic,pin.lesson,pin.version),true);
 assert.equal(productionBentukPinMatches(pin.topic,pin.lesson,"other-version"),false);
});
test("initial and future pupils use the same readiness rule; no accounts or wallet writes",async()=>{
 const users=[student("pupil-x"),student("future",{status:"inactive"})];
 const {db,rows}=fixture(users);
 assert.deepEqual((await productionBentukCohort(db)).tally,{eligible:1,ready:0,missing:1,needs_review:0});
 assert.equal((await prepareProductionBentukPupil(db,"future",{allowSeed:true})).state,"not_eligible");
 assert.equal((await prepareProductionBentukPupil(db,"pupil-x",{allowSeed:true})).state,"ready");
 assert.equal((await prepareProductionBentukPupil(db,"pupil-x",{allowSeed:true})).state,"ready");
 users[1].status="active";
 assert.deepEqual((await productionBentukCohort(db)).tally,{eligible:2,ready:1,missing:1,needs_review:0});
 assert.equal((await prepareProductionBentukPupil(db,"future",{allowSeed:true})).state,"ready");
 assert.deepEqual((await productionBentukCohort(db)).tally,{eligible:2,ready:2,missing:0,needs_review:0});
 assert.equal(rows.filter(x=>x.lesson_id===pin.lesson).length,2);
});
test("uncertain canonical write is fenced and reconciles only by observation",async()=>{
 for(const wrote of [true,false]){
  const {db,rows}=fixture(); const create=db.BentukVerifiedProgress.create;let writes=0;
  db.BentukVerifiedProgress.create=async x=>{
   if(x.lesson_id!==pin.lesson)return create(x);
   writes++;if(wrote)await create(x);throw Error("indeterminate result");
  };
  assert.equal((await prepareProductionBentukPupil(db,"pupil-x",{allowSeed:true})).state,"needs_review");
  assert.equal((await prepareProductionBentukPupil(db,"pupil-x",{allowSeed:true})).state,wrote?"ready":"needs_review");
  assert.equal(writes,1);
  assert.equal(rows.filter(x=>x.lesson_id===pin.lesson).length,wrote?1:0);
 }
});
test("independent preparers cannot both claim one previously seeded slot",async()=>{
 const {db,rows}=fixture();
 rows.push({id:"queued",student_id:"pupil-x",lesson_id:"queue-"+pin.lesson,lesson_version_id:pin.version,sp_code:"7.1.1",completion_status:"in_progress"});
 await Promise.all([prepareProductionBentukPupil(db,"pupil-x"),prepareProductionBentukPupil(db,"pupil-x")]);
 assert.equal(rows.filter(x=>x.lesson_id===pin.lesson).length,1);
});
test("duplicate readiness records never help reach the cohort gate; scans are not truncated",async()=>{
 const users=Array.from({length:61},(_,i)=>student("pupil-"+i));
 const {db,rows}=fixture(users);
 await prepareProductionBentukPupil(db,"pupil-60",{allowSeed:true});
 rows.push({...rows[1],id:"duplicate"});
 assert.deepEqual((await productionBentukCohort(db,{fresh:true})).tally,{eligible:61,ready:0,missing:60,needs_review:1});
});
test("publication keeps server readiness while the map lists the pinned package",async()=>{
 const file=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
 const [pub,map,route]=await Promise.all([file("base44/functions/publishLessonVersion/entry.ts"),file("src/pages/StudyPage.jsx"),file("base44/functions/bentuk3dRelease/entry.ts")]);
 assert.match(pub,/productionBentukPinMatches\(bentukTopic\?\.id,parent\?\.id,lesson_version_id\)/);
 assert.match(pub,/!tally.eligible\|\|tally.ready!==tally.eligible/);
 assert.match(map,/publishedProductionBentukOnMap\(selectedSubject\?\.id,bentukTopicId,exactBentuk,PRODUCTION_BENTUK_PIN\)/);
 assert.match(route,/production\|\|isolatedQA\|\|isolatedFullQa\s+\?isolateBentukProgress/);
 assert.match(route,/const prepareProgress=async\(\)=>null/);
});


test("Morry is a real pupil: temporary preview ends when exactly one record exists",async()=>{
 const morry="6b1a31d3238548efccc56988";
 const {db,rows}=fixture([student(morry),student("6b1a33b9f2b0ef04d316906d")]);
 assert.equal(eligibleProductionBentuk(student(morry)),true);
 assert.equal(productionBentukMorryPreview(student(morry),morry,0),true);
 for(const count of [1,2,undefined])assert.equal(productionBentukMorryPreview(student(morry),morry,count),false);
 assert.deepEqual((await productionBentukCohort(db)).tally,{eligible:1,ready:0,missing:1,needs_review:0});
 assert.equal((await prepareProductionBentukPupil(db,morry,{allowSeed:true})).state,"ready");
 assert.equal((await prepareProductionBentukPupil(db,morry,{allowSeed:true})).state,"ready");
 assert.equal(rows.filter(x=>x.lesson_id===pin.lesson).length,1);
 assert.deepEqual((await productionBentukCohort(db)).tally,{eligible:1,ready:1,missing:0,needs_review:0});
 for(const pupil of [student(morry,{account_locked:true}),student(morry,{status:"inactive"}),student(morry,{school_year:"Tahun 2"}),student("other")])
  assert.equal(productionBentukMorryPreview(pupil,morry,0),false);
 assert.equal(productionBentukMorryPreview(student(morry),"other",0),false);
 const route=await readFile(new URL("../base44/functions/bentuk3dRelease/entry.ts",import.meta.url),"utf8");
 const preview=route.slice(route.indexOf("if(morryPreview){"),route.indexOf("if(productionRecords?.length!==1)"));
 assert.match(preview,/!\["lesson","read","check"\]\.includes/);
 assert.match(preview,/inspectProductionBentukRelease\(db,environment\)/);
 assert.match(preview,/prepared:false,qa_preview:true/);
 assert.doesNotMatch(preview,/\.create\(|\.update\(|studioVerifiedProgressOperation/);
});

test("published island discovery does not disappear when a parent needs to renew the pupil session",async()=>{
 const {publishedProductionBentukOnMap}=await import("../src/lib/adventureIslandMaps.mjs");
 const row={id:pin.lesson,published_version_id:pin.version,content_status:"published"};
 assert.equal(publishedProductionBentukOnMap(pin.subject,pin.topic,row,pin),true);
 for(const candidate of [null,{...row,published_version_id:"other"},{...row,content_status:"draft"}]){
  assert.equal(publishedProductionBentukOnMap(pin.subject,pin.topic,candidate,pin),false);
 }
 assert.equal(publishedProductionBentukOnMap("test",pin.topic,row,pin),false);
 const app=await readFile(new URL("../src/pages/Bentuk3dStudent.jsx",import.meta.url),"utf8");
 assert.match(app,/if\(!token\)\{setState\(\{status:"session"\}/);
 assert.doesNotMatch(app,/requestPortalChildSession|setChildSessionToken|type="password"|Sahkan PIN Murid/);
 assert.match(app,/returnToParentMode\("\/parent\/select-child"\)/);
 assert.match(app,/to="\/child-login"/);
 assert.match(app,/mode:"lesson",topic_id:topic,lesson_id:lesson,child_session_token:token/);
});

test("Bentuk practice passes object visuals and spoken focus to the actual answer buttons",async()=>{
 const [practice,buttons]=await Promise.all([
  readFile(new URL("../src/components/lesson/BentukPractice.jsx",import.meta.url),"utf8"),
  readFile(new URL("../src/components/lesson/SpokenChoiceButtons.jsx",import.meta.url),"utf8"),
 ]);
 assert.match(practice,/solidModels\?<BentukSolidMark token=\{token\}/);
 assert.match(practice,/renderChoice=\{renderOption\}[\s\S]*?externalTalking=\{visibleOption\(talking\)\}/);
 assert.match(buttons,/renderChoice\?renderChoice\(choice,i\):choice/);
 assert.match(buttons,/externalTalking!==undefined\?externalTalking/);
});
