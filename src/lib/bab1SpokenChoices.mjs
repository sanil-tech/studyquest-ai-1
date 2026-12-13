export function matchNumberChoice(ledger,mission,slot,baseUrl,stem,choices){
  const row=slot&&ledger[mission]?.[slot];
  if(!row||row.baseUrl!==baseUrl||row.stem!==stem||!Array.isArray(choices)||row.choices.length!==choices.length
     ||row.choices.some((value,i)=>value!==String(choices[i])))return null;
  return row;
}
export function numberSpokenChoice(row,clock){
  if(!row||clock?.status!=="playing"||!Number.isFinite(clock.time)||!Number.isFinite(clock.duration)
     ||Math.abs(clock.duration-row.duration)>.12)return -1;
  return row.times.findIndex(([a,b])=>clock.time>=a&&clock.time<b);
}
