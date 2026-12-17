import {exactId, lessonMatchesStudioScope, versionMatchesStudioScope} from "./studioVerifiedAuthority.mjs";
import {BENTUK_MARKER,BENTUK_SP,BENTUK_TEST_PUPIL,bentukReleaseEnvironment,bentukReleaseOpen,bentukScopeFor} from "./bentuk3dReleaseAuthority.mjs";

const pending=()=>({status:"pending_review"});
// Existing synthetic account for the isolated branch-only admin fixture.
export const BENTUK_ATOMIC_QA_PUPIL="6b1a33b9f2b0ef04d316906d";
const normalized=x=>String(x??"").trim().toLowerCase();
const validInput=x=>x?.mode==="test"&&[x.studentId,x.topicId,x.lessonId,x.versionId].every(exactId);
export const bentukProgressRoomId=x=>validInput(x)?"bentuk-first:"+x.mode+":"+x.lessonId+":"+x.studentId:null;

// This queue only serializes calls inside one platform Actor instance. Different backend
// workers must address the same durable room. The persistent intent fences uncertain writes
// across wakes/crashes and is never expired or cleared automatically.
export function serialBentukProvisioner(storage){
 let queued=Promise.resolve();
 const provision=async (x,db)=>{
  if(!validInput(x)||![BENTUK_TEST_PUPIL,BENTUK_ATOMIC_QA_PUPIL].includes(x.studentId))return {status:"denied"};
  const env=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(env)||env.mode!==x.mode)return {status:"denied"};
  const [pupil,topic,lesson,version]=await Promise.all([db.User.get(x.studentId),db.Topic.get(x.topicId),
   db.Lesson.get(x.lessonId),db.LessonVersion.get(x.versionId)]);
  const scope=bentukScopeFor(topic,env);
  if(pupil?.id!==x.studentId||pupil.is_child_account!==true||normalized(pupil.app_role)!=="student"||
    pupil.account_locked||["inactive","disabled","suspended"].includes(normalized(pupil.status))||
    !["tahun 1","1","year 1","standard 1","darjah 1"].includes(normalized(pupil.school_year||pupil.education_level||pupil.year_level||pupil.form_level))||
    !scope||topic.id!==x.topicId||lesson?.id!==x.lessonId||lesson?.source_textbook_version!==BENTUK_MARKER||
    lesson?.content_status!=="published"||lesson?.published_version_id!==x.versionId||version?.id!==x.versionId||
    !lessonMatchesStudioScope(lesson,scope)||!versionMatchesStudioScope(version,scope,"published",x.lessonId))return {status:"denied"};
  const key=bentukProgressRoomId(x);
  const stored=await storage.get("first-create-v1");
  if(stored&&stored.key!==key)return pending();
  const read=()=>db.LessonProgress.filter({student_id:x.studentId,lesson_id:x.lessonId},undefined,2);
  const one=rs=>Array.isArray(rs)&&rs.length===1&&exactId(rs[0]?.id)&&rs[0].student_id===x.studentId&&rs[0].lesson_id===x.lessonId?rs[0].id:null;
  const rows=await read(), existing=one(rows);
  if(existing)return {status:"ready",rowId:existing};
  if(!Array.isArray(rows)||rows.length!==0||stored)return pending();
  await storage.put("first-create-v1",{key});
  // A call can time out after the database committed. A retry may read back that exact
  // row, but must not attempt another create when a durable intent is present.
  await db.LessonProgress.create({student_id:x.studentId,lesson_id:x.lessonId,sp_code:BENTUK_SP,completion_status:"in_progress"});
  const rowId=one(await read());
  return rowId?{status:"ready",rowId}:pending();
 };
 return (x,db)=>{
  const task=queued.then(()=>provision(x,db)).catch(pending);
  queued=task.then(()=>{});
  return task;
 };
}
