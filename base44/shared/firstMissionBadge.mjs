export const FIRST_MISSION_BADGE = Object.freeze({
  id: "first_mission",
  name: "Langkah Pertama",
  description: "Selesaikan misi pembelajaran pertama.",
  icon: "🌱",
});

export function hasFirstMissionBadge(progress, completions) {
  return progress?.first_mission_completed === true ||
    (Array.isArray(completions) && completions.some((row) => row?.completion_status === "completed"));
}
