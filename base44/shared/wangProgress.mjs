import {finishValidatedSubtopic,finishValidatedSubtopicBonus,withSubtopicPupilLock} from "./subtopicCompletionReward.mjs";

export const WANG_TOPIC="6a67751abb108f8219842e85";
export const WANG_BANK=Object.freeze({"kenali-wang":{"title":"Kenali Wang","sp":"3.1.1","core":[0,1,1,2,1],"bonus":[1,1,1,1,1]},"nilai-wang":{"title":"Nilai Wang","sp":"3.1.2","core":[1,2,0,2,1],"bonus":[0,2,1,2,2]},"tukar-wang":{"title":"Tukar Wang","sp":"3.1.3","core":[0,1,0,1,0],"bonus":[0,1,1,0,0]},"dapat-dan-catat-wang":{"title":"Dapat Wang dan Catat Wang","sp":"3.2.1","core":[1,1,1,0,2],"bonus":[1,1,2,0,0]},"selesaikan":{"title":"Selesaikan","sp":"3.2.1","core":[0,2,1,0,2],"bonus":[0,2,1,1,0]}});
const REVISION="wang-tahun1-leda-1";
async function loadPinned(db){
 const lessons=await db.Lesson.filter({topic_id:WANG_TOPIC,source_textbook_version:REVISION,content_status:"published"},"topic_name",6);
 if(!Array.isArray(lessons)||lessons.length!==5)return null;
 const entries=await Promise.all(Object.entries(WANG_BANK).map(async ([id,key])=>{
  const rows=lessons.filter(l=>l.topic_name===key.title&&l.sp_code===key.sp&&l.published_version_id);
  if(rows.length!==1)return null;
  const lesson=rows[0], version=await readRecord(()=>db.LessonVersion.get(lesson.published_version_id));
  if(!version||version.lesson_id!==lesson.id||version.status!=="published"||version.sp_code!==key.sp||norm(version.year_level)!=="tahun 1"||version.quality_feedback!==REVISION)return null;
  return [id,{lessonId:lesson.id,versionId:version.id,title:key.title,sp:key.sp}];
 }));
 return entries.every(Boolean)?Object.fromEntries(entries):null;
}

const ok=(body={})=>({status:200,body:{success:true,...body}});
const bad=(status,error)=>({status,body:{success:false,error}});
const norm=value=>String(value??"").trim().toLowerCase().replace(/\s+/g," ");
export const activeWangPupil=user=>Boolean(user?.is_child_account===true&&
 norm(user.app_role)==="student"&&!user.account_locked&&!["inactive","suspended","disabled"].includes(norm(user.status))&&
 ["1","tahun 1","year 1","standard 1","darjah 1"].includes(norm(user.school_year||user.education_level||user.year_level||user.form_level)));
const stage=n=>Number.isInteger(n)&&n>=0&&n<5;
export const validWangAnswers=(mission,group,values)=>{
 const key=WANG_BANK[mission]?.[group];
 return Array.isArray(key)&&Array.isArray(values)&&values.length===5&&key.every((n,i)=>values[i]===n);
};
function checkCheckpoint(row,version){
 if(row?.journey_checkpoint_version!==version)return null;
 try {
  const data=JSON.parse(row.journey_checkpoint_json);
  return stage(data.stage)&&stage(data.furthest)&&data.stage<=data.furthest?{stage:data.stage,furthest:data.furthest}:null;
 } catch {return null;}
}
function itemSummary(row,version){
 return {completed:row?.completion_status==="completed",bonusClaimed:row?.bonus_reward_state==="settled",
  pendingReward:["processing","needs_review"].includes(row?.completion_reward_state)||["processing","needs_review"].includes(row?.bonus_reward_state),
  checkpoint:checkCheckpoint(row,version)};
}
const readRecord=async fn=>{
 for(const wait of [0,150,300]){
  if(wait)await new Promise(r=>setTimeout(r,wait));
  try {const result=await fn();if(result?.id)return result;} catch { /* retry transient reads only */ }
 }
 return null;
};
export async function wangProgressOperation(db,studentId,input){
 const student=await readRecord(()=>db.User.get(studentId));
 if(!activeWangPupil(student))return bad(403,"Misi ini untuk profil murid Tahun 1 yang aktif.");
 const catalog=await loadPinned(db);
 if(!catalog)return bad(404,"Bab Wang belum tersedia.");
 if(input.mode==="catalog"){
  const list=await db.LessonProgress.filter({student_id:studentId,lesson_id:{$in:Object.values(catalog).map(x=>x.lessonId)}}, "-updated_date", 18);
  if(!Array.isArray(list)||list.length>=18)return bad(503,"Rekod belum dapat dimuatkan. Cuba lagi.");
  const statuses={};
  for(const [mission,id] of Object.entries(catalog)){
   const rows=list.filter(x=>x.student_id===studentId&&x.lesson_id===id.lessonId);
   if(rows.length>1)return bad(409,"Rekod misi perlu disemak.");
   statuses[mission]=itemSummary(rows[0],id.versionId);
  }
  return ok({statuses});
 }
 const mission=input.mission;
 if(typeof mission!=="string"||!Object.hasOwn(catalog,mission))return bad(404,"Misi tidak tersedia.");
 const pinned=catalog[mission];
 const [lesson,version]=await Promise.all([readRecord(()=>db.Lesson.get(pinned.lessonId)),readRecord(()=>db.LessonVersion.get(pinned.versionId))]);
 if(!lesson||!version)return bad(503,"Misi belum dapat dimuatkan. Cuba lagi.");
 if(lesson.id!==pinned.lessonId||version.id!==pinned.versionId||lesson.topic_id!==WANG_TOPIC||lesson.topic_name!==pinned.title||
   lesson.sp_code!==pinned.sp||version.sp_code!==pinned.sp||norm(version.year_level)!=="tahun 1"||
   version.lesson_id!==lesson.id||version.status!=="published"||lesson.content_status!=="published"||lesson.published_version_id!==version.id)
  return bad(404,"Misi belum tersedia.");
 const load=()=>db.LessonProgress.filter({student_id:studentId,lesson_id:lesson.id});
 if(input.mode==="save")return withSubtopicPupilLock(studentId,async()=>{
  if(!stage(input.stage))return bad(422,"Hentian tidak sah.");
  const rows=await load(); if(!Array.isArray(rows)||rows.length>1)return bad(409,"Rekod misi perlu disemak.");
  const current=rows[0], known=checkCheckpoint(current,version.id);
  if(current?.completion_status==="completed")return ok({status:itemSummary(current,version.id)});
  if(input.stage>(known?.furthest??0)+1)return bad(409,"Selesaikan hentian sebelumnya dahulu.");
  const checkpoint={stage:input.stage,furthest:Math.max(known?.furthest??0,input.stage)};
  const patch={journey_checkpoint_version:version.id,journey_checkpoint_json:JSON.stringify(checkpoint)};
  const saved=current?await db.LessonProgress.update(current.id,patch):await db.LessonProgress.create({student_id:studentId,lesson_id:lesson.id,sp_code:pinned.sp,completion_status:"in_progress",...patch});
  if(!saved?.id)return bad(503,"Kemajuan belum disimpan.");
  return ok({status:itemSummary({...current,...saved,...patch},version.id)});
 });
 if(!["complete","bonus"].includes(input.mode))return bad(400,"Permintaan tidak sah.");
 const group=input.mode==="bonus"?"bonus":"core";
 if(!validWangAnswers(mission,group,input.answers))return bad(422,"Jawab kelima-lima soalan dengan betul dahulu.");
 const rows=await load();
 if(!Array.isArray(rows)||rows.length>1)return bad(409,"Rekod misi perlu disemak.");
 const current=rows[0];
 if(group==="bonus"){
  if(current?.completion_status!=="completed")return bad(409,"Selesaikan misi utama dahulu.");
  const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId,lessonId:lesson.id,title:lesson.topic_name,requireAtomicClaim:true});
  return ok({reward,celebration});
 }
 if(current?.completion_status!=="completed"&&current?.completion_reward_state==="processing")return bad(409,"Ganjaran sedang disahkan. Cuba semak semula.");
 if(current?.completion_status!=="completed"&&checkCheckpoint(current,version.id)?.furthest!==4)return bad(409,"Selesaikan semua hentian dahulu.");
 return ok(await finishValidatedSubtopic({db,studentId,lessonId:lesson.id,sp:pinned.sp,title:lesson.topic_name,requireAtomicClaim:true}));
}

