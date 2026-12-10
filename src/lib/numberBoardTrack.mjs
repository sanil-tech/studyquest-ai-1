export function numberBoardState(q, chosen) {
  const sorted = q.kind === "sort";
  const done = chosen.length === (sorted ? q.answer.length : 1);
  const values = sorted
    ? Array.from({ length: q.answer.length }, (_, i) => chosen[i] ?? null)
    : q.sequence.map((number, i) => i === q.gapAt ? chosen[0] ?? null : number);
  const focus = !sorted && q.prompt.includes("selepas") ? q.gapAt - 1
    : !sorted && q.prompt.includes("sebelum") ? q.gapAt + 1 : undefined;
  return {
    values,
    focus,
    active: done ? undefined : sorted ? chosen.length : q.gapAt,
    resolved: done && !sorted ? q.gapAt : undefined,
    caption: sorted ? "Tanda yang kamu susun" : done ? "Laluan lengkap" : "Cari nombor yang hilang",
  };
}
