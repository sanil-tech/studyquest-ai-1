import React,{createContext,useContext,useEffect,useState} from "react";
import {Play,RotateCcw} from "lucide-react";
import {COUNT_BEAT_MS} from "@/data/kssr/tambahTolakUrutanKiraan.mjs";
import "./studyQuestCountMotion.css";

const CountContext=createContext(null);

export function TeachingToken({id,children,className=""}){
  const cue=useContext(CountContext);
  const state=cue?.active===id?"active":cue?.done.has(id)?"done":undefined;
  return <span className={"sq-count-token inline-flex items-center justify-center "+className} data-count-state={state}>{children}</span>;
}

export default function StudyQuestTeachingCount({sequence,children,isQuantity=true}){
  const [run,setRun]=useState(0),[tick,setTick]=useState(-1);
  useEffect(()=>{
    if(!run)return;
    const timer=window.setInterval(()=>setTick(i=>{
      if(i+1>=sequence.length){window.clearInterval(timer);return sequence.length;}
      return i+1;
    }),COUNT_BEAT_MS);
    return ()=>window.clearInterval(timer);
  },[run,sequence]);
  const running=tick>=0&&tick<sequence.length;
  const active=sequence[tick];
  const done=new Set(sequence.slice(0,Math.max(tick,0)).map(item=>item.id));
  if(!sequence.length)return children;
  return <CountContext.Provider value={{active:active?.id,done}}>
    {children}
    <div className="flex min-h-12 flex-wrap items-center justify-center gap-2">
      <button type="button" disabled={running} onClick={e=>{
        e.currentTarget.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(a=>a.pause());
        setTick(0);setRun(r=>r+1);
      }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#A9C8B1] bg-white px-3 font-bold text-[#174E37] focus-visible:outline focus-visible:outline-2 disabled:opacity-65">
        {tick===sequence.length?<RotateCcw aria-hidden="true" className="size-4"/>:<Play aria-hidden="true" className="size-4"/>}
        {running?(isQuantity?"Sedang membilang…":"Sedang tunjuk…"):tick===sequence.length?(isQuantity?"Bilang semula":"Lihat semula"):(isQuantity?"Bilang satu-satu":"Tunjuk satu-satu")}
      </button>
      <output aria-live="off" className="min-w-12 rounded-xl bg-[#FFF0C4] px-2 text-center text-2xl font-black tabular-nums text-[#49350F]">
        {active?.number??" "}
      </output>
      <span role="status" className="sr-only">{tick===sequence.length?"Selesai.":""}</span>
    </div>
  </CountContext.Provider>;
}
