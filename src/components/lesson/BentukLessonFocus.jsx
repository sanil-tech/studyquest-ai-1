import React,{useState} from "react";
import ShapeMark from "./BentukShapeMark";

export default function BentukLessonFocus({plan,spoken,allowManual}){
 const [manual,setManual]=useState(null);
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
