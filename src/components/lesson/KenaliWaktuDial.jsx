import React from "react";
import {Check, MoonStar, Sun, Sunrise, Sunset} from "lucide-react";
import {WangNarration} from "@/components/wang/WangNarration";
import {TIME_DIAL_CLIPS,TIME_DIAL_INTRO,TIME_PERIODS} from "@/lib/kenaliWaktuDial.mjs";

const icons=[Sunrise,Sun,Sunset,MoonStar];
const tones=["text-orange-800","text-amber-800","text-rose-800","text-indigo-800"];
const spots=["col-start-2 row-start-1","col-start-3 row-start-2","col-start-2 row-start-3","col-start-1 row-start-2"];
const count=TIME_PERIODS.length;

export function KenaliWaktuScene({index}){
 const scene=TIME_PERIODS[index];
 if(!scene)return null;
 return <div className="mx-auto aspect-[11/5] w-full max-w-[42rem] rounded-xl border border-emerald-100 bg-teal-100 bg-no-repeat shadow-sm"
  role="img" aria-label={scene.cue} data-time-scene={scene.id}
  style={{backgroundImage:"url('/kenali-waktu/pantai-empat-waktu.svg')",backgroundSize:"100% 400%",backgroundPosition:"center "+(100*index/(count-1))+"%"}}/>;
}

export default function KenaliWaktuDial({value,onChoose}){
 const {chosen,ordered,pick}=value;
 const active=TIME_PERIODS[chosen??0], complete=ordered===count;
 const next=TIME_PERIODS[ordered];
 return <div className="space-y-3">
  <WangNarration key={(chosen??"intro")+":"+pick} slot={"tombol-"+(chosen??"intro")} clipUrl={TIME_DIAL_CLIPS[chosen===null?"intro":active.id]}/>
  <p>{TIME_DIAL_INTRO}</p>
  <KenaliWaktuScene index={chosen??0}/>
  <p className="text-lg font-black text-emerald-950" data-time-dial-value>{chosen===null?"Pantai Suku":active.title}</p>
  <div className="mx-auto grid w-full max-w-md grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)] grid-rows-[auto_4rem_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)] sm:grid-rows-[auto_5rem_auto] sm:gap-3" role="group" aria-label="Tombol waktu">
   <div className="relative col-start-2 row-start-2 mx-auto grid size-16 place-items-center rounded-full border-4 border-emerald-700 bg-emerald-100 shadow-inner sm:size-20" aria-hidden="true">
    <span className="absolute inset-0 transition-transform duration-300 motion-reduce:transition-none" style={{transform:"rotate("+((chosen??0)*90)+"deg)"}}>
     <span className="absolute left-1/2 top-1 -translate-x-1/2 text-xl leading-none text-emerald-900">▲</span>
    </span>
    <span className="size-3 rounded-full bg-emerald-700"/>
   </div>
   {TIME_PERIODS.map((p,i)=>{
     const Icon=icons[i], selected=chosen===i, visited=ordered>i;
     return <button key={p.id} type="button" data-time-choice={p.id} aria-pressed={selected}
      onClick={()=>onChoose(i)}
      className={spots[i]+" flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1 text-center text-xs font-bold leading-tight outline-offset-2 hover:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-800 sm:min-h-16 sm:text-sm "+(selected?"border-emerald-800 bg-emerald-100":"border-emerald-200 bg-white")+" "+tones[i]}>
      {visited?<Check size={18} aria-hidden="true"/>:<Icon size={18} aria-hidden="true"/>}<span>{p.title}</span>
     </button>
   })}
  </div>
  <p role="status" className="mx-auto min-h-6 text-sm font-semibold text-emerald-900">
   {complete?"Syabas! Kamu sudah susun keempat-empat waktu.":(ordered>0?ordered+" daripada 4 waktu. ":"")+"Sentuh "+next.title+"."}
  </p>
 </div>;
}
