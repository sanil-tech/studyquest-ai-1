import React from "react";
import { CheckCircle2, Link2 } from "lucide-react";

const PAIRS=5;
const AINA=8;
const ADAM=5;

function Rambutan({remaining=false}){
  return <svg viewBox="0 0 40 40" className="mx-auto block w-full max-w-10" aria-hidden="true">
    <ellipse cx="20" cy="33" rx="12" ry="3" fill={remaining?"#b77917":"#42674c"} opacity=".16"/>
    <path d="m20 7 1-4m5 6 4-4m0 8 5-2m-3 7 5-1m-5 6 5 2m-8 2 4 4m-8-1 2 5m-8-5-1 5m-4-6-4 4m0-7-5 2m3-7-5-1m5-5-4-3m8 1-3-5m7 3-1-5" stroke="#861e36" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="20" cy="19" r="12.8" fill="#c9374e" stroke="#861e36" strokeWidth="2"/>
    <path d="M19 8q5-7 12-6-2 6-9 8" fill="#6f9d45" stroke="#355b2a" strokeWidth="1.25" strokeLinejoin="round"/>
    <ellipse cx="15" cy="15" rx="3.2" ry="2.3" fill="#f98f96" transform="rotate(-30 15 15)"/>
    <path d="M24 23q2-2 4-1m-9 6 3-1m-11-7 2-1" fill="none" stroke="#a6213c" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}

export default function RambutanMissionOutcome({art}){
  return <figure data-story-outcome="compare" className="m-0 min-w-0 overflow-hidden rounded-2xl border border-emerald-200 bg-[#fffdf4] text-emerald-950">
    {art&&<img src={art} alt="Aina dan Adam menepuk tangan selepas selesai memadankan rambutan. Suku turut gembira." width="1536" height="1024" className="block h-auto w-full"/>}
    <div className="space-y-3 border-t border-emerald-100 p-3 sm:p-4">
      <figcaption className="text-lg font-extrabold">Lihat hasil padanan!</figcaption>
      <div role="img" data-rambutan-outcome="true" aria-label="Aina ada 8 rambutan. Adam ada 5. Ada 5 pasangan, dengan 1 rambutan Aina dan 1 rambutan Adam dalam setiap pasangan. Ada 3 rambutan Aina yang tidak berpasangan.">
        <div aria-hidden="true" className="rounded-xl border border-[#c5dec4] bg-[#edf6e8] p-2.5 sm:p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-1"><p className="font-bold">Aina · {PAIRS} dipadankan</p><p className="flex items-center gap-1 text-sm font-bold text-emerald-800"><Link2 className="size-4"/>{PAIRS} pasang</p></div>
          <div className="my-1.5 grid grid-cols-5 gap-1.5 sm:gap-2">
            {Array.from({length:PAIRS},(_,i)=><div key={i} data-rambutan-pair className="grid min-w-0 place-items-center rounded-lg border border-emerald-200 bg-white/90 p-1">
              <Rambutan/><span className="my-0.5 block h-4 border-s-2 border-dashed border-emerald-700"/><Rambutan/>
            </div>)}
          </div>
          <p className="font-bold">Adam · {ADAM} dipadankan</p>
        </div>
        <div aria-hidden="true" className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 rounded-xl border border-[#ebcb77] bg-[#fff0c2] p-2.5 sm:p-3">
          <p className="font-extrabold leading-tight text-[#663903]">{AINA-PAIRS} baki Aina<br/><span className="text-sm font-semibold">Tiada pasangan</span></p>
          <div className="grid grid-cols-3 gap-0.5">
            {Array.from({length:AINA-PAIRS},(_,i)=><span key={i} data-rambutan-leftover><Rambutan remaining/></span>)}
          </div>
        </div>
      </div>
      <p className="text-sm font-semibold">Aina: {PAIRS} berpasangan + {AINA-PAIRS} berbaki = {AINA} rambutan. Adam: {ADAM} rambutan.</p>
      <p className="flex items-start gap-2 font-bold leading-snug"><CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700"/>Aina ada lebih banyak rambutan.</p>
    </div>
  </figure>;
}
