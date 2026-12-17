import {finishValidatedSubtopic,finishValidatedSubtopicBonus,withSubtopicPupilLock} from "./rewardB.mjs";
import {STUDIO_VERIFIED_COMPLETION} from "../../shared/studioVerifiedContracts.mjs";
import {exactId,lessonMatchesStudioScope,validateStudioPublishedBlocks,verifiedRule,verifiedScope,versionMatchesStudioScope} from "../../shared/studioVerifiedAuthority.mjs";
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
export async function studioCoreProofSigner(secret){
 if(typeof secret!=="string"||secret.trim().length<32)throw Error("Tandatangan kemajuan belum tersedia.");
 const encoder=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
 const message=args=>encoder.encode(JSON.stringify([STUDIO_VERIFIED_COMPLETION,...args]));
 return {
  async sign(args){
   const bytes=await crypto.subtle.sign("HMAC",key,message(args));
   return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("");
  },
  async verify(args,seal){
   if(typeof seal!=="string"||!/^[a-f0-9]{64}$/.test(seal))return false;
   return crypto.subtle.verify("HMAC",key,Uint8Array.from(seal.match(/../g),x=>parseInt(x,16)),message(args));
  },
 };
}
export async function studioVerifiedProgressOperation(db,studentId,input,proof,authority=null){
 if(!proof?.sign||!proof?.verify)return failure(503,"Kemajuan belum dapat disahkan.");
 return withSubtopicPupilLock("studio-operation:"+studentId,()=>runVerifiedStudio(db,studentId,input,proof,authority));
}
async function runVerifiedStudio(db,studentId,input,proof,authority){
 const {mode,lesson_version_id:versionId,lesson_id:lessonId,mission_key:key,answers,index,choice}=input;
 const scope=authority?authority.scope(key):verifiedScope(key), rule=authority?authority.rule(key):verifiedRule(key);
 if(!scope||!rule||!["check","complete","bonus","read"].includes(mode)||!exactId(versionId)||!exactId(lessonId))
  return failure(400,"Permintaan misi tidak sah.");
 const [pupil,version,lesson]=await Promise.all([db.User.get(studentId),db.LessonVersion.get(versionId),db.Lesson.get(lessonId)]);
 if(pupil?.id!==studentId||pupil.is_child_account!==true||normalize(pupil.app_role)!=="student"||
    pupil.account_locked||["inactive","disabled","suspended"].includes(normalize(pupil.status))||
    !["1","tahun 1","year 1","standard 1","darjah 1"].includes(normalize(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level)))
   return failure(403,"Gunakan profil murid Tahun 1 yang aktif.");
 if(lesson?.id!==lessonId||version?.id!==versionId||lesson.published_version_id!==versionId||lesson.content_status!=="published"||
 !lessonMatchesStudioScope(lesson,scope)||(authority&&!authority.validLesson(lesson))||!versionMatchesStudioScope(version,scope,"published",lessonId))
   return failure(404,"Versi misi ini tidak tersedia.");
 const blocks=await db.LessonBlock.filter({lesson_version_id:versionId,status:"published"});
 // The currently pinned old version keeps working during rollout. New publications
 // still require the latest trusted digest. Never accept an old ID after the pointer moves.
 const previousHash=rule.previousPublishedVersions?.[versionId];
 const pinnedRule=previousHash?{...rule,packageHash:previousHash}:rule;
 if(!(authority?await authority.validate(blocks):await validateStudioPublishedBlocks(blocks,scope,pinnedRule)))return failure(404,"Versi misi ini tidak tersedia.");
 const load=()=>db.LessonProgress.filter({student_id:studentId,lesson_id:lessonId},undefined,2);
 const validRows=rows=>Array.isArray(rows)&&rows.length<=1&&rows.every(row=>row.id&&row.student_id===studentId&&row.lesson_id===lessonId);
 const receiptScope=row=>[studentId,lessonId,scope.key,row?.id];
 const hasCoreReceipt=row=>row?.completion_status==="completed"&&row?.completion_reward_state==="settled"&&
  row?.journey_checkpoint_version===STUDIO_VERIFIED_COMPLETION&&proof.verify(receiptScope(row),row?.journey_checkpoint_json);
 if(mode==="read"){
  const rows=await load();
  if(!validRows(rows))return failure(409,"Rekod misi belum dapat disahkan.");
  const current=rows[0]?.completion_status;
  return success({lesson_status:await hasCoreReceipt(rows[0])?"completed":current==="in_progress"?"in_progress":"not_started"});
 }
 if(mode==="check"){
  if(!Number.isInteger(index)||index<0||index>=10)return failure(400,"Soalan misi tidak sah.");
  if(index>=5){
   const rows=await load();
   if(!validRows(rows)||!await hasCoreReceipt(rows[0]))return failure(409,"Selesaikan misi utama dahulu.");
  }
  const right=checkedStudioSelection(rule,index,choice);
  if(right===null)return failure(400,"Pilihan jawapan tidak sah.");
  if(!right)return success({correct:false});
  const row=rule.bank[index];
  return success({correct:true,feedback:row.feedback,...(authority?{successAudio:row.successAudio,afterRows:row.afterRows}:{} )});
 }
 if(!validStudioAnswers(rule,mode,answers))return failure(422,"Jawab kelima-lima soalan dengan betul dahulu.");
 if(mode==="bonus"){
  const rows=await load();
  if(!validRows(rows)||!await hasCoreReceipt(rows[0]))return failure(409,"Selesaikan misi utama dahulu.");
  const bonusTx=await db.CoinTransaction.filter({student_id:studentId,type:"earn",amount:5,reference_id:"subtopic-bonus:"+rows[0].id},undefined,2);
  if(bonusTx.length)return success({reward:{status:"already_claimed",coins:0,xp:0}});
  const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId,lessonId,title:scope.title,requireAtomicClaim:true});
  if(reward.status==="core_required")return failure(409,"Selesaikan misi utama dahulu.");
  return success({reward,celebration});
 }
 const prepared=await withSubtopicPupilLock(studentId,async()=>{
  const rows=await load();
  if(!validRows(rows))return false;
  if(rows[0]?.completion_status==="completed")return hasCoreReceipt(rows[0]);
  if(rows[0]&&(rows[0].completion_status!=="in_progress"||rows[0].completion_reward_state))return false;
  const row=rows[0]||(authority?.prepareProgress ? await authority.prepareProgress() :
    await db.LessonProgress.create({student_id:studentId,lesson_id:lessonId,sp_code:scope.sp,completion_status:"in_progress"}));
  if(!row?.id||row.student_id!==studentId||row.lesson_id!==lessonId)return false;
  if(row.completion_status==="completed")return hasCoreReceipt(row);
  if(row.completion_status!=="in_progress"||row.completion_reward_state)return false;
  if(row.journey_checkpoint_version===STUDIO_VERIFIED_COMPLETION&&await proof.verify(receiptScope(row),row.journey_checkpoint_json))return true;
  const seal=await proof.sign(receiptScope(row));
  const saved=await db.LessonProgress.update(row.id,{journey_checkpoint_version:STUDIO_VERIFIED_COMPLETION,journey_checkpoint_json:seal});
  return saved?.id===row.id&&saved.journey_checkpoint_version===STUDIO_VERIFIED_COMPLETION&&await proof.verify(receiptScope(saved),saved.journey_checkpoint_json);
 });
 if(!prepared)return failure(409,"Rekod misi belum dapat disahkan. Cuba lagi.");
 const result=await finishValidatedSubtopic({db,studentId,lessonId,sp:scope.sp,title:scope.title,requireAtomicClaim:true,confirmCompletion:true});
 const confirmed=await load();
 if(result.completed!==true||!validRows(confirmed)||confirmed[0]?.completion_status!=="completed")
  return failure(503,"Kemajuan belum disahkan. Cuba lagi.");
 if(!await hasCoreReceipt(confirmed[0]))return failure(503,"Rekod ganjaran belum dapat disahkan.");
 return success(result);
}
