import React,{createContext,useContext,useCallback,useEffect,useState} from "react";
import StudyQuestLedaNotePlayer from "./StudyQuestLedaNotePlayer";
import {audioCountCueAt} from "@/data/kssr/tambahTolakLedaCuePoints.mjs";
import {COUNT_BEAT_MS} from "@/data/kssr/tambahTolakUrutanKiraan.mjs";
import "./studyQuestCountMotion.css";

const CountContext=createContext(null);

export function TeachingToken({id,children,className=""}){
  const cue=useContext(CountContext);
  const state=cue?.active===id?"active":cue?.done.has(id)?"done":undefined;
  return <span className={"sq-count-token inline-flex items-center justify-center "+className} data-count-state={state}>{children}</span>;
}

export default function StudyQuestTeachingCount({sequence,children,isQuantity=true,clip,cueKey,enabled,pupil}){
  const [cue,setCue]=useState({tick:-1,shown:false});
  const [fallback,setFallback]=useState(false);
  const onClock=useCallback(clock=>{
    if(clock.status==="playing")setFallback(false);
    const next=audioCountCueAt(cueKey,sequence,clock);
    setCue(current=>current.tick===next.tick&&current.shown===next.shown?current:next);
  },[cueKey,sequence]);
  const onBlocked=useCallback(()=>setFallback(true),[]);
  useEffect(()=>{
    if(enabled&&clip&&!fallback)return;
    let i=-1;
    let timer;
    const update=()=>{
      i++;
      setCue({tick:i,shown:i<sequence.length});
      if(i<sequence.length)timer=window.setTimeout(update,COUNT_BEAT_MS);
    };
    if(sequence.length)timer=window.setTimeout(update,500);
    return ()=>window.clearTimeout(timer);
  },[enabled,clip,fallback,sequence]);
  const active=cue.shown?sequence[cue.tick]:null;
  const done=new Set(sequence.slice(0,Math.max(cue.tick,0)).map(item=>item.id));
  return <CountContext.Provider value={{active:active?.id,done}}>
    {clip&&<StudyQuestLedaNotePlayer clip={clip} pupil={pupil} enabled={enabled} auto={enabled} label="Penerangan Teroka" repeat={false}
      onClock={onClock} onBlocked={onBlocked}/>}
    {children}
    {isQuantity&&<p className="my-1 min-h-8 text-center">
      {active&&<output aria-live="off" className="inline-block min-w-12 rounded-xl bg-[#FFF0C4] px-2 text-center text-2xl font-black tabular-nums text-[#49350F]">{active.number}</output>}
    </p>}
  </CountContext.Provider>;
}
