import {finishValidatedSubtopic,finishValidatedSubtopicBonus,withSubtopicPupilLock} from "./subtopicCompletionReward.mjs";
import {exactId,lessonMatchesStudioScope,validateStudioPublishedBlocks,verifiedRule,verifiedScope,versionMatchesStudioScope} from "./studioVerifiedAuthority.mjs";
const normalize=value=>String(value??"").trim().toLowerCase();
const failure=(status,error)=>({status,body:{success:false,error}});
const success=body=>({status:200,body:{success:true,...body}});
export function checkedStudioSelection(rule,index,choice){
 const row=rule?.bank?.[index];
 return row&&Number.isInteger(choice)&&choice>=0&&choice<row.count ? choice===row.answer : null;
}
export function validStudioAnswers(rule,mode,answers){
 if(!Array.isArray(answers)||answers.length!==5||!["complete","bonus"].includes(mode))return false;
 return answers.every((choice,i)=>checkedStudioSelection(rule,i+(mode==="bonus"?5:0),choice)===true);
}
export async function studioVerifiedProgressOperation(db,studentId,input){
 const {mode,lesson_version_id:versionId,lesson_id:lessonId,mission_key:key,answers,index,choice}=input;
 const scope=verifiedScope(key), rule=verifiedRule(key);
 if(!scope||!rule||!["check","complete","bonus","read"].includes(mode)||!exactId(versionId)||!exactId(lessonId))
  return failure(400,"Permintaan misi tidak sah.");
 const [pupil,version,lesson]=await Promise.all([db.User.get(studentId),db.LessonVersion.get(versionId),db.Lesson.get(lessonId)]);
 if(pupil?.id!==studentId||pupil.is_child_account!==true||normalize(pupil.app_role)!=="student"||
    pupil.account_locked||["inactive","disabled","suspended"].includes(normalize(pupil.status))||
    !["1","tahun 1","year 1","standard 1","darjah 1"].includes(normalize(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level)))
   return failure(403,"Gunakan profil murid Tahun 1 yang aktif.");
 if(lesson?.id!==lessonId||version?.id!==versionId||lesson.published_version_id!==versionId||lesson.content_status!=="published"||
 !lessonMatchesStudioScope(lesson,scope)||!versionMatchesStudioScope(version,scope,"published",lessonId))
   return failure(404,"Versi misi ini tidak tersedia.");
 const blocks=await db.LessonBlock.filter({lesson_version_id:versionId,status:"published"});
 if(!await validateStudioPublishedBlocks(blocks,scope,rule))return failure(404,"Versi misi ini tidak tersedia.");
 const load=()=>db.LessonProgress.filter({student_id:studentId,lesson_id:lessonId},undefined,2);
 const validRows=rows=>Array.isArray(rows)&&rows.length<=1&&rows.every(row=>row.id&&row.student_id===studentId&&row.lesson_id===lessonId);
 if(mode==="read"){
  const rows=await load();
  if(!validRows(rows))return failure(409,"Rekod misi belum dapat disahkan.");
  const current=rows[0]?.completion_status;
  return success({lesson_status:["completed","in_progress"].includes(current)?current:"not_started"});
 }
 if(mode==="check"){
  if(!Number.isInteger(index)||index<0||index>=10)return failure(400,"Soalan misi tidak sah.");
  if(index>=5){
   const rows=await load();
   if(!validRows(rows)||rows[0]?.completion_status!=="completed")return failure(409,"Selesaikan misi utama dahulu.");
  }
  const right=checkedStudioSelection(rule,index,choice);
  if(right===null)return failure(400,"Pilihan jawapan tidak sah.");
  return success(right?{correct:true,feedback:rule.bank[index].feedback}:{correct:false});
 }
 if(!validStudioAnswers(rule,mode,answers))return failure(422,"Jawab kelima-lima soalan dengan betul dahulu.");
 if(mode==="bonus"){
  const rows=await load();
  if(!validRows(rows)||rows[0]?.completion_status!=="completed")return failure(409,"Selesaikan misi utama dahulu.");
  const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId,lessonId,title:scope.title,requireAtomicClaim:true});
  if(reward.status==="core_required")return failure(409,"Selesaikan misi utama dahulu.");
  return success({reward,celebration});
 }
 const prepared=await withSubtopicPupilLock(studentId,async()=>{
  const rows=await load();
  if(!validRows(rows))return false;
  if(rows[0]?.completion_status==="completed")return true;
  if(rows[0])return rows[0].completion_status==="in_progress"&&!rows[0].completion_reward_state;
  const created=await db.LessonProgress.create({student_id:studentId,lesson_id:lessonId,sp_code:scope.sp,completion_status:"in_progress"});
  return created?.id&&created.student_id===studentId&&created.lesson_id===lessonId;
 });
 if(!prepared)return failure(409,"Rekod misi belum dapat disahkan. Cuba lagi.");
 const result=await finishValidatedSubtopic({db,studentId,lessonId,sp:scope.sp,title:scope.title,requireAtomicClaim:true,confirmCompletion:true});
 const confirmed=await load();
 if(result.completed!==true||!validRows(confirmed)||confirmed[0]?.completion_status!=="completed")
  return failure(503,"Kemajuan belum disahkan. Cuba lagi.");
 return success(result);
}
