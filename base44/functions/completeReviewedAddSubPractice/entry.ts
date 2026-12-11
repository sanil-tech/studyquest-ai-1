import {addSubCatalogStatuses} from "../../shared/addSubProgressCatalog.mjs";
import {ADD_SUB_PUBLISHED_IDS} from "../../shared/reviewedAddSubPublishedIds.mjs";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { verifyChildSessionToken } from "../../shared/authGuard.ts";
import { reviewedAddSubMission, validAddSubAnswers, readAddSubCheckpoint, validateAddSubCheckpoint } from "../../shared/reviewedAddSubRelease.mjs";
import { finishValidatedSubtopic, finishValidatedSubtopicBonus, withSubtopicPupilLock } from "../../shared/subtopicCompletionReward.mjs";

const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const normalize=(s:unknown)=>String(s??"").trim().toLowerCase();
const identifier=(v:unknown)=>typeof v==="string"&&/^[a-z0-9_-]{1,80}$/i.test(v);
Deno.serve(async request=>{
 if(request.method!=="POST")return response({success:false},405);
 const raw=await request.text();
 if(raw.length>5500)return response({success:false},413);
 let input:any;
 try{input=JSON.parse(raw);}catch{return response({success:false},400);}
 if(!input||(!identifier(input.lesson_version_id)&&input.mode!=="catalog")||!["catalog","read","checkpoint","complete","bonus"].includes(input.mode)||
  typeof input.child_session_token!=="string"||input.child_session_token.length>1024)return response({success:false,error:"Permintaan tidak sah."},400);
 if((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length??0)<32)return response({success:false,error:"Sesi murid belum tersedia."},503);
 const session=await verifyChildSessionToken(input.child_session_token);
 if(!session||session.role!=="student"||!identifier(session.sub))return response({success:false,error:"Masuk semula sebagai murid."},401);
 try{
  const db=createClientFromRequest(request).asServiceRole.entities;
  const critical=async (read:()=>Promise<any>)=>{
    for(const wait of [0,200,450]){
      if(wait)await new Promise(r=>setTimeout(r,wait));
      try{const row=await read();if(row?.id)return row;}catch{/* Retry a transient read only. */}
    }
    return null;
  };
  const activeYearOne=(user:any)=>user&&normalize(user.app_role)==="student"&&user.is_child_account===true&&
    ["1","tahun 1"].includes(normalize(user.school_year||user.year_level||user.form_level))&&
    !user.account_locked&&!["inactive","suspended","disabled"].includes(normalize(user.status));
  if(input.mode==="catalog"){
    if(!activeYearOne(await critical(()=>db.User.get(session.sub))))return response({success:false},403);
    const rows=await db.LessonProgress.filter({student_id:session.sub,lesson_id:{$in:Object.keys(ADD_SUB_PUBLISHED_IDS)}},"-updated_date",60);
    if(!Array.isArray(rows)||rows.length>=60)return response({success:false},503);
    return response({success:true,statuses:addSubCatalogStatuses(ADD_SUB_PUBLISHED_IDS,rows,session.sub)});
  }
  const pinned=Object.entries(ADD_SUB_PUBLISHED_IDS).find(([,v])=>v.versionId===input.lesson_version_id);
  if(!pinned)return response({success:false,error:"Versi pelajaran tidak tersedia."},404);
  const [lessonId,identity]=pinned;
  const [user,version,lesson]=await Promise.all([
    critical(()=>db.User.get(session.sub)),critical(()=>db.LessonVersion.get(identity.versionId)),critical(()=>db.Lesson.get(lessonId)),
  ]);
  if(!activeYearOne(user))return response({success:false},403);
  if(!version||!lesson)return response({success:false,error:"Pengembaraan belum dapat dimuatkan. Cuba lagi."},503);
  const mission=reviewedAddSubMission(lesson);
  if(version.status!=="published"||normalize(version.year_level)!=="tahun 1"||
   lesson.content_status!=="published"||lesson.published_version_id!==identity.versionId||version.lesson_id!==lessonId||
   version.sp_code!==lesson.sp_code||mission!==identity.mission)return response({success:false,error:"Subtopik belum tersedia."},404);
  const find=()=>db.LessonProgress.filter({student_id:session.sub,lesson_id:lesson.id});
  if(input.mode==="read"){
   const rows=await find();
   const existing=rows.find((x:any)=>x.completion_status==="completed")||rows[0];
   return response({success:true,completed:existing?.completion_status==="completed",bonusClaimed:existing?.bonus_reward_state==="settled",
     checkpoint:readAddSubCheckpoint(mission,existing,version.id)});
  }
  if(input.mode==="checkpoint"){
    const state=validateAddSubCheckpoint(mission,input.state);
    if(!state)return response({success:false,error:"Tunggu hingga hentian ini selesai."},422);
    return await withSubtopicPupilLock(session.sub,async()=>{
      const rows=await find();
      if(rows.length>1)return response({success:false,error:"Rekod perlu disemak."},409);
      const current=rows[0];
      const known=readAddSubCheckpoint(mission,current,version.id);
      if(state.furthest>(known?.furthest??0)+1||state.bonus&&current?.completion_status!=="completed")return response({success:false,error:"Selesaikan hentian sebelumnya dahulu."},409);
      const patch={journey_checkpoint_version:version.id,journey_checkpoint_json:JSON.stringify({...state,furthest:Math.max(known?.furthest??0,state.furthest)})};
      const saved=current?await db.LessonProgress.update(current.id,patch):await db.LessonProgress.create({student_id:session.sub,lesson_id:lesson.id,sp_code:lesson.sp_code,completion_status:"in_progress",...patch});
      if(!saved?.id)return response({success:false,error:"Kemajuan belum disimpan."},503);
      return response({success:true});
    });
  }
  const group=input.mode==="bonus"?"bonus":"core";
  if(!validAddSubAnswers(mission,group,input.answers))return response({success:false,error:"Jawab lima soalan dengan betul dahulu."},422);
  const original=(await find())[0];
  if(group==="bonus"){
    if(original?.completion_status!=="completed")return response({success:false,error:"Selesaikan misi utama dahulu."},409);
    const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId:session.sub,lessonId:lesson.id,title:lesson.topic_name});
    return response({success:reward.status!=="core_required",reward,celebration});
  }
  if(original?.completion_status!=="completed"&&readAddSubCheckpoint(mission,original,version.id)?.furthest!==4)return response({success:false,error:"Selesaikan semua hentian dahulu."},409);
  return response(await finishValidatedSubtopic({db,studentId:session.sub,lessonId:lesson.id,sp:lesson.sp_code,title:lesson.topic_name}));
 }catch{
  return response({success:false,error:"Kemajuan belum disimpan. Cuba lagi."},503);
 }
});
