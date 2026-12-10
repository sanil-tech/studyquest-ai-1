import { readTulisDraft, checkWriting } from "./tulisTwenty.mjs";
import { tulisAudioPlan, tulisAsset } from "./tulisTwentyAudio.mjs";
export const TULIS_LIVE_NAME="Nombor hingga 100 — Tulis 11 hingga 20";
export const TULIS_LIVE_TOPIC="6a67751abb108f8219842e83";
export function readTulisRows(rows) {
  if(!Array.isArray(rows)||rows.length!==8)return null;
  try {
    const sorted=[...rows].sort((a,b)=>a.order_number-b.order_number);
    const raw=sorted.map((r,i)=>{
      if(r.order_number!==i+1)throw Error("Susunan blok tidak sah.");
      const p=r.payload??r.content;
      return {block_type:r.block_type,content:typeof p==="string"?JSON.parse(p):p};
    });
    const manifest=raw[0].content?.suku_audio;
    const core=raw.map((b,i)=>{if(i!==0)return b;const content={...b.content};delete content.suku_audio;return {...b,content};});
    const blocks=readTulisDraft(core);
    return blocks?{blocks,sukuAudio:manifest}:null;
  } catch {return null;}
}
export async function completeTulisAudio(lesson) {
  if(!lesson)return false;
  const plan=await tulisAudioPlan(lesson.blocks);
  return Object.keys(plan||{}).length===51 && Object.entries(plan).every(([id,hash])=>tulisAsset(lesson.sukuAudio?.[id],hash));
}
export function tulisCoreCorrect(lesson,answers,offset=0) {
  const q=lesson?.blocks[5]?.content?.questions;
  return q?.length===10 && Array.isArray(answers) && answers.length===5 &&
    q.slice(offset,offset+5).every((x,i)=>typeof answers[i]==="string" && answers[i].length<=40 && checkWriting(x,answers[i]).correct);
}
export function tulisBankRows(lesson,lessonId,versionId) {
  return lesson.blocks[5].content.questions.map((q,i)=>({
    lesson_id:lessonId,lesson_version_id:versionId,
    question_id:"tulis-11-20-"+versionId+"-"+(i+1),
    question:q.instruction+" "+q.cue,correct_answer:q.answer,
    question_type:"short_answer",difficulty:"easy",status:"draft"
  }));
}
