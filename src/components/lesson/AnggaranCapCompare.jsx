import React from "react";
import { BOTTLE_CAP_ART, ANGGARAN_JAR_ART } from "@/data/anggaranCapArt.mjs";

const largeSpots = [[53,97],[107,97],[53,146],[107,146]];
const smallSpots = [[62,132],[98,132],[62,161],[98,161]];
const pairedX = [42,114,186,258];

function Cap({x,y,size}) {
  return <image href={BOTTLE_CAP_ART} x={x-size/2} y={y-size/2} width={size} height={size} aria-hidden="true"/>;
}

export default function AnggaranCapCompare({ revealed }) {
  if (revealed) return <figure className="mx-auto w-full max-w-sm rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-center">
    <div className="font-extrabold text-teal-950">4 penutup besar</div>
    <svg viewBox="0 0 300 127" role="img" aria-label="Empat pasang: satu penutup besar dipadankan dengan satu penutup kecil." className="block h-auto w-full">
      {pairedX.map(x=><g key={x} aria-hidden="true">
        <path d={`M${x} 52v37`} stroke="#17745d" strokeWidth="2" strokeDasharray="4 4" data-cap-pair="true"/>
        <Cap x={x} y={30} size={48}/>
        <Cap x={x} y={105} size={28}/>
      </g>)}
    </svg>
    <figcaption className="font-extrabold text-teal-950">4 penutup kecil</figcaption>
  </figure>;

  return <div role="group" aria-label="Dua balang sama saiz dengan penutup yang berbeza saiz" className="mx-auto grid w-full max-w-md grid-cols-2 gap-2 sm:gap-4">
    {[[largeSpots,51,"Penutup besar"],[smallSpots,28,"Penutup kecil"]].map(([spots,size,label])=><figure key={label} className="min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50 p-2 text-center">
      <figcaption className="text-sm font-extrabold leading-tight text-teal-950">{label}</figcaption>
      <svg viewBox="0 0 160 192" role="img" aria-label={"Balang berisi "+label.toLowerCase()} className="mx-auto block h-auto w-full max-w-36">
        <image href={ANGGARAN_JAR_ART} width="160" height="192" aria-hidden="true"/>
        {spots.map(([x,y])=><Cap key={x+":"+y} x={x} y={y} size={size}/>)}
      </svg>
    </figure>)}
  </div>;
}
