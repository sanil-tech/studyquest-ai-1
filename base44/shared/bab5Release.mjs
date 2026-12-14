import {publicMissionAudioUrl} from "./numberMissionSuccess.mjs";

export const BAB5_RELEASE_TOPIC="6a67751abb108f8219842e86";
const APP="6a3f271e41dc4ee0d0d5abdf";
export const CALENDAR_COMPLETION="hari-minggu-bulan-verified-v1";
export const SOLVE_TIME_COMPLETION="selesaikan-masa-verified-v1";
export const BAB5_RELEASE_READY="qa-verified-v1";
const calendar=Object.freeze({kind:"hari-minggu-bulan",sp:"5.1.3",title:"Kenali Hari, Minggu dan Bulan",stop:4,scope:CALENDAR_COMPLETION,endpoint:"completeCalendarPractice",
 questionDigest:"02ed0500efdf987d342c7592cf60419d1940fc1dff4cbaa8c862141e3dd9aa61",scriptDigest:"db62f17f486f9bb82916d6d8272c42050cff5768206a788e523f3e64c6ed85a7",slots:141,presentationDigest:"667ca63cbe0acebfcf6a03d0b4ce954c60270f8e2c9293e6776bdaef1087e83c"});
const solve=Object.freeze({kind:"selesaikan-masa",sp:"5.3.1",title:"Selesaikan",stop:5,scope:SOLVE_TIME_COMPLETION,endpoint:"completeSolveTimePractice",
 questionDigest:"01b58f2dc9d3878b0a3dd9185962ef991a8153f6bf9ef4a85a98dcb30e4b445b",scriptDigest:"7dcc7f8aa82c3eb5186ab2b4c6151a7886b4961b0fc84f9d215f85fe8f1077d4",slots:108});
const profiles=[calendar,solve];
export const bab5ReleaseForKind=kind=>profiles.find(p=>p.kind===kind);
export const bab5ReleaseForScope=scope=>profiles.find(p=>p.scope===scope);
export const bab5ReleaseForStop=stop=>profiles.find(p=>p.stop===stop);
export const bab5ReleaseForLesson=lesson=>profiles.find(p=>lesson?.topic_name==="Masa dan Waktu — "+p.title);
const BLOCKS=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
const sorted=x=>Array.isArray(x)?x.map(sorted):x!==null&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
async function digest(x){
 const data=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(sorted(x))));
 return Array.from(new Uint8Array(data),byte=>byte.toString(16).padStart(2,"0")).join("");
}
export async function approvedBab5Questions(profile,questions){
 if(!profile||!Array.isArray(questions)||questions.length!==10||questions.some(q=>!q||typeof q!=="object"))return false;
 const projection=questions.map(({round,stem,options,correct_index,visual,retry,explanation})=>({round,stem,options,correct_index,visual,retry,explanation}));
 return await digest(projection)===profile.questionDigest;
}
export async function approvedBab5Media(profile,media){
 if(!profile||media?.kind!==profile.kind||media.format!=="studio-suku-v1"||media.completionMode!==profile.scope||media.releaseState!==BAB5_RELEASE_READY)return false;
 const {scripts,clips}=media;
 if(!scripts||!clips||Object.keys(scripts).length!==profile.slots||Object.keys(clips).length!==profile.slots)return false;
 if(!Object.keys(scripts).every(key=>typeof scripts[key]==="string"&&scripts[key]&&publicMissionAudioUrl(clips[key],APP)))return false;
 if(profile.presentationDigest){
  const p=media.calendarPresentation;
  if(!p||p.scenes?.length!==3||!p.deck||Object.keys(p.deck).length!==13)return false;
  if(![...p.scenes,...Object.values(p.deck)].every(r=>publicMissionAudioUrl(r?.url,APP)))return false;
  if(await digest(p)!==profile.presentationDigest)return false;
 }
 return await digest(scripts)===profile.scriptDigest;
}
export async function bab5PublishProblems(profile,{lesson,version,blocks,bank}){
 const problems=[];
 if(!profile||lesson?.topic_id!==BAB5_RELEASE_TOPIC||lesson?.topic_name!=="Masa dan Waktu — "+profile.title||
    lesson?.subject_name!=="Matematik"||lesson?.sp_code!==profile.sp||version?.sp_code!==profile.sp||
    version?.year_level!=="Tahun 1"||!version?.id||!lesson?.id||version.lesson_id!==lesson.id||version.status!=="draft") problems.push("Identiti misi, pelajaran dan versi draf tidak sepadan.");
 const row=(type)=>blocks?.find(b=>b.block_type===type)?.payload;
 if(!Array.isArray(blocks)||blocks.length!==BLOCKS.length||BLOCKS.some(t=>blocks.filter(b=>b.block_type===t).length!==1)||
   blocks.some(b=>b.lesson_version_id!==version?.id||b.status!=="draft"))problems.push("Lapan blok versi draf mesti sepadan.");
 const questions=row("KNOWLEDGE_CHECK")?.questions;
 if(!await approvedBab5Questions(profile,questions)||!Array.isArray(bank)||bank.length!==10||
    bank.some(b=>b.lesson_version_id!==version?.id||b.lesson_id!==lesson?.id||b.status!=="draft")||
    !questions.every(q=>bank.filter(b=>b.question===q.stem&&b.correct_answer===String.fromCharCode(65+q.correct_index)&&b.options_json===JSON.stringify(q.options)).length===1))
   problems.push("Bank sepuluh soalan mesti sepadan dengan draf yang disemak.");
 if(!await approvedBab5Media(profile,row("STORY_HOOK")?.suku_journey))problems.push("Lengkapkan semua klip Suku yang sepadan dengan skrip misi.");
 return problems;
}
