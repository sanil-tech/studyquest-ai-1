import React,{useContext,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {spokenChoiceState} from "@/lib/spokenChoicePlan.mjs";
import {calendarOptionAt} from "@/lib/calendarAuditTiming.mjs";
import "./spokenChoiceButtons.css";

const initial={step:0,status:"loading"};

export default function SpokenChoiceButtons({plan,choices,label,selected,locked,active,onChoose,onRestart,groupCue,rate=.9,master}){
 const {enabled}=useContext(WangVoice);
 const [now,setNow]=useState(initial),[replay,setReplay]=useState(0),[time,setTime]=useState(0);
 const step=master?null:plan?.[now.step];
 const masterReading=Boolean(master&&enabled&&active&&now.status!=="ended");
 const reading=Boolean(enabled&&active&&step);
 const talking=masterReading&&now.status==="playing"?calendarOptionAt(master.cues,time):reading&&now.status==="playing"?step.option:null;
 function replayChoices(){
  onRestart?.();
  setNow(initial);setTime(0);
  setReplay(v=>v+1);
 }
 return <>
  {masterReading&&<WangNarration key={"master:"+replay} slot="master" clipUrl={master.url} playbackRate={rate} onTime={setTime}
   onStatus={status=>setNow(state=>state.status===status?state:{...state,status})} reportPauses/>}
  {reading&&<WangNarration key={step.key+":"+replay} slot={step.key} clipUrl={step.url} playbackRate={rate}
   onStatus={status=>setNow(state=>spokenChoiceState(state,{step:now.step,status},plan.length))} reportPauses/>}
  <div role="group" aria-label={label} className="mx-auto grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
   data-suku-actions={locked?undefined:plan&&enabled?(active&&now.status==="ended"?"ready":undefined):groupCue}>
   {choices.map((choice,i)=><button type="button" key={i} className={WANG_BUTTON+" w-full leading-snug"}
    aria-pressed={selected===i} disabled={locked} data-suku-option-speaking={talking===i?"true":undefined}
    onClick={()=>{setNow(initial);setTime(0);onChoose(i);}}>{choice}</button>)}
  </div>
  {plan&&enabled&&!locked&&(!active||now.status==="ended")&&
   <button type="button" className={WANG_BUTTON} onClick={replayChoices}>Dengar soalan dan pilihan semula</button>}
 </>;
}
