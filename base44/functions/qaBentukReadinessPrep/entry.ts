import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {exactId,lessonMatchesStudioScope,versionMatchesStudioScope} from "../../shared/studioVerifiedAuthority.mjs";
import {bentukReleaseEnvironment,bentukReleaseOpen,bentukScopeFor,BENTUK_MARKER} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {prepareBentukFromQueue} from "../../shared/bentukIsolatedProgress.mjs";
const studentId="6b1a33b9f2b0ef04d316906d",topicId="6b23ec52689a2b216c5864b5",lessonId="6b23ec52e8cc8e95bd2e3acf",versionId="6b23ec538de1933ffc41bb02";
const scope={studentId,lessonId,versionId};
const job={student_id:studentId,lesson_id:"qa-isolated-read-20261218",lesson_version_id:versionId,sp_code:"7.1.1",completion_status:"in_progress"};
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 let stage="auth";
 try {
  if(req.method!=="POST")return reply({stage},405);
  const c=createClientFromRequest(req);
  const {errorResponse}=await requireRole(c,["admin"]);
  if(errorResponse)return errorResponse;
  if(req.headers.get("X-Data-Env")!=="dev")return reply({stage:"test-data-header"},409);
  const input=await req.json();
  if(input?.confirm!=="readiness-only-qa-t1"||!["inspect","queue-once","prepare"].includes(input.mode))return reply({stage:"confirmation"},422);
  stage="pins";
  const db=c.asServiceRole.entities,env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env?.mode!=="test"||env.anchor.id!=="6b1e0226738336d3a97a6083")return reply({stage:"test-anchor"},409);
  const [p,t,l,v]=await Promise.all([db.User.get(studentId),db.Topic.get(topicId),db.Lesson.get(lessonId),db.LessonVersion.get(versionId)]);
  const target=bentukScopeFor(t,env);
  if(!target||t?.id!==topicId||l?.id!==lessonId||v?.id!==versionId||l.content_status!=="published"||
    l.published_version_id!==versionId||l.source_textbook_version!==BENTUK_MARKER||
    !lessonMatchesStudioScope(l,target)||!versionMatchesStudioScope(v,target,"published",lessonId)||
    p?.id!==studentId||p.is_child_account!==true||p.app_role!=="student"||p.status!=="active"||p.account_locked||
    (p.school_year||p.education_level)!=="Tahun 1")return reply({stage},409);
  const e=db.BentukVerifiedProgress;
  const get=()=>Promise.all([
   e.filter({student_id:studentId,lesson_id:job.lesson_id},undefined,2),
   e.filter({student_id:studentId,lesson_id:lessonId},undefined,2)
  ]);
  stage="status";const [jobs,rows]=await get();
  if(jobs.length>1||rows.length>1)return reply({stage:"ambiguous"},409);
  if(input.mode==="inspect")return reply({stage,job_id:jobs[0]?.id??null,journal:jobs[0]?.completion_reward_state??null,rows:rows.length,status:rows[0]?.completion_status??null});
  if(input.mode==="queue-once"){
   if(jobs.length||rows.length||input.confirm_fresh!==true)return reply({stage:"not-fresh"},409);
   stage="queue-once";const created=await e.create(job);const [again]=await get();
   return reply({stage,confirmed:again.length===1&&again[0]?.id===created?.id,job_id:again[0]?.id??null});
  }
  if(jobs.length!==1||!exactId(input.job_id)||input.job_id!==jobs[0].id)return reply({stage:"job-pin"},409);
  stage="prepare";
  const journal={claimOnce:async(key,version)=>{
   if(key!==studentId+":"+lessonId||version!==versionId)return false;
   const r=await e.updateMany({id:jobs[0].id,...job,completion_reward_state:null},{$set:{completion_reward_state:"processing"}});
   return r?.success===true&&r.updated===1;
  }};
  const r=await prepareBentukFromQueue(db,scope,journal),[_,after]=await get();
  return reply({stage,result:r.state,rows:after.length,confirmed:r.state==="ready"&&after.length===1&&after[0]?.id===r.rowId});
 }catch{return reply({stage,review:true},503);}
});