import React,{useState} from "react";
import BentukSolidMark from "./BentukSolidMark";
import {edgeCountStep,edgeGroupOrder} from "@/data/kssr/bentukEdgeCount.mjs";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";

const labels={atas:"Sisi di atas",bawah:"Sisi di bawah",tegak:"Sisi tegak"};
export default function BentukEdgeCount({onBack}){
 const [shape,setShape]=useState("kubus"),[count,setCount]=useState(0);
 const {total,group,shown}=edgeCountStep(count);
 const name=shape==="kubus"?"Kubus":"Kuboid";
 return <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3" data-edge-workshop>
  <h4 className="font-bold text-emerald-950">Jom kira sisi lurus</h4>
  <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pilih bentuk untuk dikira">
   {["kubus","kuboid"].map((kind,i)=><button key={kind} type="button" className={WANG_BUTTON+" aria-pressed:border-emerald-700 aria-pressed:bg-emerald-100 aria-pressed:font-bold"}
    aria-pressed={shape===kind} onClick={()=>{if(shape!==kind){setShape(kind);setCount(0);}}}>{i===0?"Kubus":"Kuboid"}</button>)}
  </div>
  <div className="mx-auto grid w-full max-w-48 place-items-center rounded-xl border border-slate-200 bg-white" data-edge-demo-group={group}>
   <BentukSolidMark token={shape} size={144} label={name+": "+labels[group].toLowerCase()} focusPart="sisi-kiraan"
    edgeGroup={group} edgeCount={shown} bottomView={group==="bawah"} teaching/>
  </div>
  <p role="status" aria-live="polite" className="font-semibold text-emerald-950">{labels[group]}: {shown} daripada 4. Jumlah: {total} daripada 12.</p>
  <div className="flex flex-wrap justify-center gap-2" aria-label="Kumpulan sisi lurus">
   {edgeGroupOrder.map((id,i)=><span key={id} aria-current={group===id?"step":undefined}
    className={"rounded-full border px-2 py-1 text-sm "+(group===id?"border-emerald-600 bg-emerald-100 font-bold":"border-slate-200 bg-white")}>
    {labels[id]} {total>=(i+1)*4?"✓":""}</span>)}
  </div>
  {total===12&&<p className="font-bold text-emerald-950">4 atas + 4 bawah + 4 tegak = 12 sisi lurus.</p>}
  <div className="flex flex-wrap justify-center gap-2">
   <button type="button" className={WANG_PRIMARY} onClick={()=>setCount(n=>n===12?0:n+1)}>{total===12?"Kira semula":total===0?"Kira sisi pertama":"Kira satu sisi lagi"}</button>
   <button type="button" className={WANG_BUTTON} onClick={onBack}>Kembali ke perbandingan</button>
  </div>
 </div>;
}
