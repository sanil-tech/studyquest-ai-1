import { NUMBER_CHAPTER, NUMBER_REVIEW } from "./numberChapterReview.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";

const titleFor = (name) => `${NUMBER_CHAPTER} — ${name}`;
// Matematik Tahun 1 SK, Jilid 1 (DBP, 2016), kandungan Bab 1.
// Cerdas Ria, Projek Saya and Selesaikan are not published lesson stops.
export const NUMBER_TEXTBOOK_STOPS = Object.freeze([
  "Banyak dan Sedikit", "Kenali 1 hingga 10", "Kenali Sifar", "Tulis 0 hingga 10", "Kombinasi Nombor",
  "Kenali 11 hingga 20", "Tulis 11 hingga 20", "Kenali 21 hingga 100", "Kenali Nilai Tempat dan Nilai Digit",
  "Lebih atau Kurang", "Susunan Nombor", "Pola Nombor", "Kenali Anggaran", "Kenali Bundar",
]);
export const NUMBER_LESSON_TOTAL = NUMBER_TEXTBOOK_STOPS.length;

export function numberTextbookStop(lesson) {
  const title = String(lesson?.topic_name || "");
  const prefix = NUMBER_CHAPTER + " — ";
  const name = title.startsWith(prefix) ? title.slice(prefix.length) : title;
  const index = NUMBER_TEXTBOOK_STOPS.indexOf(name);
  return index < 0 ? null : { name, stop: index + 1 };
}

// A chapter shell, draft or duplicate does not count as a released subtopic.
export function numberLiveCatalog(lessons) {
  return NUMBER_TEXTBOOK_STOPS.flatMap((name) => {
    const matches = (lessons || []).filter((lesson) =>
      lesson?.topic_id === NUMBER_PRODUCTION_TOPIC &&
      lesson.topic_name === titleFor(name) &&
      lesson.content_status === "published" &&
      typeof lesson.published_version_id === "string" &&
      lesson.published_version_id.trim() &&
      typeof lesson.id === "string" &&
      lesson.id.trim()
    );
    const knownId = NUMBER_REVIEW[name].mode === "published" ? NUMBER_REVIEW[name].id : null;
    if (knownId) return matches.filter((lesson) => lesson.id === knownId).slice(0, 1);
    return matches.length === 1 ? matches : [];
  });
}

// Do not jump over an unavailable lesson or open a draft from the reward dialog.
export function nextPublishedNumberSibling(siblings,currentId){
  const rows=Array.isArray(siblings)?siblings:[];
  const current=rows.find(row=>row.id===currentId);
  const index=numberTextbookStop({topic_name:current?.title})?.stop;
  if(!index||index>=NUMBER_TEXTBOOK_STOPS.length)return null;
  const name=NUMBER_TEXTBOOK_STOPS[index];
  const knownId=NUMBER_REVIEW[name].mode==="published"?NUMBER_REVIEW[name].id:null;
  const matches=rows.filter(row=>row.student_ready===true&&row.title===titleFor(name)
    &&typeof row.id==="string"&&row.id.trim()&&(!knownId||row.id===knownId));
  return matches.length===1?matches[0]:null;
}
