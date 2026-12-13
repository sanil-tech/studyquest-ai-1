const root="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
export function matchingAddSubChoiceCue(ledger,mission,slot,clip,choices){
 const row=ledger[mission]?.[slot];
 if(!row||clip?.url!==root+row.file||choices.length!==row.choices.length||
   choices.some((v,i)=>v!==row.choices[i]))return null;
 return row;
}
export function addSubSpokenChoice(cue,clock){
 if(!cue||clock?.status!=="playing"||!Number.isFinite(clock.time)||!Number.isFinite(clock.duration)||
   Math.abs(clock.duration-cue.duration)>.12)return -1;
 return cue.times.findIndex(([start,end])=>clock.time>=start&&clock.time<end);
}
