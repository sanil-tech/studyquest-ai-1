import { ADD_SUB_RELEASE_ORDER, ADD_SUB_TOPIC, addSubTitle, reviewedAddSubMission } from "../../base44/shared/reviewedAddSubRelease.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";
import { numberAdventureStop, hasPublishedBanding } from "./numberLiveCatalog.mjs";
import {STUDIO_SUKATAN_TOPIC,publishedSukatanMission,sukatanTitles} from "../../base44/shared/studioVerifiedContracts.mjs";

export const TIME_ISLAND_TOPIC="6a67751abb108f8219842e86";
export const TIME_ISLAND_STOPS=Object.freeze([
  {name:"Kenali Waktu",sp:["5.1.1"],mission:"kenali-waktu"},
  {name:"Kenali Jam dan Masa",sp:["5.2.1","5.2.2"],mission:"kenali-jam"},
  {name:"Sebut dan Tulis Waktu",sp:["5.2.3"],mission:"sebut-tulis-waktu"},
  {name:"Kenali Hari, Minggu dan Bulan",sp:["5.1.3","5.1.4"],mission:"hari-minggu-bulan"},
  {name:"Selesaikan",sp:["5.3.1"],mission:"selesaikan-masa"},
]);
export function timeIslandCatalog(lessons=[]){
  return TIME_ISLAND_STOPS.flatMap((stop,index)=>{
    const lesson=lessons.find(row=>row?.id&&row.topic_id===TIME_ISLAND_TOPIC&&row.content_status==="published"&&
      row.published_version_id&&row.topic_name==="Masa dan Waktu — "+stop.name&&stop.sp.includes(row.sp_code));
    return lesson?[{...stop,lesson,stop:index+1}]:[];
  });
}
export function sukatanIslandCatalog(lessons=[]){
 return sukatanTitles.flatMap(([key,name],i)=>{
  const row=lessons.find(lesson=>publishedSukatanMission(lesson)?.key===key);
  return row?[{mission:key,name,stop:i+1,lesson:row}]:[];
 });
}
const BENTUK_TEST_SUBJECT="6b151e90593edb261e84dc83", BENTUK_TEST_PUPIL="6b1a31d3238548efccc56988";
const BENTUK_ISOLATED_QA=new Set(["6b1a33b9f2b0ef04d316906d","6b15252462601b532f25bbd1"]);
export const bentukMapVisible=(subject,pupil)=>subject===BENTUK_TEST_SUBJECT&&(pupil===BENTUK_TEST_PUPIL||BENTUK_ISOLATED_QA.has(pupil));
export function publishedProductionBentukOnMap(subject,topic,lesson,pin){
 return subject===pin.subject&&topic===pin.topic&&lesson?.id===pin.lesson&&
  lesson?.content_status==="published"&&lesson.published_version_id===pin.version;
}
export const BENTUK_RELEASE_MARKER="bentuk-3d-reviewed-v1";
export const BENTUK_APPROVED_COVER="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/001efb6f22cd3f2ff3cd1ac2f747591d_bab7-bentuk-3d-pondok-pembukaan-penutup.png";
export function bentukIslandCatalog(lessons=[],topicId){
 const rows=lessons.filter(x=>topicId&&x?.topic_id===topicId&&x.id&&x.content_status==="published"&&
  x.published_version_id&&x.subject_name==="Matematik"&&x.topic_name==="Bentuk — Bentuk 3D"&&
  x.sp_code==="7.1.1"&&x.source_textbook_version===BENTUK_RELEASE_MARKER);
 return rows.length===1?[{mission:"kenali-bentuk-3d",name:"Bentuk 3D",stop:1,lesson:rows[0]}]:[];
}
export const adventureChapterKey=id=>id===ADD_SUB_TOPIC?"add-sub":id===TIME_ISLAND_TOPIC?"time":id===STUDIO_SUKATAN_TOPIC?"sukatan":"number";

export const isFirstIsland = id => id === NUMBER_PRODUCTION_TOPIC || id === ADD_SUB_TOPIC;

export function islandMissionStops(lessons, chapter, topicId) {
  if(chapter==="bentuk")return bentukIslandCatalog(lessons,topicId);
  if(chapter==="time")return timeIslandCatalog(lessons);
  if(chapter==="sukatan")return sukatanIslandCatalog(lessons);
  const kp2027=chapter==="number"&&hasPublishedBanding(lessons);
  return lessons.flatMap(lesson => {
    if (chapter !== "add-sub") {
      const place = numberAdventureStop(lesson,kp2027);
      return place ? [{...place, lesson}] : [];
    }
    const mission = reviewedAddSubMission(lesson);
    return mission ? [{
      mission, stop: ADD_SUB_RELEASE_ORDER.indexOf(mission) + 1,
      name: addSubTitle(mission).split(" — ")[1], lesson,
    }] : [];
  }).sort((a,b) => a.stop-b.stop);
}

export function islandMissionAction(subjectId, topicId, lessonId, status, chapter) {
  const done = status === "completed", resume = status === "in_progress";
  const unknown = status == null || status === "unknown" || status === "loading";
  return {
    state: done ? "done" : resume ? "resume" : unknown ? "unknown" : "new",
    label: done ? "Selesai" : resume ? "Sedang belajar" : unknown ? "Status belum tersedia" : "Belum mula",
    verb: done ? (chapter === "add-sub" ? "Ulang kaji" : "Buka semula") : resume ? "Sambung misi" : unknown ? "Buka misi" : "Mula misi",
    to: chapter==="bentuk"?"/study/bentuk?topicId="+encodeURIComponent(topicId)+"&lessonId="+encodeURIComponent(lessonId)+"&subjectId="+encodeURIComponent(subjectId):"/study/"+encodeURIComponent(subjectId)+"/"+encodeURIComponent(topicId)+"?lessonId="+encodeURIComponent(lessonId)+(chapter === "add-sub" && done ? "&ulang=1" : ""),
  };
}
