export const TWENTY_LESSON_ID = "6b1809819764159d77cc0d40";

export function kenaliTwentyPublishedVersion(lesson) {
  return lesson?.id === TWENTY_LESSON_ID && lesson.content_status === "published" &&
    typeof lesson.published_version_id === "string" && lesson.published_version_id
    ? lesson.published_version_id : null;
}

export async function readKenaliTwentyCatalogStatus(invoke, token, versionId) {
  if (!token || !versionId) return "unknown";
  try {
    const response = await invoke("completeKenaliTwentyPractice", {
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
