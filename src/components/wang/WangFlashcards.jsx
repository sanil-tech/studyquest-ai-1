import React,{useState} from "react";
import {RotateCcw} from "lucide-react";
import WangVisual from "./WangVisual";
import WangEquality from "./WangEquality";
export default function WangFlashcards({cards,button,onFinish}){
 const [index,setIndex]=useState(0),[flipped,setFlipped]=useState(false);
 const [title,back,values,visual]=cards[index];
 const last=index===cards.length-1;
 return <section className="mx-auto max-w-xl space-y-3 text-center">
 <p className="text-sm font-bold">Kad Ingat {index+1} / {cards.length}</p>
 <button className="w-full rounded-3xl border-2 border-emerald-800/30 bg-emerald-50 p-4 text-emerald-950 motion-safe:transition-colors hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700" type="button" onClick={()=>setFlipped(v=>!v)} aria-pressed={flipped}>
 <span className="block text-xl font-black"> {flipped?"Ingat!":title}</span>
 <span className="my-2 block">{visual?.equal ? <WangEquality groups={visual.equal} showTotals={flipped}/> : <WangVisual groups={visual?.groups||[values]} labels={visual?.labels}/>}</span>
 {flipped&&<span className="block text-lg font-bold">{back}</span>}
 <span className="inline-flex items-center gap-2 pt-2 text-sm font-bold"><RotateCcw size={16} aria-hidden/>{flipped?"Sentuh untuk balik semula":"Sentuh kad untuk lihat jawapan"}</span></button>
 <div className="flex flex-wrap justify-center gap-2">
 <button className={button} disabled={index===0} onClick={()=>{setIndex(index-1);setFlipped(false);}}>Kad sebelumnya</button>
 <button className={button+" bg-emerald-900 text-white"} disabled={!flipped} onClick={()=>{if(last)onFinish();else{setIndex(index+1);setFlipped(false);}}}>{last?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>
 </div></section>;
}
