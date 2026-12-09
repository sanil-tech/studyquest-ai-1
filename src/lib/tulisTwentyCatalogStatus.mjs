export const TULIS_LESSON_ID = "6b189fbc3d6ad874a6fdb23c";

export function tulisTwentyPublishedVersion(lesson) {
  return lesson?.id === TULIS_LESSON_ID && lesson.content_status === "published" &&
    typeof lesson.published_version_id === "string" && lesson.published_version_id
    ? lesson.published_version_id : null;
}

export async function readTulisTwentyCatalogStatus(invoke, token, versionId) {
  if (!token || !versionId) return "unknown";
  try {
    const response = await invoke("completeTulisTwentyPractice", {
      mode: "read",
      lesson_version_id: versionId,
      child_session_token: token,
    });
    const data = response?.data;
    if (data?.success === true && typeof data.completed === "boolean") {
      return data.completed ? "completed" : "not_started";
    }
  } catch {
    // An unavailable progress check must not look like a lost completion.
  }
  return "unknown";
}