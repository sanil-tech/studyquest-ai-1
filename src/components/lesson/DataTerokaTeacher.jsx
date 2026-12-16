import React,{useState} from "react";
import {WangNarration} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {dataTeacherBeat} from "@/data/kssr/dataTeacherCue.mjs";

export default function DataTerokaTeacher({plan,slot,voice,renderDiagram,reportStatus}){
 const [status,setStatus]=useState("idle"),[beat,setBeat]=useState({progress:0,focus:null});
 const [replay,setReplay]=useState(0),[manualStep,setManualStep]=useState(0);
 const manual=!voice||status==="blocked";
 const progress=manual?manualStep:status==="ended"?plan.steps.length:beat.progress;
 const focus=manual?plan.steps[manualStep-1]?.focus??null:status==="playing"?beat.focus:null;
 const restart=()=>{setManualStep(0);setBeat({progress:0,focus:null});setStatus("idle");setReplay(v=>v+1);};
 return <>
  <WangNarration key={slot+":"+replay} slot={slot} clipUrl={plan.clip} playbackRate={.88} reportPauses
   onStatus={x=>{if(x==="blocked")setManualStep(0);if(x==="playing")setManualStep(0);setStatus(x);reportStatus(x);}}
   onFrame={seconds=>{const now=dataTeacherBeat(plan,seconds);setBeat(old=>old.progress===now.progress&&old.focus===now.focus?old:now);}}/>
  {renderDiagram({target:plan.target,progress,focus,manual})}
  <p>{plan.say}</p>
  {manual?(manualStep<plan.steps.length?<button type="button" className={WANG_BUTTON} onClick={()=>setManualStep(i=>i+1)}>{plan.steps[manualStep].label}</button>:
  <button type="button" className={WANG_BUTTON} onClick={()=>setManualStep(0)}>Ulang tunjuk</button>):
  <button type="button" className={WANG_BUTTON} onClick={restart}>Dengar dan lihat semula</button>}
 </>;
}

