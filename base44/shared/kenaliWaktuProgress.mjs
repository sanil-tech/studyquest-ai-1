import {finishValidatedSubtopic,finishValidatedSubtopicBonus,withSubtopicPupilLock} from "./subtopicCompletionReward.mjs";
import {CALENDAR_COMPLETION,SOLVE_TIME_COMPLETION,bab5ReleaseForScope,approvedBab5Media,approvedBab5Questions,matchesBab5Package} from "./bab5Release.mjs";
export const KENALI_WAKTU_COMPLETION="kenali-waktu-verified-v1";
export const KENALI_JAM_COMPLETION="kenali-jam-verified-v1";
export const SEBUT_WAKTU_COMPLETION="sebut-tulis-waktu-verified-v1";
const TOPIC="6a67751abb108f8219842e86";
const SCOPE=Object.freeze({
 [KENALI_WAKTU_COMPLETION]:Object.freeze({sp:"5.1.1",title:"Kenali Waktu"}),
 [KENALI_JAM_COMPLETION]:Object.freeze({sp:"5.2.2",title:"Kenali Jam dan Masa"}),
 [SEBUT_WAKTU_COMPLETION]:Object.freeze({sp:"5.2.3",title:"Sebut dan Tulis Waktu"}),
 [CALENDAR_COMPLETION]:bab5ReleaseForScope(CALENDAR_COMPLETION),
 [SOLVE_TIME_COMPLETION]:bab5ReleaseForScope(SOLVE_TIME_COMPLETION),
});
const normalize=value=>String(value??"").trim().toLowerCase();
const failure=(status,error)=>({status,body:{success:false,error}});
const success=body=>({status:200,body:{success:true,...body}});

export function validKenaliWaktuAnswers(questions,mode,answers){
 if(!["complete","bonus"].includes(mode)||!Array.isArray(questions)||questions.length!==10||
    !Array.isArray(answers)||answers.length!==5)return false;
 const group=questions.filter(q=>q.round===(mode==="bonus"?"practice":"core"));
 return group.length===5&&group.every((q,i)=>Number.isInteger(q.correct_index)&&Array.isArray(q.options)&&
  q.correct_index>=0&&q.correct_index<q.options.length&&answers[i]===q.correct_index);
}

export function kenaliWaktuProgressOperation(db,studentId,input){
 return verifiedTimeProgressOperation(db,studentId,input,KENALI_WAKTU_COMPLETION);
}
export function kenaliJamProgressOperation(db,studentId,input){
 return verifiedTimeProgressOperation(db,studentId,input,KENALI_JAM_COMPLETION);
}
export function sebutWaktuProgressOperation(db,studentId,input){
 return verifiedTimeProgressOperation(db,studentId,input,SEBUT_WAKTU_COMPLETION);
}
export const calendarProgressOperation=(db,studentId,input)=>verifiedTimeProgressOperation(db,studentId,input,CALENDAR_COMPLETION);
export const solveTimeProgressOperation=(db,studentId,input)=>verifiedTimeProgressOperation(db,studentId,input,SOLVE_TIME_COMPLETION);
async function verifiedTimeProgressOperation(db,studentId,input,scope){
 const {sp:SP,title:TITLE}=SCOPE[scope];
 const {mode,lesson_version_id:versionId,answers}=input;
 if(!["complete","bonus","read"].includes(mode)||typeof versionId!=="string"||!/^[a-z0-9_-]{1,80}$/i.test(versionId))return failure(400,"Permintaan misi tidak sah.");
 const pupil=await db.User.get(studentId);
 if(pupil?.id!==studentId||pupil.is_child_account!==true||normalize(pupil.app_role)!=="student"||
    pupil.account_locked||["inactive","disabled","suspended"].includes(normalize(pupil.status))||
    !["1","tahun 1","year 1","standard 1","darjah 1"].includes(normalize(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level)))
   return failure(403,"Gunakan profil murid Tahun 1 yang aktif.");
 const version=await db.LessonVersion.get(versionId);
 if(version?.id!==versionId||version.status!=="published"||version.sp_code!==SP||normalize(version.year_level)!=="tahun 1"||!version.lesson_id)
   return failure(404,"Versi misi ini tidak tersedia.");
 const [lesson,blocks]=await Promise.all([
  db.Lesson.get(version.lesson_id),db.LessonBlock.filter({lesson_version_id:versionId,status:"published"})
 ]);
 if(lesson?.id!==version.lesson_id||lesson.published_version_id!==versionId||lesson.content_status!=="published"||
    lesson.topic_id!==TOPIC||lesson.topic_name!=="Masa dan Waktu — "+TITLE||lesson.sp_code!==SP||
    blocks.filter(b=>b.block_type==="STORY_HOOK").length!==1||
    blocks.filter(b=>b.block_type==="KNOWLEDGE_CHECK").length!==1||
    blocks.find(b=>b.block_type==="STORY_HOOK")?.payload?.suku_journey?.completionMode!==scope)
   return failure(404,"Versi misi ini tidak tersedia.");
 const profile=bab5ReleaseForScope(scope);
 const questions=blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK")?.payload?.questions;
 if(profile&&(lesson.subject_name!=="Matematik"||!await matchesBab5Package(profile,blocks,versionId,"published")||
    blocks.some(b=>b.lesson_version_id!==versionId||b.status!=="published")||
    !await approvedBab5Questions(profile,questions)||
    !await approvedBab5Media(profile,blocks.find(b=>b.block_type==="STORY_HOOK")?.payload?.suku_journey)))
  return failure(404,"Versi misi ini tidak tersedia.");
 const lessonId=lesson.id;
 const load=()=>db.LessonProgress.filter({student_id:studentId,lesson_id:lessonId},undefined,2);
 const validRows=rows=>Array.isArray(rows)&&rows.length<=1&&rows.every(row=>row.id&&row.student_id===studentId&&row.lesson_id===lessonId);
 if(mode==="read"){
  const rows=await load();
  if(!validRows(rows))return failure(409,"Rekod misi belum dapat disahkan.");
  const current=rows[0]?.completion_status;
  return success({lesson_status:["completed","in_progress"].includes(current)?current:"not_started"});
 }
 if(!validKenaliWaktuAnswers(questions,mode,answers))
   return failure(422,"Jawab kelima-lima soalan dengan betul dahulu.");

 if(mode==="bonus"){
  const rows=await load();
  if(!validRows(rows)||rows[0]?.completion_status!=="completed")return failure(409,"Selesaikan misi utama dahulu.");
  const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId,lessonId,title:TITLE,requireAtomicClaim:true});
  if(reward.status==="core_required")return failure(409,"Selesaikan misi utama dahulu.");
  return success({reward,celebration});
 }
 const prepared=await withSubtopicPupilLock(studentId,async()=>{
  const rows=await load();
  if(!validRows(rows))return false;
  if(rows[0]?.completion_status==="completed")return true;
  if(rows[0])return rows[0].completion_status==="in_progress"&&!rows[0].completion_reward_state;
  const created=await db.LessonProgress.create({student_id:studentId,lesson_id:lessonId,sp_code:SP,completion_status:"in_progress"});
  return created?.id&&created.student_id===studentId&&created.lesson_id===lessonId;
 });
 if(!prepared)return failure(409,"Rekod misi belum dapat disahkan. Cuba lagi.");
 const result=await finishValidatedSubtopic({db,studentId,lessonId,sp:SP,title:TITLE,requireAtomicClaim:true,confirmCompletion:true});
 const confirmed=await load();
 if(result.completed!==true||!validRows(confirmed)||confirmed[0]?.completion_status!=="completed")
  return failure(503,"Kemajuan belum disahkan. Cuba lagi.");
 return success(result);
}
