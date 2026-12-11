// One source of truth for the pupils' reward artwork in the dashboard and celebrations.
export const STUDENT_REWARD_ART = Object.freeze({
  coins: "/assets/studyquest-reward-coins.webp",
  xp: "/assets/studyquest-reward-xp.webp",
});

// A presentation-only sequence; nothing here changes the settlement or wallet.
export const REWARD_TRANSFER_TIMING = Object.freeze({
  firstCoinMs: 240, coinSpacingMs: 100, coinFallMs: 640,
  xpStartMs: 1020, xpFlightMs: 550, eggUpdateMs: 1570,
});
