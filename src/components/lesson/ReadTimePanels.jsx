import React,{useContext,useState} from "react";
import {Eye,Hand,PencilLine} from "lucide-react";
import {READ_CARDS,READ_DEMOS,READ_TASKS,READING_NEXT,READ_WRITE_BUTTON,readingNextLabel,taskHint,taskFeedback,taskNext,writeTime} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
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
 return <div className="space-y-3">
  <JamStoryFrame ending={ending} reading={ending?times[2]:{hour:2,minute:0}} art={art} onArtReady={onArtReady}
   caption={ending?"Kad waktu di pondok sudah siap.":"Suku sediakan tiga kad waktu di pondok."}/>
  <ul aria-label={ending?"Tiga kad waktu yang siap":"Tiga kad waktu kosong"} className="mx-auto grid max-w-lg grid-cols-3 gap-2">
   {times.map((time,i)=><li key={i} className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-1.5 py-2 font-bold text-emerald-950">
    <span className="text-xs">Kad {i+1}</span>
    {ending?<span className="text-sm">{writeTime(time)}</span>:<span className="h-4 w-3/4 border-b-2 border-dashed border-amber-700" aria-label="Kosong"/>}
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
export function ReadExplore({index,onNext,onBack,clips}){
 const [beat,setBeat]=useState(0);
 const demo=READ_DEMOS[index],row=demo.beats[beat];
 const slot="teroka-"+index+"-"+beat;
 const {audio,cue,status}=useReadingVoice(clips,slot);
 const label=beat===0?READING_NEXT:beat===1?READ_WRITE_BUTTON:readingNextLabel(index);
 return <><h3 className={title}>{demo.title}</h3>{audio}
  <JamClock reading={demo.time} labels focus={row.target} animateCue={!clips[slot]||status==="playing"||status==="blocked"}/>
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
 <button className={WANG_BUTTON+" w-full flex-col py-4 text-center"} type="button" aria-pressed={shown} data-suku-next={!revealed?cue:undefined} onClick={onReveal}>
 <JamClock reading={c.time}/>
 <span>{shown?c.term:c.front}</span>
 {shown&&<span className="text-sm font-normal">Sebut: {c.spoken}</span>}
 </button>
 {revealed&&<button type="button" className={WANG_PRIMARY} onClick={onNext} data-suku-next={cue}>{index+1===READ_CARDS.length?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>}</>;
}

