// base44/shared/engineGraders/susunanKp2027Grader.mjs
// Pilot A server-only grader binding for Susunan Nombor (KP2027 SP 1.1.3).
// Never imported by frontend code under src/.
import {
  SUSUNAN_LESSON,
  SUSUNAN_VERSION,
  SUSUNAN_NAME,
  SUSUNAN_SP,
  matchesSusunanVersion,
  matchesSusunanHook,
  matchesSusunanBank,
  correctSusunanAnswers,
} from "../kp2027SusunanRelease.mjs";

export const susunanKp2027Grader = Object.freeze({
  missionId: "kp2027-susunan-nombor",
  lessonId: SUSUNAN_LESSON,
  versionId: SUSUNAN_VERSION,
  title: SUSUNAN_NAME,
  spCode: SUSUNAN_SP,
  allowedYears: ["1", "tahun 1"],
  matchesVersion: matchesSusunanVersion,
  matchesHook: matchesSusunanHook,
  matchesBank: matchesSusunanBank,
  gradeAnswers: correctSusunanAnswers,
});
