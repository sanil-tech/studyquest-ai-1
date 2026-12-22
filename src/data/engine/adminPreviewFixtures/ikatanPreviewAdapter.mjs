// src/data/engine/adminPreviewFixtures/ikatanPreviewAdapter.mjs
// ADMIN-PREVIEW ONLY fixture check adapter (lazy-loaded strictly by AdminEnginePilotIkatan).
// Never imported by student routes, LearningEngineShell, or ikatanNomborKp2027Spec.mjs.
// In student runtime, LearningEngineShell calls the server-authoritative endpoint instead.
import { checkIkatanSingleAnswer } from "../../../../base44/shared/engineGraders/ikatanNomborKp2027Grader.mjs";

export async function previewCheckIkatanChoice(q, choice, _idx, attempt = 1) {
  return checkIkatanSingleAnswer(q.id, choice.value, attempt);
}
