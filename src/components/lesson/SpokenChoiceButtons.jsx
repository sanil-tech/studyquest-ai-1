import React,{useContext,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {spokenChoiceState} from "@/lib/spokenChoicePlan.mjs";
import "./spokenChoiceButtons.css";

const initial={step:0,status:"loading"};

export default function SpokenChoiceButtons({plan,choices,label,selected,locked,active,onChoose,onRestart,groupCue,rate=.9,renderChoice,externalTalking=null,replayLabel="Dengar soalan dan pilihan semula"}){
 const {enabled}=useContext(WangVoice);
 const [now,setNow]=useState(initial),[replay,setReplay]=useState(0);
 const step=plan?.[now.step];
 const reading=Boolean(enabled&&active&&step);
 const talking=reading&&now.status==="playing"?step.option:externalTalking;
 function replayChoices(){
  onRestart?.();
  setNow(initial);
  setReplay(v=>v+1);
 }
 return <>
  {reading&&<WangNarration key={step.key+":"+replay} slot={step.key} clipUrl={step.url} playbackRate={rate}
   onStatus={status=>setNow(state=>spokenChoiceState(state,{step:now.step,status},plan.length))} reportPauses/>}
  <div role="group" aria-label={label} className="mx-auto grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
   data-suku-actions={locked?undefined:plan&&enabled?(active&&now.status==="ended"?"ready":undefined):groupCue}>
   {choices.map((choice,i)=><button type="button" key={i} className={WANG_BUTTON+" w-full min-w-0 max-w-full whitespace-normal break-words leading-snug"}
    aria-pressed={selected===i} disabled={locked} data-suku-option-speaking={talking===i?"true":undefined}
    onClick={()=>{setNow(initial);onChoose(i);}}>{renderChoice?renderChoice(choice,i):choice}</button>)}
  </div>
  {plan&&enabled&&!locked&&(!active||now.status==="ended")&&
   <button type="button" className={WANG_BUTTON} onClick={replayChoices}>{replayLabel}</button>}
 </>;
}
