// base44/shared/learningEngineProgress.mjs
// Unified server-authoritative progress & reward engine for Learning Engine v1.
// Preserves 100% of StudyQuest's fail-closed security, O(1) entity_list quota discipline,
// atomic double-credit protection, and zero-TP observation guarantees.
import {
  finishValidatedSubtopic,
  finishValidatedSubtopicBonus,
  withSubtopicPupilLock,
} from "./subtopicCompletionReward.mjs";

const MODE_INPUT_KEYS = Object.freeze({
  read: new Set(["lesson_version_id", "child_session_token", "mode"]),
  check: new Set(["lesson_version_id", "child_session_token", "mode", "question_id", "choice_value", "attempt"]),
  complete: new Set(["lesson_version_id", "child_session_token", "mode", "answers"]),
  bonus: new Set(["lesson_version_id", "child_session_token", "mode", "answers"]),
});

const fail = (status, error) => ({ status, body: { success: false, error } });
const ok = (body) => ({ status: 200, body: { success: true, ...body } });
const norm = (x) => String(x ?? "").trim().toLowerCase();
const isValidScalarChoice = (v) =>
  (typeof v === "string" && v.length > 0 && v.length <= 40) ||
  (typeof v === "number" && Number.isFinite(v));

/**
 * Resolves a registered mission grader by pinned lesson_version_id.
 */
export function resolveEngineGrader(versionId, graders = []) {
  if (typeof versionId !== "string" || !versionId.trim()) return null;
  return graders.find((g) => g?.versionId === versionId) || null;
}

/**
 * Executes server-authoritative read/check/complete/bonus progress operations for any
 * Learning Engine v1 mission grader.
 */
export async function enginePracticeOperation(db, studentId, input, grader) {
  const allowedKeys = input && typeof input.mode === "string" ? MODE_INPUT_KEYS[input.mode] : null;
  if (
    !grader ||
    !input ||
    !allowedKeys ||
    input.lesson_version_id !== grader.versionId ||
    Object.keys(input).some((k) => !allowedKeys.has(k))
  ) {
    return fail(400, "Permintaan misi tidak sah.");
  }

  if (input.mode === "check") {
    const attemptValid =
      input.attempt === undefined ||
      (Number.isInteger(input.attempt) && input.attempt >= 1 && input.attempt <= 20);
    if (
      typeof input.question_id !== "string" ||
      !input.question_id.trim() ||
      !isValidScalarChoice(input.choice_value) ||
      !attemptValid
    ) {
      return fail(400, "Format semakan jawapan tidak sah.");
    }
  }

  const allowedYears = grader.allowedYears || ["1", "tahun 1"];
  const [student, lesson, version] = await Promise.all([
    db.User.get(studentId),
    db.Lesson.get(grader.lessonId),
    db.LessonVersion.get(grader.versionId),
  ]);

  const pupilYear = norm(student?.school_year || student?.year_level || student?.form_level);
  if (
    student?.id !== studentId ||
    student.is_child_account !== true ||
    norm(student.app_role) !== "student" ||
    student.account_locked ||
    ["inactive", "disabled", "suspended"].includes(norm(student.status)) ||
    !allowedYears.includes(pupilYear)
  ) {
    return fail(403, "Gunakan profil murid Tahun 1 yang aktif.");
  }

  if (!grader.matchesVersion(lesson, version)) {
    return fail(404, "Versi misi tidak tersedia.");
  }

  const [blocks, bank] = await Promise.all([
    db.LessonBlock.filter({ lesson_version_id: grader.versionId, status: "published" }),
    db.QuestionBank.filter({ lesson_version_id: grader.versionId, status: "published" }),
  ]);

  const hooks = blocks.filter((b) => b.block_type === "STORY_HOOK");
  if (hooks.length !== 1 || !grader.matchesHook(hooks[0].payload) || !grader.matchesBank(bank)) {
    return fail(503, "Versi misi belum lengkap.");
  }

  if (input.mode === "check") {
    if (typeof grader.checkSingle !== "function") {
      return fail(400, "Semakan soalan tidak disokong untuk misi ini.");
    }
    const verdict = grader.checkSingle(input.question_id, input.choice_value, input.attempt ?? 1);
    if (!verdict?.valid) return fail(404, "Soalan tidak ditemui.");
    return ok({
      correct: verdict.correct,
      reason: verdict.correct ? verdict.reason : null,
      reasonAudio: verdict.correct ? verdict.reasonAudio ?? null : null,
      resolvedDiagram: verdict.correct ? verdict.resolvedDiagram ?? null : null,
      hint: !verdict.correct ? verdict.hint ?? null : null,
      hintAudio: !verdict.correct ? verdict.hintAudio ?? null : null,
      helperDiagram: !verdict.correct ? verdict.helperDiagram ?? null : null,
    });
  }

  if (input.mode !== "read" && !grader.gradeAnswers(input.answers, input.mode)) {
    return fail(422, "Lengkapkan semua jawapan dengan betul dahulu.");
  }

  // `independent` is a learning observation only; never write TP or claim mastery.
  const lockKey = `engine:${grader.missionId}:${studentId}`;
  return withSubtopicPupilLock(lockKey, async () => {
    const load = () =>
      db.LessonProgress.filter({ student_id: studentId, lesson_id: grader.lessonId }, undefined, 2);
    let rows = await load();
    const unique = (rs) =>
      Array.isArray(rs) &&
      rs.length <= 1 &&
      rs.every((r) => r.id && r.student_id === studentId && r.lesson_id === grader.lessonId);

    if (!unique(rows)) return fail(409, "Rekod kemajuan perlu disemak.");

    if (input.mode === "read") {
      return ok({
        completed: rows[0]?.completion_status === "completed",
        bonusClaimed: rows[0]?.bonus_reward_state === "settled",
      });
    }

    if (input.mode === "bonus") {
      if (rows[0]?.completion_status !== "completed") {
        return fail(409, "Selesaikan misi utama dahulu.");
      }
      if (rows[0].completion_reward_state && rows[0].completion_reward_state !== "settled") {
        return fail(409, "Ganjaran utama belum disahkan.");
      }
      const { celebration, ...reward } = await finishValidatedSubtopicBonus({
        db,
        studentId,
        lessonId: grader.lessonId,
        title: grader.title,
        requireAtomicClaim: true,
      });
      return reward.status === "core_required"
        ? fail(409, "Selesaikan misi utama dahulu.")
        : ok({ reward, celebration });
    }

    if (rows[0]?.completion_status !== "completed") {
      if (!rows.length) {
        await db.LessonProgress.create({
          student_id: studentId,
          lesson_id: grader.lessonId,
          sp_code: grader.spCode,
          completion_status: "in_progress",
        });
        rows = await load();
      }
      if (
        !unique(rows) ||
        rows.length !== 1 ||
        rows[0].completion_status !== "in_progress" ||
        rows[0].completion_reward_state
      ) {
        return fail(409, "Rekod kemajuan belum dapat disahkan. Cuba lagi.");
      }
    }

    const result = await finishValidatedSubtopic({
      db,
      studentId,
      lessonId: grader.lessonId,
      sp: grader.spCode,
      title: grader.title,
      requireAtomicClaim: true,
      confirmCompletion: true,
    });
    return ok(result);
  });
}
