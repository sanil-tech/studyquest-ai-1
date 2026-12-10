import canonical from "./reviewedNumberBankSnapshot.mjs";
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
export function numberBankRows(mission,lessonId,versionId,sp){
 return (canonical[mission]??[]).map((q,i)=>({
  lesson_id:lessonId,lesson_version_id:versionId,question_id:versionId+"-"+mission+"-"+(i+1),
  question:q.prompt,correct_answer:Array.isArray(q.correct)?q.correct.join(", "):q.correct,
  question_type:q.format==="choice"?"mcq":"short_answer",options_json:JSON.stringify(q.visibleOptions),
  explanation:q.explanation,hint:q.hint,standard_pembelajaran:sp,quiz_type:"practice",difficulty:"easy",status:"draft",
 }));
}
export function matchesNumberBank(mission,lessonId,versionId,sp,bank,status){
 const expected=numberBankRows(mission,lessonId,versionId,sp);
 if(expected.length!==10||!Array.isArray(bank)||bank.length!==expected.length)return false;
 return expected.every(row=>bank.some(got=>Object.entries({...row,status}).every(([key,value])=>got?.[key]===value)));
}
export function correctNumberCore(mission,answers,offset=0){
 const bank=canonical[mission];
 return Array.isArray(answers)&&answers.length===5&&bank?.slice(offset,offset+5).every((q,i)=>{
   const got=answers[i];
   return Array.isArray(q.correct)?Array.isArray(got)&&got.length===q.correct.length&&got.every((v,j)=>norm(v)===norm(q.correct[j])):
     ["string","number"].includes(typeof got)&&norm(got)===norm(q.correct);
 })===true;
}
