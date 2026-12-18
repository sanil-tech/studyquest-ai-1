import {BENTUK_ANCHOR_YEAR_TOPIC,BENTUK_SUBJECT,BENTUK_MARKER,BENTUK_SP,BENTUK_TEST_PUPIL,bentukScopeFor,validateBentukBlocks} from "./bentuk3dReleaseAuthority.mjs";
import {exactId,lessonMatchesStudioScope,versionMatchesStudioScope} from "./studioVerifiedAuthority.mjs";
import {isolateBentukProgress,prepareBentukFromQueue} from "./bentukIsolatedProgress.mjs";

import {PRODUCTION_BENTUK_PIN} from "./bentukProductionPin.mjs";
export {PRODUCTION_BENTUK_PIN};
const synthetic=new Set(["6b1a33b9f2b0ef04d316906d","6b15252462601b532f25bbd1"]);
const normal=x=>String(x??"").trim().toLowerCase();
export const productionBentukEnvironment=env=>env?.mode==="production"&&
 env.anchor?.id===BENTUK_ANCHOR_YEAR_TOPIC&&env.anchor.subject_id===BENTUK_SUBJECT;
const activeYearOne=p=>exactId(p?.id)&&p.is_child_account===true&&
 normal(p.app_role)==="student"&&normal(p.status)==="active"&&!p.account_locked&&
 ["1","tahun 1","year 1","standard 1","darjah 1"].includes(normal(p.school_year||p.education_level||p.year_level||p.form_level));
export const eligibleProductionBentuk=p=>activeYearOne(p)&&!synthetic.has(p.id);
// Preserve existing no-save access only until the verified real pupil is provisioned.
// A prepared pupil follows the normal award path. Ambiguous records fail closed.
export const productionBentukMorryPreview=(p,signedId,recordCount)=>eligibleProductionBentuk(p)&&
 signedId===BENTUK_TEST_PUPIL&&p.id===signedId&&recordCount===0;
export const productionBentukPinMatches=(topic,lesson,version)=>
 topic===PRODUCTION_BENTUK_PIN.topic&&lesson===PRODUCTION_BENTUK_PIN.lesson&&version===PRODUCTION_BENTUK_PIN.version;
const scopeForId=studentId=>({studentId,lessonId:PRODUCTION_BENTUK_PIN.lesson,versionId:PRODUCTION_BENTUK_PIN.version});

export async function inspectProductionBentukRelease(db,env){
 if(!productionBentukEnvironment(env))return null;
 const pin=PRODUCTION_BENTUK_PIN;
 const [topic,lesson,version]=await Promise.all([db.Topic.get(pin.topic),db.Lesson.get(pin.lesson),db.LessonVersion.get(pin.version)]);
 const scope=bentukScopeFor(topic,env), stage=version?.status;
 if(!productionBentukPinMatches(topic?.id,lesson?.id,version?.id)||!scope||
   !["draft","published"].includes(stage)||lesson.content_status!==stage||
   (stage==="draft"?Boolean(lesson.published_version_id):lesson.published_version_id!==pin.version)||
   lesson.source_textbook_version!==BENTUK_MARKER||!lessonMatchesStudioScope(lesson,scope)||
   !versionMatchesStudioScope(version,scope,stage,pin.lesson))return null;
 const [blocks,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:pin.version,status:stage},undefined,9),
   db.QuestionBank.filter({lesson_version_id:pin.version},undefined,1)]);
 return Array.isArray(bank)&&bank.length===0&&validateBentukBlocks(blocks,pin.version,stage)?{stage,version}:null;
}

export async function productionBentukPupilReadiness(db,studentId,{fresh=false}={}){
 const scope=scopeForId(studentId);
 try{
  const rows=await isolateBentukProgress(db,scope).LessonProgress.filter({student_id:studentId,lesson_id:scope.lessonId});
  if(rows.length===0)return "missing";
  const r=rows[0];
  if(r.completion_reward_state==="needs_review"||r.bonus_reward_state==="needs_review")return "needs_review";
  if(fresh&&(r.completion_status!=="in_progress"||r.completion_reward_state||r.bonus_reward_state||r.completed_at))return "needs_review";
  return "ready";
 }catch{return "needs_review";}
}

export async function productionBentukCohort(db,{fresh=false}={}){
 // Keep a hard capacity boundary: a possibly truncated scan never clears the publish gate.
 const batch=50, max=1000;
 const eligible=[];
 const seen=new Set();
 for(let skip=0;skip<max;skip+=batch){
  const rows=await db.User.filter({is_child_account:true,app_role:"student"},"id",batch,skip,["id","is_child_account","app_role","status","account_locked","school_year","education_level","year_level","form_level"]);
  if(!Array.isArray(rows)||rows.length>batch||rows.some(x=>!exactId(x?.id)||seen.has(x.id))||
   new Set(rows.map(x=>x.id)).size!==rows.length)throw Error("Cohort scan not complete.");
  for(const p of rows){seen.add(p.id);if(eligibleProductionBentuk(p))eligible.push(p.id);}
  if(rows.length<batch){
   const pupils=[];
   // Bound concurrent database reads; no profile or identity leaves the admin handler.
   for(let i=0;i<eligible.length;i+=8){
    pupils.push(...await Promise.all(eligible.slice(i,i+8).map(async id=>({id,state:await productionBentukPupilReadiness(db,id,{fresh})}))));
   }
   const tally={eligible:pupils.length,ready:0,missing:0,needs_review:0};
   for(const p of pupils)tally[p.state]++;
   return {tally,pupils};
  }
 }
 throw Error("Cohort scan needs a new capacity review.");
}

export async function prepareProductionBentukPupil(db,studentId,{allowSeed=false}={}){
 const scope=scopeForId(studentId), slots=db.BentukVerifiedProgress;
 const queue={student_id:studentId,lesson_id:"queue-"+scope.lessonId,lesson_version_id:scope.versionId,sp_code:BENTUK_SP,completion_status:"in_progress"};
 try{
  if(!eligibleProductionBentuk(await db.User.get(studentId)))return {state:"not_eligible"};
  const current=await productionBentukPupilReadiness(db,studentId);
  if(current!=="missing")return {state:current};
  const read=()=>slots.filter({student_id:studentId,lesson_id:queue.lesson_id},undefined,2);
  let rows=await read();
  if(Array.isArray(rows)&&rows.length===0&&allowSeed){
   // A single authorized operator seeds the slot. An ambiguous seed is not retried
   // as part of the same operation. Never provision from new/duplicate queue slots.
   const created=await slots.create(queue);
   rows=await read();
   if(rows?.length!==1||rows[0]?.id!==created?.id)return {state:"needs_review"};
  }
  const job=rows?.[0];
  if(!Array.isArray(rows)||rows.length!==1||!exactId(job?.id)||
   Object.entries(queue).some(([k,v])=>job[k]!==v))return {state:"needs_review"};
  const result=await prepareBentukFromQueue(db,scope,{claimOnce:async(key,version)=>{
   if(key!==studentId+":"+scope.lessonId||version!==scope.versionId)return false;
   const check=await read();
   if(check?.length!==1||check[0]?.id!==job.id)return false;
   const changed=await slots.updateMany({id:job.id,...queue,completion_reward_state:null},{$set:{completion_reward_state:"processing"}});
   return changed?.success===true&&changed.updated===1&&changed.has_more!==true;
  }});
  return {state:result.state==="ready"?"ready":"needs_review"};
 }catch{return {state:"needs_review"};}
}
