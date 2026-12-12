import React from "react";
import {MoneyPhoto} from "../lesson/MoneyPhotos";

const format=(group)=>{
 const value=group.reduce((sum,x)=>sum+parseInt(x.replace("RM",""),10),0);
 return group[0].startsWith("RM")?"RM"+value:value+" sen";
};
export default function WangEquality({groups,showTotals=true,focus=null,labels=["Sebelum tukar","Selepas tukar"]}){
 const [before,after]=groups;
 function side(items,label,group){
  return <span data-speaking={focus?.[0]===group&&focus?.[1]===-1?"true":undefined} className="wang-coin-group flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-emerald-800/20 bg-white p-1.5 sm:p-3">
   <span className="text-xs font-bold text-emerald-950 sm:text-sm">{label}</span>
   <span className="flex flex-wrap items-center justify-center gap-1">
    {items.map((value,i)=><span key={value+":"+i} data-speaking={focus?.[0]===group&&focus?.[1]===i?"true":undefined} className={"wang-coin-focus "+(value.startsWith("RM")?"max-w-[3.75rem] sm:max-w-[6rem]":"max-w-[1.65rem] sm:max-w-[3.5rem]")}><MoneyPhoto value={value}/></span>)}
   </span>
   <span className="text-xs font-semibold sm:text-sm">{items.length} keping</span>
   {showTotals&&<span className="text-sm font-black sm:text-base">Jumlah: {format(items)}</span>}
  </span>;
 }
 return <span role="group" aria-label="Dua kumpulan wang yang sama nilai" className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 sm:gap-4">
  {side(before,labels[0],0)}
  <span className="flex flex-col items-center font-black text-emerald-900">
   <span className="text-3xl leading-none sm:text-5xl" aria-hidden="true">=</span>
   <span className="text-[10px] sm:text-xs">sama nilai</span>
  </span>
  {side(after,labels[1],1)}
 </span>;
}
