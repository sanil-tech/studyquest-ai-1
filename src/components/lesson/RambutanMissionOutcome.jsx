import React,{useId} from "react";
import { CheckCircle2 } from "lucide-react";
import { RAMBUTAN_TABLE } from "../../../base44/shared/rambutanOutcome.mjs";

const {aina,adam,columns,pairs,remaining}=RAMBUTAN_TABLE;

function Rambutan({x,y,fillId,angle}){
  return <g data-rambutan-fruit="" transform={`translate(${x} ${y}) rotate(${angle}) scale(2.65) translate(-20 -20)`}>
    <ellipse cx="21" cy="32" rx="13" ry="3.6" fill="#532308" opacity=".30"/>
    <path d="m20 7 1-4m5 6 4-4m0 8 5-2m-3 7 5-1m-5 6 5 2m-8 2 4 4m-8-1 2 5m-8-5-1 5m-4-6-4 4m0-7-5 2m3-7-5-1m5-5-4-3m8 1-3-5m7 3-1-5" stroke="#79252a" strokeWidth="1.85" strokeLinecap="round"/>
    <circle cx="20" cy="19" r="12.8" fill={`url(#${fillId})`} stroke="#852432" strokeWidth="1.65"/>
    <path d="M20 8q4-5 9-5-2 6-9 7" fill="#698140" stroke="#394d23" strokeWidth="1.2" strokeLinejoin="round"/>
    <ellipse cx="15" cy="15" rx="3.3" ry="2.4" fill="#ffd2ae" opacity=".55" transform="rotate(-30 15 15)"/>
    <path d="M24 23q2-2 4-1m-9 6 3-1m-11-7 2-1m11-11 2 1" fill="none" stroke="#852432" strokeWidth="1.35" strokeLinecap="round"/>
  </g>;
}

export default function RambutanMissionOutcome({art}){
  const fillId=useId();
  return <figure data-story-outcome="compare" className="m-0 min-w-0 overflow-hidden rounded-2xl border border-emerald-200 bg-[#fffdf4] text-emerald-950">
    <div role="img" data-rambutan-outcome="true" aria-label="Suku menunjuk ke arah rambutan di atas meja. Aina ada 8 rambutan pada baris atas. Adam ada 5 pada baris bawah. Lima pasangan sejajar, dan tiga rambutan Aina di sebelah kanan tidak ada pasangan." className="relative aspect-[3/2] w-full bg-[#e9bb79]">
      {art&&<img src={art} alt="" width="1536" height="1024" className="absolute inset-0 block h-full w-full"/>}
      <svg aria-hidden="true" viewBox="0 0 1536 1024" className="pointer-events-none absolute inset-0 h-full w-full" style={{fontFamily:"inherit"}}>
        <defs><radialGradient id={fillId} cx="36%" cy="27%" r="76%">
          <stop offset="0%" stopColor="#ff9b71"/><stop offset="55%" stopColor="#d85145"/><stop offset="100%" stopColor="#a02839"/>
        </radialGradient></defs>
        <g transform="translate(42 610)">
          <rect width="172" height="111" rx="24" fill="#fff7dd" stroke="#905020" strokeWidth="4"/>
          <text x="86" y="42" textAnchor="middle" fill="#502b14" fontSize="43" fontWeight="700">Aina</text>
          <text x="86" y="94" textAnchor="middle" fill="#502b14" fontSize="54" fontWeight="800">{aina}</text>
        </g>
        <g transform="translate(42 805)">
          <rect width="172" height="111" rx="24" fill="#edf4df" stroke="#4a6840" strokeWidth="4"/>
          <text x="86" y="42" textAnchor="middle" fill="#26482c" fontSize="43" fontWeight="700">Adam</text>
          <text x="86" y="94" textAnchor="middle" fill="#26482c" fontSize="54" fontWeight="800">{adam}</text>
        </g>
        <rect x="943" y="588" width="426" height="186" rx="34" fill="#fff3c5" fillOpacity=".56" stroke="#8b4c11" strokeWidth="4"/>
        {pairs.map(({x,angle},i)=><g key={x} data-rambutan-pair="">
          <path d={`M ${x} 711 V 802`} stroke="#4a5031" strokeWidth="6" strokeLinecap="round" strokeDasharray="12 15"/>
          <Rambutan x={x} y={664} fillId={fillId} angle={angle}/>
          <Rambutan x={x} y={856} fillId={fillId} angle={columns[(i+2)%columns.length].angle}/>
        </g>)}
        {remaining.map(({x,angle})=><g key={x} data-rambutan-leftover=""><Rambutan x={x} y={664} fillId={fillId} angle={angle}/></g>)}
        <text x="1156" y="750" textAnchor="middle" fill="#5b310c" fontSize="46" fontWeight="800">3 tiada pasangan</text>
      </svg>
    </div>
    <figcaption className="flex items-start gap-2 px-3 py-3 font-bold leading-snug sm:px-4">
      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700"/>
      <span>Lima pasangan. Tiga rambutan Aina tiada pasangan.</span>
    </figcaption>
  </figure>;
}
