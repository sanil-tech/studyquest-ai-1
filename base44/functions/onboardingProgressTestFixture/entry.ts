// Branch-only contract probe. Never merge or deploy to Production.
import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {prepareBentukFromQueue} from "../../shared/bentukIsolatedProgress.mjs";

const versionId="fixture-onboarding-1812-version";
const lessonId="fixture-onboarding-1812-lesson";
const prefix="fixture-onboarding-1812-";
const names=["race","post-claim","post-create","independent"];
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({ok:false},405);
 try{
  const app=createClientFromRequest(req);
  const {user,errorResponse}=await requireRole(app,["admin"]);
  if(errorResponse)return errorResponse;
  const body=await req.json();
  const db=app.asServiceRole.entities;
  if(!user?.id||body?.environment!=="test"||body?.operation!=="execute-synthetic-onboarding-contract"||
    !bentukReleaseOpen(await bentukReleaseEnvironment(db)))return reply({ok:false,error:"Test Data guard."},409);
  const records=db.BentukVerifiedProgress;
  const plan=names.map(n=>{
   const studentId=prefix+n;
   const scope={studentId,lessonId,versionId};
   const queue={student_id:studentId,lesson_id:"queue-"+lessonId,lesson_version_id:versionId,sp_code:"7.1.1",completion_status:"in_progress"};
   return {n,scope,queue};
  });
  const read=(p:any)=>records.filter({student_id:p.scope.studentId,lesson_id:lessonId},undefined,3);
  const readSlot=(p:any)=>records.filter({student_id:p.scope.studentId,lesson_id:p.queue.lesson_id},undefined,3);
  const started=await Promise.all(plan.flatMap(x=>[read(x),readSlot(x)]));
  if(started.some(x=>!Array.isArray(x)||x.length))return reply({ok:false,error:"Probe already used; retain synthetic evidence without further writes."},409);
  const report:any={environment:"test",synthetic_only:true,checks:{}};
  for(const p of plan){
   const added=await records.create(p.queue);
   const slots=await readSlot(p);
   if(slots.length!==1||slots[0]?.id!==added?.id)throw Error("Ambiguous fixture slot");
   const journal={claimOnce:async(key:string,version:string)=>{
    if(key!==p.scope.studentId+":"+p.scope.lessonId||version!==versionId)return false;
    const change=await records.updateMany({id:added.id,...p.queue,completion_reward_state:null},{$set:{completion_reward_state:"processing"}});
    return change?.success===true&&change.updated===1&&change.has_more!==true;
   }};
   if(p.n==="post-claim"){
    const reserved=await journal.claimOnce(p.scope.studentId+":"+lessonId,versionId);
    const retries=await Promise.all([1,2,3].map(()=>prepareBentukFromQueue(db,p.scope,journal)));
    report.checks[p.n]=reserved&&retries.every(x=>x.state==="pending_review")&&(await read(p)).length===0;
    continue;
   }
   if(p.n==="post-create"){
    const connection={...db,BentukVerifiedProgress:{
      filter:(...args:any[])=>records.filter(...args),
      create:async(data:any)=>{await records.create(data);throw Error("Injected acknowledgment failure.");},
    }};
    const first=await prepareBentukFromQueue(connection,p.scope,journal);
    const retries=await Promise.all([1,2,3].map(()=>prepareBentukFromQueue(db,p.scope,journal)));
    const rows=await read(p);
    report.checks[p.n]=first.state==="pending_review"&&rows.length===1&&retries.every(x=>x.state==="ready"&&x.rowId===rows[0].id);
    continue;
   }
   if(p.n==="race"){
    // Concurrent SDK requests against the same persisted Test Data slot; reward services are never called.
    const results=await Promise.all([1,2,3,4,5,6].map(()=>prepareBentukFromQueue(db,p.scope,journal)));
    const rows=await read(p);
    report.checks[p.n]=rows.length===1&&results.some(x=>x.state==="ready"&&x.rowId===rows[0].id)&&
      !rows[0].completion_reward_state&&!rows[0].bonus_reward_state;
    continue;
   }
   const first=await prepareBentukFromQueue(db,p.scope,journal),retry=await prepareBentukFromQueue(db,p.scope,journal);
   report.checks[p.n]=first.state==="ready"&&retry.rowId===first.rowId&&(await read(p)).length===1;
  }
  return reply({...report,ok:Object.values(report.checks).every(x=>x===true)});
 }catch{return reply({ok:false,error:"Fixture request uncertain; read test records before any retry."},503);}
});
