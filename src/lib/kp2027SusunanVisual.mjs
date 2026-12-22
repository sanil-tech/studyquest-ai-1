// Keep visual progress across silent gaps and paused playback, but reset on replay.
export const visualProgress=(run,prior,active)=>Math.max(prior?.run===run?prior.count:0,Number.isInteger(active)&&active>=0?active+1:0);
export function trayTransition(values,progress,finished=false){
 const i=finished?values.length-1:Math.max(0,Math.min(values.length-1,progress-1));
 const n=values[i],previous=values[Math.max(0,i-1)],count=Math.floor(n/10),before=Math.floor(previous/10);
 return {i,n,count,before,sa:n%10,change:finished||i===0?0:count-before};
}
export const guidedCuba=[
 {id:"c5",demo:"one-up",values:[28,29,30,31],dir:1,step:1},
 {id:"c6",demo:"ten-down",values:[76,66,56],dir:-1,step:10}
];
// Reread the approved question header and only the still-visible recorded choices.
export function retrySegments(q,recorded,picked){
 const asset=recorded[q.read], cues=asset?.timeline??[];
 if(!picked.length)return [{text:q.read,timeline:cues}];
 const parts=[];
 if(cues.length!==q.choices.length||!asset?.seconds)return parts;
 const first=cues[0].from;
 if(first>0.15)parts.push({text:q.read,segment:{from:0,to:Math.max(.1,first-.06)},timeline:[]});
 cues.forEach((c,i)=>{
  if(picked.includes(q.choices[i]))return;
  const previous=i?cues[i-1].to:0,next=i<cues.length-1?cues[i+1].from:asset.seconds;
  const from=Math.max(previous,c.from-.09,0),to=Math.min(next,c.to+.14,asset.seconds);
  if(to>from)parts.push({text:q.read,focus:"option:"+i,segment:{from,to}});
 });
 return parts;
}
