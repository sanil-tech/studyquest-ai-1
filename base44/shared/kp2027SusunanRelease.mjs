import {review,bonus} from "./kp2027SusunanModel.mjs";
export const SUSUNAN_LESSON="6b1a157847d4bab40888ba1e", SUSUNAN_TOPIC="6a67751abb108f8219842e83", SUSUNAN_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const SUSUNAN_VERSION="6b29f99214e2e0eebb54782b", SUSUNAN_SP="1.1.3", SUSUNAN_NAME="Nombor hingga 100 — Susunan Nombor", SUSUNAN_MARKER="kp2027-susunan-s317";
export const SUSUNAN_PATH="/study/"+SUSUNAN_SUBJECT+"/"+SUSUNAN_TOPIC+"?lessonId="+SUSUNAN_LESSON;
export const matchesSusunanHook=p=>p?.susunan_revision===SUSUNAN_MARKER&&p.curriculum_edition==="KP2027"&&p.core_count===12&&p.bonus_count===3;
export const isSusunanSlot=(id,topic,version)=>id===SUSUNAN_LESSON&&topic===SUSUNAN_TOPIC&&version===SUSUNAN_VERSION;
export const isPublishedSusunan=({lesson,context,version,topic,isPreview,hook})=>!isPreview&&isSusunanSlot(lesson?.id,topic,version)&&lesson.status==="published"&&lesson.year_level==="Tahun 1"&&lesson.sp_code===SUSUNAN_SP&&lesson.topic_name===SUSUNAN_NAME&&context?.topic_id===SUSUNAN_TOPIC&&context?.subject_id===SUSUNAN_SUBJECT&&context?.subject_name==="Matematik"&&matchesSusunanHook(hook);
export const matchesSusunanVersion=(l,v)=>isSusunanSlot(l?.id,l?.topic_id,l?.published_version_id)&&l.content_status==="published"&&l.subject_name==="Matematik"&&l.sp_code===SUSUNAN_SP&&l.topic_name===SUSUNAN_NAME&&v?.id===SUSUNAN_VERSION&&v.lesson_id===SUSUNAN_LESSON&&v.status==="published"&&v.year_level==="Tahun 1"&&v.sp_code===SUSUNAN_SP;
export function susunanBank(status="draft"){
 return [...review,...bonus].map((q,i)=>({lesson_id:SUSUNAN_LESSON,topic_id:SUSUNAN_TOPIC,subject_id:SUSUNAN_SUBJECT,lesson_version_id:SUSUNAN_VERSION,question_id:SUSUNAN_VERSION+"-"+q.id,question_type:q.kind==="sort"?"short_answer":"mcq",question:q.title+" "+(q.kind==="sort"?q.choices.join(", "):q.values.map(n=>n??"___").join(", ")),correct_answer:q.kind==="sort"?JSON.stringify(q.answer):String(q.answer[0]),options_json:JSON.stringify(q.choices.map(String)),explanation:q.reason,standard_pembelajaran:SUSUNAN_SP,quiz_type:"practice",skill_tag:"kp2027-susunan:"+q.kind+":"+q.dir+":"+q.step,difficulty:i<4?"easy":i<12?"medium":"hard",status}));
}
export function matchesSusunanBank(rows,status="published"){
 const expected=susunanBank(status);
 return Array.isArray(rows)&&rows.length===expected.length&&expected.every(w=>{const matching=rows.filter(r=>r.question_id===w.question_id);return matching.length===1&&Object.keys(w).every(k=>matching[0][k]===w[k]);});
}
export function correctSusunanAnswers(answers,mode){
 const set=mode==="complete"?review:mode==="bonus"?bonus:null;
 return !!set&&Array.isArray(answers)&&answers.length===set.length&&set.every((q,i)=>{
  const a=answers[i];return a&&typeof a==="object"&&Object.keys(a).length===2&&typeof a.independent==="boolean"&&Array.isArray(a.answer)&&a.answer.length===q.answer.length&&q.answer.every((n,j)=>a.answer[j]===n);
 });
}
