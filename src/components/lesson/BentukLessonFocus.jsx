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
 const manualOptions=[...new Map(plan.windows.map(item=>[item.index+":"+item.part,item])).values()];
 const focus=spoken??(allowManual?manualOptions[manual]??null:null);
 const named=plan.windows.some(w=>w.phrase);
 const rotationLesson=plan.windows.some(w=>w.part==="putar-kad");
 return <div className="space-y-2">
  <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border bg-slate-50 p-3" data-bentuk-focused-part={focus?.part} data-bentuk-focused-object={focus?plan.tokens[focus.index]:undefined}>
   {plan.tokens.map((token,i)=>{
    const target=focus?.indices?.includes(i)??(focus?.index===i);
    const model=token.split("@")[0];
    if(!named)return <ShapeMark key={token} token={target?token+"@"+focus.part:token} label={target?focus.label:token.replaceAll("-"," ")} tone={i} width={110}/>;
    const part=target&&["sisi-semua","sisi-sama","panjang-kad"].includes(focus?.part)?focus.part:null;
    const motion=target&&focus?.part==="putar-kad";
    return <div key={i} data-bentuk-card={token} data-bentuk-card-focused={target?"true":undefined}
      className={"rounded-lg p-1 "+(target?"outline outline-2 outline-offset-0 outline-emerald-700":"")}>
     <div key={motion?"putar-"+manualTurn:"statik"} data-bentuk-motion={motion?"putar-kad":undefined} className={motion?"motion-safe:animate-[bentuk-rotate-card_.9s_ease-in-out]":undefined}>
      <ShapeMark token={part?model+"@"+part:token} rotation={part&&token.endsWith("@pusing")?31:undefined} label={model.replaceAll("-"," ")} tone={rotationLesson?0:i} width={94}/>
     </div></div>;
   })}
  </div>
  {focus?.part==="rata"&&<div className="mx-auto flex w-fit items-center gap-3 rounded-lg border bg-white px-3 py-2 text-sm font-semibold"><svg width="88" height="34" viewBox="0 0 88 34" role="img" aria-label="Tepi kad nipis dan blok yang tebal"><rect x="3" y="26" width="38" height="4" rx="1" fill="#047857"/><rect x="55" y="4" width="29" height="26" rx="1" fill="#f9aa66" stroke="#17384c" strokeWidth="2"/></svg><span>Tepi kad nipis</span></div>}
  {allowManual&&<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Panduan rajah tanpa suara">
   {manualOptions.map((item,i)=><button type="button" key={item.index+":"+item.part} aria-pressed={i===manual} className="min-h-11 rounded-lg border border-emerald-800 bg-white px-3 font-semibold" onClick={()=>{setManual(i);if(item.part==="putar-kad")replayTurn(n=>n+1);}}>{item.part==="putar-kad"?"Pusing kad segi tiga":"Lihat "+item.label.toLowerCase()}</button>)}
   {named&&onReplay&&<button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 font-semibold" onClick={()=>{setManual(null);onReplay();}}>Dengar panduan semula</button>}
   {focus&&<p role="status" className="w-full text-center">{focus.label}</p>}
  </div>}
 </div>;
}
