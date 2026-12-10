import { NUMBER_CHAPTER, NUMBER_REVIEW } from "./numberChapterReview.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";

const titleFor = (name) => `${NUMBER_CHAPTER} — ${name}`;
const names = Object.keys(NUMBER_REVIEW).filter((name) => name !== "Selesaikan");
export const NUMBER_LESSON_TOTAL = names.length;

// A chapter shell, draft or duplicate does not count as a released subtopic.
export function numberLiveCatalog(lessons) {
  return names.flatMap((name) => {
    const matches = (lessons || []).filter((lesson) =>
      lesson?.topic_id === NUMBER_PRODUCTION_TOPIC &&
      lesson.topic_name === titleFor(name) &&
      lesson.content_status === "published" &&
      typeof lesson.published_version_id === "string" &&
      lesson.published_version_id.trim() &&
      typeof lesson.id === "string" &&
      lesson.id.trim()
    );
    const knownId = NUMBER_REVIEW[name].mode === "published" ? NUMBER_REVIEW[name].id : null;
    if (knownId) return matches.filter((lesson) => lesson.id === knownId).slice(0, 1);
    return matches.length === 1 ? matches : [];
  });
}
