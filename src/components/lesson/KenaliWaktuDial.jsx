import React,{useContext,useState} from "react";
import {Check, MoonStar, Sun, Sunrise, Sunset} from "lucide-react";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import useKenaliWaktuCue from "@/components/lesson/useKenaliWaktuCue";
import {WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import {TIME_DIAL_CLIPS,TIME_DIAL_INTRO,TIME_PERIODS,clockHandAngles,kenaliWaktuDialDraftFeedback} from "@/lib/kenaliWaktuDial.mjs";

const icons=[Sunrise,Sun,Sunset,MoonStar];
const tones=["text-orange-800","text-amber-800","text-rose-800","text-indigo-800"];
const hours=[12,1,2,3,4,5,6,7,8,9,10,11];
const count=TIME_PERIODS.length;

export function KenaliWaktuScene({index,description}){
 const scene=TIME_PERIODS[index];
 if(!scene)return null;
 return <div className="mx-auto aspect-[11/5] w-full max-w-[42rem] rounded-xl border border-emerald-100 bg-teal-100 bg-no-repeat shadow-sm"
  role="img" aria-label={description??scene.cue} data-time-scene={scene.id}
  style={{backgroundImage:"url('/kenali-waktu/pantai-empat-waktu-v2.svg')",backgroundSize:"100% 400%",backgroundPosition:"center "+(100*index/(count-1))+"%"}}/>;
}

function ClockFace({period,caption}){
 const angles=clockHandAngles(period.hour,period.minute);
 return <svg viewBox="0 0 160 160" className="mx-auto h-36 w-36 sm:h-40 sm:w-40" role="img" aria-label={caption} data-time-clock data-hour-angle={angles.hour} data-minute-angle={angles.minute}>
  <circle cx="80" cy="80" r="75" fill="#FCFFFD" stroke="#176657" strokeWidth="4"/>
  {hours.map((h,i)=>{
   const a=i*Math.PI/6, x=80+Math.sin(a)*57, y=80-Math.cos(a)*57;
   return <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#163E36" fontSize="15" fontWeight="750">{h}</text>;
  })}
  <g transform={"rotate("+angles.hour+" 80 80)"}>
   <line x1="80" y1="80" x2="80" y2="51" stroke="#CD7A24" strokeWidth="9" strokeLinecap="round"/>
  </g>
  <g transform={"rotate("+angles.minute+" 80 80)"}>
   <line x1="80" y1="80" x2="80" y2="34" stroke="#176657" strokeWidth="4" strokeLinecap="round"/>
  </g>
  <circle cx="80" cy="80" r="5" fill="#176657"/>
 </svg>;
}

export default function KenaliWaktuDial({value,onChoose,onAdvance,clips={},preview=false}){
 const {chosen,ordered,pick}=value;
 const active=TIME_PERIODS[chosen??0], complete=ordered===count;
 const next=TIME_PERIODS[ordered];
 const {enabled}=useContext(WangVoice);
 const [periodAudioDone,setPeriodAudioDone]=useState(null);
 const periodSlot=chosen===null?"cuba":"dial-"+active.id;
 const feedback=kenaliWaktuDialDraftFeedback(value,{preview,periodAudioDone});
 const slot=feedback?.slot??periodSlot;
 const key=slot+":"+pick;
 const {cue,onStatus}=useKenaliWaktuCue(key,enabled);
 const clockLabel="Pukul "+(active.hour%12||12)+" "+active.title.toLowerCase();
 return <div className="space-y-3">
  <WangNarration key={key} slot={slot} clipUrl={feedback?.url??(clips[periodSlot]||TIME_DIAL_CLIPS[chosen===null?"intro":active.id])} onStatus={status=>{
   onStatus(status);if(preview&&!feedback&&status==="ended"&&chosen!==null)setPeriodAudioDone(pick);
  }}/>
  <p>{TIME_DIAL_INTRO}</p>
  <KenaliWaktuScene index={chosen??0}/>
  <p className="text-lg font-black text-emerald-950" data-time-dial-value>{chosen===null?"Jadual Suku":active.title}</p>
  <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2 sm:gap-3" role="group" aria-label="Tombol waktu">
   {TIME_PERIODS.map((p,i)=>{
     const Icon=icons[i], selected=chosen===i, visited=ordered>i;
     return <button key={p.id} type="button" data-time-choice={p.id} aria-pressed={selected} data-suku-next={ordered===i?cue:undefined}
      onClick={()=>onChoose(i)}
      className={"flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1 text-center text-xs font-bold leading-tight outline-offset-2 hover:border-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-800 sm:min-h-16 sm:text-sm "+(selected?"border-emerald-800 bg-emerald-100":"border-emerald-200 bg-white")+" "+tones[i]}>
      {visited?<Check size={18} aria-hidden="true"/>:<Icon size={18} aria-hidden="true"/>}<span>{p.title}</span>
     </button>
   })}
  </div>
  <p role="status" className="mx-auto min-h-6 text-sm font-semibold text-emerald-900">
   {complete?"Syabas! Kamu sudah susun keempat-empat waktu.":(ordered>0?ordered+" daripada 4 waktu. ":"")+"Sentuh "+next.title+"."}
  </p>
  <figure className="mx-auto max-w-xs space-y-1 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-3 py-3">
   <ClockFace period={active} caption={"Muka jam: "+clockLabel}/>
   <figcaption className="text-sm font-semibold text-emerald-950"><span className="font-medium">Contoh:</span> {clockLabel}</figcaption>
   <p className="text-xs text-emerald-900">Ini satu contoh bagi setiap waktu.</p>
  </figure>
  <button type="button" className={WANG_PRIMARY} disabled={!complete} data-suku-next={complete?cue:undefined} onClick={onAdvance}>Pergi ke Ingat</button>
 </div>;
}
