import React,{useContext,useState} from "react";
import {BookOpen,CalendarDays,CalendarRange,Check,Clock3,CloudMoon,Compass,Droplets,MapPin,RotateCcw,Sun} from "lucide-react";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import useKenaliWaktuCue from "./useKenaliWaktuCue";
import {spokenChoicePlan,spokenOptionsOnlyPlan} from "@/lib/spokenChoicePlan.mjs";
import {calendarPracticeDay} from "@/lib/bab5OwnerPreview.mjs";
import {calendarTrailVoice} from "@/lib/calendarTrailVoice.mjs";
import {JamClock} from "./KenaliJamPanels";
import {CALENDAR,DAYS,MONTHS,TIME_PROBLEMS,moveCalendarCursor} from "@/data/kssr/bab5KalendarDraf.mjs";
import {calendarFrameAt,calendarContinuousTake} from "@/lib/calendarAuditTiming.mjs";

const title="text-xl font-black text-emerald-950";
const focusStyle="border-emerald-800 bg-emerald-100 ring-2 ring-emerald-800 font-black";
const CALENDAR_TRAIL_CARD_3D="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/adf13739bb7f6cbfb29bd21e6fb112c8_StudyQuest_Jejak_Kad_Kayu_3D.webp";
const trailMarker=["bg-amber-100 text-amber-900","bg-teal-100 text-emerald-900","bg-sky-100 text-sky-900"];
function CalendarTrail({model,trail,heard,active}){
 const name=trail==="bulan"?"Jejak Bulan":"Jejak Hari";
 return <div className="mx-auto w-full max-w-xl rounded-3xl border border-amber-200 bg-gradient-to-br from-[#fff7df] via-[#fffcf2] to-[#e9f8ee] p-3 shadow-sm sm:p-4" data-calendar-trail={trail}>
  <div className="mb-3 flex items-center justify-center gap-2 text-[0.9rem] font-black text-emerald-950"><Compass className="size-5 text-amber-800" aria-hidden="true"/>{name}</div>
  <ol aria-label={name} className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
   {model.items.map((label,i)=>{
    const focus=active(i),visited=heard.includes(i),singleFocus=model.focus===i;
    return <li key={i} aria-current={singleFocus?"step":undefined} data-calendar-focus={focus||undefined} data-calendar-visited={visited||undefined}
     className={"relative isolate flex aspect-square w-[5.25rem] max-w-full flex-col items-center justify-center gap-0.5 rounded-[0.9rem] px-1 pb-3 pt-1 text-center text-[0.8rem] font-extrabold leading-tight text-emerald-950 motion-safe:transition-transform motion-safe:duration-150 sm:w-[6.2rem] sm:text-base "+(focus?"bg-amber-100 ring-2 ring-emerald-800 ring-offset-1 ring-offset-amber-50 motion-safe:-translate-y-0.5":"bg-[#fff8e9]")}>
     <img src={CALENDAR_TRAIL_CARD_3D} alt="" aria-hidden="true" width="288" height="288" draggable={false} className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain" />
     <span className={"relative z-10 grid size-5 shrink-0 place-items-center rounded-full "+(focus?"bg-amber-200 text-emerald-950":trailMarker[i%trailMarker.length])}>
      {visited&&!focus?<Check className="size-3.5" aria-hidden="true"/>:<MapPin className="size-3.5" aria-hidden="true"/>}
     </span>
     {model.labels?.[i]&&<span className="relative z-10 text-[0.65rem] font-semibold sm:text-xs">{model.labels[i]}</span>}<span className="relative z-10" aria-label={label==="?"?"Tempat kosong":undefined}>{label}</span>
    </li>;
   })}
  </ol>
 </div>;
}
export function CalendarVisual({model,showFocus=true,trail,heard=[]}){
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
 if(trail&&model.kind==="strip")return <CalendarTrail model={model} trail={trail} heard={heard} active={active}/>;
 return <ol aria-label="Jalur urutan" className="mx-auto flex max-w-xl flex-wrap justify-center gap-2">
 {model.items.map((label,i)=><li key={i} data-calendar-focus={active(i)||undefined} className={"flex min-h-14 min-w-[4rem] flex-col justify-center rounded-lg border px-2 py-1 text-center text-emerald-950 "+(active(i)?focusStyle:"border-emerald-200 bg-white font-semibold")}>
 {model.labels?.[i]&&<span className="text-xs font-semibold">{model.labels[i]}</span>}<span aria-label={label==="?"?"Tempat kosong":undefined}>{label}</span>
 </li>)}
 </ol>;
}
const invitationCardStyles=[
 "border-amber-300 border-b-amber-500 bg-gradient-to-b from-[#fffcef] to-[#ffe6aa]",
 "border-emerald-300 border-b-emerald-500 bg-gradient-to-b from-[#f0fff3] to-[#b9e8cc]",
 "border-sky-300 border-b-sky-500 bg-gradient-to-b from-[#f1faff] to-[#bfe4f5]"
];
function InvitationStory({ending,media,onArtReady}){
 const scene=media.storyArt.opening;
 return <figure data-invitation-story={ending?"complete":"empty"} className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-amber-200 bg-amber-50 shadow-lg">
  <div className="relative isolate">
   <img data-story-panel src={scene.url} alt={scene.alt} width="1440" height="720" onLoad={onArtReady} onError={onArtReady} className="block aspect-[2/1] h-auto w-full object-contain"/>
   <ul aria-label={ending?"Tiga kad siap":"Tiga kad kosong"} className="relative z-10 m-0 grid list-none grid-cols-3 items-stretch gap-2 bg-amber-50 px-2 pb-2 pt-2 sm:absolute sm:bottom-[5%] sm:left-[42%] sm:right-[3%] sm:gap-2 sm:bg-transparent sm:p-0">
    {media.missionCards.map(([label,value],i)=>{
     const Icon=i===0?Clock3:i===1?CalendarDays:CalendarRange;
     return <li key={label} data-invitation-card={label} className={"relative flex min-h-[7rem] min-w-0 flex-col items-center gap-1 rounded-xl border border-b-[5px] px-1 pb-2 pt-4 text-center leading-tight text-emerald-950 shadow-[0_5px_7px_#3f220f45] sm:px-2 "+invitationCardStyles[i]}>
      <span aria-hidden="true" className="absolute inset-x-0.5 bottom-0.5 top-0.5 rounded-[0.55rem] border border-white/80"/>
      {ending&&<span aria-hidden="true" className="absolute -top-1.5 right-1.5 grid size-5 place-items-center rounded-full border border-white bg-emerald-800 text-white shadow-sm"><Check className="size-3"/></span>}
      <span className="relative grid size-7 shrink-0 place-items-center rounded-lg border border-white/80 bg-white/75 shadow-sm"><Icon className="size-4" aria-hidden="true"/></span>
      <span className="relative text-xs font-bold">{label}</span>
      {ending?<span className="relative grid min-h-[2.25rem] w-full flex-1 place-items-center rounded-md bg-white/65 px-0.5 text-sm font-black leading-tight [overflow-wrap:anywhere]">{value}</span>:
       <span aria-label="Belum diisi" className="relative flex min-h-[2.25rem] w-full flex-1 items-center justify-center rounded-md bg-white/65"><span className="w-3/5 border-b border-dashed border-emerald-800"/></span>}
     </li>;
    })}
   </ul>
  </div>
  <figcaption className="border-t border-amber-200 px-3 py-2 text-center font-bold">{ending?"Tiga kad jemputan sudah lengkap.":"Tiga kad jemputan belum diisi."}</figcaption>
 </figure>;
}
export function CalendarStory({ending=false,media,onArtReady}){
 if(media.kind===TIME_PROBLEMS)return <InvitationStory ending={ending} media={media} onArtReady={onArtReady}/>;
 const scene=ending?(media.storyArt.ending??media.storyArt.opening):media.storyArt.opening;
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
const tourButtons=["Kenali Esok dan Lusa","Teroka Bulan","Cuba sendiri"];
function TourLesson({presentation,onNext}){
 const [index,setIndex]=useState(0);
 return <TourStop key={index} scene={presentation.scenes[index]} index={index}
  onBack={index?()=>setIndex(index-1):null}
  onNext={index===presentation.scenes.length-1?onNext:()=>setIndex(index+1)}/>;
}
function TourStop({scene,index,onBack,onNext}){
 const {enabled}=useContext(WangVoice);
 const [time,setTime]=useState(0),[status,setStatus]=useState("loading"),[take,setTake]=useState(0);
 const run=enabled&&status!=="blocked"&&status!=="ended";
 const frame=run?calendarFrameAt(scene.starts,time):0;
 const replay=()=>{setTime(0);setStatus("loading");setTake(n=>n+1)};
 const day=[...DAYS], months=[...MONTHS], relative=["Isnin","Selasa","Rabu","Khamis"];
 const strip=(items,labels=[],focus=null)=>({kind:"strip",items,labels,focus});
 const stamp=scene.id==="bulan"?"bulan":"hari";
 const highlight=run&&status==="playing";
 const visual=scene.id==="hari"?
  (frame===9?strip(["Khamis","Jumaat","Sabtu","Ahad","Isnin","Selasa","Rabu"]):strip(day,[],highlight?(frame>=1&&frame<=7?frame-1:frame===8?0:null):null)):
  scene.id==="relatif"?(frame===4?strip(relative.slice(0,3),[],highlight?1:null):strip(relative,["Semalam","Hari ini","Esok","Lusa"],highlight?[1,0,2,3,1][frame]:null)):
  strip(months,months.map((_,i)=>String(i+1)),highlight?(frame>=1&&frame<=12?frame-1:frame===14?0:null):null);
 const shown=run?scene.parts[frame]:[
  "Satu minggu ada tujuh hari berturut-turut. Selepas Ahad, kita kembali ke Isnin.",
  "Semalam: satu hari sebelum hari ini. Esok: satu hari selepas hari ini. Lusa: dua hari selepas hari ini. Selasa di antara Isnin dengan Rabu.",
  "Satu tahun ada dua belas bulan. Selepas Disember ialah Januari dalam tahun baharu."
 ][index];
 return <>
  <p className="text-sm font-bold text-emerald-800">Petunjuk {index+1} daripada 3</p><h3 className={title}>{scene.title}</h3>
  {(enabled&&status!=="ended")&&<WangNarration key={scene.id+":"+take} slot={scene.id} clipUrl={scene.url} playbackRate={.88} onStatus={setStatus} onTime={setTime} compactControls reportPauses/>}
  <CalendarVisual model={visual} trail={stamp}/><p className="mx-auto min-h-14 max-w-xl text-center font-semibold text-emerald-950">{shown}</p>
  <div className="flex flex-wrap justify-center gap-2">
   {onBack&&<button type="button" className={WANG_BUTTON} onClick={onBack}>Sebelumnya</button>}
   {enabled&&status==="ended"&&<button type="button" className={WANG_BUTTON} onClick={replay}>Dengar semula</button>}
   <button type="button" className={WANG_PRIMARY} data-suku-next={!enabled||status==="ended"?"ready":undefined} onClick={onNext}>{tourButtons[index]}</button>
  </div>
 </>;
}
export function CalendarExplore({media,onNext}){
 if(media.kind===CALENDAR&&media.calendarPresentation?.scenes?.length===3)return <TourLesson presentation={media.calendarPresentation} onNext={onNext}/>;
 return <CalendarExploreLegacy media={media} onNext={onNext}/>;
}
function CalendarExploreLegacy({media,onNext}){
 const [index,setIndex]=useState(0),[beat,setBeat]=useState(0);
 const demo=media.explore[index],item=demo.beats[beat],last=beat===demo.beats.length-1,all=index===media.explore.length-1;
 const slot=`teroka-${index}-${beat}`;
 const label=last?(all?"Pergi ke Cuba":"Contoh seterusnya"):"Lihat langkah seterusnya";
 function next(){if(!last)setBeat(beat+1);else if(all)onNext();else {setIndex(index+1);setBeat(0);}}
 function back(){if(beat>0)setBeat(beat-1);else if(index>0){setBeat(media.explore[index-1].beats.length-1);setIndex(index-1);}}
 return <><h3 className={title}>{demo.title}</h3><ExploreBeat key={slot} item={item} slot={slot} clips={media.clips} trail={media.kind===CALENDAR&&item.visual.kind==="strip"?(index===2?"bulan":"hari"):undefined}>
 {cue=><>{media.previewPendingNarration?.includes(slot)&&<p className="text-sm text-emerald-900">Audio arahan belum tersedia dalam draf.</p>}<p className="text-sm font-bold">Contoh {index+1} daripada {media.explore.length}</p>
 <div className="flex flex-wrap justify-center gap-2">{(index>0||beat>0)&&<button className={WANG_BUTTON} onClick={back}>Sebelumnya</button>}
 <button className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{label}</button></div></>}
 </ExploreBeat></>;
}
function ExploreBeat({item,slot,clips,children,trail}){
 const {enabled}=useContext(WangVoice);
 const [step,setStep]=useState(0),[attempt,setAttempt]=useState(0);
 const positions=Array.isArray(item.visual.focus)?item.visual.focus:[];
 const sequence=positions.length?[slot+"-mula",...positions.map((_,i)=>slot+"-sebut-"+i),slot+"-akhir"]:[];
 const byWord=enabled&&sequence.length>0&&sequence.every(key=>clips[key]);
 const current=byWord?sequence[step]:slot;
 const {cue,audio,status}=useCalendarVoice(clips,current,attempt,(audioStatus)=>{
  if(byWord&&audioStatus==="ended"&&step<sequence.length-1)setStep(step+1);
 });
 const {focus,heard}=calendarTrailVoice({positions,step,status,byWord,fallback:item.visual.focus});
 const replay=trail&&byWord&&step===sequence.length-1&&status==="ended";
 return <>{audio}<CalendarVisual model={{...item.visual,focus}} trail={trail} heard={heard}/><p>{item.copy}</p>
 {replay&&<button type="button" className={WANG_BUTTON+" mx-auto flex items-center gap-2"} onClick={()=>{setStep(0);setAttempt(n=>n+1)}}><RotateCcw className="size-4" aria-hidden="true"/> Dengar semula</button>}
 {children(byWord&&step<sequence.length-1&&status!=="blocked"?undefined:cue)}</>;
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
 return <Item key={i} index={i} task={tasks[i]} last={i===tasks.length-1} clips={media.clips} presentation={media.calendarPresentation} scripts={media.scripts} pendingNarration={media.previewPendingNarration} next={()=>i===tasks.length-1?onNext():setI(i+1)}/>;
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
    <span>{task.visual.labels[i]}</span>{calendarPracticeDay(task,i,cursor)??<span aria-hidden="true">?</span>}
   </button>)}
  </div><p role="status">{complete?task.feedback:wrong?"Cuba lagi. Gerak satu petak sahaja dahulu.":task.steps[cursor]}</p>
  {complete&&<button className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{last?"Pergi ke Ingat":"Cuba seterusnya"}</button>}
 </>;
}
function PracticeItem({index,task,clips,presentation,scripts,pendingNarration,last,next}){
 const [choice,setChoice]=useState(null),[attempt,setAttempt]=useState(0);
 const right=choice===task.correct,retry=choice!==null&&!right,stem="cuba-"+index;
 const pendingStem=pendingNarration?.includes(stem+"-stem");
 const plan=pendingStem?spokenOptionsOnlyPlan(clips,stem,task.options):spokenChoicePlan(clips,stem,task.options);
 const {audio,cue}=useCalendarVoice(clips,right?"cuba-betul-"+index:retry?"cuba-cuba-"+index:plan?null:stem+"-stem",attempt);
 const choose=i=>{setChoice(i);setAttempt(a=>a+1);};
 return <><h3 className={title}>Cuba {index+1}</h3>{audio}<p className="font-bold">{task.prompt}</p><CalendarVisual model={task.visual}/>
 {pendingStem&&<p className="text-sm text-emerald-900">Audio soalan belum tersedia dalam draf.</p>}
 {plan?<SpokenChoiceButtons plan={plan} choices={task.options} label="Pilihan jawapan" replayLabel={pendingStem?"Dengar pilihan semula":undefined} selected={choice} locked={right} active={choice===null} onChoose={choose} onRestart={()=>setChoice(null)} rate={.88} continuousTake={pendingStem?undefined:calendarContinuousTake(presentation,scripts,stem)}/>:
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
