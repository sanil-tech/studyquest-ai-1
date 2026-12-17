import manifest from "./bentuk3dReleaseManifest.mjs";
import {dataOf,STUDIO_BLOCK_TYPES,studioStable} from "./studioVerifiedContracts.mjs";
import {exactId} from "./studioVerifiedAuthority.mjs";
export const BENTUK_KEY="kenali-bentuk-3d", BENTUK_MARKER="bentuk-3d-reviewed-v1";
export const BENTUK_DISPLAY="Bentuk — Bentuk 3D", BENTUK_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const BENTUK_SP="7.1.1", BENTUK_ANCHOR_YEAR_TOPIC="6a67751abb108f8219842e86";
export const isBentukReleaseRecord=lesson=>lesson?.topic_name===BENTUK_DISPLAY||lesson?.source_textbook_version===BENTUK_MARKER;
// Observed in Base44 Test Data via a read-only admin call. The runtime resolves the
// actual database anchors itself; neither client headers nor body choose the environment.
const TEST_ANCHOR="6b1e0226738336d3a97a6083", TEST_SUBJECT="6b151e90593edb261e84dc83";
export const BENTUK_TEST_PUPIL="6b1a31d3238548efccc56988";
// Production cannot be activated until draft storage and all learner reads are isolated.
// Do not use a caller/environment flag as a substitute for that storage guarantee.
export const bentukReleaseOpen = environment => environment?.mode === "test" &&
 environment.anchor?.id === TEST_ANCHOR && environment.anchor?.subject_id === TEST_SUBJECT;
export async function bentukReleaseEnvironment(db){
 const anchor=async id=>{
  const rows=await db.Topic.filter({id},undefined,2);
  if(!Array.isArray(rows)||rows.length>1||rows.some(x=>x?.id!==id))throw Error("Ambiguous environment anchor.");
  return rows[0]??null;
 };
 const [prod,test]=await Promise.all([anchor(BENTUK_ANCHOR_YEAR_TOPIC),anchor(TEST_ANCHOR)]);
 const normal=(x,id,sid)=>x?.id===id&&x.subject_id===sid&&x.name==="Masa dan Waktu"&&x.form_level==="Tahun 1";
 if(prod&&!test&&normal(prod,BENTUK_ANCHOR_YEAR_TOPIC,BENTUK_SUBJECT))return {mode:"production",anchor:prod};
 if(test&&!prod&&normal(test,TEST_ANCHOR,TEST_SUBJECT))return {mode:"test",anchor:test};
 return null;
}
export function bentukScopeFor(topic,environment){
 const subject=environment?.mode==="test"?TEST_SUBJECT:BENTUK_SUBJECT;
 if(!exactId(topic?.id)||topic.name!=="Bentuk"||topic.subject_id!==subject||topic.form_level!=="Tahun 1")return null;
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
