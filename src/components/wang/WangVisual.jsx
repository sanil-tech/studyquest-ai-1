import React from "react";
import "./wangFocus.css";
import { MoneyPhoto } from "../lesson/MoneyPhotos";
export default function WangVisual({groups,labels=[],focus=null}){
 return <span className="my-2 flex w-full flex-wrap justify-center gap-2 rounded-2xl border border-emerald-950/15 bg-emerald-50/65 p-3" role="group" aria-label="Foto wang Malaysia · Bank Negara Malaysia">
 {groups.map((values,i)=><span key={i} className="wang-coin-group min-w-0 flex-[1_1_9rem] rounded-xl border border-emerald-900/15 bg-white px-2 py-3 text-center shadow-sm" data-speaking={focus?.[0]===i&&focus?.[1]===-1?"true":undefined}>
 {labels[i]&&<span className="mb-2 block font-extrabold text-emerald-950">{labels[i]}</span>}<span className="flex flex-wrap items-center justify-center gap-2.5">{values.map((value,j)=><span key={j} className="wang-coin-focus" data-speaking={focus?.[0]===i&&focus?.[1]===j?"true":undefined}><MoneyPhoto value={value}/></span>)}</span></span>)}
 <span className="w-full text-center text-xs font-semibold text-emerald-900">Foto wang Malaysia · Bank Negara Malaysia</span></span>;
}
