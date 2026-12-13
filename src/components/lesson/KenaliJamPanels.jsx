import React,{useContext,useState} from "react";
import {ArrowRight,RotateCcw} from "lucide-react";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import {JAM_CARDS,JAM_DEMO_INTRO,JAM_EXPLORE,JAM_TASKS} from "@/data/kssr/kenaliJamDraft.mjs";
import {clockMovement,clockTaskResult,CLOCK_NUMBERS} from "@/lib/kenaliJamClock.mjs";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import useKenaliWaktuCue from "./useKenaliWaktuCue";

export function JamClock({hands,quarters=0,labels=false,alt}){
 const {angle,sections}=clockMovement(quarters);
 const desc=alt||(hands?"Muka jam bernombor 1 hingga 12 dengan satu jarum pendek dan satu jarum panjang.":
  "Jarum minit bermula di nombor 12. "+sections.length+" daripada empat bahagian muka jam berwarna.");
 return <div className="mx-auto w-full max-w-[15rem]" data-jam-clock={hands?"dua-jarum":quarters}>
  <svg viewBox="0 0 200 200" role="img" aria-label={desc} className="block w-full">
   <circle cx="100" cy="100" r="95" fill="#fffdf5" stroke="#22584c" strokeWidth="4"/>
   {!hands&&<g>
    {sections.map(d=><path key={d} d={d} fill="#93dfd3"/>)}
    <path d="M100 24V176 M24 100H176" stroke="#498475" strokeWidth="1.4" strokeDasharray="3 3"/>
    <path d="M100 100V26" stroke="#626a73" strokeWidth="2" strokeDasharray="4 4"/>
   </g>}
   {CLOCK_NUMBERS.map((n,i)=>{
    const t=i*Math.PI/6;return <text key={n} x={100+Math.sin(t)*84} y={101-Math.cos(t)*84} dominantBaseline="middle" textAnchor="middle" fontSize="13" fontWeight="750" fill="#163c35">{n}</text>;
   })}
   {hands&&<g transform="rotate(120 100 100)" stroke="#a43a21" strokeWidth="9" strokeLinecap="round"><line x1="100" y1="101" x2="100" y2="68"/></g>}
   <g className="origin-center motion-safe:transition-transform motion-safe:duration-500" style={{transform:"rotate("+(hands?300:angle)+"deg)",transformBox:"view-box"}}>
    <path d="M100 104V41 M94 47L100 40L106 47" fill="none" stroke="#145c69" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
   </g>
   <circle cx="100" cy="100" r="6" fill="#19493e"/>
  </svg>
  {labels&&hands&&<p className="flex flex-wrap justify-center gap-2 text-sm font-bold"><span className="rounded-lg bg-orange-50 px-2 py-1 text-orange-950">Pendek: jarum jam</span><span className="rounded-lg bg-cyan-50 px-2 py-1 text-cyan-950">Panjang: jarum minit</span></p>}
 </div>;
}
export function JamStoryFrame({ending=false}){
 return <figure data-story-panel className="relative isolate mx-auto flex w-full max-w-xl flex-wrap items-center justify-center gap-3 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 px-3 py-4">
  <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
   <path d="M0 0h400v170H0z" fill="#f6d7aa"/>
   <path d="M0 32 54 0h292l54 32v17H0z" fill="#7b492e"/>
   <path d="M16 49h18v80H16zM366 49h18v80h-18z" fill="#9f613e"/>
   <path d="M0 115h400v55H0z" fill="#c98e58"/>
   <path d="M0 140h400M0 158h400" stroke="#aa714a" strokeWidth="2"/>
  </svg>
  <img src={suku} width="100" height="100" alt="Suku Penyu" className="h-24 w-24 shrink-0 rounded-full border-4 border-white object-cover shadow-sm sm:h-28 sm:w-28"/>
  <div className="w-36 sm:w-44"><JamClock {...(ending?{quarters:3}:{hands:"both"})}/></div>
  <figcaption className="w-full text-sm font-bold text-emerald-950">{ending?"Suku sudah boleh menggerakkan jarum minit.":"Jam mainan Suku di pondok"}</figcaption>
 </figure>;
}
export function JamExplore({index,onBack,onNext,clips={}}){
 const step=JAM_EXPLORE[index];
 const [played,setPlayed]=useState(false);
 const isMovement=Number.isInteger(step.view.quarters);
 const canAdvance=!isMovement||played;
 const {enabled}=useContext(WangVoice);
 const slot=canAdvance?"teroka-"+index:"teroka-mula";
 const {cue,onStatus}=useKenaliWaktuCue(clips[slot]?slot:null,enabled);
 return <><h3 className="text-xl font-black text-emerald-950">{step.title}</h3>
  <JamClock {...step.view} quarters={played?step.view.quarters:0} labels/>
  {clips[slot]&&<WangNarration key={slot} slot={slot} clipUrl={clips[slot]} playbackRate={.9} onStatus={onStatus}/>}
  {canAdvance?<p>{step.copy}</p>:<p>{JAM_DEMO_INTRO}</p>}
  {isMovement&&<button type="button" className={WANG_BUTTON} data-suku-next={!played?cue:undefined}
    onClick={()=>setPlayed(v=>!v)}>{played?"Kembali ke nombor 12":"Lihat jarum bergerak"}</button>}
  <p className="text-sm font-bold">Langkah {index+1} daripada {JAM_EXPLORE.length}</p>
  <div className="flex flex-wrap justify-center gap-2">
    {index>0&&<button className={WANG_BUTTON} onClick={onBack}>Sebelumnya</button>}
    <button className={WANG_PRIMARY} disabled={!canAdvance} data-suku-next={canAdvance?cue:undefined} onClick={onNext}>{step.prompt}</button>
  </div></>;
}
export function JamPractice({onNext,clips={}}){
 const [index,setIndex]=useState(0),[quarters,setQuarters]=useState(0),[result,setResult]=useState(null),[attempt,setAttempt]=useState(0);
 const {enabled}=useContext(WangVoice);
 const task=JAM_TASKS[index];
 const slot=(result==="right"?"cuba-betul-":result==="wrong"?"cuba-cuba-":"cuba-")+index;
 const cueKey=clips[slot]?slot+":"+attempt:null;
 const {cue,onStatus}=useKenaliWaktuCue(cueKey,enabled);
 function check(value){setResult(clockTaskResult(task,value)?"right":"wrong");setAttempt(x=>x+1);}
 function adjust(value){setQuarters(value);setResult(null);}
 function next(){
  if(result!=="right")return;
  if(index===JAM_TASKS.length-1){onNext();return;}
  setIndex(x=>x+1);setQuarters(0);setResult(null);setAttempt(0);
 }
 return <><h3 className="text-xl font-black text-emerald-950">Cuba: Jam mainan Suku</h3>
  {cueKey&&<WangNarration key={cueKey} slot={slot} clipUrl={clips[slot]} playbackRate={.9} onStatus={onStatus}/>}
  <p className="text-sm font-bold">Cuba {index+1} daripada {JAM_TASKS.length}</p>
  <p className="font-semibold">{task.prompt}</p>
  <JamClock {...(task.hand?{hands:"both"}:{quarters})}/>
  {task.hand?<div role="group" aria-label="Pilih jarum" data-suku-actions={result!=="right"?cue:undefined} className="flex flex-wrap justify-center gap-2">
   <button type="button" disabled={result==="right"} className={WANG_BUTTON} onClick={()=>check("short")}>Jarum pendek</button>
   <button type="button" disabled={result==="right"} className={WANG_BUTTON} onClick={()=>check("long")}>Jarum panjang</button>
  </div>:<>
   {task.guide&&<p className="text-sm">Mula di nombor 12. Berhenti selepas dua bahagian.</p>}
   <p className="text-sm" aria-live="polite">Bahagian dilalui: {quarters} daripada 4</p>
   <div className="flex flex-wrap justify-center gap-2">
    <button type="button" className={WANG_BUTTON} disabled={quarters>=4||result==="right"} data-suku-next={quarters===0&&result!=="right"?cue:undefined} onClick={()=>adjust(quarters+1)}>Gerak satu bahagian <ArrowRight size={16} aria-hidden="true"/></button>
    <button type="button" className={WANG_BUTTON} disabled={!quarters||result==="right"} onClick={()=>adjust(0)}><RotateCcw size={16} aria-hidden="true"/> Mula semula</button>
    <button type="button" className={WANG_BUTTON} disabled={!quarters||result==="right"} onClick={()=>check(quarters)}>Semak</button>
   </div>
  </>}
  <p role="status" className="min-h-7 text-sm font-semibold">{result==="right"?task.feedback:result==="wrong"?task.retry:""}</p>
  <button type="button" className={WANG_PRIMARY} disabled={result!=="right"} data-suku-next={result==="right"?cue:undefined} onClick={next}>{index===JAM_TASKS.length-1?"Pergi ke Ingat":"Cuba seterusnya"}</button>
 </>;
}
export function JamMemory({index,shown,revealed,onReveal,onNext,cue}){
 const c=JAM_CARDS[index];
 return <><h3 className="text-xl font-black text-emerald-950">Kad Ingat {index+1} / {JAM_CARDS.length}</h3>
  <button type="button" data-jam-memory aria-pressed={shown} data-suku-next={!revealed?cue:undefined} className={WANG_BUTTON+" mx-auto flex w-full max-w-sm flex-col"} onClick={onReveal}>
   <JamClock {...c.view} alt={c.view.hands?"Dua jarum pada muka jam.":undefined}/>
   {shown?<><span className="text-xl font-black" data-memory-answer>{c.term}</span><span>{c.definition}</span></>:<><span>{c.front}</span><span className="text-xs">Sentuh kad untuk semak</span></>}
  </button>
  <button type="button" className={WANG_PRIMARY} disabled={!revealed} data-suku-next={revealed?cue:undefined} onClick={onNext}>{index===JAM_CARDS.length-1?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>
 </>;
}
