import {BENTUK_SP} from "./bentuk3dReleaseAuthority.mjs";
import {exactId} from "./studioVerifiedAuthority.mjs";

const rewardStates=new Set(["processing","settled","needs_review"]);
const statusStates=new Set(["in_progress","completed"]);
const allowedPatch=new Set(["completion_status","completion_reward_state","bonus_reward_state","journey_checkpoint_version","journey_checkpoint_json","completed_at"]);
const same=(x,id)=>x?.id===id;
const denied=()=>{throw Error("Bentuk progress scope unavailable.");};
export function bentukProgressIdentity({studentId,lessonId,versionId}){
 if(![studentId,lessonId,versionId].every(exactId))return null;
 return {student_id:studentId,lesson_id:lessonId,lesson_version_id:versionId,sp_code:BENTUK_SP};
}
const hasIdentity=(row,identity)=>exactId(row?.id)&&Object.entries(identity).every(([k,v])=>row[k]===v)&&statusStates.has(row.completion_status);
export function isolateBentukProgress(db,scope){
 const identity=bentukProgressIdentity(scope);
 if(!identity||!db?.BentukVerifiedProgress)return denied();
 const privateRows=db.BentukVerifiedProgress;
 const load=async()=>{
  // Do not filter by version: a stale, malformed or duplicate record must
  // stop this pupil until reconciled, not masquerade as a missing record.
  const hits=await privateRows.filter({student_id:identity.student_id,lesson_id:identity.lesson_id},undefined,2);
  if(!Array.isArray(hits)||hits.length>1||hits.some(row=>!hasIdentity(row,identity)))return denied();
  return hits;
 };
 const current=async id=>{
  const rows=await load();
  return rows.length===1&&same(rows[0],id)?rows[0]:denied();
 };
 const validatePatch=patch=>{
  if(!patch||Object.getPrototypeOf(patch)!==Object.prototype||!Object.keys(patch).length||
   Object.keys(patch).some(k=>!allowedPatch.has(k))||
   ("completion_status" in patch&&!statusStates.has(patch.completion_status))||
   ["completion_reward_state","bonus_reward_state"].some(k=>k in patch&&!rewardStates.has(patch[k])))return denied();
 };
 const progress={
  async filter(query,sort,limit){
   if(query?.student_id!==identity.student_id)return denied();
   const keys=Object.keys(query).sort().join(",");
   if(keys==="lesson_id,student_id"&&query.lesson_id===identity.lesson_id)return load();
   if(keys==="completion_status,student_id"&&query.completion_status==="completed"&&limit===1){
    const rows=await load();
    if(rows[0]?.completion_status==="completed")return rows;
    // Historical read only, solely to preserve the existing first-mission badge.
    const old=await db.LessonProgress.filter(
      {student_id:identity.student_id,completion_status:"completed"},sort,1,
    );
    if(!Array.isArray(old))return denied();
    return old.filter(x=>x.lesson_id!==identity.lesson_id);
   }
   return denied();
  },
  create:denied,
  get:current,
  async update(id,patch){
   validatePatch(patch);await current(id);
   const saved=await privateRows.update(id,patch);
   return hasIdentity(saved,identity)&&same(saved,id)?saved:denied();
  },
  async updateMany(query,patch){
   const {id,student_id,lesson_id,completion_status,...rest}=query??{};
   const key=Object.keys(rest)[0];
   const validPair=(key==="completion_reward_state"&&completion_status==="in_progress")||
                    (key==="bonus_reward_state"&&completion_status==="completed");
   if(student_id!==identity.student_id||lesson_id!==identity.lesson_id||!exactId(id)||!validPair||
    Object.keys(rest).length!==1||rest[key]!==null||Object.keys(patch??{}).join()!=="$set"||
    Object.keys(patch.$set??{}).join()!==key||patch.$set[key]!=="processing")return denied();
   await current(id);
   return privateRows.updateMany({...identity,id,completion_status,[key]:null},patch);
  },
 };
 return {User:db.User,LessonVersion:db.LessonVersion,Lesson:db.Lesson,LessonBlock:db.LessonBlock,Wallet:db.Wallet,
  Progress:db.Progress,CoinTransaction:db.CoinTransaction,LessonProgress:progress};
}

// Admin queue only. The caller must confirm environment, exact release and
// pupil eligibility first. The queue owns a durable once-only intent by scope;
// an uncertain intent is reconciled by observation, never cleared on timeout.
export async function prepareBentukFromQueue(db,scope,journal){
 const identity=bentukProgressIdentity(scope);
 if(!identity||typeof journal?.claimOnce!=="function")return {state:"blocked"};
 const key=[identity.student_id,identity.lesson_id].join(":");
 const read=async()=>await isolateBentukProgress(db,scope).LessonProgress.filter(
  {student_id:identity.student_id,lesson_id:identity.lesson_id});
 try{
  const before=await read();
  if(before.length===1)return {state:"ready",rowId:before[0].id};
  if(await journal.claimOnce(key,identity.lesson_version_id)!==true)return {state:"pending_review"};
  const built=await db.BentukVerifiedProgress.create({...identity,completion_status:"in_progress"});
  const after=await read();
  return after.length===1&&same(after[0],built?.id)?{state:"ready",rowId:after[0].id}:{state:"pending_review"};
 }catch{return {state:"pending_review"};}
}
