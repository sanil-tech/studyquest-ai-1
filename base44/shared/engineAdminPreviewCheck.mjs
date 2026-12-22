// base44/shared/engineAdminPreviewCheck.mjs
// Server-authoritative, strictly read-only Admin QA Preview checker for Learning Engine v1.
// Enforces authenticated admin privilege on the server, strict input whitelisting,
// zero DB/student mutations, and zero answer-key leaks on wrong answers.

const ALLOWED_KEYS = new Set(["mission_id", "question_id", "choice_value", "attempt"]);
const norm = (x) => String(x ?? "").trim().toLowerCase();

const isValidScalarChoice = (v) =>
  (typeof v === "string" && v.length > 0 && v.length <= 40) ||
  (typeof v === "number" && Number.isFinite(v));

const fail = (status, error) => ({ status, body: { success: false, error } });

/**
 * Verifies an authenticated active administrator account (fail-closed).
 * Rejects unauthenticated callers, child/student accounts, parents, teachers,
 * and locked/inactive accounts.
 */
export function isAuthorizedPreviewAdmin(user) {
  if (!user || typeof user !== "object" || typeof user.id !== "string" || !user.id.trim()) {
    return false;
  }
  if (user.is_child_account === true || user.account_locked === true) {
    return false;
  }
  if (["inactive", "disabled", "suspended"].includes(norm(user.status))) {
    return false;
  }
  const role = norm(user.role);
  const appRole = norm(user.app_role);
  return role === "admin" || appRole === "admin" || user.is_admin === true;
}

/**
 * Pure server-authoritative preview validator.
 * Intentionally takes NO database client so preview checks can NEVER mutate
 * LessonProgress, wallets, XP, coins, TP, or any student record.
 */
export function handleEngineAdminPreviewCheck({ user, input, graders = [] }) {
  if (!user || typeof user !== "object" || typeof user.id !== "string" || !user.id.trim()) {
    return fail(401, "Sesi pentadbir diperlukan untuk pratonton QA.");
  }
  if (!isAuthorizedPreviewAdmin(user)) {
    return fail(403, "Hanya pentadbir berautoriti dibenarkan menyemak pratonton QA ini.");
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return fail(400, "Muatan semakan pratonton tidak sah.");
  }
  if (Object.keys(input).some((k) => !ALLOWED_KEYS.has(k))) {
    return fail(400, "Medan semakan pratonton tidak dibenarkan.");
  }

  const { mission_id: missionId, question_id: questionId, choice_value: choiceValue, attempt } = input;
  const attemptValid =
    attempt === undefined || (Number.isInteger(attempt) && attempt >= 1 && attempt <= 20);

  if (
    typeof missionId !== "string" ||
    !missionId.trim() ||
    missionId.length > 80 ||
    typeof questionId !== "string" ||
    !questionId.trim() ||
    questionId.length > 64 ||
    !isValidScalarChoice(choiceValue) ||
    !attemptValid
  ) {
    return fail(400, "Format semakan jawapan pratonton tidak sah.");
  }

  const grader = graders.find((g) => g?.missionId === missionId);
  if (!grader || typeof grader.checkSingle !== "function") {
    return fail(404, "Misi pratonton tidak ditemui.");
  }

  const verdict = grader.checkSingle(questionId, choiceValue, attempt ?? 1);
  if (!verdict?.valid) {
    return fail(404, "Soalan pratonton tidak ditemui.");
  }

  return {
    status: 200,
    body: {
      success: true,
      preview_only: true,
      mutated: false,
      correct: Boolean(verdict.correct),
      reason: verdict.correct ? verdict.reason ?? null : null,
      resolvedDiagram: verdict.correct ? verdict.resolvedDiagram ?? null : null,
      hint: !verdict.correct ? verdict.hint ?? null : null,
      helperDiagram: !verdict.correct ? verdict.helperDiagram ?? null : null,
    },
  };
}
