import React,{useId} from "react";

const START=20, STOP=27, END=30, STEP=120, BASE=165;
const x=n=>BASE+(n-START)*STEP;
const axisNumbers=Array.from({length:END-START+1},(_,i)=>START+i);

function Label({at,y,value,highlight=false}){
 return <g transform={`translate(${x(at)} ${y})`}>
   <rect x="-53" y="-42" width="106" height="77" rx="19" fill={highlight?"#ffdf8e":"#fff8de"} stroke={highlight?"#754414":"#765642"} strokeWidth="5"/>
   <text y="13" textAnchor="middle" fill="#34281a" fontSize="54" fontWeight="800">{value}</text>
 </g>;
}
export default function BundarMissionOutcome({art}){
 const id=useId();
 return <figure data-ending-art="round" className="m-0 min-w-0 overflow-hidden rounded-2xl border border-emerald-200 bg-[#fffbef]">
  <div role="img" aria-label="Haris dan Suku melihat kereta di stesen 30. Pada laluan, kereta bermula di 27. Jarak dari 27 ke 20 ialah tujuh langkah. Jarak dari 27 ke 30 ialah tiga langkah." className="relative aspect-[3/2] bg-[#f3dfad]">
   {art&&<img src={art} alt="" width="1536" height="1024" className="absolute inset-0 h-full w-full"/>}
   <svg aria-hidden="true" viewBox="0 0 1536 1024" className="pointer-events-none absolute inset-0 h-full w-full" style={{fontFamily:"inherit"}}>
    <defs><marker id={id+"arrow"} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto-start-reverse"><path d="M0 0L4 2L0 4Z" fill="#12603d"/></marker></defs>
    <path d={`M ${x(START)} 698 V 754 M ${x(END)} 698 V 754`} stroke="#6d522d" strokeWidth="6" strokeDasharray="10 10" strokeLinecap="round"/>
    <rect x="74" y="748" width="1386" height="225" rx="38" fill="#fff2cc" fillOpacity=".94" stroke="#ac8151" strokeWidth="4"/>
    <text x={(x(START)+x(STOP))/2} y="809" textAnchor="middle" fill="#6b4b31" fontSize="50" fontWeight="800">7 langkah</text>
    <text x={(x(STOP)+x(END))/2} y="809" textAnchor="middle" fill="#12603d" fontSize="50" fontWeight="800">3 langkah</text>
    <path d={`M ${x(START)} 842 H ${x(END)}`} stroke="#806247" strokeWidth="10" strokeLinecap="round" />
    <path d={`M ${x(STOP)} 842 H ${x(END)}`} stroke="#14633b" strokeWidth="15" strokeLinecap="round" />
    {axisNumbers.map(n=><line key={n} data-round-tick={n} x1={x(n)} x2={x(n)} y1="828" y2="857" stroke="#4c422d" strokeWidth="6" strokeLinecap="round"/>)}
    <path d={`M ${x(END)-30} 842 H ${x(END)-6}`} stroke="#12603d" strokeWidth="5" markerEnd={`url(#${id}arrow)`}/>
    <circle cx={x(STOP)} cy="842" r="13" fill="#ffdc86" stroke="#595132" strokeWidth="5"/>
    <Label at={20} y={913} value={20}/><Label at={27} y={913} value={27}/><Label at={30} y={913} value={30} highlight/>
   </svg>
  </div>
  <figcaption className="space-y-1 px-3 py-3 text-emerald-950 sm:px-4">
    <p className="font-semibold">27 ke 20: 7 langkah. <span className="whitespace-nowrap">27 ke 30: 3 langkah.</span></p>
    <p className="font-extrabold">Stesen 30 lebih dekat. Jadi, 27 dibundarkan kepada 30.</p>
  </figcaption>
 </figure>;
}
