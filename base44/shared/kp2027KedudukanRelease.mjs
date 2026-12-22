import {bank,checkResponses,SCOPE} from "./kp2027KedudukanModel.mjs";
export const KEDUDUKAN_LESSON="6b2a0a30a6a45f77789b2568", KEDUDUKAN_TOPIC="6a67751abb108f8219842e83", KEDUDUKAN_SUBJECT="6a3f275441dc4ee0d0d5abe9";
export const KEDUDUKAN_VERSION="6b2a0a36b39662b275043ec9", KEDUDUKAN_SP="1.1.4", KEDUDUKAN_NAME="Nombor hingga 100 — Kedudukan Nombor", KEDUDUKAN_MARKER="kp2027-kedudukan-s324";
export const KEDUDUKAN_PATH="/study/"+KEDUDUKAN_SUBJECT+"/"+KEDUDUKAN_TOPIC+"?lessonId="+KEDUDUKAN_LESSON;
export const matchesKedudukanHook=p=>p?.kedudukan_revision===KEDUDUKAN_MARKER&&p.curriculum_edition==="KP2027"&&p.bank_revision===SCOPE.revision&&p.core_count===12&&p.bonus_count===3;
export const isKedudukanSlot=(id,topic,version)=>id===KEDUDUKAN_LESSON&&topic===KEDUDUKAN_TOPIC&&version===KEDUDUKAN_VERSION;
export const isPublishedKedudukan=({lesson,context,version,topic,isPreview,hook})=>!isPreview&&isKedudukanSlot(lesson?.id,topic,version)&&lesson.status==="published"&&lesson.year_level==="Tahun 1"&&lesson.sp_code===KEDUDUKAN_SP&&lesson.topic_name===KEDUDUKAN_NAME&&context?.topic_id===KEDUDUKAN_TOPIC&&context?.subject_id===KEDUDUKAN_SUBJECT&&context?.subject_name==="Matematik"&&matchesKedudukanHook(hook);
export const matchesKedudukanVersion=(l,v)=>isKedudukanSlot(l?.id,l?.topic_id,l?.published_version_id)&&l.content_status==="published"&&l.subject_name==="Matematik"&&l.sp_code===KEDUDUKAN_SP&&l.topic_name===KEDUDUKAN_NAME&&v?.id===KEDUDUKAN_VERSION&&v.lesson_id===KEDUDUKAN_LESSON&&v.status==="published"&&v.year_level==="Tahun 1"&&v.sp_code===KEDUDUKAN_SP;

export function kedudukanBank(status="draft"){
 return bank.map((q,i)=>({lesson_id:KEDUDUKAN_LESSON,topic_id:KEDUDUKAN_TOPIC,subject_id:KEDUDUKAN_SUBJECT,lesson_version_id:KEDUDUKAN_VERSION,question_id:KEDUDUKAN_VERSION+"-"+q.canonical,question_type:"mcq",question:q.question+" ["+q.context+"; mula "+q.start+"; "+q.items.join(", ")+"]",correct_answer:q.answer,options_json:JSON.stringify(q.options),explanation:q.reason,standard_pembelajaran:KEDUDUKAN_SP,quiz_type:"practice",skill_tag:"kp2027-kedudukan:"+SCOPE.revision+":"+q.kind+":"+q.phase,difficulty:i<4?"easy":i<12?"medium":"hard",status}));
}
export function matchesKedudukanBank(rows,status="published"){
 const expected=kedudukanBank(status);
 return Array.isArray(rows)&&rows.length===expected.length&&expected.every(w=>{const matching=rows.filter(r=>r.question_id===w.question_id);return matching.length===1&&Object.keys(w).every(k=>matching[0][k]===w[k]);});
}
export function correctKedudukanAnswers(answers,mode){
 return ["complete","bonus"].includes(mode)&&Array.isArray(answers)&&answers.every(a=>a&&Object.keys(a).length===3)&&checkResponses(mode==="complete"?"core":"bonus",answers);
}
