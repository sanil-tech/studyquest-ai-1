import {publicMissionAudioUrl} from "./numberMissionSuccess.mjs";
import {STUDIO_BLOCK_TYPES as BLOCKS,studioDigest} from "./studioVerifiedContracts.mjs";

export const BAB5_RELEASE_TOPIC="6a67751abb108f8219842e86";
const APP="6a3f271e41dc4ee0d0d5abdf";
export const CALENDAR_COMPLETION="hari-minggu-bulan-verified-v1";
export const SOLVE_TIME_COMPLETION="selesaikan-masa-verified-v1";
export const BAB5_MEDIA_COMPLETE="media-complete-v1";
const calendar=Object.freeze({kind:"hari-minggu-bulan",sp:"5.1.3",title:"Kenali Hari, Minggu dan Bulan",stop:4,scope:CALENDAR_COMPLETION,endpoint:"completeCalendarPractice",
 questionDigest:"02ed0500efdf987d342c7592cf60419d1940fc1dff4cbaa8c862141e3dd9aa61",scriptDigest:"db62f17f486f9bb82916d6d8272c42050cff5768206a788e523f3e64c6ed85a7",slots:141,packageDigest:"edd062f1914617ad7ac24376fbf6b667a0ef44eb630d8add2e0fe9901c33becc",clipDigest:"cc1582c35f8c616fe87d6c6d918dbd44a28a0f9ba1e289661491382f72185b98",presentationDigest:"667ca63cbe0acebfcf6a03d0b4ce954c60270f8e2c9293e6776bdaef1087e83c"});
const solve=Object.freeze({kind:"selesaikan-masa",sp:"5.3.1",title:"Selesaikan",stop:5,scope:SOLVE_TIME_COMPLETION,endpoint:"completeSolveTimePractice",
 questionDigest:"01b58f2dc9d3878b0a3dd9185962ef991a8153f6bf9ef4a85a98dcb30e4b445b",scriptDigest:"7dcc7f8aa82c3eb5186ab2b4c6151a7886b4961b0fc84f9d215f85fe8f1077d4",slots:108,packageDigest:"536b57c88d15e461f57988439fcd10aec42bc028090989a6b8c957bb037b206c",clipDigest:"f74989fa255f1097197c61ef2964d8ce15e0490ff15d5d4d4a7fccbb9d641c76"});
const profiles=[calendar,solve];
export const bab5ReleaseForKind=kind=>profiles.find(p=>p.kind===kind);
export const bab5ReleaseForScope=scope=>profiles.find(p=>p.scope===scope);
export const bab5ReleaseForStop=stop=>profiles.find(p=>p.stop===stop);
const canonicalName=name=>String(name??"").normalize("NFC").trim().toLowerCase();
export const bab5ReleaseForName=name=>profiles.find(p=>canonicalName(name)===canonicalName("Masa dan Waktu — "+p.title));
export const bab5ReleaseForLesson=lesson=>bab5ReleaseForName(lesson?.topic_name);
const isRecord=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);

export async function approvedBab5Questions(profile,questions){
 if(!profile||!Array.isArray(questions)||questions.length!==10||questions.some(q=>!isRecord(q)))return false;
 const projection=questions.map(({round,stem,options,correct_index,visual,retry,explanation})=>({round,stem,options,correct_index,visual,retry,explanation}));
 return await studioDigest(projection)===profile.questionDigest;
}

export async function approvedBab5Media(profile,media){
 if(!profile||media?.kind!==profile.kind||media.format!=="studio-suku-v1"||media.completionMode!==profile.scope||media.releaseState!==BAB5_MEDIA_COMPLETE)return false;
 const {scripts,clips}=media;
 if(!isRecord(scripts)||!isRecord(clips)||Object.keys(scripts).length!==profile.slots||Object.keys(clips).length!==profile.slots)return false;
 if(!Object.keys(scripts).every(key=>typeof scripts[key]==="string"&&scripts[key]&&publicMissionAudioUrl(clips[key],APP)))return false;
 if(profile.presentationDigest){
  const p=media.calendarPresentation;
  if(!p||p.scenes?.length!==3||!isRecord(p.deck)||Object.keys(p.deck).length!==13)return false;
  if(![...p.scenes,...Object.values(p.deck)].every(r=>publicMissionAudioUrl(r?.url,APP)))return false;
  if(await studioDigest(p)!==profile.presentationDigest)return false;
 }
 return await studioDigest(scripts)===profile.scriptDigest && await studioDigest(clips)===profile.clipDigest;
}

// Hash instructional payload, title and order, not DB IDs, timestamps or lifecycle status.
// The release authority comes from the server-side review list, not this completeness hash.
export async function matchesBab5Package(profile,blocks,versionId,status){
 if(!profile||!versionId||!Array.isArray(blocks)||blocks.length!==BLOCKS.length)return false;
 const packet=BLOCKS.map((type,i)=>{
  const rows=blocks.filter(b=>b?.block_type===type);
  const b=rows[0];
  if(rows.length!==1||b.lesson_version_id!==versionId||b.status!==status||
     b.order_number!==i+1||!isRecord(b.payload)||!Object.keys(b.payload).length)return null;
  return [type,b.title,b.order_number,b.payload];
 });
 return packet.every(Boolean)&&await studioDigest(packet)===profile.packageDigest;
}

export function isBab5PublishedVersion(profile,lesson,version){
 return !!(profile&&lesson?.id&&version?.id&&lesson.topic_id===BAB5_RELEASE_TOPIC&&
  lesson.topic_name==="Masa dan Waktu — "+profile.title&&lesson.subject_name==="Matematik"&&lesson.sp_code===profile.sp&&
  lesson.content_status==="published"&&lesson.published_version_id===version.id&&version.lesson_id===lesson.id&&
  version.status==="published"&&version.year_level==="Tahun 1"&&version.sp_code===profile.sp);
}

export async function bab5PublishProblems(profile,{lesson,version,blocks,bank}){
 const problems=[];
 if(!profile||lesson?.topic_id!==BAB5_RELEASE_TOPIC||lesson?.topic_name!=="Masa dan Waktu — "+profile.title||
    lesson?.subject_name!=="Matematik"||lesson?.sp_code!==profile.sp||version?.sp_code!==profile.sp||
    version?.year_level!=="Tahun 1"||!version?.id||!lesson?.id||version.lesson_id!==lesson.id||version.status!=="draft") problems.push("Identiti misi, pelajaran dan versi draf tidak sepadan.");
 const row=type=>(Array.isArray(blocks)?blocks:[]).find(b=>b?.block_type===type)?.payload;
 if(!await matchesBab5Package(profile,blocks,version?.id,"draft"))problems.push("Lapan blok mesti sepadan dengan manifest kandungan versi ini.");
 const questions=row("KNOWLEDGE_CHECK")?.questions;
 if(!await approvedBab5Questions(profile,questions)||!Array.isArray(bank)||bank.length!==10||
    bank.some(b=>!b||b.lesson_version_id!==version?.id||b.lesson_id!==lesson?.id||b.status!=="draft")||
    !questions.every(q=>bank.filter(b=>b.question===q.stem&&b.correct_answer===String.fromCharCode(65+q.correct_index)&&
       b.options_json===JSON.stringify(q.options)&&b.explanation===q.explanation).length===1))
   problems.push("Bank sepuluh soalan mesti sepadan dengan draf yang disemak.");
 if(!await approvedBab5Media(profile,row("STORY_HOOK")?.suku_journey))problems.push("Klip Suku mesti sepadan dengan slot dan skrip dalam manifest.");
 return problems;
}
