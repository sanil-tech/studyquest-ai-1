import React,{useContext,useState} from "react";
import {Clock3,Eye,Hand,PencilLine} from "lucide-react";
import {READ_CARDS,READ_DEMOS,READ_TASKS,READING_NEXT,READ_WRITE_BUTTON,readingNextLabel,readDemoHandCue,taskHint,taskFeedback,taskNext,writeTime} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import useKenaliWaktuCue from "./useKenaliWaktuCue";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";
import {JamClock,JamStoryFrame} from "./KenaliJamPanels";
const title="text-xl font-black text-emerald-950";
const rate=.88;
export function ReadStoryFrame({ending=false,art,onArtReady}){
 const times=[{hour:6,minute:0},{hour:7,minute:15},{hour:9,minute:30}];
 const styles=["border-amber-200 bg-amber-50","border-emerald-200 bg-emerald-50","border-sky-200 bg-sky-50"];
 return <div className="space-y-3">
  <JamStoryFrame ending={ending} reading={ending?times[2]:{hour:2,minute:0}} art={art} onArtReady={onArtReady}
   caption={ending?"Kad waktu di pondok sudah siap.":"Suku sediakan tiga kad waktu di pondok."}/>
  <ul aria-label={ending?"Tiga kad waktu yang siap":"Tiga kad waktu kosong"} className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2 rounded-2xl border border-amber-200 bg-[#fffaf0] p-2 sm:gap-3 sm:p-3">
   {times.map((time,i)=><li key={i} className={"relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl border px-1 py-2 font-bold text-emerald-950 shadow-sm "+styles[i]}>
    <span className="rounded-full bg-white px-2 py-0.5 text-xs">Kad {i+1}</span>
    <div className="grid aspect-square w-full max-w-[4.25rem] place-items-center">
     {ending?<JamClock reading={time}/>:<span className="grid h-full w-full place-items-center rounded-full border-2 border-dashed border-emerald-900/25 bg-white/75"><Clock3 aria-hidden="true" size={24} strokeWidth={1.5} className="text-emerald-800"/></span>}
    </div>
    <div className="grid min-h-[3.75rem] w-full place-items-center rounded-md sm:min-h-10 bg-white/75 px-1 py-0.5 text-sm leading-tight">
     {ending?<span>{writeTime(time)}</span>:<span aria-label="Belum diisi" className="w-3/5 border-b border-dashed border-emerald-800/45"/>}
    </div>
   </li>)}
  </ul>
 </div>;
}
function ActionHint({icon:Icon,children}){
 return <p className="mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-base font-semibold text-emerald-950"><Icon size={20} className="shrink-0" aria-hidden="true"/><span>{children}</span></p>;
}
function useReadingVoice(clips,slot){
 const {enabled}=useContext(WangVoice);
 const {cue,status,onStatus}=useKenaliWaktuCue(clips[slot]?slot:null,enabled);
 return {cue,status,audio:clips[slot]&&<WangNarration key={slot} slot={slot} clipUrl={clips[slot]} playbackRate={rate} onStatus={onStatus}/>};
}
export function ReadExplore({index,onNext,onBack,clips,scripts,preview=false}){
 const {enabled}=useContext(WangVoice);
 const [beat,setBeat]=useState(0);
 const demo=READ_DEMOS[index],row=demo.beats[beat];
 const slot="teroka-"+index+"-"+beat;
 const {audio,cue,status}=useReadingVoice(clips,slot);
 const handCue=preview?readDemoHandCue({index,beat,enabled,status,clip:clips[slot],script:scripts?.[slot]}):null;
 const label=beat===0?READING_NEXT:beat===1?READ_WRITE_BUTTON:readingNextLabel(index);
 return <><h3 className={title}>{demo.title}</h3>{audio}
  <JamClock reading={demo.time} labels focus={handCue?handCue.focus:row.target} animateCue={handCue?handCue.animate:!clips[slot]||status==="playing"||status==="blocked"}/>
  <ActionHint icon={row.written?PencilLine:Eye}>{row.copy}</ActionHint>
  {row.written&&<p className="mx-auto w-fit rounded-xl bg-emerald-50 px-5 py-2 text-xl font-extrabold">Tulis: {row.written}</p>}
  <p className="text-sm font-bold">Contoh {index+1} daripada {READ_DEMOS.length}</p>
  <div className="flex flex-wrap justify-center gap-2">
  {(index>0||beat>0)&&<button type="button" className={WANG_BUTTON} onClick={()=>beat>0?setBeat(x=>x-1):onBack()}>Sebelumnya</button>}
  <button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>beat<2?setBeat(x=>x+1):onNext()}>{label}</button></div></>;
}
const term=m=>m===0?"tepat":m===15?"suku":"setengah";
export function ReadPractice({onNext,clips}){
 const [i,setI]=useState(0);
 return <ReadingTask key={i} i={i} clips={clips} next={()=>i+1===READ_TASKS.length?onNext():setI(x=>x+1)}/>;
}
function ReadingTask({i,clips,next}){
 const t=READ_TASKS[i],setting=t.mode==="set";
 const [phase,setPhase]=useState(0),[wrong,setWrong]=useState(false),[candidate,setCandidate]=useState(null),[attemptHour,setAttemptHour]=useState(null);
 const choices=(phase===0?(setting?t.choices:t.hours):(setting?t.hours:t.choices)).map(String);
 const answer=String(phase===0?(setting?(t.time.minute/5||12):t.time.hour):(setting?t.time.hour:term(t.time.minute)));
 const prompt=phase===0?t.prompt:taskNext(t);
 const voiceKey="cuba-"+i+"-"+phase;
 const plan=phase<2?spokenChoicePlan(clips,voiceKey,choices,voiceKey):null;
 const {cue,audio}=useReadingVoice(clips,phase===2?"cuba-betul-"+i:wrong?"cuba-cuba-"+i+"-"+phase:plan?null:voiceKey);
 const clock=setting?{hour:phase===2?t.time.hour:attemptHour??1,minute:phase===0?(candidate===12||candidate===null?0:candidate*5):t.time.minute}:t.time;
 function choose(index){
  const value=choices[index];
  if(setting&&phase===0)setCandidate(Number(value));
  if(setting&&phase===1)setAttemptHour(Number(value));
  if(value!==answer){setWrong(true);return;}
  setWrong(false);setPhase(p=>p+1);
 }
 return <><h3 className={title}>Cuba: {setting?"Tetapkan jam":"Lengkapkan kad"}</h3>{audio}
  <p className="text-sm font-bold">Cuba {i+1} daripada {READ_TASKS.length}</p>
  <ActionHint icon={phase===2?Eye:Hand}>{phase===2?taskFeedback(t):prompt}</ActionHint>
  <JamClock reading={clock} focus={phase<2?(setting?(phase===0?"long":"short"):(phase===0?"short":"long")):undefined}/>
  {!setting&&<p className="mx-auto w-fit rounded-xl bg-emerald-50 px-4 py-3 text-xl font-bold">{phase===2?writeTime(t.time):phase===1?"pukul "+t.time.hour+" ___":"pukul ___"}</p>}
  {phase<2&&(plan?<SpokenChoiceButtons key={voiceKey} plan={plan} choices={choices} label="Pilihan" selected={null} active={!wrong} onChoose={choose} onRestart={()=>setWrong(false)} rate={rate}/>:
  <div role="group" aria-label="Pilihan" className="flex flex-wrap justify-center gap-2" data-suku-actions={cue}>
    {choices.map((v,j)=><button className={WANG_BUTTON} type="button" key={v} onClick={()=>choose(j)}>{v}</button>)}</div>)}
  {wrong&&<p role="status" className="mx-auto max-w-md rounded-xl bg-amber-50 px-3 py-2 font-semibold text-amber-950">{taskHint(t,phase)}</p>}
  {phase===2&&<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{i+1===READ_TASKS.length?"Pergi ke Ingat":"Cuba seterusnya"}</button>}</>;
}
export function ReadMemory({index,shown,revealed,onReveal,onNext,clips}){
 const c=READ_CARDS[index],{audio,cue}=useReadingVoice(clips,(shown?"ingat-":"ingat-teka-")+index);
 return <><h3 className={title}>Kad Ingat {index+1} / {READ_CARDS.length}</h3>{audio}
 <button className={WANG_BUTTON+" mx-auto w-full max-w-lg flex-col gap-3 rounded-2xl border-2 border-emerald-200 !bg-[#fffaf0] px-3 py-4 text-center shadow-sm sm:px-5"} type="button" aria-pressed={shown} data-suku-next={!revealed?cue:undefined} onClick={onReveal}>
 <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-sm font-bold text-emerald-950"><Clock3 size={16} aria-hidden="true"/> Kad Waktu</span>
 <JamClock reading={c.time}/>
 {shown?<><span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-lg font-extrabold">{c.term}</span><span className="text-sm font-semibold">Sebut: {c.spoken}</span></>:<><span className="text-lg font-black">{c.front.split("?")[0]}?</span><span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold leading-snug"><Hand size={18} className="shrink-0" aria-hidden="true"/>{c.front.split("?")[1]?.trim()}</span></>}
 </button>
 {revealed&&<button type="button" className={WANG_PRIMARY} onClick={onNext} data-suku-next={cue}>{index+1===READ_CARDS.length?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>}</>;
}

