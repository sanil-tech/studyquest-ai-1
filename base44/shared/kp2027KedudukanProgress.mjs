import {KEDUDUKAN_LESSON,KEDUDUKAN_VERSION,KEDUDUKAN_NAME,KEDUDUKAN_SP,matchesKedudukanVersion,matchesKedudukanHook,matchesKedudukanBank,correctKedudukanAnswers} from "./kp2027KedudukanRelease.mjs";
import {finishValidatedSubtopic,finishValidatedSubtopicBonus,withSubtopicPupilLock} from "./subtopicCompletionReward.mjs";
const fail=(status,error)=>({status,body:{success:false,error}});
const ok=body=>({status:200,body:{success:true,...body}});
const norm=x=>String(x??"").trim().toLowerCase();
export async function kedudukanProgress(db,studentId,input){
 if(input?.lesson_version_id!==KEDUDUKAN_VERSION||!["read","complete","bonus"].includes(input.mode)||Object.keys(input).some(k=>!["lesson_version_id","child_session_token","mode","answers"].includes(k))||(input.mode==="read"&&input.answers!==undefined))return fail(400,"Permintaan misi tidak sah.");
 const [student,lesson,version]=await Promise.all([db.User.get(studentId),db.Lesson.get(KEDUDUKAN_LESSON),db.LessonVersion.get(KEDUDUKAN_VERSION)]);
 if(student?.id!==studentId||student.is_child_account!==true||norm(student.app_role)!=="student"||student.account_locked||["inactive","disabled","suspended"].includes(norm(student.status))||!["1","tahun 1"].includes(norm(student.school_year||student.year_level||student.form_level)))return fail(403,"Gunakan profil murid Tahun 1 yang aktif.");
 if(!matchesKedudukanVersion(lesson,version))return fail(404,"Versi misi tidak tersedia.");
 const [blocks,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:KEDUDUKAN_VERSION,status:"published"}),db.QuestionBank.filter({lesson_version_id:KEDUDUKAN_VERSION,status:"published"})]);
 const hooks=blocks.filter(b=>b.block_type==="STORY_HOOK");
 if(hooks.length!==1||!matchesKedudukanHook(hooks[0].payload)||!matchesKedudukanBank(bank))return fail(503,"Versi misi belum lengkap.");
 if(input.mode!=="read"&&!correctKedudukanAnswers(input.answers,input.mode))return fail(422,"Lengkapkan semua jawapan dengan betul dahulu.");
 // Independent is a client observation, not a verified mastery score. Do not write TP or claim mastery.
 return withSubtopicPupilLock("kedudukan-operation:"+studentId,async()=>{
  const load=()=>db.LessonProgress.filter({student_id:studentId,lesson_id:KEDUDUKAN_LESSON},undefined,2);
  let rows=await load();
  const unique=rs=>Array.isArray(rs)&&rs.length<=1&&rs.every(r=>r.id&&r.student_id===studentId&&r.lesson_id===KEDUDUKAN_LESSON);
  if(!unique(rows))return fail(409,"Rekod kemajuan perlu disemak.");
  if(input.mode==="read")return ok({completed:rows[0]?.completion_status==="completed",bonusClaimed:rows[0]?.bonus_reward_state==="settled"});
  if(input.mode==="bonus"){
   if(rows[0]?.completion_status!=="completed")return fail(409,"Selesaikan misi utama dahulu.");
   if(rows[0].completion_reward_state&&rows[0].completion_reward_state!=="settled")return fail(409,"Ganjaran utama belum disahkan.");
   const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId,lessonId:KEDUDUKAN_LESSON,title:KEDUDUKAN_NAME,requireAtomicClaim:true});
   return reward.status==="core_required"?fail(409,"Selesaikan misi utama dahulu."):ok({reward,celebration});
  }
  if(rows[0]?.completion_status!=="completed"){
   if(!rows.length){
    await db.LessonProgress.create({student_id:studentId,lesson_id:KEDUDUKAN_LESSON,sp_code:KEDUDUKAN_SP,completion_status:"in_progress"});
    rows=await load();
   }
   if(!unique(rows)||rows.length!==1||rows[0].completion_status!=="in_progress"||rows[0].completion_reward_state)return fail(409,"Rekod kemajuan belum dapat disahkan. Cuba lagi.");
  }
  const result=await finishValidatedSubtopic({db,studentId,lessonId:KEDUDUKAN_LESSON,sp:KEDUDUKAN_SP,title:KEDUDUKAN_NAME,requireAtomicClaim:true,confirmCompletion:true});
  return ok(result);
 });
}
