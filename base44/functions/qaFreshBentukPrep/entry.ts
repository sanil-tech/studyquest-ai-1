import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen,bentukScopeFor,BENTUK_MARKER} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {lessonMatchesStudioScope,versionMatchesStudioScope,exactId} from "../../shared/studioVerifiedAuthority.mjs";
import {prepareBentukFromQueue} from "../../shared/bentukIsolatedProgress.mjs";
const studentId="6b15252462601b532f25bbd1",topicId="6b23ec52689a2b216c5864b5",lessonId="6b23ec52e8cc8e95bd2e3acf",versionId="6b23ec538de1933ffc41bb02";
const scope={studentId,lessonId,versionId}, own={student_id:studentId,lesson_id:lessonId};
const job={student_id:studentId,lesson_id:"qa-kssf-bentuk-queue-20261218",lesson_version_id:versionId,sp_code:"7.1.1",completion_status:"in_progress"};
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 let stage="auth";
 try{
  if(req.method!=="POST")return reply({stage},405);
  const c=createClientFromRequest(req),{errorResponse}=await requireRole(c,["admin"]);
  if(errorResponse)return errorResponse;
  if(req.headers.get("X-Data-Env")!=="dev")return reply({stage:"test-header"},409);
  const body=await req.json();
  if(body.confirm!=="fresh-bentuk-qa-existing-account"||!["inspect","seed","prepare"].includes(body.mode))return reply({stage:"confirmation"},422);
  stage="test-anchor";const db=c.asServiceRole.entities,env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env?.mode!=="test"||env.anchor.id!=="6b1e0226738336d3a97a6083")return reply({stage},409);
  stage="pins";
  const [p,t,l,v]=await Promise.all([db.User.get(studentId),db.Topic.get(topicId),db.Lesson.get(lessonId),db.LessonVersion.get(versionId)]);
  const scoped=bentukScopeFor(t,env);
  if(!scoped||t?.id!==topicId||l?.id!==lessonId||v?.id!==versionId||l.content_status!=="published"||
   l.published_version_id!==versionId||l.source_textbook_version!==BENTUK_MARKER||
   !lessonMatchesStudioScope(l,scoped)||!versionMatchesStudioScope(v,scoped,"published",lessonId)||
   p?.id!==studentId||p.is_child_account!==true||p.app_role!=="student"||p.status!=="active"||p.account_locked||
   (p.school_year||p.education_level)!=="Tahun 1")return reply({stage},409);
  stage="freshness";const e=db.BentukVerifiedProgress;
  const [jobs,rows,old,awardsA,awardsB,progress,wallet]=await Promise.all([
   e.filter({student_id:studentId,lesson_id:job.lesson_id},undefined,2),e.filter(own,undefined,2),db.LessonProgress.filter(own,undefined,2),
   db.CoinTransaction.filter({student_id:studentId,reason:"Tamat subtopik: Bentuk 3D"},undefined,2),
   db.CoinTransaction.filter({student_id:studentId,reason:"Laluan Rahsia: Bentuk 3D"},undefined,2),
   db.Progress.filter({student_id:studentId},undefined,2),db.Wallet.filter({student_id:studentId},undefined,2)]);
  if(![jobs,rows,old,awardsA,awardsB,progress,wallet].every(Array.isArray)||jobs.length>1||rows.length>1||progress.length>1||wallet.length>1)return reply({stage:"ambiguous"},409);
  const snapshot={jobs:jobs.length,jobId:jobs[0]?.id??null,rows:rows.length,old:old.length,pastBentukAwards:awardsA.length+awardsB.length,xp:progress[0]?.total_xp??0,coins:wallet[0]?.balance??0};
  if(body.mode==="inspect")return reply({stage:"baseline",snapshot});
  if(old.length||awardsA.length||awardsB.length||rows.length)return reply({stage:"not-fresh",snapshot},409);
  if(body.mode==="seed"){
   if(jobs.length||body.confirm_first!==true)return reply({stage:"not-fresh-job",snapshot},409);
   stage="seed";const row=await e.create(job);
   const result=await e.filter({student_id:studentId,lesson_id:job.lesson_id},undefined,2);
   return reply({stage,jobId:row?.id,verified:result.length===1&&result[0]?.id===row?.id});
  }
  if(!exactId(body.jobId)||jobs.length!==1||jobs[0].id!==body.jobId||jobs[0].completion_reward_state)return reply({stage:"job-pin"},409);
  stage="prepare";
  const r=await prepareBentukFromQueue(db,scope,{claimOnce:async(k,v)=>{
   if(k!==studentId+":"+lessonId||v!==versionId)return false;
   const q=await e.updateMany({id:body.jobId,...job,completion_reward_state:null},{$set:{completion_reward_state:"processing"}});
   return q?.success===true&&q.updated===1;
  }});
  const after=await e.filter(own,undefined,2);
  return reply({stage,state:r.state,verified:r.state==="ready"&&after.length===1&&after[0]?.id===r.rowId,rows:after.length});
 }catch{return reply({stage,review:true},503);}
});