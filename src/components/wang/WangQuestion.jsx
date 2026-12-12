import React,{useState} from "react";
import {Check,ArrowRight} from "lucide-react";
import WangVisual from "./WangVisual";
import WangLedger from "./WangLedger";
const control="min-h-11 rounded-xl border border-emerald-700 px-4 py-2 font-bold focus-visible:ring-2 focus-visible:ring-emerald-600";
const nextClass=control+" bg-emerald-900 text-white disabled:opacity-40";
export default function WangQuestion({data,primaryText,onSuccess}){
 const [choice,setChoice]=useState(null);
 const correct=choice===data.answer;
 const labels=data.labels ?? (data.choices[0]==="Kumpulan A"?["Wang asal","Kumpulan A","Kumpulan B"]:data.choices[0]==="A"?["A","B","C"]:[]);
 return <div className="mx-auto max-w-2xl space-y-3 text-center">
 <h2 className="text-xl font-black">{data.ask}</h2>
 {data.ledger ? <WangLedger field={data.ledger.field} entries={{...data.ledger.entries,...(correct?{[data.ledger.field]:data.answer}:{})}}/> : <WangVisual groups={data.show} labels={labels}/>}
 <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{data.choices.map(value=><button key={value} onClick={()=>setChoice(value)} disabled={correct} aria-pressed={choice===value}
 className={control+" text-lg "+(choice===value?(correct?"bg-emerald-100 text-emerald-950":"border-amber-700 bg-amber-100 text-amber-950"):"bg-white text-emerald-950 disabled:opacity-65")}>{value}</button>)}</div>
 <p aria-live="polite" className="min-h-[2.5rem] rounded-xl bg-emerald-50 p-2 text-base font-bold text-emerald-950">{choice?(correct?"Betul! "+data.why:"Cuba lagi. "+data.hint):"Sentuh satu jawapan."}</p>
 <button disabled={!correct} onClick={onSuccess} className={nextClass+" inline-flex items-center justify-center gap-2"}>{correct&&<Check size={18} aria-hidden/>}{primaryText}<ArrowRight size={18} aria-hidden/></button>
 </div>;
}
