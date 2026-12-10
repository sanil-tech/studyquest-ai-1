import { base44RecordTime } from "./recordTime.mjs";

export function studentStudyHistory({ completions = [], sessions = [], quizzes = [] } = {}) {
  const seenCompletions = new Set();
  return [
    ...completions.filter((row) => {
      if (!row.lesson_id || seenCompletions.has(row.lesson_id)) return false;
      seenCompletions.add(row.lesson_id);
      return true;
    }).map((row) => ({
      id: `lesson:${row.id}`, title: row.title || "Subtopik", date: row.completed_at, label: "Misi selesai",
    })),
    ...sessions.map((row) => ({
      id: `session:${row.id}`, title: row.topic_name || "Sesi belajar", date: row.created_date,
      label: Number.isFinite(row.duration_minutes) && row.duration_minutes > 0 ? `Sesi belajar · ${row.duration_minutes} minit` : "Sesi belajar",
    })),
    ...quizzes.map((row) => ({
      id: `quiz:${row.id}`, title: row.topic_name || "Kuiz", date: row.completed_at || row.created_date,
      label: Number.isFinite(row.score) && row.score >= 0 && row.score <= 100 ? `Kuiz · ${row.score}%` : "Kuiz",
    })),
  ].sort((a, b) => (base44RecordTime(b.date) ?? -Infinity) - (base44RecordTime(a.date) ?? -Infinity)).slice(0, 5);
}
