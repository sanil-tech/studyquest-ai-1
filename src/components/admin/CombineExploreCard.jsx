import React, { useReducer } from "react";
import ReviewNarration from "@/components/lesson/ReviewNarration";
import SnackCracker from "@/components/lesson/SnackCracker";
import { combineCanReveal, combineExploreReducer, isCombineCounted, startCombineCount } from "@/lib/combineExplore.mjs";
import { numberWord } from "../../../base44/shared/numberBatchReview.mjs";

const primary = "min-h-11 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white";
const sideNames = ["Bekas kiri","Bekas kanan"];
const numeral = n => n + " · " + numberWord(n);

export default function CombineExploreCard({ pair, showMove = false, narrate = true }) {
  const [state, dispatch] = useReducer(combineExploreReducer, null, () => startCombineCount(pair, showMove));
  const complete = combineCanReveal(state);
  const leftDone = isCombineCounted(state,0);
  const total = state.pair[0] + state.pair[1];
  const nextSide = !state.waitingForMove && !complete ? (leftDone ? 1 : 0) : null;
  const instruction = state.waitingForMove ? "Alih satu snek dari bekas kanan ke bekas kiri."
    : !leftDone ? "Ketik setiap snek di bekas kiri."
    : !isCombineCounted(state,1) ? "Sekarang ketik setiap snek di bekas kanan."
    : state.revealed ? "Kedua-dua bekas sudah dikira." : "Kedua-dua bekas sudah dikira. Lihat jumlahnya.";
  return <section className="min-w-0 space-y-3" aria-label="Kira snek dalam dua bekas">
    {narrate && <ReviewNarration slot={state.audioSlot}/>}
    <p role="status" className="rounded-xl bg-emerald-50 p-3 text-base font-semibold">{instruction}</p>
    <div className="grid grid-cols-2 gap-2">
      {state.pair.map((count,side) => {
        const ready=!state.waitingForMove&&(side===0||leftDone);
        const marked=state.marks[side];
        return <fieldset key={side} className={"min-w-0 rounded-xl border-2 p-2 sm:p-3 "+(side===0?"border-amber-600 bg-amber-50":"border-teal-600 bg-teal-50")+(side===nextSide?" ring-2 ring-teal-800 ring-offset-2":"")}>
          <legend className="max-w-full break-words px-1 font-bold">{sideNames[side]}</legend>
          {side===nextSide && <p className="mb-2 text-sm font-bold text-teal-950">Ketik snek di sini</p>}
          <div className="flex flex-wrap gap-1">{Array.from({length:count},(_,i)=>{
            const rank=marked.indexOf(i);
            return <button type="button" key={i} className={"relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-700 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 "+(rank>=0?"bg-emerald-100":"bg-white")+(ready&&rank<0?" cursor-pointer":"")}
             aria-label={sideNames[side]+", snek "+(i+1)+(rank>=0?", sudah dikira sebagai "+numberWord(rank+1):"")}
             aria-pressed={rank>=0} disabled={!ready}
             onClick={()=>dispatch({type:"mark",side:side===0?"left":"right",id:i})}><SnackCracker className="size-8 shrink-0"/>{rank>=0&&<span className="absolute bottom-0 right-0 rounded-tl-md bg-emerald-900 px-1 text-xs leading-4 text-white" aria-hidden="true">{rank+1}</span>}</button>;
          })}</div>
          {count===0 && <p className="py-1">Tiada snek. <strong>{numeral(0)}</strong></p>}
          {marked.length>0 && <p className="pt-2 font-bold" aria-live="polite">{numeral(marked.length)}{!isCombineCounted(state,side)?" dikira":""}</p>}
        </fieldset>;
      })}
    </div>
    {state.waitingForMove ? <button type="button" className={primary} onClick={()=>dispatch({type:"move"})}>Alih satu snek ke kiri</button>
     : complete && !state.revealed ? <button type="button" className={primary} onClick={()=>dispatch({type:"reveal"})}>Lihat jumlah</button> : null}
    {state.revealed && <div role="status" className="rounded-xl bg-amber-50 p-3">
      <p className="text-xl font-bold">Jumlah: {numeral(total)}</p>
      <p>{numberWord(state.pair[0])+" dan "+numberWord(state.pair[1])+" membentuk "+numberWord(total)+"."+(state.moved?" Tiada snek ditambah atau dibuang.":"")}</p>
    </div>}
  </section>;
}
