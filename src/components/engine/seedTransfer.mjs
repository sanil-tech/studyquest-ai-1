// Deterministic pointer gesture and bounded transfer rules for Ikatan Nombor.
export function seedTransferDelta({ from, target, moved, cancelled = false, enabled = true }) {
  if (!enabled || cancelled || !["a", "b"].includes(from)) return 0;
  const opposite = from === "a" ? "b" : "a";
  if (moved && target !== opposite) return 0;
  if (!moved && target !== from && target !== opposite) return 0;
  return from === "a" ? -1 : 1;
}
export function boundedSeedTransfer(partA, delta, total, minPart = 0, maxPart = 9) {
  if (![partA, total, minPart, maxPart].every(Number.isInteger) || ![-1, 1].includes(delta)) return partA;
  const next = partA + delta;
  return next >= Math.max(minPart, total - maxPart) && next <= Math.min(maxPart, total - minPart) ? next : partA;
}
