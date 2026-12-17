import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {studioCoreProofSigner,studioVerifiedProgressOperation} from "../../shared/studioVerifiedProgress.mjs";
import {BENTUK_KEY,bentukManifest,bentukScopeFor,bentukAssessmentAuthority,bentukReleaseEnvironment,bentukReleaseOpen} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {BENTUK_ATOMIC_QA_PUPIL,bentukProgressRoomId} from "../../shared/bentukFirstProgress.mjs";
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const ids={topicId:"6b23ec52689a2b216c5864b5",lessonId:"6b23ec52e8cc8e95bd2e3acf",versionId:"6b23ec538de1933ffc41bb02"};
// Branch-only hosted receipt for a pre-existing synthetic QA identity. Remove before any merge.
Deno.serve(async req=>{
 let phase="authorization";
 try {
  if(req.method!=="POST")return reply({success:false,phase},405);
  const client=createClientFromRequest(req), auth=await requireRole(client,["admin"]);
  if(auth.errorResponse)return auth.errorResponse;
  const body=await req.json();
  if(body?.confirm!=="test-only-atomic-fixture"||body?.package_hash!==bentukManifest.packageHash)return reply({success:false,phase},422);
  const db=client.asServiceRole.entities, env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env.mode!=="test")return reply({success:false,phase:"environment"},409);
  phase="preflight";
  const studentId=BENTUK_ATOMIC_QA_PUPIL;
  const [topic,lesson,prior,wallets,xp]=await Promise.all([db.Topic.get(ids.topicId),db.Lesson.get(ids.lessonId),
   db.LessonProgress.filter({student_id:studentId,lesson_id:ids.lessonId},undefined,2),
   db.Wallet.filter({student_id:studentId},undefined,2),db.Progress.filter({student_id:studentId},undefined,2)]);
  const scope=bentukScopeFor(topic,env), secret=Deno.env.get("CHILD_SESSION_SECRET");
  if(!scope||lesson?.published_version_id!==ids.versionId||prior.length||wallets.length>1||xp.length>1||
    !secret||secret.trim().length<32)return reply({success:false,phase,prior:prior.length},409);
  const baseline={xp:Number(xp[0]?.total_xp??0),coins:Number(wallets[0]?.balance??0)};
  const proof=await studioCoreProofSigner(secret);
  const first={mode:"test",studentId,...ids}, key=bentukProgressRoomId(first);
  phase="concurrent-first-create";
  const runActor=()=>client.asServiceRole.actors.BentukFirstProgress(key).ensure(first);
  const [one,two]=await Promise.all([runActor(),runActor()]);
  const created=await db.LessonProgress.filter({student_id:studentId,lesson_id:ids.lessonId},undefined,2);
  if(one?.status!=="ready"||two?.status!=="ready"||created.length!==1||one.rowId!==two.rowId||created[0]?.id!==one.rowId)
    return reply({success:false,phase,actor:[one?.status,two?.status],rows:created.length},409);
  const authority=bentukAssessmentAuthority(scope,ids.versionId);
  const answers=bentukManifest.privateBank.map(x=>x.answer);
  const exercise=mode=>studioVerifiedProgressOperation(db,studentId,{mode,lesson_id:ids.lessonId,lesson_version_id:ids.versionId,mission_key:BENTUK_KEY,
   answers:mode==="bonus"?answers.slice(5):answers.slice(0,5)},proof,authority);
  phase="completion";
  const core=await exercise("complete"),bonus=await exercise("bonus"),replay=await exercise("bonus");
  const keyParts=["subtopic-core:"+one.rowId,"subtopic-bonus:"+one.rowId];
  const [wallet2,xp2,...refs]=await Promise.all([db.Wallet.filter({student_id:studentId},undefined,2),db.Progress.filter({student_id:studentId},undefined,2),
   ...keyParts.map(reference_id=>db.CoinTransaction.filter({student_id:studentId,reference_id,type:"earn",amount:5},undefined,2))]);
  const delta={xp:Number(xp2[0]?.total_xp??0)-baseline.xp,coins:Number(wallet2[0]?.balance??0)-baseline.coins};
  const awards=[core.body?.reward?.status,bonus.body?.reward?.status,replay.body?.reward?.status];
  const ok=wallet2.length===1&&xp2.length===1&&delta.xp===15&&delta.coins===10&&refs.every(x=>x.length===1)&&
   awards.join(",")==="awarded,awarded,already_claimed";
  return reply({success:ok,environment:"test",version:ids.versionId,rows:created.length,delta,transactions:refs.map(x=>x.length),awards},ok?200:409);
 }catch(e){
  const msg=[e?.message,e?.response?.data?.message,e?.response?.data?.detail,e?.response?.data?.error].map(v=>typeof v==="string"?v:"").join(" ");
  const reason=/Server call only/i.test(msg)?"actor_identity":/unpublished|draft|editor|preview|branch/i.test(msg)?"deployment_access":/actor.+(disabled|entitlement|plan|not enabled)/i.test(msg)?"actor_entitlement":"unknown";
  const v=req.headers.get("Base44-Functions-Version")||"";
  return reply({success:false,phase,actorStatus:Number(e?.status??e?.response?.status)||null,reason,functionVersion:v.startsWith("branch:")?"branch":v==="preview"?"preview":"other"},503);
 }
});
