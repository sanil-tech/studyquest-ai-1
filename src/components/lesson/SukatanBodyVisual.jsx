import React from "react";
import jengkal from "@/assets/images/sukatan-jengkal-realistik.jpg";
import langkah from "@/assets/images/sukatan-langkah-realistik.jpg";
import depa from "@/assets/images/sukatan-depa-realistik.jpg";
import {bodyUnitArt} from "./sukatanBodyArt.mjs";

const images={jengkal,langkah,depa};
const labelEnd={jengkal:["Ibu jari","Jari kelingking"],langkah:["Pijakan 1","Pijakan 2"],depa:["Hujung jari kiri","Hujung jari kanan"]};
export function BodyMeasurePhoto({kind,active=false}) {
 const id=React.useId().replaceAll(":","");
 const g=bodyUnitArt[kind];
 if(!g)return null;
 const [a,b]=g.points;
 const [p,q]=g.span;
 return <svg viewBox={g.frame.join(" ")} className="sq-body-photo" role="img" aria-label={labelEnd[kind].join(" ke ")} data-body-unit={kind}>
  <image href={images[kind]} x="0" y="0" width={g.source[0]} height={g.source[1]}/>
  <defs><marker id={id+"-tip"} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.3" markerHeight="3.3" orient="auto-start-reverse"><path d="M0 0 10 5 0 10" stroke="#193B36" strokeWidth="1" strokeLinejoin="round" fill="#FFE79B"/></marker></defs>
  <g data-body-focus={active||undefined}>
   {kind==="depa"&&<path d={`M${a[0]} ${a[1]} V${p[1]} M${b[0]} ${b[1]} V${q[1]}`} fill="none" stroke="#22473E" strokeWidth="6" strokeDasharray="14 10"/>}
   <path d={`M${p.join(" ")} L${q.join(" ")}`} stroke="#193B36" strokeWidth="14" fill="none" strokeLinecap="round"/>
   <path d={`M${p.join(" ")} L${q.join(" ")}`} stroke="#FFE79B" strokeWidth="8" fill="none" markerStart={`url(#${id}-tip)`} markerEnd={`url(#${id}-tip)`}/>
   {[a,b].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="11" fill="#FFE79B" stroke="#21483E" strokeWidth="5"/>)}
  </g>
 </svg>;
}

export function BodyCompare({spec}) {
 const total=spec.total||100;
 const x=32, width=276;
 return <div className="space-y-2" data-body-compare>
  <p className="text-sm font-bold text-[#174C43]">Meja yang sama</p>
  {spec.rows.map((row,i)=>{
   const w=width*row.unitSize/total;
   return <div key={row.label} className="rounded-xl border border-[#D1E0D6] bg-white px-2 pt-2">
    <p className="text-sm font-bold text-[#163C33]">{row.label}</p>
    <svg viewBox="0 0 340 69" aria-hidden="true" className="mx-auto block w-full">
     <path d={`M${x} 11h${width}v15H${x}z`} fill="#C99562" stroke="#75502D" strokeWidth="1.6"/>
     <path d={`M${x+4} 16h${width-8}`} stroke="#F5D7A7" strokeWidth="2" strokeLinecap="round"/>
     <path d={`M${x} 7v49M${x+width} 7v49`} stroke="#43665D" strokeWidth="1.4" strokeDasharray="4 3"/>
     {Array.from({length:row.amount},(_,j)=>{
      const l=x+j*w;
      return <g key={j} data-jengkal-unit><path d={`M${l+1} 32h${w-2}v22h-${w-2}z`} fill={i?"#D8EBDF":"#FBE9C4"} stroke={i?"#327058":"#9C6D38"}/>
       <path d={`M${l+5} 43h${w-10}m-${w-10} 0 4-3m-4 3 4 3m${w-14}-3-4-3m4 3-4 3`} fill="none" stroke={i?"#235340":"#674421"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>;
     })}
    </svg>
   </div>;
  })}
 </div>;
}
