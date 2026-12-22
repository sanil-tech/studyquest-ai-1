import {KEDUDUKAN_LESSON,KEDUDUKAN_VERSION,KEDUDUKAN_NAME} from "../../base44/shared/kp2027KedudukanRelease.mjs";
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
  if(lesson?.id===KEDUDUKAN_LESSON&&name==="Kedudukan Nombor")return {name,stop:15};
  const index = NUMBER_TEXTBOOK_STOPS.indexOf(name);
  return index < 0 ? null : { name, stop: index + 1 };
}

// StudyQuest splits naming/writing into smaller missions. The first three KP2027
// learning standards put number recognition and writing before comparison and order.
// Keep the older material available, without inserting it into this learner path.
const KP2027_NUMBER_CORE = Object.freeze([
 "Kenali 1 hingga 10","Kenali Sifar","Kenali 11 hingga 20","Tulis 11 hingga 20",
 "Kenali 21 hingga 100",BANDING_TITLE,"Susunan Nombor","Kedudukan Nombor"
]);
const KP2027_NUMBER_ORDER = [...KP2027_NUMBER_CORE,
 ...NUMBER_TEXTBOOK_STOPS.filter(name=>!KP2027_NUMBER_CORE.includes(name)&&name!=="Banyak dan Sedikit")];
export const KP2027_NUMBER_CORE_COUNT=KP2027_NUMBER_CORE.length;
export function hasPublishedBanding(lessons){
 return (lessons||[]).some(x=>x?.id===BANDING_LESSON&&x.topic_id===BANDING_TOPIC&&
 x.content_status==="published"&&x.published_version_id===BANDING_VERSION&&x.topic_name===BANDING_NAME);
}
export function numberAdventureStop(lesson,kp2027){
 const legacy=numberTextbookStop(lesson);
 if(!legacy||!kp2027)return legacy;
 const index=KP2027_NUMBER_ORDER.indexOf(legacy.name);
 return index<0?null:{...legacy,artIndex:legacy.stop-1,stop:index+1};
}

// A chapter shell, draft or duplicate does not count as a released subtopic.
export function numberLiveCatalog(lessons) {
  const live=[...NUMBER_TEXTBOOK_STOPS,"Kedudukan Nombor"].flatMap((name) => {
    const matches = (lessons || []).filter((lesson) =>
      lesson?.topic_id === NUMBER_PRODUCTION_TOPIC &&
      (lesson.topic_name === titleFor(name)||(name==="Banyak dan Sedikit"&&lesson.id===BANDING_LESSON&&lesson.published_version_id===BANDING_VERSION&&lesson.topic_name===BANDING_NAME)) &&
      lesson.content_status === "published" &&
      typeof lesson.published_version_id === "string" &&
      lesson.published_version_id.trim() &&
      typeof lesson.id === "string" &&
      lesson.id.trim()
    );
    if(name==="Kedudukan Nombor")return matches.filter(l=>l.id===KEDUDUKAN_LESSON&&l.published_version_id===KEDUDUKAN_VERSION).slice(0,1);
    const knownId = NUMBER_REVIEW[name]?.mode === "published" ? NUMBER_REVIEW[name].id : null;
    if (knownId) return matches.filter((lesson) => lesson.id === knownId).slice(0, 1);
    return matches.length === 1 ? matches : [];
  });
  return hasPublishedBanding(live)?live.sort((a,b)=>numberAdventureStop(a,true).stop-numberAdventureStop(b,true).stop):live;
}

// Do not jump over an unavailable lesson or open a draft from the reward dialog.
export function nextPublishedNumberSibling(siblings,currentId){
  const rows=Array.isArray(siblings)?siblings:[];
  const current=rows.find(row=>row.id===currentId);
  const existing=rows.find(x=>x.id===BANDING_LESSON&&x.title===BANDING_NAME&&x.student_ready===true);
  if(existing&&current){
    const name=numberTextbookStop({id:current.id,topic_name:current.title})?.name;
    const index=KP2027_NUMBER_CORE.indexOf(name);
    if(index>=0){
      if(index===KP2027_NUMBER_CORE.length-1)return null;
      const want=KP2027_NUMBER_CORE[index+1];
      const matches=rows.filter(x=>x.student_ready===true&&x.title===titleFor(want)&&
        (want==="Kedudukan Nombor"?x.id===KEDUDUKAN_LESSON:want===BANDING_TITLE?x.id===BANDING_LESSON:
          NUMBER_REVIEW[want]?.mode!=="published"||x.id===NUMBER_REVIEW[want].id));
      return matches.length===1?matches[0]:null;
    }
  }
  const index=numberTextbookStop({id:current?.id,topic_name:current?.title})?.stop;
  if(!index||index>=NUMBER_TEXTBOOK_STOPS.length)return null;
  const name=NUMBER_TEXTBOOK_STOPS[index];
  const knownId=NUMBER_REVIEW[name]?.mode==="published"?NUMBER_REVIEW[name].id:null;
  const matches=rows.filter(row=>row.student_ready===true&&row.title===titleFor(name)
    &&typeof row.id==="string"&&row.id.trim()&&(!knownId||row.id===knownId));
  return matches.length===1?matches[0]:null;
}
