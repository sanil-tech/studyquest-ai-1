import React from "react";
import { MoneyPhoto } from "../lesson/MoneyPhotos";
export default function WangVisual({groups,labels=[]}){
 return <span className="my-2 flex w-full flex-wrap justify-center gap-2 rounded-2xl border border-emerald-950/15 bg-emerald-50/65 p-3" role="group" aria-label="Foto wang Malaysia · Bank Negara Malaysia">
 {groups.map((values,i)=><span key={i} className="min-w-0 flex-[1_1_9rem] rounded-xl border border-emerald-900/15 bg-white px-2 py-3 text-center shadow-sm">
 {labels[i]&&<span className="mb-2 block font-extrabold text-emerald-950">{labels[i]}</span>}<span className="flex flex-wrap items-center justify-center gap-2.5">{values.map((value,j)=><MoneyPhoto key={j} value={value}/>)}</span></span>)}
 <span className="w-full text-center text-xs font-semibold text-emerald-900">Foto wang Malaysia · Bank Negara Malaysia</span></span>;
}
