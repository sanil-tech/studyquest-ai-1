import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {validateStudioDraftBody,validateStudioPublishedBlocks,verifiedRule} from "../../shared/studioVerifiedAuthority.mjs";
import {STUDIO_VERIFIED_COMPLETION,dataOf} from "../../shared/studioVerifiedContracts.mjs";
const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-StudyQuest-Revision":STUDIO_VERIFIED_COMPLETION}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({success:false},405);
 try{
  const base44=createClientFromRequest(req);
  const {user,errorResponse}=await requireRole(base44,["admin"]);
  if(errorResponse)return errorResponse;
  const raw=await req.text();
  if(raw.length>240000)return reply({success:false},413);
  const body=JSON.parse(raw);
  const scope=await validateStudioDraftBody(body);
  if(!scope||!user?.id)return reply({success:false,error:"Identiti, skrip, audio atau pakej semakan tidak sepadan."},422);
  const db=base44.asServiceRole.entities;
  const anchor=await db.Topic.get(scope.topicId);
  if(anchor?.id!==scope.topicId||anchor.form_level!=="Tahun 1"||anchor.subject_id!=="6a3f275441dc4ee0d0d5abe9")
   return reply({success:false,error:"Pelabuhan bab tidak sepadan."},422);
  const matches=await db.Lesson.filter({topic_id:scope.topicId,topic_name:scope.displayName},undefined,3);
  if(!Array.isArray(matches)||matches.length>1||matches[0]&&(matches[0].sp_code!==scope.sp||matches[0].subject_name!=="Matematik"||
   matches[0].published_version_id&&matches[0].source_textbook_version!==STUDIO_VERIFIED_COMPLETION))
   return reply({success:false,error:"Rekod misi lama belum dapat disahkan."},409);
  const lesson=matches[0]||await db.Lesson.create({topic_id:scope.topicId,topic_name:scope.displayName,sp_code:scope.sp,
   subject_name:"Matematik",content_status:"draft",version:1,generated_by:user.id,source_textbook_version:STUDIO_VERIFIED_COMPLETION});
  if(!lesson?.id)return reply({success:false,error:"Identiti misi tidak dapat disimpan."},503);
  const versions=await db.LessonVersion.filter({lesson_id:lesson.id},"-version_number",5);
  if(!Array.isArray(versions))return reply({success:false,error:"Versi misi belum tersedia."},503);
  const newest=versions[0];
  if(newest?.status==="draft"){
   const blocks=await db.LessonBlock.filter({lesson_version_id:newest.id,status:"draft"});
   const media=dataOf(blocks.find((x:any)=>x.block_type==="STORY_HOOK"))?.suku_journey;
   const exact=Object.entries(body.studio_release_assets||{}).every(([k,asset]:[string,any])=>media?.clips?.[k]===asset.url);
   if(exact&&await validateStudioPublishedBlocks(blocks,scope,verifiedRule(scope.key)))
    return reply({success:true,reused:true,lesson_id:lesson.id,lesson_version_id:newest.id},200);
   return reply({success:false,error:"Draf terkini tidak sepadan. Jangan timpa; semak rekod draf dahulu."},409);
  }
  const version=await db.LessonVersion.create({lesson_id:lesson.id,version_number:(Number(newest?.version_number)||0)+1,
   status:"draft",review_status:"draft",curriculum_type:"KSSR_SEMAKAN",education_stage:"PRIMARY",year_level:"Tahun 1",
   sk_code:scope.sp.split(".").slice(0,2).join("."),sp_code:scope.sp,quality_score:98,preview_status:"NOT_VIEWED",created_by:user.id});
  if(!version?.id)return reply({success:false,error:"Versi draf belum disimpan."},503);
  const phases=["INDUCTION","CONCEPT","CONCEPT","WORKED_EXAMPLE","CONCEPT","PBD_ASSESSMENT","REFLECTION","REFLECTION"];
  for(const [i,b] of body.package.blocks.entries()){
   await db.LessonBlock.create({lesson_version_id:version.id,sp_code:scope.sp,block_type:b.block_type,
    title:b.title,order_number:i+1,payload:dataOf(b),pedagogical_phase:phases[i],cognitive_level:"understand",status:"draft"});
  }
  const stored=await db.LessonBlock.filter({lesson_version_id:version.id,status:"draft"});
  if(!await validateStudioPublishedBlocks(stored,scope,verifiedRule(scope.key)))
   return reply({success:false,error:"Salinan draf belum dapat disahkan."},503);
  return reply({success:true,lesson_id:lesson.id,lesson_version_id:version.id},200);
 }catch{
  return reply({success:false,error:"Draf belum dapat disahkan. Semak rekod sebelum cuba lagi."},503);
 }
});
// Verified Studio: stage and settle only the exact checked release.
