import {NUMBER_RELEASE,NUMBER_TEST_TOPIC,REVIEWED_NUMBER_REVISION,readReviewedNumberRelease} from "../../base44/shared/reviewedNumberRelease.mjs";

export async function stageReviewedNumber(base44,candidate,onProgress=()=>{}){
 if(candidate?.format!=="studyquest-number-audio-candidate-v1"||candidate.audioReferencesComplete!==true)throw Error("Pautan semakan belum lengkap.");
 const items=candidate.topics.filter(t=>Object.hasOwn(NUMBER_RELEASE,t.mission));
 if(items.length!==10||new Set(items.map(x=>x.mission)).size!==10)throw Error("Pakej mesti mengandungi sepuluh misi.");
 const appId=candidate.appId;
 const planned=items.map(({mission,reviewedAudio})=>{
   const [name,sp]=NUMBER_RELEASE[mission],title="Nombor hingga 100 — "+name;
   const payload={number_release_revision:REVIEWED_NUMBER_REVISION,mission,suku_audio:reviewedAudio};
   if(!readReviewedNumberRelease(payload,{title,sp,appId}))throw Error("Klip tidak sepadan: "+name);
   return {name,title,sp,payload,mission};
 });
 const db=base44.entities;
 const topic=await db.Topic.get(NUMBER_TEST_TOPIC).catch(()=>null);
 if(topic?.id!==NUMBER_TEST_TOPIC||topic.name!=="Nombor hingga 100"||topic.form_level!=="Tahun 1")throw Error("Gunakan Test Data Tahun 1 sahaja.");
 const results=[];
 for(const item of planned){
   const {title,name,sp,payload,mission}=item;
   const found=await db.Lesson.filter({topic_id:topic.id,topic_name:title});
   if(found.length>1||found.some(x=>x.published_version_id||x.content_status!=="draft"||x.sp_code!==sp))throw Error("Rekod sedia ada tidak selamat ditukar: "+name);
   const lesson=found[0]||await db.Lesson.create({topic_id:topic.id,subject_name:"Matematik",topic_name:title,sp_code:sp,content_status:"draft",version:1});
   const versions=await db.LessonVersion.filter({lesson_id:lesson.id});
   const marker=JSON.stringify({revision:REVIEWED_NUMBER_REVISION,mission});
   const releaseDrafts=versions.filter(x=>x.quality_feedback===marker);
   if(releaseDrafts.length>1||versions.some(x=>x.status==="published"||x.published_at)||releaseDrafts.some(x=>x.status!=="draft"))throw Error("Versi tidak selamat dikemas kini: "+name);
   const nextNumber=1+Math.max(0,...versions.map(x=>Number(x.version_number)||0));
   const version=releaseDrafts[0]||await db.LessonVersion.create({lesson_id:lesson.id,version_number:nextNumber,sp_code:sp,sk_code:sp.split(".").slice(0,2).join("."),year_level:"Tahun 1",education_stage:"PRIMARY",curriculum_type:"KSSR_SEMAKAN",status:"draft",review_status:"draft",preview_status:"NOT_VIEWED",quality_feedback:marker});
   const read=()=>db.LessonBlock.filter({lesson_version_id:version.id});
   const initial=await read();
   if(!initial.length)await db.LessonBlock.create({lesson_version_id:version.id,order_number:1,block_type:"STORY_HOOK",pedagogical_phase:"INDUCTION",title:name,status:"draft",sp_code:sp,payload});
   const blocks=await read();
   if(blocks.length!==1||blocks[0].status!=="draft"||blocks[0].block_type!=="STORY_HOOK"||
      !readReviewedNumberRelease(blocks[0].payload,{title,sp,appId})||
      Object.entries(payload.suku_audio).some(([key,x])=>blocks[0].payload.suku_audio[key]?.url!==x.url))throw Error("Draf tidak sepadan selepas dibuka semula: "+name);
   results.push({name,topicId:topic.id,subjectId:topic.subject_id||"6a3f275441dc4ee0d0d5abe9",lessonId:lesson.id,versionId:version.id,slots:Object.keys(payload.suku_audio).length});
   onProgress([...results]);
 }
 return results;
}

// Reopen the saved versions without running the save operation again.
export async function listReviewedNumberDrafts(base44){
 const db=base44.entities;
 const topic=await db.Topic.get(NUMBER_TEST_TOPIC).catch(()=>null);
 if(topic?.id!==NUMBER_TEST_TOPIC||topic.name!=="Nombor hingga 100"||topic.form_level!=="Tahun 1")return [];
 const lessons=await db.Lesson.filter({topic_id:topic.id,content_status:"draft"});
 return (await Promise.all(Object.entries(NUMBER_RELEASE).map(async ([mission,[name,sp]])=>{
   const title="Nombor hingga 100 — "+name;
   const matches=lessons.filter(l=>l.topic_name===title&&l.sp_code===sp&&!l.published_version_id);
   if(matches.length!==1)return null;
   const [lesson]=matches;
   const marker=JSON.stringify({revision:REVIEWED_NUMBER_REVISION,mission});
   const versions=await db.LessonVersion.filter({lesson_id:lesson.id,status:"draft"});
   const drafts=versions.filter(v=>v.quality_feedback===marker&&!v.published_at);
   if(drafts.length!==1)return null;
   const [version]=drafts;
   const rows=await db.LessonBlock.filter({lesson_version_id:version.id,status:"draft"});
   if(rows.length!==1||!readReviewedNumberRelease(rows[0].payload,{title,sp}))return null;
   return {name,topicId:topic.id,subjectId:topic.subject_id||"6a3f275441dc4ee0d0d5abe9",lessonId:lesson.id,versionId:version.id,slots:Object.keys(rows[0].payload.suku_audio).length};
 }))).filter(Boolean);
}
