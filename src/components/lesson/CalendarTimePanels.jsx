import React,{useContext,useState} from "react";
import {BookOpen,CalendarDays,CloudMoon,Droplets,Sun} from "lucide-react";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import useKenaliWaktuCue from "./useKenaliWaktuCue";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";
import {JamClock} from "./KenaliJamPanels";
import {CALENDAR,moveCalendarCursor} from "@/data/kssr/bab5KalendarDraf.mjs";

const title="text-xl font-black text-emerald-950";
const focusStyle="border-emerald-800 bg-emerald-100 ring-2 ring-emerald-800 font-black";
export function CalendarVisual({model,showFocus=true}){
 if(!model)return null;
 const active=i=>showFocus&&(Array.isArray(model.focus)?model.focus.includes(i):model.focus===i);
 if(model.kind==="clock")return <div className={model.scene?"mx-auto grid max-w-md gap-3 sm:grid-cols-2 sm:items-center":""}>
  {model.scene&&<figure className={"mx-auto flex w-full max-w-52 flex-col gap-2 rounded-2xl border p-3 text-center "+(model.scene==="malam"?"border-indigo-200 bg-indigo-50 text-indigo-950":"border-amber-200 bg-amber-50 text-amber-950")}>
   <div className={"flex h-16 items-center justify-center rounded-xl border-4 border-white "+(model.scene==="malam"?"bg-indigo-900 text-indigo-50":"bg-sky-100 text-amber-700")}>
    {model.scene==="malam"?<CloudMoon size={38} role="img" aria-label="Bulan di luar tingkap"/>:<Sun size={38} role="img" aria-label="Matahari di luar tingkap"/>}
   </div>
   {model.scene==="malam"?<BookOpen className="mx-auto" size={32} aria-hidden="true"/>:<Droplets className="mx-auto" size={32} aria-hidden="true"/>}
  </figure>}
  <JamClock reading={model.reading} focus={model.focus}/>
 </div>;
 if(model.kind==="timetable")return <table aria-label="Jadual" className="mx-auto w-full max-w-sm border-separate border-spacing-1 text-left">
  <tbody>{model.items.map(([term,value])=><tr key={term}><th scope="row" className="rounded-lg bg-emerald-100 p-2 text-emerald-950">{term}</th><td className="rounded-lg border border-emerald-200 p-2">{value}</td></tr>)}</tbody>
 </table>;
 return <ol aria-label="Jalur urutan" className="mx-auto flex max-w-xl flex-wrap justify-center gap-2">
 {model.items.map((label,i)=><li key={i} data-calendar-focus={active(i)||undefined} className={"flex min-h-14 min-w-[4rem] flex-col justify-center rounded-lg border px-2 py-1 text-center text-emerald-950 "+(active(i)?focusStyle:"border-emerald-200 bg-white font-semibold")}>
 {model.labels?.[i]&&<span className="text-xs font-semibold">{model.labels[i]}</span>}<span aria-label={label==="?"?"Tempat kosong":undefined}>{label}</span>
 </li>)}
 </ol>;
}
export function CalendarStory({ending=false,media,onArtReady}){
 const scene=ending&&media.kind===CALENDAR?(media.storyArt.ending??media.storyArt.opening):media.storyArt.opening;
 return <div className="space-y-3"><figure className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50">
  <img data-story-panel src={scene.url} alt={scene.alt??"Suku Penyu di pondok kayu"} width="1440" height="720" onLoad={onArtReady} onError={onArtReady} className="block aspect-[2/1] w-full object-contain"/>
  <figcaption className="p-2 font-bold">{media.kind===CALENDAR?(ending?"Laluan ke pondok seterusnya sudah kelihatan.":"Peta rahsia belum menunjukkan jalan."):(ending?"Tiga kad di pondok sudah lengkap.":"Tiga kad di pondok belum diisi.")}</figcaption>
 </figure>
  <ul aria-label={ending?"Tiga kad siap":"Tiga kad kosong"} className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2">
  {media.missionCards.map(([label,value],i)=><li key={label} className={"flex min-w-0 flex-col items-center gap-2 rounded-xl border p-1 text-center font-bold text-emerald-950 sm:p-2 "+["border-amber-200 bg-amber-50","border-emerald-200 bg-emerald-50","border-sky-200 bg-sky-50"][i]}>
  <span className="text-sm">{label}</span><CalendarDays className="size-7" aria-hidden="true"/>
  <span className="grid min-h-14 w-full place-items-center rounded-md bg-white text-sm">{ending?value:<span aria-label="Belum diisi" className="w-3/5 border-b border-dashed border-emerald-800"/>}</span>
  </li>)}
  </ul></div>;
}
export function CalendarExplore({media,onNext}){
 const [index,setIndex]=useState(0),[beat,setBeat]=useState(0);
 const demo=media.explore[index],item=demo.beats[beat],last=beat===demo.beats.length-1,all=index===media.explore.length-1;
 const slot=`teroka-${index}-${beat}`;
 const label=last?(all?"Pergi ke Cuba":"Contoh seterusnya"):"Lihat langkah seterusnya";
 function next(){if(!last)setBeat(beat+1);else if(all)onNext();else {setIndex(index+1);setBeat(0);}}
 function back(){if(beat>0)setBeat(beat-1);else if(index>0){setBeat(media.explore[index-1].beats.length-1);setIndex(index-1);}}
 return <><h3 className={title}>{demo.title}</h3><ExploreBeat key={slot} item={item} slot={slot} clips={media.clips}>
 {cue=><><p className="text-sm font-bold">Contoh {index+1} daripada {media.explore.length}</p>
 <div className="flex flex-wrap justify-center gap-2">{(index>0||beat>0)&&<button className={WANG_BUTTON} onClick={back}>Sebelumnya</button>}
 <button className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{label}</button></div></>}
 </ExploreBeat></>;
}
function ExploreBeat({item,slot,clips,children}){
 const {enabled}=useContext(WangVoice);
 const [step,setStep]=useState(0);
 const positions=Array.isArray(item.visual.focus)?item.visual.focus:[];
 const sequence=positions.length?[slot+"-mula",...positions.map((_,i)=>slot+"-sebut-"+i),slot+"-akhir"]:[];
 const byWord=enabled&&sequence.length>0&&sequence.every(key=>clips[key]);
 const current=byWord?sequence[step]:slot;
 const {cue,audio,status}=useCalendarVoice(clips,current,0,(audioStatus)=>{
  if(byWord&&audioStatus==="ended"&&step<sequence.length-1)setStep(step+1);
 });
 const focus=byWord?(status==="playing"?positions[step-1]??null:null):item.visual.focus;
 return <>{audio}<CalendarVisual model={{...item.visual,focus}}/><p>{item.copy}</p>{children(byWord&&step<sequence.length-1&&status!=="blocked"?undefined:cue)}</>;
}
function useCalendarVoice(clips,slot,attempt=0,afterStatus){
 const {enabled}=useContext(WangVoice), clip=slot&&clips[slot];
 const key=clip?slot+":"+attempt:null;
 const {cue,onStatus,status}=useKenaliWaktuCue(key,enabled);
 return {cue,status,audio:clip&&<WangNarration key={key} slot={slot} clipUrl={clip} playbackRate={.88} onStatus={value=>{onStatus(value);afterStatus?.(value);}}/>};
}
export function CalendarPractice({media,tasks,onNext}){
 const [i,setI]=useState(0);
 const Item=tasks[i].steps?MovingPracticeItem:PracticeItem;
 return <Item key={i} index={i} task={tasks[i]} last={i===tasks.length-1} clips={media.clips} next={()=>i===tasks.length-1?onNext():setI(i+1)}/>;
}
function MovingPracticeItem({index,task,clips,last,next}){
 const [cursor,setCursor]=useState(0),[wrong,setWrong]=useState(false),[attempt,setAttempt]=useState(0);
 const complete=cursor===task.steps.length;
 const slot=complete?"cuba-betul-"+index:wrong?"cuba-cuba-"+index:"cuba-"+index+(cursor===0?"-stem":"-langkah");
 const {audio,cue}=useCalendarVoice(clips,slot,attempt);
 function touch(i){
  if(complete)return;
  setAttempt(a=>a+1);
  const nextPosition=moveCalendarCursor(cursor,i,task.steps.length);
  if(nextPosition===cursor){setWrong(true);return;}
  setWrong(false);setCursor(nextPosition);
 }
 return <><h3 className={title}>Cuba {index+1}</h3>{audio}<p className="font-bold">{task.prompt}</p>
  <div className="grid grid-cols-3 gap-2" role="group" aria-label="Gerakkan penanda dari hari ini ke lusa">
   {task.visual.items.map((day,i)=><button key={day} className={WANG_BUTTON+" min-h-16 flex-col "+(i===cursor?focusStyle:"")} aria-pressed={i===cursor} disabled={complete} onClick={()=>touch(i)}>
    <span>{task.visual.labels[i]}</span><span>{day}</span>
   </button>)}
  </div><p role="status">{complete?task.feedback:wrong?"Cuba lagi. Gerak satu petak sahaja dahulu.":task.steps[cursor]}</p>
  {complete&&<button className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{last?"Pergi ke Ingat":"Cuba seterusnya"}</button>}
 </>;
}
function PracticeItem({index,task,clips,last,next}){
 const [choice,setChoice]=useState(null),[attempt,setAttempt]=useState(0);
 const right=choice===task.correct,retry=choice!==null&&!right,stem="cuba-"+index;
 const plan=spokenChoicePlan(clips,stem,task.options);
 const {audio,cue}=useCalendarVoice(clips,right?"cuba-betul-"+index:retry?"cuba-cuba-"+index:plan?null:stem+"-stem",attempt);
 const choose=i=>{setChoice(i);setAttempt(a=>a+1);};
 return <><h3 className={title}>Cuba {index+1}</h3>{audio}<p className="font-bold">{task.prompt}</p><CalendarVisual model={task.visual}/>
 {plan?<SpokenChoiceButtons plan={plan} choices={task.options} label="Pilihan jawapan" selected={choice} locked={right} active={choice===null} onChoose={choose} onRestart={()=>setChoice(null)} rate={.88}/>:
 <div className="grid gap-2" role="group" aria-label="Pilihan jawapan">{task.options.map((v,i)=><button key={v} aria-pressed={choice===i} className={WANG_BUTTON} disabled={right} onClick={()=>choose(i)}>{v}</button>)}</div>}
 <p role="status">{right?"Bagus! "+task.feedback:retry?"Cuba lagi. "+task.hint:"Sentuh satu jawapan."}</p>
 {right&&<button className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{last?"Pergi ke Ingat":"Cuba seterusnya"}</button>}</>;
}
export function CalendarMemory({media,index,item,last,shown,revealed,onReveal,onNext}){
 const {audio,cue}=useCalendarVoice(media.clips,(shown?"ingat-":"ingat-teka-")+index);
 return <><h3 className={title}>Kad Ingat {index+1}</h3>{audio}
 <div className="relative space-y-3 rounded-xl border border-emerald-200 p-3" data-calendar-memory>
  <p>{item.front}</p><CalendarVisual model={item.visual}/>
  {shown&&<div role="status" className="rounded-lg bg-emerald-50 p-3 text-emerald-950"><b>{item.term}</b><p>{item.definition}</p></div>}
  <p aria-hidden="true" className="text-sm font-bold text-emerald-950">{shown?"Sentuh kad untuk tutup":"Sentuh kad untuk semak"}</p>
  <button type="button" aria-label={shown?"Tutup jawapan":"Semak jawapan"} aria-pressed={shown}
   className="absolute inset-0 !m-0 w-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
   data-suku-next={!revealed?cue:undefined} onClick={onReveal}/>
 </div>
 {revealed&&<button className={WANG_PRIMARY} data-suku-next={cue} onClick={onNext}>{last?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>}</>;
}
