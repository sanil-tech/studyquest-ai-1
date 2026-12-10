/** Retry a published reviewed lesson's critical content, never fall back to another lesson. */
export async function readRequiredReviewedBlocks(fetchBlocks, matches, wait = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  for (const delay of [0, 180, 420]) {
    if (delay) await wait(delay);
    try {
      const rows = await fetchBlocks();
      if (Array.isArray(rows) && rows.filter(row => row && matches(row)).length === 1) return rows;
    } catch {
      // Treat intermittent data reads as unavailable; allow bounded recovery.
    }
  }
  return null;
}
