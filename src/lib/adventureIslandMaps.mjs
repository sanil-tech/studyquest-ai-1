import { ADD_SUB_RELEASE_ORDER, ADD_SUB_TOPIC, addSubTitle, reviewedAddSubMission } from "../../base44/shared/reviewedAddSubRelease.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";
import { numberTextbookStop } from "./numberLiveCatalog.mjs";
import {STUDIO_SUKATAN_TOPIC,STUDIO_VERIFIED_COMPLETION,SUKATAN_SCOPE,sukatanTitles} from "../../base44/shared/studioVerifiedContracts.mjs";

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
 return sukatanTitles.flatMap(([key,name,sp],i)=>{
  const scope=SUKATAN_SCOPE[key];
  const row=lessons.find(l=>l?.id&&l.topic_id===scope.topicId&&l.topic_name===scope.displayName&&l.sp_code===sp&&
   l.content_status==="published"&&l.published_version_id&&l.source_textbook_version===STUDIO_VERIFIED_COMPLETION);
  return row?[{mission:key,name,stop:i+1,lesson:row}]:[];
 });
}
export const adventureChapterKey=id=>id===ADD_SUB_TOPIC?"add-sub":id===TIME_ISLAND_TOPIC?"time":id===STUDIO_SUKATAN_TOPIC?"sukatan":"number";

export const isFirstIsland = id => id === NUMBER_PRODUCTION_TOPIC || id === ADD_SUB_TOPIC;

export function islandMissionStops(lessons, chapter) {
  if(chapter==="time")return timeIslandCatalog(lessons);
  if(chapter==="sukatan")return sukatanIslandCatalog(lessons);
  return lessons.flatMap(lesson => {
    if (chapter !== "add-sub") {
      const place = numberTextbookStop(lesson);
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
    to: "/study/"+encodeURIComponent(subjectId)+"/"+encodeURIComponent(topicId)+"?lessonId="+encodeURIComponent(lessonId)+(chapter === "add-sub" && done ? "&ulang=1" : ""),
  };
}
