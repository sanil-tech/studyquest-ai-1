const only = (o, keys) => o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).every(k=>keys.includes(k));
const answers = (items, pool) => {
  if (!Array.isArray(items) || !Array.isArray(pool) || items.length > pool.length) return false;
  return items.every((item,i)=>only(item,["first","solved"]) && Number.isInteger(item.first)
    && item.first>=0 && item.first<pool[i].choices.length && item.solved===pool[i].correct);
};
export function readJourneyCheckpoint(row, version) {
  if (row?.journey_checkpoint_version !== version || typeof row?.journey_checkpoint_json !== "string") return null;
  try { return JSON.parse(row.journey_checkpoint_json); } catch { return null; }
}
export function validJourneyCheckpoint(cp, journey) {
  return only(cp,["stage","round","core","bonus"]) && Number.isInteger(cp.stage) && cp.stage>=0 && cp.stage<=4
    && ["core","practice"].includes(cp.round) && answers(cp.core,journey.coreQuestions) && answers(cp.bonus,journey.optionalQuestions)
    && (cp.stage===4 || (cp.round==="core" && cp.core.length===0 && cp.bonus.length===0))
    && (cp.round==="practice" ? cp.core.length===journey.coreQuestions.length : cp.bonus.length===0);
}
function rank(cp) {return cp.stage*100+(cp.round==="practice"?20:0)+cp.core.length+cp.bonus.length;}
export function mergeJourneyCheckpoint(old, next, journey) {
  if (!validJourneyCheckpoint(next,journey)) return null;
  if (validJourneyCheckpoint(old,journey) && rank(old)>=rank(next)) return old;
  return next;
}
