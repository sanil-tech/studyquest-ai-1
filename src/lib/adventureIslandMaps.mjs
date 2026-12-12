import { ADD_SUB_RELEASE_ORDER, ADD_SUB_TOPIC, addSubTitle, reviewedAddSubMission } from "../../base44/shared/reviewedAddSubRelease.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";
import { numberTextbookStop } from "./numberLiveCatalog.mjs";

export const isFirstIsland = id => id === NUMBER_PRODUCTION_TOPIC || id === ADD_SUB_TOPIC;

export function islandMissionStops(lessons, chapter) {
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
