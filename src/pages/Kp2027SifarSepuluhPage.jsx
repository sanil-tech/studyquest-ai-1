import React,{useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {Pencil,Volume2,Package,HelpCircle} from "lucide-react";
import {useStudentData} from "@/hooks/useStudentData";
import NumberMissionFrame from "@/components/lesson/NumberMissionFrame";
import Kp2027ActivityCard from "@/components/Kp2027ActivityCard";
import {Kp2027MissionStory} from "@/components/Kp2027MissionStory";
import {DigitGuide} from "@/components/Kp2027DigitGuide";
import {MISSION} from "@/lib/kp2027Chapter1";
import {createQaPlayer} from "@/lib/kp2027QaAudioQueue";
import {sifarSepuluhVoice} from "@/lib/kp2027SifarSepuluhAudio.mjs";
import glassMarble from "@/assets/kp2027GlassMarble";
import applause from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
import {canOpenKp2027Kenali} from "@/lib/kp2027KenaliRoute.mjs";
import {nextCount,revealCount,practice,reinforcement,title,word} from "@/lib/kp2027SifarSepuluh.mjs";

const steps=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
const frameStep=[0,0,1,2,3,4,4];
const control="flex min-h-12 min-w-0 items-center justify-center rounded-xl px-3 py-2 text-center font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-60";
const primary=control+" mx-auto bg-teal-800 text-white hover:bg-teal-900";
const secondary=control+" border border-teal-700 bg-white text-teal-950 hover:bg-teal-50";
const baseAudio=Object.fromEntries(["kp-sapaan","guided","practice","retry",...Array.from({length:9},(_,i)=>"number-"+(i+1))].map(k=>[k,MISSION.audio[k]]));
baseAudio.cheer={url:applause,volume:0.35};

function Tokens({count,object="guli",guided=false,marks=0,disabled=false,onMark}){
 const visible=guided?10:count;
 return <div role="group" aria-label={object==="guli"?"Bekas guli":"Bekas pensel"} data-sq-ten-frame
   className="mx-auto grid w-full max-w-[280px] grid-cols-5 gap-px rounded-xl border-2 border-teal-600 bg-teal-50 p-1">
   {Array.from({length:Math.max(10,visible)},(_,i)=>{
     const present=i<visible, active=guided&&i===marks;
     const token=present?(object==="guli"?<img src={glassMarble} alt="" width={144} height={144}
       className="pointer-events-none mx-auto aspect-square w-full max-w-10 object-contain"/>:<Pencil size={29} aria-hidden="true" className="mx-auto text-amber-800"/>):null;
     const cell="relative grid min-h-11 min-w-0 place-items-center rounded-md border border-teal-200 bg-white";
     return guided?<button type="button" key={i} className={cell+" "+(active?"z-10 ring-2 ring-inset ring-teal-800":"")} disabled={disabled||!active}
       aria-label={i<marks?"Guli sudah dikira":active?"Kira guli seterusnya":"Guli belum dikira"} onClick={()=>onMark(i)}>
         {token}{i<marks&&<span className="absolute bottom-0 right-0 rounded bg-amber-100 px-1 text-xs font-bold text-teal-950">{i+1}</span>}
       </button>:<span key={i} className={cell} role={present?"img":undefined}
        aria-label={present?(object==="guli"?"Sebiji guli":"Sebatang pensel"):undefined} aria-hidden={present?undefined:true}>{token}</span>;
   })}
 </div>;
}
function NumberLabel({n}) {
 return <div aria-live="polite" className="mx-auto flex w-fit flex-wrap items-baseline justify-center gap-3 rounded-xl bg-amber-50 px-4 py-2 font-extrabold text-teal-950">
   <strong className="text-4xl">{n}</strong><span className="text-xl">{word[n]}</span>
 </div>;
}
function Question({q,choice,onChoose,disabled}) {
 return <>
   {q.digit===undefined?<Tokens count={q.count} object={q.object}/>:<strong className="block text-center text-5xl text-teal-950">{q.digit}</strong>}
   {q.options&&<div role="group" aria-label="Pilihan jawapan" className="flex flex-wrap justify-center gap-2">
     {q.options?.map(value=><button type="button" aria-pressed={choice===value} key={value} className={secondary+" min-w-[64px] text-xl "+(choice===value?(value===q.answer?"!bg-emerald-100":"!bg-amber-100"):"")}
       disabled={disabled||choice===q.answer} onClick={()=>onChoose(value)}>{value}</button>)}
   </div>}
   {q.pictures&&<div role="group" aria-label="Pilih bekas" className="mx-auto grid max-w-sm gap-2" data-sq-picture-choices>
      {q.pictures.map((n,i)=><button type="button" key={n} aria-pressed={choice===n} className={secondary+" !block !px-2 "+(choice===n?(n===q.answer?"!bg-emerald-100":"!bg-amber-100"):"")}
        disabled={disabled||choice===q.answer} onClick={()=>onChoose(n)}><span className="block pb-1">Bekas {["A","B","C"][i]}</span><Tokens count={n}/></button>)}
    </div>}
   {choice!==null&&<p role="status" className="rounded-xl bg-teal-50 p-3 font-semibold">
      {choice===q.answer?(q.digit===undefined?(q.count===0?"Betul! Bekas masih ada, tetapi tiada isi. Bilangannya sifar.":"Wah, betul! Jumlahnya "+word[q.count]+"."):"Bijak! Angka ini sepadan dengan "+word[q.answer]+". "):"Cuba lagi. Lihat soalan sekali lagi."}
   </p>}
 </>;
}
function Journey({mapTo}){
 const [stage,setStage]=useState(0),[step,setStep]=useState(0),[marks,setMarks]=useState(0),[shown,setShown]=useState(false);
 const [choice,setChoice]=useState(null),[muted,setMuted]=useState(false),[speaking,setSpeaking]=useState(false),[message,setMessage]=useState("");
 const player=useRef(null),queue=useRef(null),heading=useRef(null),last=useRef(null);
 const audio={...baseAudio,...sifarSepuluhVoice};
 const marksRef=useRef(0);
 const getQueue=()=>queue.current??=(createQaPlayer({audio,element:()=>player.current,update:v=>{if(v.speaking!==undefined)setSpeaking(v.speaking);if(v.status!==undefined)setMessage(v.status);}}));
 function listen(key,force=false){
   if(!audio[key])return;
   last.current=key;
   if(!muted||force)getQueue().start([{key}]);
 }
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[stage,step]);
 useEffect(()=>()=>queue.current?.stop(false),[]);
 useEffect(()=>{
   if(stage===0&&!last.current)listen("kp-sapaan");
 },[stage]);
 const advance=(next,key)=>{
   queue.current?.stop();last.current=null;setMessage("");setStep(0);marksRef.current=0;setMarks(0);setChoice(null);setShown(false);setStage(next);if(key)listen(key);
 };
 const nextCard=(key)=>{
   queue.current?.stop();last.current=null;setMessage("");setStep(step+1);marksRef.current=0;setMarks(0);setChoice(null);setShown(false);if(key)listen(key);
 };
 const mark=i=>{
   const next=nextCount(marksRef.current,i);
   if(queue.current?.running||next===marksRef.current)return;
   marksRef.current=next;setMarks(next);listen(next===10?"total-10":"number-"+next);
 };
 const q=(stage===3?practice:reinforcement)[step];
 const result=revealCount(step,shown,marks);
 return <NumberMissionFrame name={title} stageLabel={steps[stage]} headingRef={heading} trailStage={frameStep[stage]} completed={stage===6}
   voice={{enabled:!muted,toggle:()=>{if(!muted)queue.current?.stop();setMuted(v=>!v);setMessage("");}}}
   replay={!muted&&last.current&&<button type="button" className={secondary} disabled={speaking} onClick={()=>listen(last.current,true)}>Dengar lagi</button>}
   top={<audio ref={player} preload="none"/>}>
   {message&&!muted&&<p role="status" className="rounded-lg bg-amber-50 p-2 text-sm text-amber-950">{message}</p>}
   {stage===0&&<Kp2027ActivityCard kind="sapaan" title="Hai! Saya Suku Penyu" lead="Hari ini kita kenal sifar dan sepuluh.">
     <div className="relative isolate overflow-hidden rounded-2xl border border-teal-200 bg-teal-950">
       <img src={MISSION.art.suku} alt="Suku Penyu" width={1024} height={1024} data-sq-sapaan-art
         className="block h-auto w-full"/>
       <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-3 pt-3 sm:px-5 sm:pt-5">
         <span className="rounded-2xl border border-amber-200 bg-teal-950/90 px-3 py-1 text-3xl font-black text-amber-100 sm:px-4 sm:text-5xl">0</span>
         <span className="rounded-2xl border border-amber-200 bg-teal-950/90 px-3 py-1 text-3xl font-black text-amber-100 sm:px-4 sm:text-5xl">10</span>
       </div>
     </div>
     <div className="grid grid-cols-2 gap-2 sm:gap-4" aria-label="Kenali sifar dan sepuluh">
       {[[0,"zero","Tiada guli"],[10,"total-10","Sepuluh biji guli"]].map(([n,key,description])=>
         <figure key={n} data-sq-number-illustration={n}
           className={"min-w-0 space-y-2 rounded-xl border border-teal-200 bg-gradient-to-b from-teal-50 to-white p-2 text-center sm:p-4"+(speaking&&last.current===key?" ring-2 ring-inset ring-teal-800":"")}>
           <figcaption className="flex flex-wrap items-baseline justify-center gap-x-1.5 text-teal-950">
             <strong className="text-3xl leading-none sm:text-4xl">{n}</strong><span className="text-sm font-bold sm:text-base">{word[n]}</span>
           </figcaption>
           <div role="img" aria-label={description} className="mx-auto grid w-full max-w-44 grid-cols-5 gap-0.5 rounded-lg border border-teal-400 bg-white p-1 sm:gap-1">
             {Array.from({length:10},(_,i)=><span key={i} aria-hidden="true" className="grid aspect-square min-w-0 place-items-center rounded-sm border border-teal-100 bg-teal-50">
               {n===10&&<img src={glassMarble} alt="" width={144} height={144} className="block h-auto w-full"/>}
             </span>)}
           </div>
           {!muted&&<button type="button" className={secondary+" mx-auto w-full max-w-44 gap-1 !px-1 text-sm"} aria-label={"Dengar "+word[n]}
             disabled={speaking} onClick={()=>listen(key)}><Volume2 size={16} className="shrink-0" aria-hidden="true"/>Dengar</button>}
         </figure>)}
     </div>
     <button type="button" className={primary} onClick={()=>advance(1,"mission")}>Mula</button>
   </Kp2027ActivityCard>}
   {stage===1&&<Kp2027ActivityCard kind="misi" title="Misi: Dua bekas misteri" lead="Aina dan Adam jumpa dua bekas guli. Mereka belum tahu isi setiap bekas. Boleh kamu bantu?">
     <Kp2027MissionStory src={MISSION.art.story}/>
     <div className="grid grid-cols-2 gap-2" aria-label="Dua bekas misteri">
       {[["Aina","1. Semak isi"],["Adam","2. Kira guli"]].map(([name,action])=><div key={name} className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-center">
         <span className="relative mx-auto mb-1 grid size-12 place-items-center"><Package size={36} aria-hidden="true"/><HelpCircle size={17} className="absolute right-0 top-0 rounded-full bg-white" aria-hidden="true"/></span>
         <p className="font-extrabold">Bekas {name}</p><p className="text-sm">{action}</p>
       </div>)}
     </div>
     <button type="button" className={primary} onClick={()=>advance(2)}>Jom buka bekas</button>
   </Kp2027ActivityCard>}
   {stage===2&&<Kp2027ActivityCard kind="teroka" title={step===0?"Buka bekas Aina":"Kira guli dalam bekas Adam"}
       step={(step+1)+" daripada 2"} lead={step===0?"Ada guli di dalam bekas ini?":"Ketik guli yang disorot. Ikut sebut."}>
     <Tokens count={step===0?0:10} guided={step===1} marks={marks} onMark={mark} disabled={speaking}/>
     {step===0&&!shown&&<button type="button" className={primary} onClick={()=>{setShown(true);listen("zero");}}>Semak bekas</button>}
     {result!==null&&<><NumberLabel n={result}/><p className="text-center">{step===0?"Bekas masih ada. Tiada guli di dalamnya.":"Bingkai ini penuh. Ada sepuluh biji guli. Sepuluh ialah satu puluh dan sifar sa."}</p>
       <button type="button" className={primary} disabled={speaking} onClick={()=>step===0?nextCard("guided"):advance(3,"practice")}>{step===0?"Ke bekas seterusnya":"Ke Cuba"}</button></>}
   </Kp2027ActivityCard>}
   {stage===3&&<Kp2027ActivityCard kind="cuba" title="Berapa biji guli?" step={(step+1)+" daripada "+practice.length} lead="Lihat bekas. Pilih angka yang menunjukkan jumlahnya.">
     <Question q={q} choice={choice} onChoose={value=>{setChoice(value);listen(value===q.answer?(q.count===0?"zero":"total-10"):"retry");}} disabled={speaking}/>
     {choice===q.answer&&<button type="button" className={primary} disabled={speaking} onClick={()=>step===0?nextCard("practice"):advance(4)}>Seterusnya</button>}
   </Kp2027ActivityCard>}
   {stage===4&&<Kp2027ActivityCard kind="ingat" title="Lihat, sebut dan tulis" step={(step+1)+" daripada 2"} lead="Salin angka dan nama nombor di kertas.">
     {step===0?<DigitGuide n={0} word="sifar"/>:<><NumberLabel n={10}/><p className="text-center">Tulis 1 dahulu. Kemudian tulis 0 di kanannya.</p></>}
     {!muted&&audio[step===0?"zero":"total-10"]&&<button type="button" className={secondary+" mx-auto gap-2"} disabled={speaking} onClick={()=>listen(step===0?"zero":"total-10")}><Volume2 size={18} aria-hidden="true"/>Dengar nombor</button>}
     <button type="button" className={primary} disabled={speaking} onClick={()=>step===0?nextCard():advance(5,"core-intro")}>{step===0?"Sudah salin · Seterusnya":"Sudah salin · Ke Pengukuhan"}</button>
   </Kp2027ActivityCard>}
   {stage===5&&<Kp2027ActivityCard kind="pengukuhan" title={q.digit===undefined?(q.object==="pensel"?"Berapa batang pensel?":"Berapa biji guli?"):"Bekas mana sepadan dengan angka ini?"}
       step={(step+1)+" daripada "+reinforcement.length}>
     <Question q={q} choice={choice} onChoose={value=>{setChoice(value);if(value!==q.answer)listen("retry");}} disabled={speaking}/>
     {choice===q.answer&&<button type="button" className={primary} disabled={speaking}
       onClick={()=>step===reinforcement.length-1?advance(6,audio.finish?"finish":"cheer"):nextCard()}>{step===reinforcement.length-1?"Misi berjaya":"Soalan seterusnya"}</button>}
   </Kp2027ActivityCard>}
   {stage===6&&<Kp2027ActivityCard kind="tamat" title="Syabas! Misi berjaya" lead="Bekas Aina kosong: sifar biji. Bekas Adam ada sepuluh biji guli. Kamu berjaya membantu mereka!">
      <Kp2027MissionStory src={MISSION.art.story}/>
      <p>Cuba cari satu bekas kosong dan kumpulkan sepuluh benda sebenar bersama guru atau penjaga.</p>
      <div className="flex flex-wrap justify-center gap-2"><Link className={primary+" !mx-0"} to={mapTo}>Kembali ke peta</Link>
       <button type="button" className={secondary} onClick={()=>advance(0,"kp-sapaan")}>Cuba semula</button></div>
   </Kp2027ActivityCard>}
 </NumberMissionFrame>;
}
export default function Kp2027SifarSepuluhPage(props){
 const {studentId,data,loading}=useStudentData();
 if(loading)return <p role="status">Memuatkan nota…</p>;
 if(!canOpenKp2027Kenali(studentId,data))return <p role="status">Nota ini untuk profil murid Tahun 1 yang sudah disahkan.</p>;
 return <Journey key={studentId} {...props}/>;
}
