import React,{useContext,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {spokenChoiceState,spokenChoiceMaster,spokenChoiceMasterOption} from "@/lib/spokenChoicePlan.mjs";
import "./spokenChoiceButtons.css";

const initial={step:0,status:"loading"};

export default function SpokenChoiceButtons({plan,choices,label,selected,locked,active,onChoose,onRestart,groupCue,rate=.9,onCue,retainAudioOnAction=false,continuousTake}){
 const {enabled}=useContext(WangVoice);
 const [now,setNow]=useState(initial),[replay,setReplay]=useState(0);
 const [clock,setClock]=useState(0);
 const master=continuousTake||spokenChoiceMaster(plan,choices);
 const masterStep=master?.intro?1:0;
 const step=master?(now.step===masterStep?{key:master.stemKey??plan?.[0]?.key??"soalan-berkelompok",option:null,url:master.url}:
  master.intro&&now.step===0?{key:(master.stemKey??"soalan-berkelompok")+"-intro",option:null,url:master.intro}:null):plan?.[now.step];
 const hasAudio=Boolean(master||plan);
 const reading=Boolean(enabled&&active&&step);
 const playing=reading&&now.status==="playing";
 const talking=master?spokenChoiceMasterOption(master,clock,playing&&now.step===masterStep):playing?step.option:null;
 function replayChoices(){
  onRestart?.();
  setClock(0);
  setNow(initial);
  setReplay(v=>v+1);
 }
 return <>
  {reading&&<WangNarration key={step.key+":"+replay} slot={step.key} clipUrl={step.url} playbackRate={rate}
   onTime={master&&now.step===masterStep?setClock:undefined}
   onStatus={status=>{onCue?.(step.key,status,step.option);setNow(state=>spokenChoiceState(state,{step:now.step,status},master?masterStep+1:plan.length));}} reportPauses/>}
  <div role="group" aria-label={label} className="mx-auto grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
   data-suku-actions={locked?undefined:hasAudio&&enabled?(active&&now.status==="ended"&&(!master||now.step===masterStep)?"ready":undefined):groupCue}>
   {choices.map((choice,i)=><button type="button" key={i} className={WANG_BUTTON+" w-full leading-snug"}
    aria-pressed={selected===i} disabled={locked} data-suku-option-speaking={talking===i?"true":undefined}
    onClick={()=>{
     if(!retainAudioOnAction){setClock(0);setNow(initial);onChoose(i);return;}
     // A measuring tap within the same step is not an answer to a new question.
     // If it needs narrated feedback, stop this sequence without queuing it again.
     if(onChoose(i)==="retry")setNow({step:plan?.length??0,status:"ended"});
    }}>{choice}</button>)}
  </div>
  {hasAudio&&enabled&&!locked&&(!active||now.status==="ended"&&(!master||now.step===masterStep))&&
   <button type="button" className={WANG_BUTTON} onClick={replayChoices}>Dengar soalan dan pilihan semula</button>}
 </>;
}