// The pilot entry is deliberately scoped to one published lesson, not an SP code.
const canonicalTitle = (value) => String(value ?? "")
  .normalize("NFKC").trim().toLowerCase()
  .replace(/\s*[\u2013\u2014-]\s*/g, " — ").replace(/\s+/g, " ");

export function findPublishedKenaliSifar(lessons, topicId) {
  if (!topicId || !Array.isArray(lessons)) return null;
  const matches = lessons.filter((lesson) => lesson?.topic_id === topicId &&
    lesson.content_status === "published" &&
    typeof lesson.published_version_id === "string" && lesson.published_version_id.trim() &&
    canonicalTitle(lesson.subject_name) === "matematik" &&
    ["nombor hingga 100 — kenali sifar", "kenali sifar"].includes(canonicalTitle(lesson.topic_name)));
  // If a migration left duplicates, do not silently pick the wrong pupil content.
  return matches.length === 1 ? matches[0] : null;
}

export function getKenaliSifarPath(subjectId, topicId, versionId) {
  return `/study/${encodeURIComponent(subjectId)}/${encodeURIComponent(topicId)}?lesson_version_id=${encodeURIComponent(versionId)}&module=kenali-sifar`;
}

export function isExpectedPublishedVersion(packageData, versionId, topicId) {
  return Boolean(versionId && topicId &&
    packageData?.version?.id === versionId &&
    packageData?.lesson?.status === "published" &&
    packageData?.curriculum_context?.topic_id === topicId &&
    canonicalTitle(packageData?.curriculum_context?.subject_name) === "matematik" &&
    canonicalTitle(packageData?.curriculum_context?.form_level) === "tahun 1");
}
