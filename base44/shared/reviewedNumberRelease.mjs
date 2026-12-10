import {matchesNumberBank} from "./reviewedNumberStorage.mjs";
import {practiceQuestions} from "./numberCuratedQuestions.mjs";
import {REVIEWED_NARRATION} from "./reviewedNumberNarration.mjs";
import {MISSION_SUCCESS_CLIP,publicMissionAudioUrl,savedMissionSuccessUrl} from "./numberMissionSuccess.mjs";

export const REVIEWED_NUMBER_REVISION="nombor-100-reviewed-2026-12-09";
export const NUMBER_PRODUCTION_TOPIC="6a67751abb108f8219842e83";
export const NUMBER_TEST_TOPIC="6b151e90e37d81c8912552ee";
export const NUMBER_RELEASE=Object.freeze({
 compare:["Banyak dan Sedikit","1.1.1"],
 write:["Tulis 0 hingga 10","1.3.1"],
 combine:["Kombinasi Nombor","1.4.1"],
 hundred:["Kenali 21 hingga 100","1.2.1"],
 place:["Kenali Nilai Tempat dan Nilai Digit","1.6.1"],
 more:["Lebih atau Kurang","1.2.2"],
 order:["Susunan Nombor","1.5.1"],
 pattern:["Pola Nombor","1.9.1"],
 estimate:["Kenali Anggaran","1.7.1"],
 round:["Kenali Bundar","1.8.1"],
});
export function readReviewedNumberRelease(payload,{title,sp,appId="6a3f271e41dc4ee0d0d5abdf"}={}){
 if(!payload||payload.number_release_revision!==REVIEWED_NUMBER_REVISION||!Object.hasOwn(NUMBER_RELEASE,payload.mission))return null;
 const [name,code]=NUMBER_RELEASE[payload.mission];
 if(title!=="Nombor hingga 100 — "+name||sp!==code)return null;
 const plan=REVIEWED_NARRATION[payload.mission],clips=payload.suku_audio;
 if(!clips||Object.keys(clips).length!==Object.keys(plan).length+1||!savedMissionSuccessUrl(payload.mission,clips,appId))return null;
 for(const [key,script] of Object.entries(plan)){
  const c=Object.hasOwn(clips,key)?clips[key]:null;
  if(!c||c.script!==script||c.voice!=="leda"||!publicMissionAudioUrl(c.url,appId))return null;
 }
 return {mission:payload.mission,name,clips,ending:{...clips[MISSION_SUCCESS_CLIP],mission:payload.mission}};
}

export function reviewedNumberMissionForLesson(lesson){
 if(lesson?.topic_id!==NUMBER_PRODUCTION_TOPIC||lesson.subject_name!=="Matematik")return null;
 return Object.entries(NUMBER_RELEASE).find(([, [name]])=>lesson.topic_name==="Nombor hingga 100 — "+name)?.[0]??null;
}
export function reviewedNumberPublishProblems(lesson,version,blocks,bank){
 const mission=reviewedNumberMissionForLesson(lesson);
 if(!mission)return [];
 const errors=[];
 const [,sp]=NUMBER_RELEASE[mission];
 if(!version?.id||version.lesson_id!==lesson.id||!["draft","under_review"].includes(version.status)||
    version.year_level!=="Tahun 1"||version.sp_code!==sp||lesson.sp_code!==sp)errors.push("Identiti atau versi draf tidak sepadan.");
 const hooks=(blocks||[]).filter(b=>b.block_type==="STORY_HOOK"&&b.lesson_version_id===version?.id&&b.status==="draft");
 if(hooks.length!==1||hooks[0].payload?.mission!==mission||
    !readReviewedNumberRelease(hooks[0].payload,{title:lesson.topic_name,sp:lesson.sp_code}))errors.push("Manifest audio Leda tidak lengkap atau tidak sepadan dengan skrip.");
 const questions=Array.isArray(bank)?bank:[];
 const validRow=q=>{
   if(q?.lesson_version_id!==version?.id||q?.lesson_id!==lesson.id||q?.status!=="draft"||
      q.standard_pembelajaran!==sp||!String(q.question??"").trim()||!String(q.explanation??"").trim())return false;
   if(q.question_type==="mcq"){
      let opts;try{opts=JSON.parse(q.options_json);}catch{return false;}
      return Array.isArray(opts)&&opts.length>=2&&opts.every(x=>typeof x==="string"&&x.trim())&&
        new Set(opts).size===opts.length&&opts.includes(q.correct_answer);
   }
   return ["fill_blank","short_answer"].includes(q.question_type)&&String(q.correct_answer??"").trim().length>0;
 };
 if(questions.length!==10||new Set(questions.map(q=>q?.question_id).filter(Boolean)).size!==10||
    !questions.every(validRow))errors.push("Bank draf perlu 10 soalan sah dan terikat pada versi ini.");
 else if(mission==="compare"?!matchesReviewedComparisonBank(lesson.id,version?.id,questions,"draft"):!matchesNumberBank(mission,lesson.id,version?.id,sp,questions,"draft"))errors.push("Bank soalan tidak sepadan dengan paparan murid.");
 if(version?.preview_status!=="APPROVED"||version?.preview_checklist_completed!==true)errors.push("Pratonton versi dan senarai semak belum diluluskan.");
 return errors;
}


// The reviewed comparison renderer uses this canonical bank for both display and grading.
export function matchesReviewedComparisonBank(lessonId, versionId, bank, status) {
 const expected=practiceQuestions("compare");
 if(!Array.isArray(bank)||bank.length!==expected.length)return false;
 return expected.every((q,i)=>{
   const row=bank.find(x=>x.question_id===versionId+"-compare-"+(i+1));
   if(!row||row.lesson_id!==lessonId||row.lesson_version_id!==versionId||row.status!==status||
      row.standard_pembelajaran!=="1.1.1"||row.question_type!=="mcq"||
      row.question!==q.stem||row.correct_answer!==q.answer||row.explanation!==q.explanation)return false;
   try{return JSON.stringify(JSON.parse(row.options_json))===JSON.stringify(q.choices);}catch{return false;}
 });
}
export function correctReviewedComparisonCore(answers,offset=0) {
 return Array.isArray(answers)&&answers.length===5&&practiceQuestions("compare").slice(offset,offset+5).every((q,i)=>
    Number.isInteger(answers[i])&&q.choices[answers[i]]===q.answer);
}
