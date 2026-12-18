import {PRODUCTION_BENTUK_PIN,productionBentukEnvironment,productionBentukPinMatches,eligibleProductionBentuk,productionBentukMorryPreview,
 inspectProductionBentukRelease,productionBentukCohort,prepareProductionBentukPupil} from "../../shared/bentukProductionCohort.mjs";
import {isolateBentukProgress} from "../../shared/bentukIsolatedProgress.mjs";
import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole,verifyChildSessionToken} from "../../shared/authGuard.ts";
import {checkedStudioSelection,studioCoreProofSigner,studioVerifiedProgressOperation} from "../../shared/studioVerifiedProgress.mjs";
import {lessonMatchesStudioScope,versionMatchesStudioScope,exactId} from "../../shared/studioVerifiedAuthority.mjs";
import {BENTUK_ANCHOR_YEAR_TOPIC,BENTUK_DISPLAY,BENTUK_KEY,BENTUK_MARKER,BENTUK_SP,BENTUK_SUBJECT,
 bentukAssessmentAuthority,bentukExpectedBlocks,bentukManifest,bentukRule,bentukScopeFor,validateBentukBlocks,bentukReleaseEnvironment,bentukReleaseOpen,BENTUK_TEST_PUPIL} from "../../shared/bentuk3dReleaseAuthority.mjs";
// Verified Test Data fixture IDs. Never acceptable as Production pupils or release pins.
// This existing synthetic account already received rewards in the fallback test.
// Use it for authenticated readiness only. Never award the same mission again.
const ISOLATED_READ_QA="6b1a33b9f2b0ef04d316906d";
const ISOLATED_FULL_QA="6b15252462601b532f25bbd1";
const TEST_PILOT_PIN=Object.freeze({
 topic:"6b23ec52689a2b216c5864b5",lesson:"6b23ec52e8cc8e95bd2e3acf",version:"6b23ec538de1933ffc41bb02",
});
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-StudyQuest-Revision":BENTUK_MARKER}});
const fail=(error:string,status=422)=>reply({success:false,error},status);
const normal=(x:unknown)=>String(x??"").trim().toLowerCase();
async function inspectStageEnvironment(base44:any,body:any){
 const {user,errorResponse}=await requireRole(base44,["admin"]);
 if(errorResponse)return errorResponse;
 if(!user?.id||body.source!==bentukManifest.approved.source||body.package_hash!==bentukManifest.packageHash)
  return fail("Versi pemilik tidak sepadan.");
 const db=base44.asServiceRole.entities;
 const rows=await db.Topic.filter({name:"Masa dan Waktu",form_level:"Tahun 1"},undefined,4);
 const anchors=rows.filter((x:any)=>exactId(x?.id)&&exactId(x?.subject_id)).map((x:any)=>({id:x.id,subject_id:x.subject_id,level_id:x.level_id??null}));
 const prod=await db.Topic.get(BENTUK_ANCHOR_YEAR_TOPIC).catch(()=>null);
 return reply({success:true,source:bentukManifest.approved.source,package_hash:bentukManifest.packageHash,
  production_anchor_present:prod?.id===BENTUK_ANCHOR_YEAR_TOPIC,year_one_time_anchors:anchors});
}
async function stage(base44:any,body:any) {
 const {user,errorResponse}=await requireRole(base44,["admin"]);
 if(errorResponse)return errorResponse;
 if(!user?.id||body.source!==bentukManifest.approved.source||body.package_hash!==bentukManifest.packageHash)
  return fail("Versi pemilik tidak sepadan.");
 const db=base44.asServiceRole.entities;
 const environment=await bentukReleaseEnvironment(db);
 if(!environment||body.confirm_environment!==environment.mode)return fail("Persekitaran data tidak disahkan.",409);
 const productionDraftOnly=body.mode==="stage-production-draft"&&body.confirm_draft_only===true&&
   environment.mode==="production"&&environment.anchor?.id===BENTUK_ANCHOR_YEAR_TOPIC&&environment.anchor?.subject_id===BENTUK_SUBJECT;
 if(!(productionDraftOnly||body.mode==="stage"&&bentukReleaseOpen(environment)))
  return fail("Penyediaan Bentuk 3D Production belum dibuka.",409);
 const {anchor}=environment;
 let topicRows=await db.Topic.filter({name:"Bentuk",subject_id:anchor.subject_id,form_level:"Tahun 1"},undefined,2);
 if(!Array.isArray(topicRows)||topicRows.length>1)return fail("Bab Bentuk bertindih.",409);
 if(!topicRows.length){
  if(body.provision_topic!==true)return fail("Bab Bentuk belum disediakan.",409);
  await db.Topic.create({name:"Bentuk",subject_id:anchor.subject_id,form_level:"Tahun 1",...(anchor.level_id?{level_id:anchor.level_id}:{})});
  topicRows=await db.Topic.filter({name:"Bentuk",subject_id:anchor.subject_id,form_level:"Tahun 1"},undefined,2);
 }
 const scope=topicRows.length===1?bentukScopeFor(topicRows[0],environment):null;
 if(!scope)return fail("Bab Bentuk belum dapat disahkan.",409);
 const matches=await db.Lesson.filter({topic_id:scope.topicId,topic_name:BENTUK_DISPLAY},undefined,2);
 if(matches.length>1||matches[0]&&(!lessonMatchesStudioScope(matches[0],scope)||matches[0].source_textbook_version!==BENTUK_MARKER))
  return fail("Rekod misi sedia ada tidak sepadan.",409);
 const lesson=matches[0]||await db.Lesson.create({topic_id:scope.topicId,topic_name:BENTUK_DISPLAY,
  sp_code:BENTUK_SP,subject_name:"Matematik",content_status:"draft",version:1,generated_by:user.id,source_textbook_version:BENTUK_MARKER});
 if(!exactId(lesson?.id))return fail("Rekod misi belum dapat disahkan.",503);
 const versions=await db.LessonVersion.filter({lesson_id:lesson.id},"-version_number",2);
 const newest=versions[0];
 const pack=(v:any,status:string)=>({success:true,topic_id:scope.topicId,lesson_id:lesson.id,lesson_version_id:v.id,status,environment:environment.mode});
 if(newest){
  if(productionDraftOnly&&(lesson.content_status!=="draft"||lesson.published_version_id||newest.status!=="draft"))
   return fail("Draf Production tidak boleh menindih versi sedia ada.",409);
  if(!["draft","published"].includes(newest.status)||!versionMatchesStudioScope(newest,scope,newest.status,lesson.id)||
    (newest.status==="published"&&(lesson.published_version_id!==newest.id||lesson.content_status!=="published")))
   return fail("Versi sedia ada tidak sepadan. Jangan timpa.",409);
  const rows=await db.LessonBlock.filter({lesson_version_id:newest.id,status:newest.status});
  if(!validateBentukBlocks(rows,newest.id,newest.status))return fail("Versi sedia ada bukan salinan tepat.",409);
  return reply(pack(newest,newest.status));
 }
 const version=await db.LessonVersion.create({lesson_id:lesson.id,version_number:1,status:"draft",review_status:"draft",
  curriculum_type:"KSSR_SEMAKAN",education_stage:"PRIMARY",year_level:"Tahun 1",sk_code:"7.1",sp_code:BENTUK_SP,
  quality_score:98,preview_status:"NOT_VIEWED",created_by:user.id});
 if(!exactId(version?.id))return fail("Versi draf belum tersedia.",503);
 const phases=["INDUCTION","CONCEPT","CONCEPT","WORKED_EXAMPLE","CONCEPT","PBD_ASSESSMENT","REFLECTION","REFLECTION"];
 for(const block of bentukExpectedBlocks()){
  await db.LessonBlock.create({...block,title:block.block_type,lesson_version_id:version.id,sp_code:BENTUK_SP,
   pedagogical_phase:phases[block.order_number-1],cognitive_level:"understand",status:"draft"});
 }
 const rows=await db.LessonBlock.filter({lesson_version_id:version.id,status:"draft"});
 if(!validateBentukBlocks(rows,version.id,"draft"))return fail("Salinan draf tidak dapat disahkan. Jangan ulang tanpa semakan.",503);
 return reply(pack(version,"draft"));
}
// Test-only authorization to use the real published path with the one QA pupil.
async function approveTestDraft(base44:any,body:any){
 const {user,errorResponse}=await requireRole(base44,["admin"]);
 if(errorResponse)return errorResponse;
 if(!user?.id||body.confirm_environment!=="test"||body.source!==bentukManifest.approved.source||
  body.package_hash!==bentukManifest.packageHash||![body.topic_id,body.lesson_id,body.lesson_version_id].every(exactId))
  return fail("Identiti semakan ujian tidak sah.");
 const db=base44.asServiceRole.entities,environment=await bentukReleaseEnvironment(db);
 if(environment?.mode!=="test")return fail("Semakan ini terhad kepada Test Data.",409);
 const [topic,lesson,version,rows,bank]=await Promise.all([db.Topic.get(body.topic_id),db.Lesson.get(body.lesson_id),
  db.LessonVersion.get(body.lesson_version_id),db.LessonBlock.filter({lesson_version_id:body.lesson_version_id,status:"draft"}),
  db.QuestionBank.filter({lesson_version_id:body.lesson_version_id})]);
 const scope=bentukScopeFor(topic,environment);
 if(!scope||!lessonMatchesStudioScope(lesson,scope)||lesson.id!==body.lesson_id||lesson.content_status!=="draft"||
  lesson.published_version_id||lesson.source_textbook_version!==BENTUK_MARKER||version?.id!==body.lesson_version_id||
  !versionMatchesStudioScope(version,scope,"draft",lesson.id)||!validateBentukBlocks(rows,version.id,"draft")||bank.length!==0)
  return fail("Versi draf ujian bukan salinan tepat.",409);
 const saved=await db.LessonVersion.update(version.id,{preview_status:"APPROVED",preview_checklist_completed:true,
  review_status:"approved",previewed_by:user.id,previewed_at:new Date().toISOString()});
 return saved?.id===version.id&&saved.preview_status==="APPROVED"?reply({success:true,environment:"test",lesson_version_id:version.id}):
  fail("Kelulusan ujian belum dapat disahkan.",503);
}
async function productionCohort(base44:any,body:any){
 const {user,errorResponse}=await requireRole(base44,["admin"]);
 if(errorResponse)return errorResponse;
 if(!user?.id||body.confirm_environment!=="production"||body.source!==bentukManifest.approved.source||
    body.package_hash!==bentukManifest.packageHash||
    !productionBentukPinMatches(body.topic_id,body.lesson_id,body.lesson_version_id))
  return fail("Penyediaan memerlukan identiti draf dan Production yang tepat.",409);
 const db=base44.asServiceRole.entities;
 const exact=await inspectProductionBentukRelease(db,await bentukReleaseEnvironment(db));
 if(!exact)return fail("Salinan tepat Bentuk 3D Production tidak dapat disahkan.",409);
 if(["preview-production-draft","preview-production-answer"].includes(body.mode)){
  if(exact.stage!=="draft")return fail("Pratonton ini untuk draf Production sahaja.",409);
  if(body.mode==="preview-production-draft"){
   const {media,questions}=bentukManifest.approved;
   return reply({success:true,media,questions});
  }
  const correct=Number.isInteger(body.index)?checkedStudioSelection(bentukRule,body.index,body.choice):null;
  if(correct===null)return fail("Pilihan jawapan tidak sah.",400);
  const feedback=bentukRule.bank[body.index];
  return reply({success:true,correct,...(correct?{successAudio:feedback.successAudio,afterRows:feedback.afterRows}:{})});
 }
 const fresh=exact.stage==="draft";
 const before=await productionBentukCohort(db,{fresh});
 if(body.mode==="inspect-production-cohort")return reply({success:true,stage:exact.stage,...before.tally});
 if(before.tally.needs_review>0)return fail("Rekod sedia ada perlu disemak dahulu.",409);
 if(body.confirm_single_operator!==true)return fail("Sahkan satu operator penyediaan sahaja.",409);
 const missing=before.pupils.filter((p:any)=>p.state==="missing");
 // Exactly one operator works at a time. A second or uncertain canonical write is
 // fenced by the persistent slot's conditional claim. No accounts/wallets are changed.
 for(const pupil of missing.slice(0,10)){
  const saved=await prepareProductionBentukPupil(db,pupil.id,{allowSeed:true});
  if(saved.state==="needs_review")return fail("Satu rekod perlu disemak sebelum penyediaan disambung.",409);
 }
 const after=await productionBentukCohort(db,{fresh});
 return reply({success:true,stage:exact.stage,...after.tally});
}
Deno.serve(async req=>{
 if(req.method!=="POST")return fail("Kaedah tidak sah.",405);
 try {
  const raw=await req.text();if(raw.length>2500)return fail("Permintaan tidak sah.",413);
  const body=JSON.parse(raw);
  const base44=createClientFromRequest(req);
  if(["inspect-production-cohort","prepare-production-cohort","preview-production-draft","preview-production-answer"].includes(body.mode))return await productionCohort(base44,body);
  if(body.mode==="inspect-stage-environment")return await inspectStageEnvironment(base44,body);
  if(body.mode==="stage"||body.mode==="stage-production-draft")return await stage(base44,body);
  if(body.mode==="approve-test-draft")return await approveTestDraft(base44,body);
  if(!["lesson","read","check","complete","bonus"].includes(body.mode)||!exactId(body.topic_id)||!exactId(body.lesson_id))
   return fail("Identiti misi diperlukan.",400);
  if(typeof body.child_session_token!=="string"||body.child_session_token.length>1024)return fail("Sahkan sesi murid.",401);
  const auth=await verifyChildSessionToken(body.child_session_token);
  if(auth?.role!=="student"||!exactId(auth.sub))return fail("Sahkan sesi murid.",401);
  const db=base44.asServiceRole.entities;
  const [topic,lesson,pupil]=await Promise.all([db.Topic.get(body.topic_id),db.Lesson.get(body.lesson_id),db.User.get(auth.sub)]);
  const environment=await bentukReleaseEnvironment(db);
  if(!environment)return fail("Persekitaran misi belum sah.",503);
  const production=productionBentukEnvironment(environment);
  if(!bentukReleaseOpen(environment)&&!production)return fail("Misi Bentuk 3D belum tersedia.",404);
  const isolatedQA=auth.sub===ISOLATED_READ_QA&&!production;
  const isolatedFullQa=auth.sub===ISOLATED_FULL_QA&&!production;
  if(!production&&auth.sub!==BENTUK_TEST_PUPIL&&!isolatedQA&&!isolatedFullQa)return fail("Misi ujian ini terhad kepada akaun QA Tahun 1.",403);
  const scope=bentukScopeFor(topic,environment);
  if(pupil?.id!==auth.sub||pupil.is_child_account!==true||normal(pupil.app_role)!=="student"||pupil.account_locked||
    ["inactive","disabled","suspended"].includes(normal(pupil.status))||
    !["1","tahun 1","year 1","standard 1","darjah 1"].includes(normal(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level)))
   return fail("Gunakan profil murid Tahun 1 yang aktif.",403);
  const versionId=lesson?.published_version_id;
  const pin=production?PRODUCTION_BENTUK_PIN:TEST_PILOT_PIN;
  if(production&&(Deno.env.get("CHILD_SESSION_SECRET")?.trim().length??0)<32)return fail("Sesi murid belum tersedia.",503);
  if(production&&!eligibleProductionBentuk(pupil))return fail("Gunakan profil murid Tahun 1 yang aktif.",403);
  if(topic?.id!==pin.topic||lesson?.id!==pin.lesson||versionId!==pin.version)
   return fail("Versi pilot Bentuk 3D tidak sepadan.",404);
  if(!scope||topic.id!==body.topic_id||lesson?.id!==body.lesson_id||!lessonMatchesStudioScope(lesson,scope)||
    lesson.source_textbook_version!==BENTUK_MARKER||lesson.content_status!=="published"||!exactId(versionId)||
    (body.mode!=="lesson"&&body.lesson_version_id!==versionId))
   return fail("Misi Bentuk 3D belum tersedia.",404);
  const publicQaStore=production||isolatedQA||isolatedFullQa
   ?isolateBentukProgress(db,{studentId:auth.sub,lessonId:lesson.id,versionId}):null;
  const productionRecords=production
   ?await publicQaStore!.LessonProgress.filter({student_id:auth.sub,lesson_id:lesson.id},undefined,2):null;
  const morryPreview=production&&productionBentukMorryPreview(pupil,auth.sub,productionRecords?.length);
  if(morryPreview){
   if(!["lesson","read","check"].includes(body.mode))return fail("Semakan Morry tidak menyimpan kemajuan atau ganjaran.",403);
   if(!await inspectProductionBentukRelease(db,environment))return fail("Versi Bentuk 3D belum disahkan.",404);
   if(body.mode==="read")return reply({success:true,lesson_status:"not_started",prepared:false,qa_preview:true});
   const {media,questions}=bentukManifest.approved;
   if(body.mode==="lesson")return reply({success:true,lesson_version_id:versionId,media,questions,qa_preview:true});
   const correct=Number.isInteger(body.index)?checkedStudioSelection(bentukRule,body.index,body.choice):null;
   if(correct===null)return fail("Pilihan jawapan tidak sah.",400);
   const feedback=bentukRule.bank[body.index];
   return reply({success:true,correct,...(correct?{successAudio:feedback.successAudio,afterRows:feedback.afterRows}:{})});
  }
  if(production){
   if(productionRecords?.length!==1){
    if(body.mode==="read")return reply({success:true,lesson_status:"not_started",prepared:false});
    return fail("Misi sedang disediakan.",409);
   }
  }
  if(isolatedQA){
   if(pupil.status!=="active"||!["lesson","read"].includes(body.mode))
    return fail("Akaun QA ini untuk semakan baca sahaja.",403);
   const rows=await publicQaStore!.LessonProgress.filter({student_id:auth.sub,lesson_id:lesson.id},undefined,2);
   if(body.mode==="read")return reply({success:true,lesson_status:rows.length===1?"in_progress":"not_started",prepared:rows.length===1,qa_read_only:true});
   if(rows.length!==1)return fail("Rekod kemajuan murid QA belum disediakan.",409);
  }
  if(isolatedFullQa){
   if(pupil.status!=="active")return fail("Akaun QA Tahun 1 tidak aktif.",403);
   const rows=await publicQaStore!.LessonProgress.filter({student_id:auth.sub,lesson_id:lesson.id},undefined,2);
   if(rows.length!==1)return fail("Rekod kemajuan murid QA belum disediakan.",409);
  }
  if(body.mode==="lesson"){
   const [version,rows]=await Promise.all([db.LessonVersion.get(versionId),db.LessonBlock.filter({lesson_version_id:versionId,status:"published"})]);
   if(version?.id!==versionId||!versionMatchesStudioScope(version,scope,"published",lesson.id)||!validateBentukBlocks(rows,version.id,"published"))return fail("Versi misi belum disahkan.",404);
   const {media,questions}=bentukManifest.approved;
   return reply({success:true,lesson_version_id:versionId,media,questions,...(isolatedQA?{qa_read_only:true}:{})});
  }
  const secret=Deno.env.get("CHILD_SESSION_SECRET");
  if((secret?.trim().length??0)<32)return fail("Sesi murid belum tersedia.",503);
  const proof=await studioCoreProofSigner(secret);
  const input={mode:body.mode,lesson_id:lesson.id,lesson_version_id:versionId,mission_key:BENTUK_KEY,
    index:body.index,choice:body.choice,answers:body.answers};
  const authority=bentukAssessmentAuthority(scope,versionId);
  // The pilot requires a record provisioned ahead of access by a single authorized
  // operator. Never create on the pupil path, even after an ambiguous or empty read.
  const prepareProgress=async()=>null;
  const result=await studioVerifiedProgressOperation(publicQaStore??db,auth.sub,input,proof,{...authority,prepareProgress});
  return reply(production&&body.mode==="read"&&result.status===200?{...result.body,prepared:true}:result.body,result.status);
 } catch {return fail("Misi atau kemajuan belum dapat disahkan.",503);}
});
