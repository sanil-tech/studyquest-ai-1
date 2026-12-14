export function calendarFrameAt(starts,time){
 return starts.reduce((index,start,i)=>time>=start?i:index,0);
}
export function calendarOptionAt(cues,time){
 const i=cues.findIndex(([start,end])=>time>=start&&time<end);
 return i<0?null:i;
}
export function calendarMasterFor(presentation,clips,prefix){
 const m=presentation?.deck?.[prefix];
 if(!m||!Array.isArray(m.cues)||m.cues.length!==3)return null;
 const keys=[prefix+"-stem",...Array.from({length:3},(_,i)=>prefix+"-pilihan-"+i)];
 return keys.every(k=>typeof clips?.[k]==="string")?m:null;
}
