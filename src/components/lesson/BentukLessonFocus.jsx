import React,{useState} from "react";
import ShapeMark from "./BentukShapeMark";
import BentukDiagram from "./BentukDiagram";

export default function BentukLessonFocus({plan,spoken,allowManual,guided=false,onReplay}){
 const [manual,setManual]=useState(null),[picked,setPicked]=useState([]);
 const [counting,setCounting]=useState(false),[manualTurn,replayTurn]=useState(0);
 if(guided){
  const model=spoken?.part==="bucu-atas"||allowManual&&manual===0&&!counting;
  const enabled=counting||spoken?.part==="bucu-semua";
  const done=picked.length===3;
  return <div className="space-y-2" data-guided-explore data-bentuk-focused-part={model?"bucu-atas":undefined}>
   <BentukDiagram spec={{type:"shape-zones",form:"segi-tiga",targets:[]}} touch={{model,picked,done,onPick:z=>{
    if((!enabled&&!allowManual)||!z.choice)return;
    setCounting(true);setPicked(xs=>xs.includes(z.choice)?xs:[...xs,z.choice]);
   }}}/>
   {done?<p role="status">Kamu sudah menanda tiga bucu. Dua sisi bertemu pada setiap bucu.</p>:
    enabled||allowManual?<p>Sentuh satu bucu, kemudian sentuh bucu yang lain.</p>:null}
   {allowManual&&<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Panduan rajah tanpa suara">
    <button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 font-semibold" onClick={()=>{setPicked([]);setCounting(false);setManual(0);}}>Lihat satu bucu</button>
    <button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 font-semibold" onClick={()=>{setPicked([]);setCounting(true);setManual(null);}}>Kira sendiri</button>
    {onReplay&&<button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 font-semibold" onClick={()=>{setPicked([]);setCounting(false);setManual(null);onReplay();}}>Dengar panduan semula</button>}
   </div>}
  </div>;
 }
 // A repeated phrase may point to the same feature; keep one manual control per feature.
 const manualOptions=[...new Map(plan.windows.filter(item=>item.manual!==false).map(item=>[item.index+":"+item.part,item])).values()];
 const focus=spoken??(allowManual?manualOptions[manual]??null:null);
 const named=plan.windows.some(w=>w.phrase);
 const labels3D=plan.windows.some(w=>w.caption);
 const rotationLesson=plan.windows.some(w=>w.part==="putar-kad");
 return <div className="space-y-2">
  <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border bg-slate-50 p-3" data-bentuk-focused-part={focus?.part} data-bentuk-focused-object={focus?plan.tokens[focus.index]:undefined}>
   {plan.tokens.map((token,i)=>{
    const target=focus?.indices?.includes(i)??(focus?.index===i);
    const model=token.split("@")[0];
    if(!named)return <ShapeMark key={token} token={target?token+"@"+focus.part:token} label={target?focus.label:token.replaceAll("-"," ")} tone={i} width={110}/>;
    const part=target&&["sisi-semua","sisi-sama","panjang-kad","tapak"].includes(focus?.part)?focus.part:null;
    const motion=target&&focus?.part==="putar-kad";
    const turn=target&&focus?.part==="putar-objek";
    const label=model.replaceAll("-"," ").replace("piramid persegi","piramid");
    const tone=rotationLesson?0:i;
    return <div key={i} data-bentuk-card={token} data-bentuk-card-focused={target?"true":undefined}
      className={"rounded-lg p-1 "+(labels3D?"self-start ":"")+(target?"outline outline-2 outline-offset-0 outline-emerald-700":"")}>
     <div key={motion?"putar-"+manualTurn:"statik"} data-bentuk-motion={motion?"putar-kad":undefined} className={motion?"motion-safe:animate-[bentuk-rotate-card_.9s_ease-in-out]":undefined}>
      {turn?<div key={manualTurn} data-bentuk-motion="putar-objek" className="relative grid place-items-center">
       <div className="motion-safe:animate-[bentuk-turn-object_.58s_ease-in-out]"><ShapeMark token={token} label={label} tone={tone} width={94}/></div>
       <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden motion-safe:block motion-safe:animate-[bentuk-turn-other_.58s_ease-in-out] opacity-0"><ShapeMark token={token+"@sisi-lain"} tone={tone} width={94}/></div>
      </div>:<ShapeMark token={part?model+"@"+part:token} rotation={part&&token.endsWith("@pusing")?31:undefined} label={label} tone={tone} width={94}/>}
     </div>{labels3D&&<div className="min-h-10 max-w-[102px] text-center text-sm font-bold text-emerald-900">{target&&focus?.caption&&<span data-bentuk-name>{focus.caption}</span>}</div>}{focus?.part==="rata"&&<svg className="mx-auto mt-1 block" width="74" height="14" viewBox="0 0 74 14" role="img"
      data-bentuk-side-profile={model} aria-label={"Tepi nipis kad "+model.replaceAll("-"," ")}>
      <rect x="6" y="5" width="62" height="4" rx="1" fill={i===0?"#f9aa66":"#69d5c3"} stroke="#17384c" strokeWidth="1.5"/>
     </svg>}</div>;
   })}
  </div>
  {focus?.part==="rata"&&<p className="text-sm font-semibold">Dilihat dari sisi, kedua-dua kad nipis.</p>}
  {allowManual&&<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Panduan rajah tanpa suara">
   {manualOptions.map((item,i)=><button type="button" key={item.index+":"+item.part} aria-pressed={i===manual} className="min-h-11 rounded-lg border border-emerald-800 bg-white px-3 font-semibold" onClick={()=>{setManual(i);if(item.part.startsWith("putar-"))replayTurn(n=>n+1);}}>{item.part==="putar-kad"? "Pusing kad segi tiga":item.part==="putar-objek"?"Pusing "+item.label.toLowerCase():"Lihat "+item.label.toLowerCase()}</button>)}
   {named&&onReplay&&<button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 font-semibold" onClick={()=>{setManual(null);onReplay();}}>Dengar panduan semula</button>}
   {focus&&<p role="status" className="w-full text-center">{focus.label}</p>}
  </div>}
 </div>;
}
