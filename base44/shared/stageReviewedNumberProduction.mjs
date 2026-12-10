import {NUMBER_RELEASE,NUMBER_PRODUCTION_TOPIC,REVIEWED_NUMBER_REVISION,readReviewedNumberRelease} from "./reviewedNumberRelease.mjs";
import {matchesNumberBank,numberBankRows} from "./reviewedNumberStorage.mjs";
import {TEACHER_PACK} from "./reviewedNumberTeacherPack.mjs";
const productionApp="6a3f271e41dc4ee0d0d5abdf";
const markers=mission=>JSON.stringify({revision:REVIEWED_NUMBER_REVISION,mission,source:"approved-review"});
const names=Object.keys(TEACHER_PACK);
const fullTitle=name=>"Nombor hingga 100 — "+name;

export function planProductionDrafts(candidate){
 if(candidate?.appId!==productionApp||candidate?.format!=="studyquest-number-audio-candidate-v1"||
    candidate.audioReferencesComplete!==true||!Array.isArray(candidate.topics))throw Error("Pakej Leda calon ini tidak lengkap.");
 return names.map(mission=>{
   const matches=candidate.topics.filter(t=>t?.mission===mission);
   const [name,sp]=NUMBER_RELEASE[mission],title=fullTitle(name);
   const payload={number_release_revision:REVIEWED_NUMBER_REVISION,mission,suku_audio:matches[0]?.reviewedAudio};
   const release=matches.length===1&&readReviewedNumberRelease(payload,{title,sp,appId:productionApp});
   if(!release)throw Error("Klip tiada, telah berubah atau tidak sepadan: "+name);
   return {mission,name,title,sp,payload};
 });
}
export async function stageProductionDrafts(db,candidate,mission){
 const all=planProductionDrafts(candidate);
 if(mission!==undefined&&!names.includes(mission))throw Error("Subtopik tidak sah.");
 const plan=mission?all.filter(x=>x.mission===mission):all;
 const topic=await db.Topic.get(NUMBER_PRODUCTION_TOPIC).catch(()=>null);
 if(topic?.id!==NUMBER_PRODUCTION_TOPIC||topic.form_level!=="Tahun 1"||topic.subject_id!=="6a3f275441dc4ee0d0d5abe9")throw Error("Hanya pangkalan data produksi Matematik Tahun 1 dibenarkan.");
 const prepared=[];
 for(const item of plan){
   const {mission,name,title,sp,payload}=item;
   const found=await db.Lesson.filter({topic_id:topic.id,topic_name:title});
   if(found.length>1||found.some(l=>l.content_status!=="draft"||l.published_version_id||l.sp_code!==sp||l.subject_name!=="Matematik")){
     throw Error("Rekod sedia ada perlu disemak tanpa overwrite: "+name);
   }
   const lesson=found[0]||await db.Lesson.create({topic_id:topic.id,subject_name:"Matematik",topic_name:title,sp_code:sp,content_status:"draft",version:1});
   if(!lesson?.id)throw Error("Rekod draf tidak dapat disimpan: "+name);
   const versions=await db.LessonVersion.filter({lesson_id:lesson.id});
   if(versions.length>1||versions.some(v=>v.status!=="draft"||v.published_at||v.quality_feedback!==markers(mission)))throw Error("Versi lain tidak akan disentuh: "+name);
   const v=versions[0]||await db.LessonVersion.create({lesson_id:lesson.id,version_number:1,sp_code:sp,sk_code:sp.split(".").slice(0,2).join("."),year_level:"Tahun 1",education_stage:"PRIMARY",curriculum_type:"KSSR_SEMAKAN",status:"draft",review_status:"draft",preview_status:"NOT_VIEWED",quality_feedback:markers(mission)});
   const make=async(entity,expected)=>{
     let got=await db[entity].filter({lesson_version_id:v.id});
     if(!got.length){
        if(expected.length===1)await db[entity].create(expected[0]);
        else await db[entity].bulkCreate(expected);
        got=await db[entity].filter({lesson_version_id:v.id});
     }
     if(got.length!==expected.length||got.some(x=>x.status!=="draft"))throw Error("Semak semula "+entity+" pada "+name+".");
     return got;
   };
   const blocks=await make("LessonBlock",[{lesson_version_id:v.id,order_number:1,block_type:"STORY_HOOK",pedagogical_phase:"INDUCTION",title:name,status:"draft",sp_code:sp,payload}]);
   const saved=readReviewedNumberRelease(blocks[0]?.payload,{title,sp});
   if(!saved||Object.entries(saved.clips).some(([k,c])=>payload.suku_audio[k]?.url!==c.url))throw Error("Pautan draf tersimpan berbeza: "+name);
   const bank=await make("QuestionBank",numberBankRows(mission,lesson.id,v.id,sp));
   if(!matchesNumberBank(mission,lesson.id,v.id,sp,bank,"draft"))throw Error("Bank soalan tersimpan berbeza: "+name);
   const pack=TEACHER_PACK[mission], base={lesson_id:lesson.id,lesson_version_id:v.id,status:"draft",created_source:"manual"};
   await make("LessonContent",[{lesson_version_id:v.id,content_type:"notes",title:"Nota ringkas · "+name,content_markdown:pack.objective+"\n\n"+pack.activity+"\n\n"+pack.cards.slice(0,2).map(x=>x.join(" ")).join("\n\n"),status:"draft",created_source:"manual"}]);
   await make("Flashcard",pack.cards.map(([front,back],i)=>({...base,topic_id:topic.id,front,back,sort_order:i+1,difficulty:"easy"})));
   await make("LearningActivity",[{...base,activity_type:"simulation",title:"Aktiviti berpandu · "+name,instructions:pack.activity,learning_objective:pack.objective,activity_data_json:JSON.stringify({instruction:pack.activity}),reward_xp:0,reward_coin:0,difficulty:"easy",age_range:"6-8"}]);
   await make("TeacherGuide",[{...base,learning_objective:pack.objective,learning_outcome:pack.objective,teaching_strategy:pack.activity,common_misconceptions_json:JSON.stringify([pack.misconception]),teaching_duration:"15 minit",assessment_notes:"Latihan pengukuhan, bukan penetapan TP automatik."}]);
   prepared.push({mission,name,lessonId:lesson.id,versionId:v.id,slots:Object.keys(saved.clips).length});
 }
 return prepared;
}
