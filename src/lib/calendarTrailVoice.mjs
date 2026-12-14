// Visual-only cues for the Teroka calendar trail. Never infer quiz answers.
export function calendarTrailVoice({positions=[],step=0,status,byWord=false,fallback=null}){
 if(!byWord||status==="blocked")return {focus:fallback,heard:[]};
 const index=step-1;
 const speaking=status==="playing"&&index>=0&&index<positions.length;
 const heardCount=Math.max(0,Math.min(positions.length,index+(status==="ended"?1:0)));
 return {focus:speaking?positions[index]:null,heard:positions.slice(0,heardCount)};
}
