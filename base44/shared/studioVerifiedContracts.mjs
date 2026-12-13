export const STUDIO_VERIFIED_FORMAT="studio-suku-verified-v1";
export const STUDIO_VERIFIED_COMPLETION="studio-reviewed-verified-v1";
export const STUDIO_VERIFIED_APP_ID="6a3f271e41dc4ee0d0d5abdf";
export const STUDIO_SUKATAN_TOPIC="6a67751abb108f8219842e87";
export const STUDIO_SUKATAN_NAME="Panjang, Jisim dan Isi Padu Cecair";
export const STUDIO_BLOCK_TYPES=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
export const sukatanTitles=[
 ["kenali-panjang","Kenali Panjang Objek","6.1.1"],["ukur-panjang","Ukur dan Banding Panjang Objek","6.1.2"],
 ["kenali-jisim","Kenali Jisim Objek","6.1.1"],["ukur-jisim","Timbang dan Banding Jisim Objek","6.1.2"],
 ["kenali-cecair","Kenali Isi Padu Cecair","6.1.1"],["sukat-cecair","Sukat dan Banding Isi Padu Cecair","6.1.2"],
 ["selesaikan-sukatan","Selesaikan","6.2.1"]
];
export const SUKATAN_SCOPE=Object.freeze(Object.fromEntries(sukatanTitles.map(([key,title,sp])=>[key,Object.freeze({
 key,title,sp,topic:STUDIO_SUKATAN_NAME,topicId:STUDIO_SUKATAN_TOPIC,diagrams:"sukatan-v1",displayName:STUDIO_SUKATAN_NAME+" — "+title
})])));
export function publishedSukatanMission(lesson){
 if(lesson?.topic_id!==STUDIO_SUKATAN_TOPIC||!lesson.id||lesson.content_status!=="published"||
  !lesson.published_version_id||lesson.source_textbook_version!==STUDIO_VERIFIED_COMPLETION)return null;
 return Object.values(SUKATAN_SCOPE).find(scope=>lesson.topic_name===scope.displayName&&lesson.sp_code===scope.sp)??null;
}
export function verifiedSukatanBlocks(rows,versionId,mission){
 if(!mission)return null;
 const blocks=(Array.isArray(rows)?rows:[]).filter(row=>row?.status==="published"&&row.lesson_version_id===versionId)
  .map(row=>{
   let payload=row.payload;
   if(typeof payload==="string")try{payload=JSON.parse(payload);}catch{payload=null;}
   return {id:row.id,block_type:row.block_type,order_number:row.order_number,title:row.title,payload};
  });
 if(studioMedia({blocks})?.kind!==mission.key||!isStudioVerifiedPackage({blocks})||
  !blocks.every(block=>block.payload&&typeof block.payload==="object"&&!Array.isArray(block.payload)))return null;
 return blocks.sort((a,b)=>a.order_number-b.order_number);
}
const isRecord=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
export const dataOf=b=>b?.payload??b?.content;
const needs=["opening","closing","bonus-intro","bonus-done"];
export function studioMedia(lesson) {
 return dataOf(lesson?.blocks?.find(b=>b.block_type==="STORY_HOOK"))?.suku_journey;
}
export function studioAudioUrl(url,appId=STUDIO_VERIFIED_APP_ID){
 if(typeof url!=="string")return false;
 const prefix="https://media.base44.com/files/public/"+appId+"/";
 const file=url.startsWith(prefix)?url.slice(prefix.length):"";
 return /^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(?:wav|mp3|ogg)$/i.test(file)||/^[0-9a-f]{32}_speech_[0-9a-f]{8}\.audio$/i.test(file);
}
export function studioClipsFromAssets(scripts,assets,appId=STUDIO_VERIFIED_APP_ID){
 if(!isRecord(scripts)||!isRecord(assets)||!needs.every(k=>Object.hasOwn(scripts,k)))return null;
 const keys=Object.keys(scripts);
 if(keys.length!==Object.keys(assets).length||!keys.every(k=>typeof scripts[k]==="string"&&scripts[k].trim()&&
  assets[k]?.text===scripts[k]&&studioAudioUrl(assets[k]?.url,appId)))return null;
 return Object.fromEntries(keys.map(k=>[k,assets[k].url]));
}
function pupilVisual(spec){
 if(!isRecord(spec))return spec??null;
 const {description,caption,remaining,correct_index,...renderOnly}=spec;
 return renderOnly;
}
export function publicStudioQuestions(questions){
 return questions.map(q=>({round:q.round,stem:q.stem,options:q.options,retry:q.retry,visual:pupilVisual(q.visual),tp_level:q.tp_level}));
}
export function verifiedStudioProjection(blocks,key,clips){
 const scope=SUKATAN_SCOPE[key];
 if(!scope||!isRecord(clips)||blocks.length!==8)return null;
 return blocks.map(b=>{
  const content=dataOf(b);
  if(b.block_type==="STORY_HOOK"){
   const m=content.suku_journey;
   const liveMedia={format:STUDIO_VERIFIED_FORMAT,completionMode:STUDIO_VERIFIED_COMPLETION,kind:scope.key,diagrams:scope.diagrams,
    opening:m.opening,closing:m.closing,reference:m.reference,spCodes:m.spCodes,explore:m.explore,practice:m.practice,cards:m.cards,clips};
   return {...b,content:{...content,suku_journey:liveMedia}};
  }
  if(b.block_type==="KNOWLEDGE_CHECK")return {...b,content:{...content,questions:publicStudioQuestions(content.questions)}};
  return {...b,content};
 });
}
export function isStudioVerifiedPackage(lesson){
 const m=studioMedia(lesson),scope=SUKATAN_SCOPE[m?.kind];
 if(m?.format!==STUDIO_VERIFIED_FORMAT||m?.completionMode!==STUDIO_VERIFIED_COMPLETION||
  !scope||scope.diagrams!==m.diagrams||m.scripts||!needs.every(k=>studioAudioUrl(m.clips?.[k])))return false;
 const rows=dataOf(lesson?.blocks?.find(b=>b.block_type==="KNOWLEDGE_CHECK"))?.questions;
 return STUDIO_BLOCK_TYPES.every(type=>lesson.blocks.filter(x=>x.block_type===type).length===1)
  &&lesson.blocks.length===8&&Array.isArray(rows)&&rows.length===10&&rows.every((q,i)=>
   q.round===(i<5?"core":"practice")&&Array.isArray(q.options)&&q.options.length>=2&&q.stem&&
   !Object.hasOwn(q,"correct_index")&&!Object.hasOwn(q,"explanation"));
}
export function studioStable(value){
 if(Array.isArray(value))return "["+value.map(studioStable).join(",")+"]";
 if(isRecord(value))return "{"+Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>JSON.stringify(k)+":"+studioStable(value[k])).join(",")+"}";
 return JSON.stringify(value);
}
export async function studioDigest(value){
 const arr=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(studioStable(value)));
 return Array.from(new Uint8Array(arr),x=>x.toString(16).padStart(2,"0")).join("");
}
export function studioReleaseEvidence(blocks){
 const normalized=STUDIO_BLOCK_TYPES.map(type=>{
  const content=dataOf(blocks.find(b=>b.block_type===type));
  if(type!=="STORY_HOOK")return [type,content];
  const {clips,...rest}=content?.suku_journey||{};
  const {tts_script,subject,grade,topic,...story}=content||{};
  return [type,{...story,suku_journey:rest}];
 });
 return normalized;
}
