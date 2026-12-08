export const TEN_DRAFT_SCOPE = "kenali-1-10-draft-v1";
export const TEN_IDENTITY = Object.freeze({
  subject:"Matematik", grade:"Tahun 1", topic:"Nombor hingga 100", subtopic:"Kenali 1 hingga 10", sk_code:"1.2", sp_code:"1.2.1",
});
const norm = (v) => String(v ?? "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
export const TEN_LESSON_NAME = TEN_IDENTITY.topic + " — " + TEN_IDENTITY.subtopic;
export function isTenDraft(meta) {
  return Boolean(meta) && ["subject","grade","topic","subtopic","sp_code"].every(key=>norm(meta[key])===norm(TEN_IDENTITY[key]));
}
// A shared curriculum standard is not a lesson identifier.
export function findExistingStudioLesson(rows, displayName, spCode, explicitSubtopic) {
  const exact = (rows || []).filter(l=>norm(l.topic_name)===norm(displayName));
  if (exact.length > 1) throw new Error("Nama pelajaran bertindih. Semak identiti subtopik sebelum menyimpan.");
  if (exact.length) return exact[0];
  if (explicitSubtopic || !spCode) return null;
  const legacy = (rows || []).filter(l=>norm(l.sp_code)===norm(spCode));
  return legacy.length === 1 ? legacy[0] : null;
}
export function studioBlockContent(row) {
  const data=row?.payload ?? row?.content;
  if (typeof data !== "string") return data || {};
  try { return JSON.parse(data) || {}; } catch { return {}; }
}
const sequence=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
export function validateTenDraftBlocks(rows) {
  if (!Array.isArray(rows) || rows.length!==8 || rows.some((r,i)=>r.block_type!==sequence[i]||!Object.keys(studioBlockContent(r)).length)) return false;
  const quiz=studioBlockContent(rows[5]).questions;
  return Array.isArray(quiz) && quiz.length===10 && new Set(quiz.map(q=>norm(q?.stem||q?.question))).size===10 &&
    quiz.every(q=>norm(q?.stem||q?.question) && Array.isArray(q.options) && q.options.length===4 &&
      q.options.every(x=>typeof x==="string"&&norm(x)) && new Set(q.options.map(norm)).size===4 &&
      Number.isInteger(q.correct_index) && q.correct_index>=0 && q.correct_index<=3 && norm(q.explanation));
}
export function readStudioDraftVersion(version, rows, bank) {
  const ordered=[...(rows||[])].sort((a,b)=>a.order_number-b.order_number);
  if (version?.status!=="draft" || !validateTenDraftBlocks(ordered) || bank?.length!==10) throw new Error("Draf belum disahkan: perlu lapan blok dan sepuluh soalan tersimpan.");
  const questions=studioBlockContent(ordered[5]).questions;
  if (questions.some((q)=>!bank.some(b=>norm(b.question)===norm(q.stem||q.question) &&
      String(b.correct_answer)===String.fromCharCode(65+q.correct_index) &&
      norm(b.explanation)===norm(q.explanation) &&
      JSON.stringify(studioBlockContent({payload:b.options_json}))===JSON.stringify(q.options)))) {
    throw new Error("Soalan tersimpan tidak sepadan dengan draf.");
  }
  const blocks=ordered.map((r,i)=>({block_type:r.block_type,block_order:r.order_number||i+1,title:r.title||r.block_type,status:"filled",content:studioBlockContent(r)}));
  const storedTitle=String(blocks[0].content.studio_draft_title||"").trim();
  return {lesson_id:version.lesson_id,lesson_version_id:version.id, version:"2.0",quality_score:version.quality_score,
    metadata:{...TEN_IDENTITY,title:storedTitle||TEN_IDENTITY.subtopic,tp_level:"TP3"},blocks};
}
