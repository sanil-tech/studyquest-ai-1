import {WANG_BUTTON,WANG_PRIMARY} from "./wangButtons.mjs";
import React,{useContext,useEffect,useState} from "react";
import {Play,Pause} from "lucide-react";
import WangVisual from "./WangVisual";
import WangEquality from "./WangEquality";
import {WangNarration,WangVoice} from "./WangNarration";
import {WANG_TEROKA_CUES} from "@/data/kssr/wangCuePlan.mjs";
import WangLedger from "./WangLedger";
export default function WangTeach({frames,onFinish}){
 const {enabled,mission,clips}=useContext(WangVoice);
 const [index,setIndex]=useState(0),[visited,setVisited]=useState(0),[play,setPlay]=useState(false);
 const [cue,cueSet]=useState(0),[focus,focusSet]=useState(null);
 const baseSlot="teroka-"+index;
 const cuePlan=WANG_TEROKA_CUES[mission]?.[index];
 const useCues=enabled&&cuePlan?.every((_,i)=>Boolean(clips[mission+"--"+baseSlot+"-cue-"+i]));
 const audioSlot=useCues?baseSlot+"-cue-"+cue:baseSlot;
 const hasAudio=enabled&&Boolean(clips[mission+"--"+audioSlot]);
 const move=(i)=>{cueSet(0);focusSet(null);setIndex(i);setVisited(v=>Math.max(v,i));};
 function soundStatus(state){
  if(state==="playing"){focusSet(useCues?cuePlan[cue]?.target:null);return;}
  focusSet(null);
  if(state!=="ended")return;
  if(useCues&&cue+1<cuePlan.length){cueSet(cue+1);return;}
  if(play){if(index===frames.length-1)setPlay(false);else move(index+1);}
 }
 useEffect(()=>{
  if(!play||hasAudio)return;
  const timer=setTimeout(()=>{if(index===frames.length-1)setPlay(false);else move(index+1);},Math.max(4500,frames[index].say.length*69));
  return()=>clearTimeout(timer);
 },[index,play,frames,hasAudio]);
 const labels=frames[index].labels||[];
 return <section className="mx-auto max-w-2xl space-y-3 text-center">
 <WangNarration slot={audioSlot} onStatus={soundStatus}/>
 <h2 className="text-xl font-black">Lihat cara Suku</h2>
 <p className="text-sm font-bold">Langkah {index+1} / {frames.length}</p>
 {frames[index].equal ? <WangEquality focus={focus} groups={frames[index].groups} labels={["Duit syiling","Wang kertas"]}/> : labels[0]==="Sebelum"&&labels[1]==="Selepas" ? <WangEquality focus={focus} groups={frames[index].groups}/> : <WangVisual groups={frames[index].groups} labels={labels} focus={focus}/>}
 {frames[index].ledger&&<WangLedger {...frames[index].ledger}/>}
 <p className="py-2 text-lg font-bold" aria-live="polite">{frames[index].say}</p>
 <div className="flex flex-wrap justify-center gap-2"><button type="button" className={WANG_BUTTON} onClick={()=>{if(!play&&index===frames.length-1)move(0);setPlay(v=>!v);}}>{play?<Pause size={17}/>:<Play size={17}/>} {play?"Henti langkah automatik":"Main demo"}</button>
 <button type="button" className={WANG_BUTTON} disabled={index===0} onClick={()=>{setPlay(false);move(index-1);}}>Sebelumnya</button>
 <button type="button" className={WANG_BUTTON} disabled={index===frames.length-1} onClick={()=>{setPlay(false);move(index+1);}}>Langkah seterusnya</button></div>
 <button type="button" className={WANG_PRIMARY} disabled={visited<frames.length-1} onClick={onFinish}>Pergi ke Cuba</button>
 </section>;
}
