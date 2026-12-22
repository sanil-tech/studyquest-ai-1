import { NUMBER_CHAPTER, NUMBER_REVIEW } from "./numberChapterReview.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";

import {BANDING_LESSON,BANDING_VERSION,BANDING_TOPIC,BANDING_TITLE,BANDING_NAME} from "../../base44/shared/kp2027CompareRelease.mjs";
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
  if(lesson?.id===BANDING_LESSON&&name===BANDING_TITLE)return {name:BANDING_TITLE,stop:1};
  const index = NUMBER_TEXTBOOK_STOPS.indexOf(name);
  return index < 0 ? null : { name, stop: index + 1 };
}

// A chapter shell, draft or duplicate does not count as a released subtopic.
export function numberLiveCatalog(lessons) {
  return NUMBER_TEXTBOOK_STOPS.flatMap((name) => {
    const matches = (lessons || []).filter((lesson) =>
      lesson?.topic_id === NUMBER_PRODUCTION_TOPIC &&
      (lesson.topic_name === titleFor(name)||(name==="Banyak dan Sedikit"&&lesson.id===BANDING_LESSON&&lesson.published_version_id===BANDING_VERSION&&lesson.topic_name===BANDING_NAME)) &&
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
  const existing=rows.find(x=>x.id===BANDING_LESSON&&x.title===BANDING_NAME&&x.student_ready===true);
  if(existing&&current?.title===titleFor("Kenali 21 hingga 100"))return existing;
  if(current?.id===BANDING_LESSON&&current.title===BANDING_NAME){
    const next=rows.filter(x=>x.student_ready===true&&x.title===titleFor("Kenali Nilai Tempat dan Nilai Digit"));
    return next.length===1?next[0]:null;
  }
  const index=numberTextbookStop({id:current?.id,topic_name:current?.title})?.stop;
  if(!index||index>=NUMBER_TEXTBOOK_STOPS.length)return null;
  const name=NUMBER_TEXTBOOK_STOPS[index];
  const knownId=NUMBER_REVIEW[name].mode==="published"?NUMBER_REVIEW[name].id:null;
  const matches=rows.filter(row=>row.student_ready===true&&row.title===titleFor(name)
    &&typeof row.id==="string"&&row.id.trim()&&(!knownId||row.id===knownId));
  return matches.length===1?matches[0]:null;
}
