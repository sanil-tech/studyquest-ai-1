import React,{useContext,useRef,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {bentukTaskReducer,emptyBentukTask} from "@/data/kssr/bentukTask.mjs";
import DataTakeNarrator from "./DataTakeNarrator";
import BentukDiagram from "./BentukDiagram";

export default function BentukGuidedPractice({task,taskIndex,onFinish,onEvidence,clips,groupedTakes,done}){
 const [state,set]=useState(emptyBentukTask);
 const ref=useRef(state);
 const [replay,bump]=useState(0);
 const {enabled:voice}=useContext(WangVoice);
 const key="cuba-"+taskIndex;
 const initial=state.picked.length===0&&!state.wrong;
 const hint=state.wrong;
 const take=initial?groupedTakes?.[key+"-0"]:null;
 const clip=hint?clips?.[key+"-cuba"]:initial?clips?.[key+"-0"]:null;
 function choose(z){
  const before=ref.current;
  if(before.done||before.picked.includes(z.choice))return;
  const next=z.choice?bentukTaskReducer(task,before,{type:"pick",value:z.choice}):{...before,wrong:true};
  if(next===before)return;
  ref.current=next;set(next);onEvidence({activity:"practice",type:"tap",valid:!next.wrong,complete:next.done});
  if(next.done)onFinish(); else if(next.wrong)bump(x=>x+1);
 }
 const complete=state.done||done;
 return <div className="space-y-3">
  <p className="font-bold" role={hint||complete?"status":undefined}>{complete?task.feedback:hint?"Cuba lagi. "+task.hint:state.picked.length?"Sentuh bucu lain.":task.prompt}</p>
  {!complete&&(take?<DataTakeNarrator take={take} stemOnly replayLabel="Dengar arahan semula">{()=>null}</DataTakeNarrator>:
    clip?<><WangNarration key={clip+":"+replay} slot={key+"-pilot"} clipUrl={clip} playbackRate={.88}/>
      {voice&&<button type="button" className={WANG_BUTTON} onClick={()=>bump(x=>x+1)}>Dengar {hint?"petunjuk":"arahan"} semula</button>}</>:null)}
  <BentukDiagram spec={task.visual} touch={{picked:done&&!state.done?task.tapOrder:state.picked,onPick:choose,done:complete}}/>
  {!complete&&(state.picked.length>0||hint)&&<button type="button" className={WANG_BUTTON} onClick={()=>{const fresh=emptyBentukTask();ref.current=fresh;set(fresh);onEvidence({activity:"practice",type:"reset",reason:"restart-card"});bump(v=>v+1);}}>Ulang kad ini</button>}
  {complete&&<p>Dua sisi bertemu pada setiap bucu.</p>}
 </div>;
}
