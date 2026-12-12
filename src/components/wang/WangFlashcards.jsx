import {WANG_BUTTON,WANG_PRIMARY} from "./wangButtons.mjs";
import React,{useState} from "react";
import {RotateCcw} from "lucide-react";
import WangVisual from "./WangVisual";
import {WangNarration} from "./WangNarration";
import WangEquality from "./WangEquality";
import WangLedger from "./WangLedger";
export function WangCardFace({card,flipped=false}){
 const [title,back,values,visual]=card;
 if(!flipped)return <>
  <span className="block text-xl font-black">{title}</span>
  {visual?.ledgerFront&&<WangLedger {...visual.ledgerFront} card/>}
  {visual?.promptGroups&&<WangVisual groups={visual.promptGroups} labels={visual.promptLabels ?? visual.labels}/>}
 </>;
 return <>
  <span className="block text-xl font-black">Ingat!</span>
  <span className="my-2 block">{visual?.ledgerBack ? <WangLedger {...visual.ledgerBack} card/> : visual?.equal ? <WangEquality groups={visual.equal}/> : <WangVisual groups={visual?.groups||[values]} labels={visual?.labels}/>}</span>
  <span className="block text-lg font-bold">{back}</span>
 </>;
}
export default function WangFlashcards({cards,onFinish}){
 const [index,setIndex]=useState(0),[flipped,setFlipped]=useState(false);
 const current=cards[index];
 const last=index===cards.length-1;
 return <section className="mx-auto max-w-xl space-y-3 text-center">
 <p className="text-sm font-bold">Kad Ingat {index+1} / {cards.length}</p>
 <WangNarration slot={"ingat-"+index+(flipped?"-jawapan":"")}/>
 <button className="w-full rounded-3xl border-2 border-emerald-800/30 bg-emerald-50 p-4 text-emerald-950 motion-safe:transition-colors hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700" type="button" onClick={()=>setFlipped(v=>!v)} aria-pressed={flipped}>
 <WangCardFace card={current} flipped={flipped}/>
 <span className="inline-flex items-center gap-2 pt-2 text-sm font-bold"><RotateCcw size={16} aria-hidden/>{flipped?"Sentuh untuk balik semula":"Sentuh kad untuk lihat jawapan"}</span></button>
 <div className="flex flex-wrap justify-center gap-2">
 <button type="button" className={WANG_BUTTON} disabled={index===0} onClick={()=>{setIndex(index-1);setFlipped(false);}}>Kad sebelumnya</button>
 <button type="button" className={WANG_PRIMARY} disabled={!flipped} onClick={()=>{if(last)onFinish();else{setIndex(index+1);setFlipped(false);}}}>{last?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>
 </div></section>;
}
