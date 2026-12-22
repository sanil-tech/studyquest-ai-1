// base44/shared/engineGraders/ikatanNomborKp2027Grader.mjs
// Pilot B server-only grader & canonical bank validator for Ikatan Nombor KP2027 (SK 1.2, SP 1.2.1).
// Never imported into production student bundles under src/.
import {
  IKATAN_SCOPE,
  IKATAN_CORE,
  IKATAN_BONUS,
  IKATAN_FINISH_QUESTION,
  IKATAN_CUBA,
} from "../kp2027IkatanModel.mjs";

export const IKATAN_DRAFT_LESSON = "pilot-b-ikatan-nombor-draft-lesson";
export const IKATAN_DRAFT_VERSION = "pilot-b-ikatan-nombor-v1-draft";
export const IKATAN_DRAFT_TOPIC = "6a67751abb108f8219842e83";
export const IKATAN_DRAFT_SUBJECT = "6a3f275441dc4ee0d0d5abe9";
export const IKATAN_DRAFT_NAME = "Nombor hingga 100 — Ikatan Nombor";
export const IKATAN_MARKER = "kp2027-ikatan-s326-pilot-b";

const QUESTION_BY_ID = new Map(
  [...IKATAN_CUBA.filter((q) => q.interactionMode === "single_choice"), ...IKATAN_CORE, ...IKATAN_BONUS, IKATAN_FINISH_QUESTION].map(
    (q) => [q.id, q]
  )
);

/**
 * Server-authoritative single-question validator (`mode: "check"`).
 * Allows client UI to stay 100% free of Pengukuhan answer keys and exclusive post-answer reasons.
 */
export function checkIkatanSingleAnswer(questionId, submittedValue) {
  const q = QUESTION_BY_ID.get(questionId);
  if (!q || !Array.isArray(q.answer)) {
    return { valid: false, correct: false, reason: null };
  }
  const normalized = Array.isArray(submittedValue) ? submittedValue[0] : submittedValue;
  const correct = q.answer[0] === normalized;
  return {
    valid: true,
    correct,
    reason: correct ? q.reason : null,
  };
}

export function ikatanCanonicalBank(status = "draft") {
  return [...IKATAN_CORE, ...IKATAN_BONUS].map((q, idx) => ({
    lesson_id: IKATAN_DRAFT_LESSON,
    topic_id: IKATAN_DRAFT_TOPIC,
    subject_id: IKATAN_DRAFT_SUBJECT,
    lesson_version_id: IKATAN_DRAFT_VERSION,
    question_id: `${IKATAN_DRAFT_VERSION}-${q.id}`,
    question_type: "mcq",
    question: q.title,
    correct_answer: String(q.answer[0]),
    options_json: JSON.stringify(q.choices.map((c) => c.label)),
    explanation: q.reason,
    standard_pembelajaran: IKATAN_SCOPE.sp,
    quiz_type: "practice",
    skill_tag: `kp2027-ikatan:${q.skill}`,
    difficulty: idx < 4 ? "easy" : idx < 10 ? "medium" : "hard",
    status,
  }));
}

export function matchesIkatanHook(payload) {
  return (
    payload?.ikatan_revision === IKATAN_MARKER &&
    payload?.curriculum_edition === "KP2027" &&
    payload?.core_count === IKATAN_CORE.length &&
    payload?.bonus_count === IKATAN_BONUS.length
  );
}

export function matchesIkatanVersion(lesson, version) {
  return (
    lesson?.id === IKATAN_DRAFT_LESSON &&
    lesson?.topic_id === IKATAN_DRAFT_TOPIC &&
    lesson?.published_version_id === IKATAN_DRAFT_VERSION &&
    lesson?.content_status === "published" &&
    lesson?.subject_name === "Matematik" &&
    lesson?.sp_code === IKATAN_SCOPE.sp &&
    lesson?.topic_name === IKATAN_DRAFT_NAME &&
    version?.id === IKATAN_DRAFT_VERSION &&
    version?.lesson_id === IKATAN_DRAFT_LESSON &&
    version?.status === "published" &&
    version?.year_level === "Tahun 1" &&
    version?.sp_code === IKATAN_SCOPE.sp
  );
}

export function matchesIkatanBank(rows, status = "published") {
  const expected = ikatanCanonicalBank(status);
  return (
    Array.isArray(rows) &&
    rows.length === expected.length &&
    expected.every((w) => {
      const matching = rows.filter((r) => r.question_id === w.question_id);
      return matching.length === 1 && Object.keys(w).every((k) => matching[0][k] === w[k]);
    })
  );
}

export function correctIkatanAnswers(answers, mode) {
  const set = mode === "complete" ? IKATAN_CORE : mode === "bonus" ? IKATAN_BONUS : null;
  return (
    Boolean(set) &&
    Array.isArray(answers) &&
    answers.length === set.length &&
    set.every((q, i) => {
      const a = answers[i];
      return (
        a &&
        typeof a === "object" &&
        Object.keys(a).length === 2 &&
        typeof a.independent === "boolean" &&
        Array.isArray(a.answer) &&
        a.answer.length === 1 &&
        a.answer[0] === q.answer[0]
      );
    })
  );
}

export const ikatanNomborKp2027Grader = Object.freeze({
  missionId: "kp2027-ikatan-nombor",
  lessonId: IKATAN_DRAFT_LESSON,
  versionId: IKATAN_DRAFT_VERSION,
  title: IKATAN_DRAFT_NAME,
  spCode: IKATAN_SCOPE.sp,
  allowedYears: ["1", "tahun 1"],
  matchesVersion: matchesIkatanVersion,
  matchesHook: matchesIkatanHook,
  matchesBank: matchesIkatanBank,
  gradeAnswers: correctIkatanAnswers,
  checkSingle: checkIkatanSingleAnswer,
});
