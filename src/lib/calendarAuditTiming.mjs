export function calendarFrameAt(starts,time){
 return starts.reduce((index,start,i)=>time>=start?i:index,0);
}
export function calendarOptionAt(cues,time){
 const i=cues.findIndex(([start,end])=>time>=start&&time<end);
 return i<0?null:i;
}
export function calendarMasterFor(presentation,scripts,prefix){
 const m=presentation?.deck?.[prefix];
 if(!m||!Array.isArray(m.cues)||m.cues.length!==3)return null;
 const keys=[prefix+"-stem",...Array.from({length:3},(_,i)=>prefix+"-pilihan-"+i)];
 return keys.every(k=>typeof scripts?.[k]==="string")&&keys.map(k=>scripts[k]).join("\n\n")===m.input?m:null;
}

export function calendarContinuousTake(presentation,scripts,slot){
 const take=calendarMasterFor(presentation,scripts,slot);
 return take?{url:take.url,windows:take.cues}:undefined;
}
