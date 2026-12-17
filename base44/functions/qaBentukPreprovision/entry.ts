import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen,bentukScopeFor,bentukAssessmentAuthority,bentukManifest,BENTUK_KEY,BENTUK_MARKER,BENTUK_SP} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {exactId,lessonMatchesStudioScope,versionMatchesStudioScope} from "../../shared/studioVerifiedAuthority.mjs";
import * as workerA from "./workerA.mjs";
import * as workerB from "./workerB.mjs";
const student="6b1a33b9f2b0ef04d316906d",topicId="6b23ec52689a2b216c5864b5",lessonId="6b23ec52e8cc8e95bd2e3acf",versionId="6b23ec538de1933ffc41bb02";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const norm=(v:unknown)=>String(v??"").trim().toLowerCase();
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({stage:"method"},405);
 let stage="admin";
 try {
  const c=createClientFromRequest(req);
  const {user,errorResponse}=await requireRole(c,["admin"]);
  if(errorResponse)return errorResponse;
  if(!user?.id||req.headers.get("X-Data-Env")!=="dev")return reply({stage:"test-header"},409);
  const input=await req.json();
  if(input?.confirm!=="one-synthetic-row-test-only"||!["baseline","seed","exercise","verify"].includes(input.mode))return reply({stage:"confirmation"},422);
  const db=c.asServiceRole.entities;
  stage="test-anchor";const env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env?.mode!=="test"||env.anchor.id!=="6b1e0226738336d3a97a6083")return reply({stage},409);
  stage="test-fixture";
  const [pupil,topic,lesson,version]=await Promise.all([db.User.get(student),db.Topic.get(topicId),db.Lesson.get(lessonId),db.LessonVersion.get(versionId)]);
  const scope=bentukScopeFor(topic,env);
  if(pupil?.id!==student||pupil.is_child_account!==true||norm(pupil.app_role)!=="student"||pupil.account_locked||
     ["inactive","disabled","suspended"].includes(norm(pupil.status))||
     !["1","tahun 1","year 1","standard 1","darjah 1"].includes(norm(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level))||
     !scope||topic?.id!==topicId||lesson?.id!==lessonId||version?.id!==versionId||!lessonMatchesStudioScope(lesson,scope)||
     lesson.source_textbook_version!==BENTUK_MARKER||lesson.content_status!=="published"||lesson.published_version_id!==versionId||
     !versionMatchesStudioScope(version,scope,"published",lessonId))return reply({stage},409);
  const authority={...bentukAssessmentAuthority(scope,versionId),prepareProgress:async()=>null};
  const filter={student_id:student,lesson_id:lessonId};
  const read=async()=>{
    const [rows,wallets,progress]=await Promise.all([db.LessonProgress.filter(filter,undefined,2),db.Wallet.filter({student_id:student},undefined,2),db.Progress.filter({student_id:student},undefined,2)]);
    if(![rows,wallets,progress].every(Array.isArray)||wallets.length>1||progress.length>1)throw Error("invalid counts");
    const id=rows.length===1&&exactId(rows[0]?.id)?rows[0].id:null;
    const refs=id?await Promise.all(["core","bonus"].map(x=>db.CoinTransaction.filter({student_id:student,reference_id:"subtopic-"+x+":"+id},undefined,2))):[[],[]];
    return {id,number:rows.length,core:rows[0]?.completion_reward_state??null,bonus:rows[0]?.bonus_reward_state??null,
      coins:Number(wallets[0]?.balance??0),xp:Number(progress[0]?.total_xp??0),
      coreRefs:refs[0].length,bonusRefs:refs[1].length,refAmounts:[...refs[0],...refs[1]].map(x=>x.type==="earn"?x.amount:null)};
  };
  const pre=await read();
  if(input.mode==="baseline")return reply({stage:"baseline",pre});
  if(input.mode==="seed"){
   if(pre.number!==0||input.confirm_fresh!==true)return reply({stage:"not-empty",pre},409);
   stage="seed-only-once";
   const seeded=await db.LessonProgress.create({...filter,sp_code:BENTUK_SP,completion_status:"in_progress"});
   const after=await read();
   return reply({stage,pre,after,ready:after.number===1&&after.id===seeded?.id},after.number===1&&after.id===seeded?.id?200:503);
  }
  if(pre.number!==1||!exactId(input.expected_row)||pre.id!==input.expected_row)return reply({stage:"row-pin",pre},409);
  if(input.mode==="verify")return reply({stage:"verify",pre});
  if(pre.core||pre.bonus||pre.coreRefs||pre.bonusRefs)return reply({stage:"already-exercised",pre},409);
  stage="exercise";
  const proof=await workerA.studioCoreProofSigner("test-only-sq-preprovision-fixture-receipt-0001");
  let runtimeCreates=0;
  const drive=async(mode)=>{
   const visits=[],claims=[];let release;
   const gate=new Promise<void>(resolve=>{release=resolve});
   const rows=new Proxy(db.LessonProgress,{get(target,prop){
    if(prop==="create")return async()=>{runtimeCreates++;throw Error("QA runtime may not create");};
    if(prop==="updateMany")return async(...args)=>{
     visits.push(Date.now());if(visits.length===2)release();
     let timer;try{await Promise.race([gate,new Promise(res=>{timer=setTimeout(res,2800)})]);}finally{if(timer)clearTimeout(timer);}
     const res=await target.updateMany(...args);
     claims.push(res?.updated??null);return res;
    };
    return Reflect.get(target,prop,target);
   }});
   const bound=new Proxy(db,{get(target,prop){return prop==="LessonProgress"?rows:Reflect.get(target,prop,target);}});
   const answers=bentukManifest.privateBank.slice(mode==="bonus"?5:0,mode==="bonus"?10:5).map(q=>q.answer);
   const args={mode,lesson_id:lessonId,lesson_version_id:versionId,mission_key:BENTUK_KEY,answers};
   const work=(mod)=>mod.studioVerifiedProgressOperation(bound,student,args,proof,authority);
   const brief=r=>r.status==="fulfilled"?{http:r.value?.status,state:r.value?.body?.reward?.status??null,
    xp:r.value?.body?.reward?.xp??0,coins:r.value?.body?.reward?.coins??0}:{http:null,state:"claim-rejected-or-unavailable"};
   const parallel=(await Promise.allSettled([work(workerA),work(workerB)])).map(brief);
   const replay=brief((await Promise.allSettled([work(workerB)]))[0]);
   return {parallel,replay,visits:visits.length,claims,overlap:visits.length===2&&Math.abs(visits[0]-visits[1])<2800};
  };
  const core=await drive("complete"),mid=await read();
  if(mid.core!=="settled"||mid.coreRefs!==1||mid.xp-pre.xp!==15||mid.coins-pre.coins!==5)
   return reply({stage:"core-not-settled",core,pre,mid,runtimeCreates},409);
  const bonus=await drive("bonus"), after=await read();
  const exact=after.id===pre.id&&after.number===1&&after.core==="settled"&&after.bonus==="settled"&&
   after.xp-pre.xp===15&&after.coins-pre.coins===10&&after.coreRefs===1&&after.bonusRefs===1&&after.refAmounts.every(x=>x===5)&&runtimeCreates===0;
  const parallel=core.overlap&&bonus.overlap&&[core,bonus].every(x=>JSON.stringify([...x.claims].sort())==="[0,1]"&&x.replay.xp===0&&x.replay.coins===0);
  return reply({stage:"hosted-result",pre,after,core,bonus,exact,parallel,runtimeCreates},exact&&parallel?200:409);
 }catch{return reply({stage,error:"Stopped safely. Read state before further action."},503);}
});
