import manifest from "./reviewedAddSubManifest.mjs";
export const ADD_SUB_TOPIC="6a67751abb108f8219842e84";
export const ADD_SUB_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const ADD_SUB_REV="add-sub-2026-12-11-leda-sync-1";
export const ADD_SUB_RELEASE_ORDER=Object.keys(manifest);
export const addSubTitle=(mission)=>manifest[mission]?"Tambah dan Tolak (Asas) — "+manifest[mission].title:"";
export function reviewedAddSubMission(lesson) {
  if(!lesson||lesson.topic_id!==ADD_SUB_TOPIC||lesson.subject_name!=="Matematik")return null;
  return ADD_SUB_RELEASE_ORDER.find(id=>addSubTitle(id)===lesson.topic_name&&lesson.sp_code===manifest[id].sp)||null;
}
export function verifiedAddSubMarker(lesson,payload){
  const mission=reviewedAddSubMission(lesson);
  return mission&&payload?.add_sub_revision===ADD_SUB_REV&&payload?.add_sub_mission===mission?mission:null;
}
export function validAddSubAnswers(mission,group,values,partial=false){
  const model=manifest[mission], from=group==="bonus"?5:0;
  if(!model||!Array.isArray(values)||values.length>5||(!partial&&values.length!==5))return false;
  return values.every((a,i)=>typeof a==="string"&&a===model.answers[from+i]);
}
export function readAddSubCheckpoint(mission,row,versionId){
  if(row?.journey_checkpoint_version!==versionId)return null;
  try {return validateAddSubCheckpoint(mission,JSON.parse(row.journey_checkpoint_json));}catch{return null;}
}
export function validateAddSubCheckpoint(mission,s){
  const m=manifest[mission];
  if(!s||!m||![0,1,2,3,4].includes(s.stage)||![0,1,2,3,4].includes(s.furthest)||s.stage>s.furthest||
    !Number.isInteger(s.index)||s.index<0||typeof s.bonus!=="boolean"||typeof s.flipped!=="boolean")return null;
  const max=[0,m.worked-1,0,m.cards-1,4][s.stage];
  if(s.index>max||(!s.bonus&&s.stage!==4&&s.answers?.length)||s.bonus&&s.stage!==4||s.flipped&&s.stage!==3||
    !validAddSubAnswers(mission,s.bonus?"bonus":"core",s.answers,true)||(s.stage===4&&s.answers.length!==s.index))return null;
  return {stage:s.stage,furthest:s.furthest,index:s.index,bonus:s.bonus,flipped:s.flipped,answers:s.answers};
}
export function addSubLiveCatalog(lessons){
  return lessons.filter(l=>reviewedAddSubMission(l)&&l.content_status==="published"&&l.published_version_id)
    .sort((a,b)=>ADD_SUB_RELEASE_ORDER.indexOf(reviewedAddSubMission(a))-ADD_SUB_RELEASE_ORDER.indexOf(reviewedAddSubMission(b)));
}
