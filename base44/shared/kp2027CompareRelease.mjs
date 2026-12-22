import {core,bonus,expected,questionOptions,explain} from "./kp2027CompareModel.mjs";
export const BANDING_LESSON="6b1a093fb3ec8e29c8a217a2";
export const BANDING_TOPIC="6a67751abb108f8219842e83";
export const BANDING_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const BANDING_VERSION="6b29e09543dc94c71be71e26";
export const BANDING_TITLE="Banding Nombor hingga 100";
export const BANDING_NAME="Nombor hingga 100 — "+BANDING_TITLE;
export const BANDING_SP="1.1.2";
export const BANDING_MARKER="kp2027-banding-s309";
export const BANDING_PATH="/study/"+BANDING_SUBJECT+"/"+BANDING_TOPIC+"?lessonId="+BANDING_LESSON;
export function isBandingSlot(id,topic,version){
 return id===BANDING_LESSON&&topic===BANDING_TOPIC&&version===BANDING_VERSION;
}
export function isPublishedBanding({lesson,context,version,topic,isPreview,hook}){
 return !isPreview&&isBandingSlot(lesson?.id,topic,version)&&lesson?.status==="published"&&lesson?.year_level==="Tahun 1"&&lesson?.sp_code===BANDING_SP&&lesson?.topic_name===BANDING_NAME&&context?.topic_id===BANDING_TOPIC&&context?.subject_name==="Matematik"&&hook?.banding_revision===BANDING_MARKER;
}
export function bandingBank(version=BANDING_VERSION,status="draft"){
 return [...core,...bonus].map((q,i)=>{const opts=questionOptions(q);
 return {lesson_id:BANDING_LESSON,topic_id:BANDING_TOPIC,subject_id:BANDING_SUBJECT,lesson_version_id:version,question_id:version+"-"+q.id,question_type:"mcq",question:q.ask,correct_answer:opts.find(x=>x.value===expected(q)).label,options_json:JSON.stringify(opts.map(x=>x.label)),explanation:explain(q),standard_pembelajaran:BANDING_SP,quiz_type:"practice",skill_tag:"kp2027-banding:"+q.concept,difficulty:i<4?"easy":i<core.length?"medium":"hard",status};});
}
export function matchesBandingBank(rows){
 const expected=bandingBank(BANDING_VERSION,"published");
 return Array.isArray(rows)&&rows.length===expected.length&&expected.every(want=>{
  const found=rows.filter(x=>x.question_id===want.question_id);
  return found.length===1&&["lesson_id","lesson_version_id","status","standard_pembelajaran","question","question_type","correct_answer","options_json","explanation"].every(k=>found[0][k]===want[k]);
 });
}
export function correctBandingAnswers(answers,mode){
 const items=mode==="complete"?core:mode==="bonus"?bonus:null;
 return !!items&&Array.isArray(answers)&&answers.length===items.length&&items.every((q,i)=>Number.isInteger(answers[i])&&q.options[answers[i]]===expected(q));
}

