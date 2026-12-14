import {kenaliJamMasterAudio} from "@/lib/kenaliJamMasterAudio.mjs";
import {clockReadingAngles,readingDescription} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";
import React,{useCallback,useContext,useEffect,useId,useRef,useState} from "react";
import {ArrowRight,RotateCcw} from "lucide-react";
import {JAM_CARDS,JAM_DEMO_INTRO,JAM_EXPLORE,JAM_FACE_BEATS,JAM_MEMORY_WATCH,JAM_NARRATION_RATE,JAM_STORY_ART,JAM_TASKS} from "@/data/kssr/kenaliJamDraft.mjs";
import {clockMovement,clockQuarterAt,clockSweepPath,clockTaskResult,CLOCK_NUMBERS} from "@/lib/kenaliJamClock.mjs";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import useKenaliWaktuCue from "./useKenaliWaktuCue";
import "./kenaliJamVisualCue.css";

export function JamClock({hands,quarters=0,labels=false,alt,focus,animateCue=true,minuteStep,onMinuteStep,onQuarterChange,sweepAngle,reading}){
 hands=reading?"both":hands;
 const readingAngles=reading?clockReadingAngles(reading):null;
 const {angle,sections}=clockMovement(quarters);
 const sweeping=typeof sweepAngle==="number";
 const trail=sweeping?clockSweepPath(sweepAngle):null;
 const faceId=useId(),ringId=useId();
 const pointer=useRef(null);
 const [dragging,setDragging]=useState(false);
 const minuteDemo=minuteStep===0||minuteStep===1;
 const interactive=Boolean(onQuarterChange);
 function select(point){
  const rect=point.currentTarget.getBoundingClientRect(),scale=Math.min(rect.width,rect.height);
  const selected=clockQuarterAt((point.clientX-rect.left-rect.width/2)/scale,(point.clientY-rect.top-rect.height/2)/scale);
  if(selected!==null)onQuarterChange(selected);
 }
 function release(event){
  if(pointer.current===event.pointerId){pointer.current=null;setDragging(false);}
 }
 const interaction=interactive?{
  tabIndex:0,"aria-valuemin":0,"aria-valuemax":3,"aria-valuenow":quarters,
  "aria-valuetext":quarters+" daripada empat bahagian",
  onPointerDown:event=>{
   if(event.button!==0||!event.isPrimary)return;
   pointer.current=event.pointerId;
   event.currentTarget.setPointerCapture(event.pointerId);
   setDragging(true);
   select(event);
  },
  onPointerMove:event=>{if(pointer.current===event.pointerId)select(event);},
  onPointerUp:event=>{if(pointer.current===event.pointerId)select(event);release(event);},
  onPointerCancel:release,onLostPointerCapture:release,
  onKeyDown:event=>{
   const value={ArrowRight:quarters+1,ArrowUp:quarters+1,ArrowLeft:quarters-1,ArrowDown:quarters-1,Home:0,End:3}[event.key];
   if(value===undefined)return;
   event.preventDefault();
   onQuarterChange(Math.min(3,Math.max(0,value)));
  }
 }:{};
 const desc=alt||(reading&&readingDescription(reading))||(minuteDemo?(minuteStep?"Jarum minit bergerak satu tanda kecil dari nombor 12.":"Jarum minit menunjuk nombor 12."):hands?"Muka jam bernombor 1 hingga 12 dengan satu jarum pendek dan satu jarum panjang.":
  "Jarum minit bermula di nombor 12. "+sections.length+" daripada empat bahagian muka jam berwarna.");
 return <div className="mx-auto w-full max-w-[15rem]" data-jam-clock={hands?"dua-jarum":quarters}>
  <svg {...interaction} viewBox="0 0 200 200" role={interactive?"slider":"img"} aria-label={interactive?"Gerakkan jarum panjang":desc}
    className={"block w-full "+(interactive?"touch-none select-none cursor-grab rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800":"")} data-visual-focus={focus||undefined} data-animate-cue={animateCue?"true":undefined}>
   <defs>
    <linearGradient id={ringId} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#448f78"/><stop offset="1" stopColor="#123c35"/></linearGradient>
    <radialGradient id={faceId} r=".75"><stop stopColor="#ffffff"/><stop offset="1" stopColor="#f7f3e6"/></radialGradient>
   </defs>
   <circle cx="100" cy="101" r="98" fill="#153e35"/>
   <circle cx="100" cy="99" r="96" fill={"url(#"+ringId+")"}/>
   <circle cx="100" cy="100" r="92" fill={"url(#"+faceId+")"} stroke="#a6c9b4" strokeWidth="1.5"/>
   {!hands&&!minuteDemo&&<g>
    {sweeping?(trail&&<path data-clock-sweep d={trail} fill="#8bd8c7" stroke="#328976" strokeWidth="1.15"/>):
     sections.map(d=><path key={d} d={d} fill="#8bd8c7" stroke="#328976" strokeWidth="1.15"/>)}
    <path d="M100 24V176 M24 100H176" stroke="#42776a" strokeWidth="1.4" strokeDasharray="3 3"/>
    <path d="M100 100V26" stroke="#626a73" strokeWidth="2" strokeDasharray="4 4"/>
   </g>}
   {Array.from({length:60},(_,i)=>{
    const a=i*Math.PI/30, major=i%5===0, inner=major?69:72;
    const demoTick=minuteDemo&&i===1;
    return <line key={i} x1={100+Math.sin(a)*inner} y1={100-Math.cos(a)*inner}
     x2={100+Math.sin(a)*75} y2={100-Math.cos(a)*75} stroke={demoTick?"#ae3e19":major?"#315d52":"#85a096"} strokeWidth={demoTick?3.5:major?1.7:.75} strokeLinecap={demoTick?"round":undefined} aria-hidden="true"/>;
   })}
   <g data-clock-object="numbers">
   {CLOCK_NUMBERS.map((n,i)=>{
    const t=i*Math.PI/6;return <text key={n} x={100+Math.sin(t)*84} y={101-Math.cos(t)*84} dominantBaseline="middle" textAnchor="middle" fontSize={[12,3,6,9].includes(n)?"14.5":"12.5"} fontWeight="800" fill="#173c35">{n}</text>;
   })}
   </g>
   {hands&&<g data-clock-object="short" transform={"rotate("+(readingAngles?.short??120)+" 100 100)"} stroke="#a43a21" strokeWidth="9" strokeLinecap="round">
    {focus==="short"&&<line data-visual-cue-halo aria-hidden="true" x1="100" y1="101" x2="100" y2="68" stroke="#f8be66" strokeWidth="17"/>}
    <line x1="100" y1="101" x2="100" y2="68"/>
   </g>}
   <g data-clock-object="long" className={"origin-center "+(dragging||sweeping?"":"motion-safe:transition-transform motion-safe:duration-500")} style={{transform:"rotate("+(minuteDemo?minuteStep*6:hands?(readingAngles?.long??300):sweepAngle??angle)+"deg)",transformBox:"view-box"}}>
    {focus==="long"&&<path data-visual-cue-halo aria-hidden="true" d="M100 104V41 M94 47L100 40L106 47" fill="none" stroke="#67dace" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>}
    <path d="M100 104V41 M94 47L100 40L106 47" fill="none" stroke="#145c69" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
   </g>
   <circle cx="100" cy="100" r="6" fill="#19493e"/>
   <circle cx="100" cy="100" r="2" fill="#f4cc73"/>
   {onMinuteStep&&<rect data-minute-tick-target x="103" y="13" width="33" height="38" fill="transparent" aria-hidden="true" className="cursor-pointer" onClick={onMinuteStep}/>}
  </svg>
  {labels&&hands&&<p className="flex flex-wrap justify-center gap-2 text-sm font-bold"><span data-clock-label="short" data-active={focus==="short"||undefined} className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-950"><i aria-hidden="true" className="h-[4px] w-3 rounded-full bg-[#a43a21]"/> Pendek: jarum jam</span><span data-clock-label="long" data-active={focus==="long"||undefined} className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-cyan-950"><i aria-hidden="true" className="h-[3px] w-5 rounded-full bg-[#145c69]"/> Panjang: jarum minit</span></p>}
 </div>;
}
export function JamStoryFrame({ending=false,art=JAM_STORY_ART,onArtReady,reading,caption}){
 const scene=ending?art.ending:art.opening;
 return <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 shadow-sm">
  <div className="relative isolate aspect-[2/1]">
   <img data-story-panel src={scene.url} alt={scene.alt} width="1440" height="720" onLoad={onArtReady} onError={onArtReady}
    className="block h-full w-full object-contain"/>
   <div className="pointer-events-none absolute bottom-[14%] left-[54%] w-[29%]" data-jam-story-prop>
    <div aria-hidden="true" className="absolute -bottom-[3%] left-[7%] right-[7%] h-[10%] rounded-full bg-amber-950/50 blur-[3px]"/>
    <div className="relative drop-shadow-md"><JamClock {...(ending?{quarters:3}:{hands:"both"})} reading={reading}/></div>
   </div>
  </div>
  <figcaption className="border-t border-amber-200 px-3 py-2 text-sm font-bold text-emerald-950">{caption||(ending?"Syabas! Kamu berjaya menggerakkan jarum minit.":"Suku menunjukkan jam mainannya di pondok.")}</figcaption>
 </figure>;
}
export function JamExplore({index,onBack,onNext,clips={}}){
 const step=JAM_EXPLORE[index];
 const [played,setPlayed]=useState(false);
 const [faceIndex,setFaceIndex]=useState(0);
 const [minuteStep,setMinuteStep]=useState(0);
 const isMovement=Number.isInteger(step.view.quarters);

 const {enabled}=useContext(WangVoice);
 const faceBeat=isMovement?null:JAM_FACE_BEATS[faceIndex];
 const lastFace=faceIndex===JAM_FACE_BEATS.length-1;
 const minuteDemo=Boolean(faceBeat?.minuteDemo);
 const canAdvance=minuteDemo?minuteStep===1:!isMovement||played;
 const slot=minuteDemo&&minuteStep?"teroka-satu-minit-selesai":faceBeat?.slot??(canAdvance?"teroka-"+index:"teroka-mula");
 function advance(){
  if(faceBeat&&!lastFace){setFaceIndex(i=>i+1);return;}
  onNext();
 }
 const {cue,onStatus,status}=useKenaliWaktuCue(clips[slot]?slot:null,enabled);
 const hasNarration=Boolean(clips[slot]&&enabled);
 const target=faceBeat?.target??"long";
 const focus=!hasNarration||status==="playing"||status==="blocked"?target:undefined;
 return <><h3 className="text-xl font-black text-emerald-950">{step.title}</h3>
  <JamClock {...step.view} hands={minuteDemo?undefined:step.view.hands} minuteStep={minuteDemo?minuteStep:undefined} quarters={played?step.view.quarters:0} focus={focus} animateCue={!hasNarration||status==="playing"} labels/>
  {clips[slot]&&<WangNarration key={slot} slot={slot} clipUrl={clips[slot]} playbackRate={JAM_NARRATION_RATE} onStatus={onStatus}/>}
  <p aria-live={clips[slot]&&enabled?"off":"polite"}>{minuteDemo&&minuteStep?"Jarum minit bergerak dari satu tanda kecil ke tanda seterusnya. Itu satu minit.":faceBeat?.copy??(canAdvance?step.copy:JAM_DEMO_INTRO)}</p>
  {minuteDemo&&<button type="button" className={minuteStep?WANG_BUTTON:WANG_PRIMARY} data-suku-next={!minuteStep?cue:undefined} onClick={()=>setMinuteStep(n=>1-n)}>{minuteStep?"Kembali ke nombor 12":"Lihat jarum bergerak satu minit"}</button>}
  {isMovement&&<button type="button" className={played?WANG_BUTTON:WANG_PRIMARY} data-suku-next={!played?cue:undefined}
    onClick={()=>setPlayed(v=>!v)}>{played?"Kembali ke nombor 12":"Lihat jarum bergerak"}</button>}
  <p className="text-sm font-bold">Langkah {index+1} daripada {JAM_EXPLORE.length}</p>
  <div className="flex flex-wrap justify-center gap-2">
    {(index>0||faceIndex>0)&&<button className={WANG_BUTTON} onClick={faceBeat?()=>{setMinuteStep(0);setFaceIndex(i=>i-1);}:onBack}>Sebelumnya</button>}
    {canAdvance&&<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={advance}>{faceBeat&&!lastFace?(["Lihat jarum pendek","Lihat jarum panjang","Lihat contoh satu minit"][faceIndex]):step.prompt}</button>}
  </div></>;
}
export function JamPractice({onNext,clips={}}){
 const [index,setIndex]=useState(0),[quarters,setQuarters]=useState(0),[result,setResult]=useState(null),[attempt,setAttempt]=useState(0);
 const {enabled}=useContext(WangVoice);
 const task=JAM_TASKS[index];
 const slot=(result==="right"?"cuba-betul-":result==="wrong"?"cuba-cuba-":"cuba-")+index;
 const handChoices=["Jarum pendek","Jarum panjang"];
 const handPlan=task.hand?spokenChoicePlan(clips,"cuba-"+index,handChoices,"cuba-"+index):null;
 const handTake=task.hand?kenaliJamMasterAudio(clips,"cuba-"+index,task.prompt,handChoices):null;
 const cueKey=clips[slot]&&(!(handPlan||handTake)||result)?slot+":"+attempt:null;
 const {cue,onStatus}=useKenaliWaktuCue(cueKey,enabled);
 function check(value){setResult(clockTaskResult(task,value)?"right":"wrong");setAttempt(x=>x+1);}
 function adjust(value){if(value!==quarters){setQuarters(value);setResult(null);}}
 function moveMinute(){setQuarters(1);check(1);}
 function next(){
  if(result!=="right")return;
  if(index===JAM_TASKS.length-1){onNext();return;}
  setIndex(x=>x+1);setQuarters(0);setResult(null);setAttempt(0);
 }
 return <><h3 className="text-xl font-black text-emerald-950">Cuba: Jam mainan Suku</h3>
  {cueKey&&<WangNarration key={cueKey} slot={slot} clipUrl={clips[slot]} playbackRate={JAM_NARRATION_RATE} onStatus={onStatus}/>}
  <p className="text-sm font-bold">Cuba {index+1} daripada {JAM_TASKS.length}</p>
  <p className="font-semibold">{task.prompt}</p>
  <JamClock {...(task.hand?{hands:"both"}:{quarters})} focus={task.hand?(result==="right"?task.hand:undefined):"long"}
   minuteStep={task.minute?quarters:undefined} onMinuteStep={task.minute&&result!=="right"?moveMinute:undefined}
   onQuarterChange={!task.hand&&!task.minute&&result!=="right"?adjust:undefined}/>
  {result!=="right"&&(task.hand?((handPlan||handTake)?<SpokenChoiceButtons key={index+":"+enabled} plan={handPlan} continuousTake={handTake} choices={handChoices}
   label="Pilih jarum" selected={null} active={!result} onChoose={i=>check(i===0?"short":"long")} onRestart={()=>setResult(null)} rate={JAM_NARRATION_RATE}/>:
  <div role="group" aria-label="Pilih jarum" data-suku-actions={cue} className="flex flex-wrap justify-center gap-2">
   <button type="button" className={WANG_BUTTON} onClick={()=>check("short")}>Jarum pendek</button>
   <button type="button" className={WANG_BUTTON} onClick={()=>check("long")}>Jarum panjang</button>
  </div>):task.minute?<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={moveMinute}>Gerak satu minit</button>:<>
   <p className="text-sm">{quarters===0?"Seret jarum panjang, sentuh muka jam atau guna butang di bawah.":result==="wrong"?"Gerakkan jarum sekali lagi.":"Tekan Semak jawapan bila kamu sudah bersedia."}</p>
   <p className="text-sm font-semibold" aria-live="polite">Bahagian dilalui: {quarters} daripada 4</p>
   <div className="flex flex-wrap justify-center gap-2">
    {quarters<3&&<button type="button" className={quarters===0?WANG_PRIMARY:WANG_BUTTON} data-suku-next={quarters===0?cue:undefined} onClick={()=>adjust(quarters+1)}>Gerak satu bahagian <ArrowRight size={16} aria-hidden="true"/></button>}
    {quarters>0&&<button type="button" className={WANG_BUTTON} onClick={()=>adjust(0)}><RotateCcw size={16} aria-hidden="true"/> Mula semula</button>}
    {quarters>0&&result!=="wrong"&&<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>check(quarters)}>Semak jawapan</button>}
   </div>
  </>)}
  <div role="status" className={result?"mx-auto w-full max-w-sm rounded-xl px-3 py-2 text-sm font-semibold "+(result==="right"?"bg-emerald-50 text-emerald-950":"bg-amber-50 text-amber-950"):"sr-only"}>
   {result==="right"?task.feedback:result==="wrong"?task.retry:""}
  </div>
  {result==="right"&&<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={next}>{index===JAM_TASKS.length-1?"Pergi ke Ingat":"Cuba seterusnya"}</button>}
 </>;
}
function JamRememberMovement({quarters,run,onDone}){
 const [angle,setAngle]=useState(0);
 const end=quarters*90;
 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  if(!run){setAngle(0);return;}
  function play(){
   window.cancelAnimationFrame(frame);
   if(preference.matches){setAngle(end);onDone();return;}
   setAngle(0);
   const start=performance.now()+300;
   const duration=quarters*900;
   function tick(time){
    const fraction=Math.min(1,Math.max(0,(time-start)/duration));
    setAngle(fraction*end);
    if(fraction<1)frame=window.requestAnimationFrame(tick);else onDone();
   }
   frame=window.requestAnimationFrame(tick);
  }
  play();
  preference.addEventListener("change",play);
  return ()=>{window.cancelAnimationFrame(frame);preference.removeEventListener("change",play);};
 },[end,quarters,run,onDone]);
 return <JamClock quarters={quarters} sweepAngle={angle} alt={"Jarum panjang bergerak dari nombor 12 ke nombor "+(quarters*3)+". Bahagian yang dilalui berwarna."}/>;
}
export function JamMemory(props){return <JamMemoryCard key={props.index} {...props}/>;}
function JamMemoryCard({index,shown,revealed,onReveal,onNext,clips={}}){
 const c=JAM_CARDS[index];
 const [replay,setReplay]=useState(0);
 const hasMovement=Number.isInteger(c.view.quarters);
 const {enabled}=useContext(WangVoice);
 const [approved,setApproved]=useState(false),[motionDone,setMotionDone]=useState(false);
 const didMove=useCallback(()=>setMotionDone(true),[]);
 const intro=hasMovement&&!motionDone&&replay===0;
 const introHasClip=Boolean(enabled&&clips["ingat-lihat"]);
 const slot=intro?"ingat-lihat":(shown?"ingat-":"ingat-teka-")+index;
 const {cue,onStatus}=useKenaliWaktuCue(clips[slot]?slot:null,enabled);
 function report(status){
  onStatus(status);
  if(intro&&["ended","blocked","disabled"].includes(status))setApproved(true);
 }
 const canReveal=!intro;
 const readyToMove=approved||!introHasClip||replay>0;
 return <div data-jam-memory-layout className="mx-auto grid w-full max-w-sm min-w-0 grid-cols-1 justify-items-center gap-4">
  <h3 className="text-xl font-black text-emerald-950">Kad Ingat {index+1} daripada {JAM_CARDS.length}</h3>
  {clips[slot]&&<WangNarration key={slot} slot={slot} clipUrl={clips[slot]} playbackRate={JAM_NARRATION_RATE} onStatus={report}/>}
  <button type="button" data-jam-memory aria-pressed={shown} aria-disabled={!canReveal} data-suku-next={canReveal&&!revealed?cue:undefined}
   className={WANG_BUTTON+" w-full min-w-0 flex-col gap-3 rounded-2xl px-4 py-4 sm:px-5"} onClick={()=>{if(canReveal)onReveal();}}>
   {hasMovement?<JamRememberMovement key={index+":"+replay} quarters={c.view.quarters} run={readyToMove} onDone={didMove}/>:<JamClock {...c.view} alt="Dua jarum pada muka jam."/>}
   {hasMovement&&<span className="hidden text-sm motion-reduce:block">Mula di 12. Berhenti di {c.view.quarters*3}.</span>}
   {intro?<span className="text-base font-semibold">{JAM_MEMORY_WATCH}</span>:shown?<><span className="text-xl font-black" data-memory-answer>{c.term}</span><span className="text-base font-medium">{c.definition}</span></>:<><span className="text-lg font-extrabold">{c.front}</span><span className="text-sm font-semibold text-emerald-800">Sentuh kad untuk lihat jawapan</span></>}
  </button>
  {revealed&&<button type="button" className={WANG_PRIMARY+" w-full sm:w-auto"} data-jam-memory-next data-suku-next={cue} onClick={onNext}>{index===JAM_CARDS.length-1?"Pergi ke Pengukuhan":"Kad seterusnya"}</button>}
  {hasMovement&&motionDone&&<button type="button" className={WANG_BUTTON+" motion-reduce:hidden"} onClick={()=>setReplay(n=>n+1)}>
   <RotateCcw size={16} aria-hidden="true"/> Lihat gerakan semula
  </button>}
 </div>;
}
