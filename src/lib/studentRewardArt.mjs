// One source of truth for the pupils' reward artwork in the dashboard and celebrations.
export const STUDENT_REWARD_ART = Object.freeze({
  coins: "/assets/studyquest-reward-coins.webp",
  xp: "/assets/studyquest-reward-xp.webp",
});

// A presentation-only sequence; nothing here changes the settlement or wallet.
export const REWARD_TRANSFER_TIMING = Object.freeze({
  firstCoinMs: 780, coinSpacingMs: 115, coinFallMs: 700,
  xpStartMs: 1990, xpFlightMs: 540, eggUpdateMs: 2530, audioQuietMs: 240,
});
