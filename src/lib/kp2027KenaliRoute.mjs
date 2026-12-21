import { schoolGrade } from "./studentSubjectCatalog.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";
import { ADD_SUB_SUBJECT } from "../../base44/shared/reviewedAddSubRelease.mjs";
import { title as SIFAR_SEPULUH_TITLE } from "./kp2027SifarSepuluh.mjs";
import { islandMissionAction } from "./adventureIslandMaps.mjs";
export const KP2027_KENALI_TITLE="Kenali 1–9";
export const KP2027_LABEL="KP2027 · Standard Kurikulum";
export const KSSR_KENALI_SIFAR_ID="6b0f56ff80badfbfdf2a8fbf";
export { SIFAR_SEPULUH_TITLE };
export const KSSR_KENALI_TEN_ID="6b17fb6747998697494cbba2";
export const KP2027_KENALI_SLOT=islandMissionAction(ADD_SUB_SUBJECT,NUMBER_PRODUCTION_TOPIC,KSSR_KENALI_TEN_ID,"new","number").to;
export const isKp2027KenaliSlot=(lessonId,topicId)=>lessonId===KSSR_KENALI_TEN_ID && topicId===NUMBER_PRODUCTION_TOPIC;
export const isKp2027SifarSlot=(lessonId,topicId)=>lessonId===KSSR_KENALI_SIFAR_ID&&topicId===NUMBER_PRODUCTION_TOPIC;
export function canOpenKp2027Kenali(studentId, data) {
  if (!studentId || data?.success !== true || data.user?.id !== studentId) return false;
  const grade=schoolGrade(data.user.education_level || data.user.school_year || data.user.grade_year || data.user.form_level);
  return grade?.stage === "primary" && grade.number === 1;
}
