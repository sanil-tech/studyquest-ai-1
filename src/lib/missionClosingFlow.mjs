// Presentation only: completion and reward persistence remain server-owned.
export function missionClosingGate({ active, artReady, hasClip, voiceEnabled, voiceStatus }) {
  if (!active || !artReady) return "waiting";
  if (!hasClip || !voiceEnabled || voiceStatus === "blocked") return "manual";
  return voiceStatus === "ended" ? "auto" : "waiting";
}

export function previewMissionAward(id) {
  return {
    status: "awarded", coins: 5, xp: 15,
    celebration: { receipt: "preview:" + id, coinsBefore: 10, coinsAfter: 15, xpBefore: 30, xpAfter: 45 },
  };
}
