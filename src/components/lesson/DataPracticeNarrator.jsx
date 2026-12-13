import React,{useContext,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {spokenChoiceState} from "@/lib/spokenChoicePlan.mjs";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
const initial={step:0,status:"loading"};
export default function DataPracticeNarrator({plan,options,selected,children}){
 const {enabled}=useContext(WangVoice),[now,setNow]=useState(initial),[replay,setReplay]=useState(0);
 const activePlan=plan?.filter(x=>x.option===null||!selected.includes(options[x.option]));
 const current=activePlan?.[now.step];
 const talking=enabled&&now.status==="playing"&&current?.option!==null?options[current?.option]:undefined;
 const done=!enabled||!activePlan||now.status==="ended"&&now.step===activePlan.length-1;
 return <>
 {enabled&&current&&<WangNarration key={current.key+":"+replay} slot={current.key} clipUrl={current.url} playbackRate={.88} reportPauses
  onStatus={status=>setNow(state=>spokenChoiceState(state,{step:now.step,status},activePlan.length))}/>}
 {children({talking,groupCue:done?"ready":undefined})}
 {enabled&&activePlan&&(done||now.status==="blocked")&&<button type="button" className={WANG_BUTTON} onClick={()=>{setNow(initial);setReplay(x=>x+1);}}>Dengar arahan dan pilihan semula</button>}
 </>;
}
