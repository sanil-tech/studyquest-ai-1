import React from "react";
import {Check} from "lucide-react";

// The same horizon at four points in the day. No pictured activities to suggest an answer.
const skies={
 pagi:{sky:"#F6C99A",shore:"#BE8A7A",sea:"#718E98",light:"#FFF5C5",x:71,y:36},
 "tengah-hari":{sky:"#89D9F5",shore:"#6AA97E",sea:"#4194B2",light:"#FFF399",x:121,y:15,rays:true},
 petang:{sky:"#D794A8",shore:"#775985",sea:"#826990",light:"#FFBB6E",x:156,y:42},
 malam:{sky:"#25325E",shore:"#424F7B",sea:"#1B284D",light:"#F1ECBD",x:137,y:20,moon:true},
};

export default function KenaliWaktuRoutineChoice({period,selected,onChoose}){
 const {sky,shore,sea,light,x,y,rays,moon}=skies[period.id];
 return <button type="button" data-routine-period={period.id} aria-pressed={selected} onClick={onChoose}
  className={"relative flex min-w-0 flex-col overflow-hidden rounded-xl border-2 bg-white text-emerald-950 hover:border-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 "+(selected?"border-emerald-800 ring-2 ring-emerald-200":"border-emerald-200")}>
  <svg aria-hidden="true" focusable="false" className="block h-14 w-full sm:h-16" viewBox="0 0 200 64" preserveAspectRatio="xMidYMid slice">
   <path fill={sky} d="M0 0h200v64H0z"/>
   {moon?<g fill={light}>
     <path d="M144 9a12 12 0 1 0 7 19 12 12 0 0 1-7-19Z"/>
     <path d="m52 11 1.2 3.8L57 16l-3.8 1.2L52 21l-1.2-3.8L47 16l3.8-1.2ZM93 24l1.1 2.9L97 28l-2.9 1.1L93 32l-1.1-2.9L89 28l2.9-1.1Z"/>
     <circle cx="174" cy="15" r="1.5"/><circle cx="78" cy="10" r="1.5"/>
    </g>:<g fill={light}>
     <circle cx={x} cy={y} r={rays?9:12}/>
     {rays&&<path d="M121 1v3m0 22v3m-14-14h3m22 0h3m-24-10 2 2m16 16 2 2m0-20-2 2m-16 16-2 2" stroke={light} strokeWidth="2" strokeLinecap="round"/>}
    </g>}
   <path d="M0 44Q30 31 62 42T132 43Q159 36 200 44V64H0Z" fill={shore}/>
   <path d="M0 51Q41 44 77 52T155 53Q180 48 200 52V64H0Z" fill={sea}/>
  </svg>
  {selected&&<span aria-hidden="true" className="absolute right-1.5 top-1.5 rounded-full bg-emerald-900 p-1 text-white"><Check size={14}/></span>}
  <span className="flex min-h-9 w-full items-center justify-center px-1 py-1.5 text-center text-sm font-bold leading-tight">{period.title}</span>
 </button>;
}
