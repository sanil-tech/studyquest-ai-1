import React,{useState} from "react";
import ShapeMark from "./BentukShapeMark";
import BentukDiagram from "./BentukDiagram";

export default function BentukLessonFocus({plan,spoken,allowManual,guided=false,onReplay}){
 const [manual,setManual]=useState(null),[picked,setPicked]=useState([]);
 const [counting,setCounting]=useState(false);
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
 const manualOptions=[...new Map(plan.windows.map(item=>[item.index+":"+item.part,item])).values()];
 const focus=allowManual?manualOptions[manual]??null:spoken;
 return <div className="space-y-2">
  <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border bg-slate-50 p-3" data-bentuk-focused-part={focus?.part} data-bentuk-focused-object={focus?plan.tokens[focus.index]:undefined}>
   {plan.tokens.map((token,i)=>{
    const target=focus?.index===i;
    return <ShapeMark key={token} token={target?token+"@"+focus.part:token} label={target?focus.label:token.replaceAll("-"," ")} tone={i} width={110}/>;
   })}
  </div>
  {allowManual&&<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Panduan rajah tanpa suara">
   {manualOptions.map((item,i)=><button type="button" key={item.index+":"+item.part} aria-pressed={i===manual} className="min-h-11 rounded-lg border border-emerald-800 bg-white px-3 font-semibold" onClick={()=>setManual(i)}>Lihat {item.label.toLowerCase()}</button>)}
   {focus&&<p role="status" className="w-full text-center">{focus.label}</p>}
  </div>}
 </div>;
}
