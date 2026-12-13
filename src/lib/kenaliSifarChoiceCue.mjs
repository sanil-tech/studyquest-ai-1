export function matchZeroChoiceCue(ledger,key,url,question){
 const row=ledger[key];
 return row&&url===row.url&&question?.prompt===row.stem&&row.choices.length===question.choices.length&&
  row.choices.every((c,i)=>c===question.choices[i])?row:null;
}
export function zeroChoiceAt(cue,clock){
 if(!cue||!clock||!Number.isFinite(clock.time)||!Number.isFinite(clock.duration)||Math.abs(cue.duration-clock.duration)>.12)return -1;
 return cue.times.findIndex(([start,end])=>clock.time>=start&&clock.time<end);
}
