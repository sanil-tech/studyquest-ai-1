export function coinActivity(tx) {
  const raw = Number(tx.amount ?? 0);
  const amount = Number.isFinite(raw) ? Math.abs(raw) : 0;
  const earned = tx.type === "earn" || (tx.type !== "spend" && raw > 0);
  const reason = typeof tx.reason === "string" ? tx.reason.trim() : "";
  const mission = /^Tamat subtopik:\s*(.+?)\s+—\s+(.+)$/i.exec(reason);
  return {
    earned, amount, sign: amount === 0 ? "" : earned ? "+" : "−",
    title: mission?.[2] || reason || (earned ? "Syiling diperoleh" : "Ganjaran ditebus"),
    topic: mission?.[1] || null,
    accessibleAmount: amount === 0 ? "0 syiling" : `${amount} syiling ${earned ? "diperoleh" : "digunakan"}`,
  };
}
