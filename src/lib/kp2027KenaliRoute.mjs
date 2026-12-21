import { schoolGrade } from "./studentSubjectCatalog.mjs";
export const KP2027_KENALI_ROUTE="/study/kp2027/kenali-1-9";
export const KSSR_KENALI_TEN_ID="6b17fb6747998697494cbba2";
export function canOpenKp2027Kenali(studentId, data) {
  if (!studentId || data?.success !== true || data.user?.id !== studentId) return false;
  const grade=schoolGrade(data.user.education_level || data.user.school_year || data.user.grade_year || data.user.form_level);
  return grade?.stage === "primary" && grade.number === 1;
}
