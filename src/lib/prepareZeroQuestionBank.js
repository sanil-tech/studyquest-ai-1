import { ZERO_QUESTIONS_R2 } from "../../base44/shared/kenaliSifarLessonReview.mjs";
import { validateKenaliSifarQuestionBank } from "./kenaliSifarDraftValidation.js";

const key = text => String(text || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const pointsToVisual = /\b(?:rajah|gambar|ilustrasi|lihat|lukisan|di bawah|di atas ini|yang kamu nampak|yang kamu lihat|cerita tadi)\b/i;

// A reviewed diagram and its wording, options and answer travel together.
// AI may vary self-contained text questions, but cannot replace diagram questions.
export function prepareZeroQuestionBank(raw) {
  const reviewed = new Set(ZERO_QUESTIONS_R2.map(q=>key(q.stem)));
  const seen = new Set();
  let aiTextCount=0;
  const questions = ZERO_QUESTIONS_R2.map((reference,i)=>{
    const q=Array.isArray(raw)&&raw.length===10 ? raw[i] : null;
    const stem=q?.stem || q?.question;
    const normalized=key(stem);
    if (!reference.visual && q && q.visual==null &&
        typeof q.hint==="string" && q.hint.trim() && !pointsToVisual.test(String(stem||"")) &&
        !reviewed.has(normalized) && !seen.has(normalized) &&
        validateKenaliSifarQuestionBank([q]).errors.every(e=>e.startsWith("Bank PBD:"))) {
      seen.add(normalized);
      aiTextCount++;
      return {stem:String(stem).trim(), options:q.options.map(o=>o.trim()), correct_index:q.correct_index,
        explanation:q.explanation.trim(),hint:q.hint.trim(),visual:null,round:i<5?"core":"practice",tp_level:"",
        misconception_tag:"konsep_sifar"};
    }
    return structuredClone(reference);
  });
  return {questions,aiTextCount,reviewedCount:questions.length-aiTextCount};
}
