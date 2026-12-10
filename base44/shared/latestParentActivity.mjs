// Compare database timestamps consistently; a timestamp without an offset is UTC.
export function latestParentActivity(completions = [], sessions = []) {
  const events = [
    ...completions.map(row => ({ kind: "mission", date: row.completed_at })),
    ...sessions.map(row => ({ kind: "session", date: row.created_date || row.created_at })),
  ];
  const millis = value => {
    if (typeof value !== "string") return NaN;
    const iso = value.replace(" ", "T");
    return Date.parse(/T\\d\\d:\\d\\d:\\d\\d(?:\\.\\d+)?$/.test(iso) ? iso + "Z" : iso);
  };
  return events.filter(e => Number.isFinite(millis(e.date))).sort((a,b) => millis(b.date) - millis(a.date))[0] ?? null;
}
