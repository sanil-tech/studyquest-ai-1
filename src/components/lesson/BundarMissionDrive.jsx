import ReviewNarration from "@/components/lesson/ReviewNarration";
import React, { useEffect, useRef, useState } from "react";

const stationA=20;
const stationB=30;
const origin=27;
const path=[28,29,30];
const position=n=>32+(n-stationA)*29.6;

function StationIcon(){
  return <svg width="38" height="32" viewBox="0 0 38 32" aria-hidden="true">
    <path d="M7 28V14h24v14M4 28h30" fill="#ffedbc" stroke="#85552e" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M3 15 19 3l16 12Z" fill="#c4523e" stroke="#86392c" strokeWidth="2"/>
  </svg>;
}

export default function BundarMissionDrive({ onArrive }) {
  const [n,setPosition]=useState(origin);
  const [wrong,setWrong]=useState(false);
  const [driving,setDriving]=useState(false);
  const started=useRef(false);
  const timers=useRef([]);
  useEffect(()=>()=>{timers.current.forEach(clearTimeout);},[]);
  function choose(station){
    if(started.current)return;
    if(station!==stationB){setWrong(true);return;}
    started.current=true;
    setWrong(false);
    setDriving(true);
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if(reduced){setPosition(stationB);onArrive();return;}
    path.forEach((stop,i)=>timers.current.push(setTimeout(()=>setPosition(stop),i*245)));
    timers.current.push(setTimeout(onArrive,path.length*245+190));
  }
  return <section aria-label="Misi terakhir Kenali Bundar" className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 text-teal-950 sm:p-5">
    <ReviewNarration slot={driving?null:wrong?"misi-akhir-petunjuk":"misi-akhir"}/>
    <div className="text-center">
      <p className="text-sm font-extrabold text-emerald-800">Misi terakhir</p>
      <h3 className="text-xl font-extrabold">Bawa kereta Haris ke stesen.</h3>
      <p className="mt-1">Kereta di nombor 27. Ketik stesen yang paling dekat.</p>
    </div>
    <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-sky-50 to-emerald-100 px-2 py-3 sm:px-4">
      <div className="flex justify-between gap-2">
        {[stationA,stationB].map(station=><button key={station} type="button" disabled={driving} onClick={()=>choose(station)}
          className="flex min-h-12 flex-col items-center gap-1 rounded-xl border-2 border-emerald-700 bg-white px-2 py-1.5 text-sm font-extrabold text-emerald-950 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 disabled:opacity-80 sm:px-4">
          <StationIcon/>Stesen {station}
        </button>)}
      </div>
      <svg viewBox="0 0 360 105" className="block h-auto w-full" role="img" aria-label={`Kereta pada nombor ${n}. Stesen 20 di kiri dan stesen 30 di kanan.`}>
        <path d="M32 52H328" stroke="#4b6164" strokeWidth="23" strokeLinecap="round"/>
        <path d="M32 52H328" stroke="#fff1a6" strokeWidth="2" strokeDasharray="8 6"/>
        {Array.from({length:11},(_,i)=><g key={i} aria-hidden="true">
          <path d={`M${position(stationA+i)} 69v9`} stroke="#244950" strokeWidth="1.8"/>
          <text x={position(stationA+i)} y="97" textAnchor="middle" fontSize="15" fontWeight={i===0||i===7||i===10?"800":"500"} fill="#173d39">{stationA+i}</text>
        </g>)}
        <g style={{transform:`translate(${position(n)}px, 45px)`}} className="motion-safe:transition-transform motion-safe:duration-200 motion-reduce:transition-none" aria-hidden="true">
          <path d="M-14 5V-4h4l4-7H4l6 7h4v9Z" fill="#f6902a" stroke="#743619" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M-6-8H4l3 4H-8Z" fill="#dcf7ff"/>
          <circle cx="-8" cy="6" r="3.5" fill="#263137"/><circle cx="8" cy="6" r="3.5" fill="#263137"/>
        </g>
      </svg>
      <p className="text-center text-sm font-bold">{n===origin?"Mula di 27.":"Kereta di "+n+"."}</p>
    </div>
    <div role="status" className="text-center font-semibold">
      {wrong?"Cuba lagi. Kira langkah dari 27 ke setiap stesen.":driving?"Kereta bergerak ke stesen.":""}
    </div>
  </section>;
}
