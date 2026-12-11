import React from "react";
const styles={RM1:"bg-gradient-to-br from-sky-100 to-sky-400 text-sky-950 ring-sky-700",RM5:"bg-gradient-to-br from-green-100 to-green-400 text-green-950 ring-green-700",RM10:"bg-gradient-to-br from-rose-100 to-rose-400 text-rose-950 ring-rose-700"};
function Token({value}){
 const note=value.startsWith("RM"), gold=value==="20 sen"||value==="50 sen";
 const c=note?styles[value]:(gold?"bg-gradient-to-br from-amber-100 to-yellow-400 text-amber-950 ring-amber-600":"bg-gradient-to-br from-slate-50 to-slate-300 text-slate-950 ring-slate-500");
 return <span className={"relative inline-grid shrink-0 place-items-center whitespace-nowrap border-4 border-white/70 font-black leading-none shadow-md ring-1 "+(note?"h-[55px] w-[94px] rounded-lg text-xl ":"h-[59px] w-[59px] rounded-full text-base ")+c}><span className="relative">{value}</span><span aria-hidden="true" className={"pointer-events-none absolute inset-0.5 border border-current opacity-25 "+(note?"rounded-md":"rounded-full")}/></span>;
}
export default function WangVisual({groups,labels=[]}){
 return <span className="my-2 flex w-full flex-wrap justify-center gap-2 rounded-2xl border border-emerald-950/15 bg-emerald-50/65 p-3" role="group" aria-label="Rajah wang latihan">
 {groups.map((values,i)=><span key={i} className="min-w-0 flex-[1_1_9rem] rounded-xl border border-emerald-900/15 bg-white px-2 py-3 text-center shadow-sm">
 {labels[i]&&<span className="mb-2 block font-extrabold text-emerald-950">{labels[i]}</span>}<span className="flex flex-wrap items-center justify-center gap-2.5">{values.map((value,j)=><Token key={j} value={value}/>)}</span></span>)}
 <span className="w-full text-center text-xs font-semibold text-emerald-900">Rajah wang latihan</span></span>;
}
