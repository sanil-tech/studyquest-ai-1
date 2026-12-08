export const PENCIL_IDS = [1, 2];

export function isPencilBoxCard(index, card) {
  const text = String(card?.text || "");
  return index === 0 && /\bpensel\b/i.test(text) && /\bkotak\b/i.test(text) &&
    /\b(?:dua|2)\b/i.test(text) && /\bkeluarkan\b/i.test(text) && /\bkosong\b/i.test(text);
}

export function removePencil(remaining, id) {
  return remaining.includes(id) ? remaining.filter(pencil => pencil !== id) : remaining;
}

export function isPencilDrag(dx, dy) {
  return Math.hypot(dx, dy) >= 10;
}

export function isOutsidePencilBox(x, y, board) {
  if (!board?.width || !board?.height) return false;
  const rx = (x - board.left) / board.width;
  const ry = (y - board.top) / board.height;
  return rx < 0.07 || rx >= 0.61 || ry <= 0.21 || ry >= 0.86;
}
