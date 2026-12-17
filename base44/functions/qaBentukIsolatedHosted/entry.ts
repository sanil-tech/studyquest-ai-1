import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen,bentukScopeFor,bentukAssessmentAuthority,bentukManifest,BENTUK_KEY,BENTUK_MARKER} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {exactId,lessonMatchesStudioScope,versionMatchesStudioScope} from "../../shared/studioVerifiedAuthority.mjs";
import {isolateBentukProgress,prepareBentukFromQueue} from "../../shared/bentukIsolatedProgress.mjs";
import * as a from "./workerA.mjs";
import * as b from "./workerB.mjs";
const studentId="f8a917b583ef4c48b0aa9873",topicId="6b23ec52689a2b216c5864b5",lessonId="6b23ec52e8cc8e95bd2e3acf",versionId="6b23ec538de1933ffc41bb02";
const jobLesson="qa-bentuk-journal-dec18-1";
const scope={studentId,lessonId,versionId}, filter={student_id:studentId,lesson_id:lessonId};
const job={student_id:studentId,lesson_id:jobLesson,lesson_version_id:versionId,sp_code:"7.1.1",completion_status:"in_progress"};
const modelPupil={id:studentId,app_role:"student",is_child_account:true,school_year:"Tahun 1",status:"active"};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 let stage="auth";
 try{
  if(req.method!=="POST")return reply({stage},405);
  const c=createClientFromRequest(req);
  const auth=await requireRole(c,["admin"]);
  if(auth.errorResponse)return auth.errorResponse;
  if(req.headers.get("X-Data-Env")!=="dev")return reply({stage:"test-data-header"},409);
  const input=await req.json();
  if(input?.confirm!=="synthetic-data-no-account"||!["baseline","seed","exercise","verify"].includes(input.mode))return reply({stage:"confirmation"},422);
  const db=c.asServiceRole.entities;
  stage="test-anchor";
  const env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env?.mode!=="test"||env.anchor.id!=="6b1e0226738336d3a97a6083")return reply({stage},409);
  stage="pins";
  const [users,topic,lesson,version]=await Promise.all([db.User.filter({id:studentId},undefined,2),
    db.Topic.get(topicId),db.Lesson.get(lessonId),db.LessonVersion.get(versionId)]);
  const shape=bentukScopeFor(topic,env);
  if(!Array.isArray(users)||users.length!==0||!shape||topic.id!==topicId||
   lesson?.id!==lessonId||version?.id!==versionId||lesson.source_textbook_version!==BENTUK_MARKER||
   lesson.published_version_id!==versionId||lesson.content_status!=="published"||
   !lessonMatchesStudioScope(lesson,shape)||!versionMatchesStudioScope(version,shape,"published",lessonId))return reply({stage},409);
  const entity=db.BentukVerifiedProgress;
  const jobs=()=>entity.filter({student_id:studentId,lesson_id:jobLesson},undefined,2);
  const read=async()=>{
   const [rows,j,W,P,T]=await Promise.all([entity.filter(filter,undefined,2),jobs(),db.Wallet.filter({student_id:studentId},undefined,2),
    db.Progress.filter({student_id:studentId},undefined,2),db.CoinTransaction.filter({student_id:studentId},undefined,4)]);
   if(![rows,j,W,P,T].every(Array.isArray)||W.length>1||P.length>1||j.length>1||rows.length>1)throw Error("nonunique");
   return {rows:rows.length,id:rows[0]?.id??null,jobs:j.length,jobId:j[0]?.id??null,jobState:j[0]?.completion_reward_state??null,
    core:rows[0]?.completion_reward_state??null,bonus:rows[0]?.bonus_reward_state??null,balance:W[0]?.balance??0,xp:P[0]?.total_xp??0,
    refs:T.map(x=>({amount:x.amount,ref:x.reference_id,type:x.type}))};
  };
  stage="baseline";const pre=await read();
  if(input.mode==="baseline"||input.mode==="verify")return reply({stage:input.mode,state:pre,userAccountExists:false});
  if(pre.rows||pre.xp||pre.balance||pre.refs.length)return reply({stage:"not-fresh",state:pre},409);
  if(input.mode==="seed"){
   if(pre.jobs||input.confirm_first!==true)return reply({stage:"not-fresh-job",state:pre},409);
   stage="seed-journal";
   const stored=await entity.create(job),after=await read();
   return reply({stage,confirmed:after.jobs===1&&after.jobId===stored?.id,state:after});
  }
  if(pre.jobs!==1||!exactId(input.job_id)||pre.jobId!==input.job_id||pre.jobState)return reply({stage:"journal-pin"},409);
  stage="provision";
  const intents=[];
  const journal={claimOnce:async(key,version)=>{
    if(key!==studentId+":"+lessonId||version!==versionId)return false;
    const c=await entity.updateMany({id:pre.jobId,...job,completion_reward_state:null},{$set:{completion_reward_state:"processing"}});
    intents.push(c?.updated??null);return c?.success===true&&c.updated===1;
  }};
  const starts=await Promise.all([prepareBentukFromQueue(db,scope,journal),prepareBentukFromQueue(db,scope,journal)]);
  const first=await read();
  const reuse=await prepareBentukFromQueue(db,scope,journal);
  if(first.rows!==1||first.jobState!=="processing"||reuse.state!=="ready"||reuse.rowId!==first.id||
   !starts.some(x=>x.state==="ready")||intents.filter(x=>x===1).length!==1)return reply({stage,first,intents},409);
  stage="settlement-test-helpers";
  const proof=await a.studioCoreProofSigner(crypto.randomUUID()+crypto.randomUUID());
  const authority={...bentukAssessmentAuthority(shape,versionId),prepareProgress:async()=>null};
  // No application user or session is fabricated. Only the test helper's
  // profile lookup is supplied by the synthetic fixture; writes use Test Data.
  let runtimeCreates=0;
  const ra=async(mode)=>{
    const visits=[],claims=[];let release;
    const ready=new Promise<void>(resolve=>{release=resolve});
    const E=new Proxy(entity,{get(target,prop){
      if(prop==="create")return async()=>{runtimeCreates++;throw Error("Pupil cannot create");};
      if(prop==="updateMany")return async(q,p)=>{
       visits.push(Date.now());if(visits.length===2)release();
       let timer;try{await Promise.race([ready,new Promise(res=>{timer=setTimeout(res,2500)})]);}finally{if(timer)clearTimeout(timer);}
       const r=await target.updateMany(q,p);claims.push(r?.updated??null);return r;
      };
      return Reflect.get(target,prop,target);
    }});
    const facade=new Proxy(db,{get(target,prop){
     if(prop==="User")return {get:async id=>id===studentId?modelPupil:null};
     if(prop==="BentukVerifiedProgress")return E;
     return Reflect.get(target,prop,target);
    }});
    const rewards=isolateBentukProgress(facade,scope);
    const answers=bentukManifest.privateBank.slice(mode==="complete"?0:5,mode==="complete"?5:10).map(x=>x.answer);
    const args={mode,lesson_id:lessonId,lesson_version_id:versionId,mission_key:BENTUK_KEY,answers};
    const go=(w)=>w.studioVerifiedProgressOperation(rewards,studentId,args,proof,authority);
    const brief=r=>r.status==="fulfilled"?{status:r.value.status,award:r.value.body?.reward?.status??null,
       xp:r.value.body?.reward?.xp??0,coins:r.value.body?.reward?.coins??0}:{status:null,award:"no-award-confirmed"};
    const parallel=(await Promise.allSettled([go(a),go(b)])).map(brief);
    const repeat=brief((await Promise.allSettled([go(b)]))[0]);
    return {parallel,repeat,claims,overlap:visits.length===2&&Math.abs(visits[0]-visits[1])<2500};
  };
  const core=await ra("complete");
  const mid=await read();
  if(mid.core!=="settled"||mid.xp!==15||mid.balance!==5||mid.refs.length!==1)
    return reply({stage:"core-not-settled",mid,core},409);
  const bonus=await ra("bonus"),last=await read();
  const exact=last.id===first.id&&last.rows===1&&last.core==="settled"&&last.bonus==="settled"&&last.xp===15&&last.balance===10&&
   last.refs.length===2&&last.refs.every(x=>x.amount===5&&x.type==="earn")&&
   ["core","bonus"].every(x=>last.refs.some(t=>t.ref==="subtopic-"+x+":"+last.id))&&runtimeCreates===0;
  const race=[core,bonus].every(x=>x.overlap&&JSON.stringify(x.claims.slice().sort())==="[0,1]"&&x.repeat.coins===0&&x.repeat.xp===0);
  return reply({stage:"hosted-result",noRealAccount:true,exact,race,runtimeCreates,intents,first,core,bonus,last},exact&&race?200:409);
 } catch(err:any){return reply({stage,status:Number(err?.status??err?.response?.status)||null,note:"Read fixture state before doing anything again."},503);}
});
