import {BENTUK_SP,bentukReleaseEnvironment,bentukScopeFor,validateBentukBlocks,isBentukReleaseRecord} from "./bentuk3dReleaseAuthority.mjs";
import {exactId,lessonMatchesStudioScope,versionMatchesStudioScope} from "./studioVerifiedAuthority.mjs";

export function eligibleBentukProductionPupil(p){
 const norm=v=>String(v??"").trim().toLowerCase();
 return exactId(p?.id)&&p.is_child_account===true&&norm(p.app_role)==="student"&&norm(p.status)==="active"&&
   (p.account_locked===false||p.account_locked==null)&&
   ["tahun 1","1","year 1","standard 1","darjah 1"].includes(norm(p.school_year||p.education_level||p.year_level||p.form_level));
}
const closed=(reason,extra={})=>({ready:false,reason,...extra});
const one=(rows,id)=>Array.isArray(rows)&&rows.length===1&&rows[0]?.id===id;
export async function inspectBentukProductionReadiness(db,pin){
 try{
  const env=await bentukReleaseEnvironment(db);
  if(env?.mode!=="production")return closed("not_production");
  const users=new Map();
  // Ascending stable ID and bounded reads: never "ready" on a capped/partial or
  // duplicate roster. Operator must rerun just before publisher changes state.
  const pageSize=40;
  let cursor=null,exhausted=false;
  for(let p=0;p<25;p++){
   const where={app_role:"student",is_child_account:true,...(cursor?{id:{$gt:cursor}}:{})};
   const page=await db.User.filter(where,"id",pageSize);
   if(!Array.isArray(page)||page.length>pageSize)return closed("roster_unverified");
   for(const row of page){
    if(!exactId(row?.id)||users.has(row.id)||(cursor&&row.id<=cursor))return closed("roster_unverified");
    cursor=row.id;users.set(row.id,row);
   }
   if(page.length<pageSize){exhausted=true;break;}
  }
  if(!exhausted)return closed("roster_unverified");
  const cohort=[...users.values()].filter(eligibleBentukProductionPupil);
  const eligible=cohort.length;
  if(!eligible)return closed("no_eligible_pupils",{eligible});
  if(![pin?.topicId,pin?.lessonId,pin?.versionId].every(exactId))return closed("production_pin_missing",{eligible});
  const [topic,lesson,version]=await Promise.all([db.Topic.get(pin.topicId),db.Lesson.get(pin.lessonId),db.LessonVersion.get(pin.versionId)]);
  const scope=bentukScopeFor(topic,env);
  const draft=version?.status==="draft",published=version?.status==="published";
  if(!scope||topic.id!==pin.topicId||lesson?.id!==pin.lessonId||version?.id!==pin.versionId||!isBentukReleaseRecord(lesson)||
   !lessonMatchesStudioScope(lesson,scope)||!(draft||published)||!versionMatchesStudioScope(version,scope,version.status,pin.lessonId)||
   (draft&&(lesson.content_status!=="draft"||lesson.published_version_id))||
   (published&&(lesson.content_status!=="published"||lesson.published_version_id!==pin.versionId)))
   return closed("production_pin_mismatch",{eligible});
  const [blocks,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:pin.versionId,status:version.status},undefined,12),
   db.QuestionBank.filter({lesson_version_id:pin.versionId},undefined,1)]);
  if(!Array.isArray(bank)||bank.length||!validateBentukBlocks(blocks,pin.versionId,version.status))
    return closed("approved_snapshot_unverified",{eligible});
  let prepared=0,missing=0,invalid=0;
  for(const pupil of cohort){
   const rows=await db.LessonProgress.filter({student_id:pupil.id,lesson_id:pin.lessonId},undefined,2);
   if(Array.isArray(rows)&&rows.length===0){missing++;continue;}
   const row=rows?.[0];
   // Existing completions are not "fresh". They need individual receipt review;
   // never reset them or double-award to turn a red check green.
   if(!exactId(row?.id)||!one(rows,row.id)||row.student_id!==pupil.id||row.lesson_id!==pin.lessonId||row.sp_code!==BENTUK_SP||
    row.completion_status!=="in_progress"||row.completion_reward_state||row.bonus_reward_state||
    row.journey_checkpoint_version||row.journey_checkpoint_json){invalid++;continue;}
   prepared++;
  }
  const counts={eligible,prepared,missing,invalid};
  // Data readiness alone does not authorize changing the publisher or the live map.
  return {ready:prepared===eligible,reason:prepared===eligible?"data_ready":"pupil_rows_not_ready",...counts};
 }catch{return closed("read_failed");}
}
