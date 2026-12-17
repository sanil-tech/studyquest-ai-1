import manifest from "./bentuk3dReleaseManifest.mjs";
import {dataOf,STUDIO_BLOCK_TYPES,studioStable} from "./studioVerifiedContracts.mjs";
import {exactId} from "./studioVerifiedAuthority.mjs";
export const BENTUK_KEY="kenali-bentuk-3d", BENTUK_MARKER="bentuk-3d-reviewed-v1";
export const BENTUK_DISPLAY="Bentuk — Bentuk 3D", BENTUK_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const BENTUK_SP="7.1.1", BENTUK_ANCHOR_YEAR_TOPIC="6a67751abb108f8219842e86";
export const isBentukReleaseRecord=lesson=>lesson?.topic_name===BENTUK_DISPLAY||lesson?.source_textbook_version===BENTUK_MARKER;
export function bentukScopeFor(topic){
 if(!exactId(topic?.id)||topic.name!=="Bentuk"||topic.subject_id!==BENTUK_SUBJECT||topic.form_level!=="Tahun 1")return null;
 return {key:BENTUK_KEY,title:"Bentuk 3D",sp:BENTUK_SP,topic:"Bentuk",topicId:topic.id,displayName:BENTUK_DISPLAY,diagrams:"bentuk-v1"};
}
export const bentukRule=Object.freeze({bank:manifest.privateBank});
export const bentukManifest=manifest;
export function bentukExpectedBlocks(){
 const {media,questions}=manifest.approved;
 const p=[
  {release_source:manifest.approved.source,package_hash:manifest.packageHash,suku_journey:media},
  {i_can_statement:manifest.objective,sp_code:BENTUK_SP},
  {examples:media.explore},
  {problem_statement:media.explore[0].title},
  {instruction:media.practice[0].prompt},
  {questions},
  {flashcards:media.cards},
  {celebration_message:media.closing.text},
 ];
 return STUDIO_BLOCK_TYPES.map((type,i)=>({block_type:type,order_number:i+1,payload:p[i]}));
}
export function validateBentukBlocks(blocks,versionId,status){
 if(!exactId(versionId)||!["draft","published"].includes(status)||!Array.isArray(blocks)||blocks.length!==8)return false;
 return bentukExpectedBlocks().every(expected=>{
  const rows=blocks.filter(b=>b.block_type===expected.block_type);
  return rows.length===1&&rows[0].order_number===expected.order_number&&rows[0].lesson_version_id===versionId&&
    rows[0].status===status&&studioStable(dataOf(rows[0]))===studioStable(expected.payload);
 });
}
export const bentukAssessmentAuthority=(scope,versionId)=>({
 scope:key=>key===BENTUK_KEY?scope:null,rule:key=>key===BENTUK_KEY?bentukRule:null,
 // The previously published pointer never authorizes a different marker or snapshot.
 validLesson:lesson=>lesson?.source_textbook_version===BENTUK_MARKER,
 validate:rows=>validateBentukBlocks(rows,versionId,"published"),
});
