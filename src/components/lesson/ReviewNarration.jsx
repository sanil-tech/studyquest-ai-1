import useStudyQuestMediaClock from "@/components/useStudyQuestMediaClock";
import React,{useContext,useEffect,useRef,useState} from "react";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import "./suku-next-cue.css";
import SukuVoiceToggle from "./SukuVoiceToggle";

const smallButton="min-h-11 rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-sm font-bold text-teal-950";
export function ReviewNarrationSwitch(){
 const ctx=useContext(ReviewNarrationContext);
 return ctx&&<SukuVoiceToggle enabled={ctx.enabled} onToggle={ctx.toggle}/>;
}
export default function ReviewNarration({slot,waiting=false,overrideUrl,onPlayback,onClock}){
 const ctx=useContext(ReviewNarrationContext);
 const player=useRef(null);
 const [failure,setFailure]=useState(null);
 const url=overrideUrl ?? ctx?.urls?.[slot],enabled=ctx?.enabled;
 useStudyQuestMediaClock(player,url&&enabled&&!waiting&&onClock?slot+"|"+url:"",onClock);
 useEffect(()=>{
   const el=player.current;
   if(!el||!url||!enabled||waiting)return;
   let current=true;
   void el.play().then(()=>{if(current)setFailure(null);},()=>{if(current)setFailure(slot);});
   const late=window.setTimeout(()=>{if(current&&el.currentTime===0&&(el.readyState<2||el.paused))setFailure(slot);},4000);
   return ()=>{current=false;window.clearTimeout(late);el.pause();};
 },[url,slot,enabled,waiting]);
 if(!url||!enabled||waiting)return null;
 return <>
   <audio data-suku-voice key={slot} ref={player} src={url} preload="auto" aria-hidden="true" data-review-narration={slot} onPlaying={()=>{setFailure(null);onPlayback?.(null);}} onEnded={()=>onPlayback?.(slot)} onError={()=>setFailure(slot)}/>
   {failure===slot&&<button type="button" className={smallButton} onClick={()=>{const el=player.current;if(!el)return;if(el.readyState<2)el.load();void el.play().then(()=>setFailure(null)).catch(()=>setFailure(slot));}}>Dengar bacaan Suku</button>}
 </>;
}

export function useReviewAnswerAudio(){
 const [waiting,setWaiting]=useState(false);
 function reward(onCorrect){
   if(!onCorrect)return;
   setWaiting(true);
   if(!onCorrect(()=>setWaiting(false)))setWaiting(false);
 }
 return {waiting,reward};
}
export function reviewQuestionSlot(index,result){
 return Number.isInteger(index)&&index>=0?(result==="correct"?"jawapan-":result==="retry"?"petunjuk-":"soalan-")+index:null;
}
