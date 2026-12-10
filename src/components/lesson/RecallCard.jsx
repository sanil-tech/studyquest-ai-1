import React,{useId,useState} from "react";
import { BookOpen, Check } from "lucide-react";
import "./recallCards.css";

export const recallAction="min-h-11 w-full max-w-full rounded-xl bg-teal-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto";
const recallSecondary="min-h-11 w-full max-w-full rounded-xl border-2 border-teal-700 bg-white px-4 py-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto";

export function RecallCard({children,title="Ingat semula",label="Kad Imbas Suku"}){
 return <section data-recall-card="true" aria-label={label} className="mx-auto w-full min-w-0 max-w-2xl space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 text-teal-950 shadow-sm sm:p-5">
   <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-[#543914]"><BookOpen className="size-4 shrink-0" aria-hidden="true"/>{label}</p>
   {title&&<h3 className="break-words text-xl font-extrabold sm:text-2xl">{title}</h3>}
   {children}
 </section>;
}
export function RecallReveal({prompt,children,answer,revealed,onReveal,onNext,nextLabel="Mula pengukuhan",toggleLabel="Lihat jawapan",retryLabel="Lihat soalan semula",title}){
 const answerId=useId();
 return <RecallCard title={title}>
   {prompt&&<p className="text-lg leading-snug">{prompt}</p>}
   {children}
   <div id={answerId} role="status" aria-live="polite">
     {revealed&&<div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-semibold"><Check className="mt-0.5 size-5 shrink-0 text-emerald-800" aria-hidden="true"/><div>{answer}</div></div>}
   </div>
   <div className="flex flex-wrap justify-center gap-2">
     <button type="button" className={recallSecondary} aria-controls={answerId} aria-expanded={revealed} onClick={onReveal}>{revealed?retryLabel:toggleLabel}</button>
     {revealed&&onNext&&<button type="button" className={recallAction} onClick={onNext}>{nextLabel}</button>}
   </div>
 </RecallCard>;
}

function Fruit(){
 return <svg viewBox="0 0 48 48" aria-hidden="true" className="block size-8 sm:size-10"><circle cx="24" cy="26" r="13" fill="#d34857" stroke="#7f2338" strokeWidth="2.5"/>
   <path d="M24 11v-6m7 7 4-5m2 11 6-2m-4 10h6m-8 8 5 3m-10 1 3 5m-10-3v6m-7-7-3 5m-2-11-6 4m4-11-6 1m6-8-5-2m9-3-3-5" stroke="#92334a" strokeWidth="2" strokeLinecap="round"/><path d="M24 12q5-7 13-7-4 6-10 8" fill="#629249" stroke="#365c35" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/><ellipse cx="19" cy="21" rx="4" ry="3" fill="#f28d8d"/>
 </svg>;
}
export function RambutanPairs({revealed}){
 const [marks,setMarks]=useState(()=>new Set());
 const fruit=(row,index)=>{
   const id=row+"-"+index;
   return <button key={id} type="button" aria-label={"Buah baris "+row+", kedudukan "+(index+1)} aria-pressed={marks.has(id)}
    className="relative mx-auto grid min-h-11 min-w-11 max-w-full place-items-center rounded-xl border-2 border-transparent bg-white hover:border-emerald-400 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" onClick={()=>setMarks(prev=>{const next=new Set(prev);if(next.has(id))next.delete(id);else next.add(id);return next;})}>
    <Fruit/>{marks.has(id)&&<Check className="absolute -right-1 -top-1 size-4 rounded-full bg-emerald-800 p-0.5 text-white" aria-hidden="true"/>}
   </button>;
 };
 return <div className="mx-auto w-full max-w-sm rounded-2xl border border-amber-200 bg-amber-50 p-2 sm:p-4" role="group" aria-label="Dua baris rambutan">
   <div role="group" aria-label="Baris atas" className="grid grid-cols-4 gap-1">{Array.from({length:4},(_,i)=>fruit("atas",i))}</div>
   <div className="grid h-7 grid-cols-4 gap-1" aria-hidden="true">{revealed&&Array.from({length:4},(_,i)=><span key={i} data-pair-line="true" className="sq-recall-pair-line mx-auto border-l-2 border-dashed border-emerald-700" style={{animationDelay:(i*65)+"ms"}}/>)}</div>
   <div role="group" aria-label="Baris bawah" className="grid grid-cols-4 gap-1">{Array.from({length:4},(_,i)=>fruit("bawah",i))}</div>
 </div>;
}
