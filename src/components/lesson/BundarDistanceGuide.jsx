import React from "react";

export default function BundarDistanceGuide({ start, number, reveal=false }) {
  const end=start+10;
  const left=number-start,right=end-number;
  if(left<=0||right<=0)return null;
  const equal=left===right;
  const target=left<right?start:end;
  const x=i=>30+i*39.2;
  const center=x(left);
  const description=`Garis nombor dari ${start} hingga ${end}. Kereta bermula di ${number}. Ke ${start}: ${left} langkah. Ke ${end}: ${right} langkah.`;
  const leftColor=reveal&&left<=right?"#116d57":"#527488";
  const rightColor=reveal&&right<=left?"#116d57":"#527488";

  return <figure className="mx-auto w-full max-w-xl space-y-2 rounded-2xl border border-teal-200 bg-[#f4fcf8] p-2 sm:p-4">
    <figcaption className="text-center text-base font-extrabold text-teal-950">Kereta di nombor {number}</figcaption>
    <svg viewBox="0 0 452 99" role="img" aria-label={description} className="block h-auto w-full">
      <path d={`M${x(0)} 63H${x(10)}`} stroke="#b0c0c2" strokeWidth="2"/>
      <path d={`M${x(0)} 63H${center}`} stroke={leftColor} strokeWidth="4" strokeLinecap="round"/>
      <path d={`M${center} 63H${x(10)}`} stroke={rightColor} strokeWidth="4" strokeLinecap="round"/>
      {Array.from({length:11},(_,i)=><g key={i} aria-hidden="true">
        <path d={`M${x(i)} 58v10`} stroke="#194145" strokeWidth="1.75"/>
        <text x={x(i)} y="89" fontWeight={i===0||i===left||i===10?800:500} fontSize="17" textAnchor="middle" fill="#123d39">{start+i}</text>
      </g>)}
      {reveal&&<circle cx={x(target-start)} cy="63" r="8" fill="#fff" stroke="#12745e" strokeWidth="3" aria-hidden="true"/>}
      <g transform={`translate(${center} 39)`} aria-hidden="true">
        <path d="M-12 8v-8h3l4-6h9l5 6h3v8z" fill="#df8a27" stroke="#694111" strokeWidth="1.4" strokeLinejoin="round"/>
        <circle cx="-7" cy="8" r="2.7" fill="#584022"/><circle cx="7" cy="8" r="2.7" fill="#584022"/>
        <path d="M0 13v8" stroke="#694111" strokeWidth="1.5"/>
      </g>
    </svg>
    <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold sm:text-base">
      <span className="rounded-lg bg-white px-2 py-2">{left} langkah ke {start}</span>
      <span className="rounded-lg bg-white px-2 py-2">{right} langkah ke {end}</span>
    </div>
    {reveal&&<p className="rounded-xl bg-emerald-100 px-3 py-2 text-center font-bold text-emerald-950">
      {equal?`Sama jauh. Pilih ${target}, nombor puluh yang lebih besar.`:`${number} lebih dekat dengan ${target}.`} Bundarkan kepada {target}.
    </p>}
  </figure>;
}
