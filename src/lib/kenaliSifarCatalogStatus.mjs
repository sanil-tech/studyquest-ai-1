import { ZERO_AUDIO_LESSON_ID } from "../../base44/shared/kenaliSifarAudioPlan.mjs";

export function kenaliSifarPublishedVersion(lesson) {
  return lesson?.id === ZERO_AUDIO_LESSON_ID && lesson.content_status === "published" &&
    typeof lesson.published_version_id === "string" && lesson.published_version_id
    ? lesson.published_version_id : null;
}

export async function readKenaliSifarCatalogStatus(invoke, token, versionId) {
  if (!token || !versionId) return "unknown";
  try {
    const response = await invoke("completeKenaliSifarPractice", {
      mode: "read",
      lesson_version_id: versionId,
      child_session_token: token,
    });
    const data = response?.data;
    if (data?.success === true && typeof data.completed === "boolean") {
      return data.completed ? "completed" : data.checkpoint ? "in_progress" : "not_started";
    }
  } catch {
    // An unavailable progress check must not look like a lost completion.
  }
  return "unknown";
}
