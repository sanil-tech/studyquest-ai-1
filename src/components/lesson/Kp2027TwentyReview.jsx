import React,{createContext,useContext,useEffect,useRef,useState} from "react";
import { Check, PackageOpen, Layers, Speech, Volume2 } from "lucide-react";
import glassMarble from "@/assets/kp2027GlassMarble";
import NumberMissionFrame from "./NumberMissionFrame";
import KenaliTwentyStory from "./KenaliTwentyStory";
import { Link } from "react-router-dom";
import {createQaPlayer} from "@/lib/kp2027QaAudioQueue";
import {stages,lessonTopic,word,place,realSteps,scripts,quiz,optionLabel,right,retry,voiceScripts,reviewQuestionTracks,twentyOptionAudioKey,twentyNextCue} from "@/lib/kp2027KenaliTwenty.mjs";
import {twentyRecorded} from "@/lib/kp2027KenaliTwentyRecorded.mjs";
import snapshots from "@/data/numberPublishedReviewSnapshots.json";
import {twentyAsset,twentyAudioPlan} from "../../../base44/shared/kenaliTwentyAudio.mjs";
import {MISSION} from "@/lib/kp2027Chapter1";
import "./suku-next-cue.css";
import { useStudentData } from "@/hooks/useStudentData";
import { canOpenKp2027Kenali } from "@/lib/kp2027KenaliRoute.mjs";
import {TWENTY_LESSON_ID} from "@/lib/kenaliTwentyCatalogStatus.mjs";

const expectedScripts=voiceScripts();
const verifiedNew=Object.fromEntries(Object.entries(twentyRecorded).filter(([k,v])=>expectedScripts[k]===v.script));
const source=snapshots["6b1809820c1d087dc462b669"];
const btn="min-h-12 max-w-full rounded-xl px-3 py-2 text-center font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800";
const primary=btn+" mx-auto block w-full max-w-[18rem] bg-teal-800 text-white";
const secondary=btn+" border border-teal-700 bg-white text-teal-950";
const utility="mx-auto inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-lg px-2 text-center text-sm font-bold text-teal-950 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-800";
const card="mx-auto w-full max-w-xl space-y-3 rounded-2xl border border-teal-200 bg-white p-3 sm:p-4";
const focus="ring-2 ring-inset ring-teal-800 motion-safe:transition-shadow";
function ObjectPicture({object}){
 return object==="batang"?<span aria-hidden="true" className="mx-auto block h-8 w-2 rounded-full border border-amber-700 bg-amber-300 shadow-sm"/>:
 <img aria-hidden="true" alt="" src={glassMarble} width="144" height="144" draggable={false} className="pointer-events-none mx-auto w-full max-w-9 object-contain"/>;
}
function Tokens({count=10,object="guli",marks=0,onToken,newTenth=false,spread=false}){
 const indexes=spread?[0,2,3,5,6,8,1,4,7,9]:[0,1,2,3,4,5,6,7,8,9];
 return <div className="grid grid-cols-5 gap-1" data-tokens={count}>
  {Array.from({length:10},(_,i)=>{
   const j=indexes.indexOf(i), present=j<count;
   const item=present?<ObjectPicture object={object}/>:null;
   const cls="relative grid min-h-11 min-w-0 place-items-center rounded-md "+(newTenth&&j===9&&present?"ring-2 ring-inset ring-amber-700 bg-white motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500":"");
   if(onToken&&j===marks&&present)return <button key={i} type="button" aria-label="Ketik guli seterusnya" onClick={onToken} className={cls+" "+focus}>{item}</button>;
   return <span key={i} className={cls} role={present?"img":undefined} aria-label={present?(object==="batang"?"Sebatang aiskrim":"Sebiji guli"):undefined} aria-hidden={present?undefined:true}>{item}{present&&j<marks&&<Check aria-hidden="true" size={15} className="absolute bottom-0 right-0 rounded-full bg-white text-teal-900"/>}</span>;
  })}
 </div>;
}
function Homes({tens,loose,marks,onToken,newTenth,highlight,target,object="guli",spread=false,moving=false,compact=false}){
 return <div className={"mx-auto grid w-full max-w-xl gap-2 "+(compact?"":"sm:grid-cols-2")} data-homes data-moving={moving?"true":undefined}>
   <div className={"min-w-0 rounded-xl border-2 border-teal-200 bg-teal-50 p-2 "+(highlight==="puluh"?focus:"")} data-home="puluh">
    <p className="mb-1 font-bold">Rumah Puluh</p>
    <div className="grid gap-2">{Array.from({length:tens},(_,i)=><div key={i} data-ten-frame className="rounded-lg border-2 border-teal-800 bg-white px-1"><Tokens object={object}/></div>)}{target&&<div ref={target} aria-hidden="true" className="h-[100px] rounded-lg border-2 border-dashed border-teal-500"/>}</div>
   </div>
   <div className={"min-w-0 rounded-xl border-2 border-dashed border-amber-700 bg-amber-50 p-2 "+(highlight==="sa"?focus:"")} data-home="sa">
    <p className="mb-1 font-bold">Rumah Sa</p>
    {loose===0?<p className="py-2">Tiada {object==="guli"?"guli":"batang aiskrim"} di Rumah Sa.</p>:<div data-loose-group className={moving?"relative z-10 rounded-lg border-2 border-teal-800 bg-white px-1":""}><Tokens count={loose} object={object} marks={marks} onToken={onToken} newTenth={newTenth} spread={spread}/></div>}
   </div>
 </div>;
}
function NumberLine({position,end}){
 const ticks=Array.from({length:end-9},(_,i)=>i+10);
 return <div className="mx-auto w-full max-w-sm rounded-xl border border-teal-200 p-2" aria-label={"Garis nombor. Sekarang "+position} data-line-position={position}>
   <p className="mb-1 text-sm font-bold">Garis nombor</p>
   <div className="relative flex justify-between gap-1 before:absolute before:left-3 before:right-3 before:top-5 before:border-t-2 before:border-teal-700">
     {ticks.map(n=><span key={n} aria-current={n===position?"step":undefined} className={"z-10 grid size-10 place-items-center rounded-full border-2 font-bold "+(n===position?"border-teal-950 bg-teal-800 text-white":"border-teal-200 bg-white")}>{n}</span>)}
   </div>
 </div>;
}
function Label({n}){
 return <p className="mx-auto w-fit rounded-xl bg-amber-100 px-4 py-2 font-bold text-teal-950" data-number={n}><strong className="text-3xl">{n}</strong> · {word(n)}</p>;
}
const NextCueContext=createContext();
function Next({children,onClick,disabled,secondaryAction=false}){
 const nextCue=useContext(NextCueContext);
 return <button type="button" data-suku-next={disabled||secondaryAction?undefined:nextCue}
   className={secondaryAction?secondary+" mx-auto block":primary+" disabled:opacity-50"} onClick={onClick} disabled={disabled}>{children}</button>;
}
function useReviewAudio(){
 const audioRef=useRef(null),engine=useRef(null);
 const [clips,setClips]=useState({}),[enabled,setEnabled]=useState(true),[state,setState]=useState({}),[ready,setReady]=useState(false);
 useEffect(()=>{
   let valid=true;
   const old=source.find(b=>b.block_type==="STORY_HOOK").payload.suku_audio;
   twentyAudioPlan(source).then(hashes=>{
     if(!valid)return;
     const mapped=Object.fromEntries(Object.entries(old).filter(([k,v])=>(k==="finish"||/^number-1[1-9]$/.test(k))&&twentyAsset(v,hashes[k])).map(([k,v])=>[k,{url:v.url}]));
     if(MISSION.audio?.["number-10"])mapped["number-10"]=MISSION.audio["number-10"];
     setClips({...verifiedNew,...mapped});setReady(true);
   }).catch(()=>{if(valid){setClips(verifiedNew);setReady(true);}});
   return ()=>{valid=false};
 },[]);
 useEffect(()=>{
   const p=createQaPlayer({audio:clips,element:()=>audioRef.current,update:x=>setState(prev=>({...prev,...x}))});
   engine.current=p;return ()=>p.stop(false);
 },[clips]);
 const sequence=(tracks,callbacks={})=>{
   if(!enabled||!engine.current||tracks.some(({key})=>!clips[key]))return false;
   engine.current.start(tracks,callbacks);return true;
 };
 return {audioRef,clips,enabled,ready,...state,toggle:()=>{if(enabled)engine.current?.stop();setEnabled(!enabled)},
   stop:()=>engine.current?.stop(), sequence, play:(key,option=null,callbacks)=>sequence([{key,option}],callbacks)};

}
export default function Kp2027TwentyReview({preview=true,mapTo,writingTo="/admin/content-studio/tulis-11-20"}){
 const [stage,S]=useState(0),[step,T]=useState(0),[marks,M]=useState(0),[built,B]=useState(0),[result,R]=useState(""),[real,A]=useState(-1),[question,Q]=useState(0),[pick,P]=useState(-1);
 const [travel,V]=useState("idle");
 const introAttempted=useRef(false);
 const [heardCue,setHeardCue]=useState(null),[failedCue,setFailedCue]=useState(null);
 const [introState,setIntroState]=useState("idle");
 const [recalled,C]=useState(false), [travelMs,setTravelMs]=useState(1750), [thought,setThought]=useState(false);
 const head=useRef(null),move=useRef(null),travelTimer=useRef(0);
 const [browse,D]=useState(11);
 const audio=useReviewAudio();
 const go=(n)=>{audio.stop();S(n);T(0);M(0);};
 useEffect(()=>{head.current?.focus({preventScroll:true});head.current?.scrollIntoView({block:"nearest"});},[stage]);
 useEffect(()=>()=>clearTimeout(travelTimer.current),[]);
 const q=quiz[question];
 const travelActive=travel==="waiting"||travel==="move";
 const groupCue=marks===0?"add20":thought?"gather":"gatherRecall";
 const cueKey=stage===0?"start":stage===1?(real<0?"mission":"real-"+real):stage===2?
   (step===0&&marks===0&&result!=="group"?"group":step<2?(marks===step*2+1?(step===0?"sum11":"sum13"):(step===0?"tap11":"tap13")):
   step===3?"catalog":travelActive?"travel":travel==="puluh"?"tens20":travel==="sa"?"zero20":groupCue):
   stage===3?(step===0?(result==="right"?"buildRight":result==="wrong"?"buildRetry":"build"):"explain"):
   stage===4?(recalled?"recallCheck":"recall"):stage===5?(pick===-1?"question-"+q.id:(pick===q.answer?"right-":"retry-")+q.id):"finish";
 const playGreeting=()=>{
   setIntroState("playing");
   if(!audio.play("start",null,{onComplete:()=>setIntroState("done"),onFailure:()=>setIntroState("blocked")})){
     setIntroState("blocked");
   }
 };
 useEffect(()=>{
   if(stage!==0)return;
   if(!audio.enabled){
     if(introState==="playing")setIntroState("blocked");
     return;
   }
   if(!audio.ready||introAttempted.current)return;
   introAttempted.current=true;playGreeting();
 },[stage,audio.ready,audio.enabled]);
 const introWaiting=audio.enabled&&(!audio.ready||introState==="idle"||introState==="playing");
 const stepCueToken=JSON.stringify([stage,step,cueKey,real,question,pick]);
 const replayCue=(key)=>{
   setHeardCue(null);setFailedCue(null);
   const callbacks={
     onComplete:()=>setHeardCue(stepCueToken),
     onFailure:()=>setFailedCue(stepCueToken)
   };
   return key==="question-"+q.id?audio.sequence(reviewQuestionTracks(q),callbacks):audio.play(key,null,callbacks);
 };
 const nextCue=twentyNextCue({ready:audio.ready,enabled:audio.enabled,speaking:audio.speaking||travelActive,
   hasClip:!!audio.clips[cueKey],heard:stage===0?introState==="done":heardCue===stepCueToken,failed:stage===0?introState==="blocked":failedCue===stepCueToken});
 useEffect(()=>{
   if(!audio.ready||!audio.enabled||stage===0||cueKey==="travel")return;
   replayCue(cueKey);
 },[audio.ready,audio.enabled,cueKey,stage,pick]);
 useEffect(()=>{
   if(stage===2&&step===1&&(marks===1||marks===2))audio.play("number-"+(10+marks));
 },[stage,step,marks]);
 const replayButton=(key,label="Dengar semula",option=null)=>audio.enabled&&audio.clips[key]?
   <button type="button" className={utility+" flex"} onClick={()=>option===null&&key===cueKey?replayCue(key):audio.play(key,option)}>
     <Volume2 size={17} className="shrink-0" aria-hidden="true"/><span>{label}</span>
   </button>:null;
 const cue=(key,text=scripts[key],showReplay=true)=><div className="mx-auto w-full max-w-xl space-y-1 rounded-xl border border-teal-200 bg-teal-50 p-3" data-suku-cue={key}>
    <div className="flex items-start gap-2"><Speech className="mt-1 size-5 shrink-0" aria-hidden="true"/><p className="min-w-0 leading-snug [overflow-wrap:anywhere]" aria-live="polite"><strong>Suku: </strong>{text}</p></div>
    {showReplay&&key!=="travel"&&key!=="start"&&replayButton(key)}
 </div>;
 const listen=(key,label,index=null)=>replayButton(key,label,index);
 const finishTravel=()=>{clearTimeout(travelTimer.current);V("puluh");};
 const compare20=()=>{
   if(travel!=="idle"||marks!==1||!thought)return;
   V("waiting");
   const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const startMotion=(duration)=>{
     clearTimeout(travelTimer.current);setTravelMs(duration);V("move");
     travelTimer.current=window.setTimeout(finishTravel,reduced&&!audio.enabled?0:duration+300);
   };
   const played=audio.play("travel",null,{
     onStarted:()=>{
       const media=audio.audioRef.current;
       const ms=media?.duration*1000/(media?.playbackRate||1);
       startMotion(Number.isFinite(ms)?Math.max(450,Math.round(ms)):1750);
     },
     onComplete:finishTravel,
     onFailure:()=>startMotion(1750)
   });
   if(!played)startMotion(reduced?0:1750);
 };
 useEffect(()=>{if(travelActive&&!audio.enabled)finishTravel();},[audio.enabled]);

 const to=useRef(null);
 useEffect(()=>{
   if(travel!=="move"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const panel=move.current, group=panel?.querySelector("[data-loose-group]"), home=panel?.querySelector('[data-home="puluh"]'), empty=to.current;
   if(!group||!home||!empty||!group.animate)return;
   const a=group.getBoundingClientRect(),b=empty.getBoundingClientRect();
   const animation=group.animate([{transform:"translate(0,0)"},{transform:`translate(${b.left-a.left}px,${b.top-a.top}px)`}],{duration:travelMs,easing:"ease-in-out",fill:"forwards"});
   return ()=>animation.cancel();
 },[travel,travelMs]);
 const stageTitle=stages[stage];
 return <NextCueContext.Provider value={nextCue}><div className="mx-auto w-full min-w-0 max-w-3xl" data-review-layout><NumberMissionFrame name="Kenali 11–20" stageLabel={stageTitle} headingRef={head} trailStage={[0,0,1,2,3,4,4][stage]} completed={stage===6}
   top={preview&&<p className="text-sm font-bold text-teal-900">KP2027 · Pratonton guru · Tiada rekod murid disimpan</p>}
   voice={Object.keys(audio.clips).length?audio:undefined}>
   <audio ref={audio.audioRef} preload="none"/>{stage!==0&&audio.status&&<p role="status" className="text-sm">{audio.status}</p>}
   {stage===0&&<div className={card+" !space-y-2"} data-sapaan-state={introState}>
     <div className="rounded-xl bg-amber-50 px-3 py-2 text-center text-teal-950" data-sapaan-topic>
       <p className="text-sm font-semibold">Hari ini kita belajar</p>
       <h3 className="text-xl font-extrabold">{lessonTopic.title}</h3>
       <p>{lessonTopic.goal}</p>
     </div>
     <div className="mx-auto max-w-xs"><KenaliTwentyStory/></div>
     {cue("start")}
     <Next onClick={()=>go(1)} disabled={introWaiting}>Ke Misi</Next>
     {audio.enabled&&introState==="playing"&&<p className="text-center text-sm text-teal-950" role="status">Suku sedang menyapa…</p>}
     {audio.enabled&&audio.clips.start&&(introState==="blocked"||introState==="done")&&
       <button type="button" className={utility+" flex"} onClick={playGreeting}>
         <Volume2 size={17} aria-hidden="true"/>{introState==="blocked"?"Dengar sapaan Suku":"Dengar semula"}
       </button>}
   </div>}
   {stage===1&&<div className={card} data-mission-card>
     <div className="mx-auto max-w-sm"><KenaliTwentyStory focusMarbles/></div>
     {cue("mission",scripts.mission,false)}
     {real<0?<div className="space-y-1">
       <Next onClick={()=>go(2)}>Kira guli bersama Suku</Next>
       <div className="flex flex-wrap items-center justify-center gap-x-2" aria-label="Pilihan tambahan">
         {replayButton("mission")}
         <button type="button" className={utility} onClick={()=>A(0)}>Cuba benda sebenar</button>
       </div>
     </div>:<>
       <div className="rounded-xl border border-amber-300 bg-amber-50 p-3">
         <p className="mb-2 flex items-center gap-2 text-sm font-bold"><PackageOpen aria-hidden="true" size={19}/><span>Benda sebenar · {real+1} / {realSteps.length}</span></p>
         {cue("real-"+real,realSteps[real])}
         {real<realSteps.length-1&&<div className="mt-2"><Next onClick={()=>A(real+1)}>Langkah seterusnya</Next></div>}
       </div>
       {real<realSteps.length-1?<button type="button" className={utility+" flex"} onClick={()=>go(2)}>Teruskan pada skrin</button>:
         <Next onClick={()=>go(2)}>Teruskan pada skrin</Next>}
     </>}
   </div>}
   {stage===2&&step<2&&<div className={card}>
     {step===0&&marks===0&&result!=="group"?<>{cue("group")}<Homes tens={1} loose={1} highlight="puluh"/><Next onClick={()=>R("group")}>Lihat guli di luar</Next></>:<>
      {cue(marks===step*2+1?(step===0?"sum11":"sum13"):(step===0?"tap11":"tap13"))}
      <Homes tens={1} loose={step*2+1} marks={marks} highlight={marks===step*2+1?undefined:"sa"} onToken={marks>=step*2+1?undefined:()=>M(marks+1)}/>
      <NumberLine position={10+marks} end={step===0?12:13}/>
      {marks===step*2+1&&<><Label n={10+marks}/>{listen("number-"+(10+marks),"Dengar nombor")}<Next onClick={()=>{T(step+1);M(0)}}>{step===0?"Contoh seterusnya":"Lihat perubahan 19 ke 20"}</Next></>}
     </>}
   </div>}
   {stage===2&&step===2&&<div className={card} ref={move}>
     {cue(travel==="idle"?(groupCue):travelActive?"travel":travel==="puluh"?"tens20":"zero20")}
     <div className="relative">
       <Homes tens={travel==="puluh"||travel==="sa"?2:1} loose={travel==="puluh"||travel==="sa"?0:9+marks}
         highlight={travel==="puluh"?"puluh":"sa"} moving={travel==="move"} target={travel==="move"?to:undefined} newTenth={travel==="idle"&&marks===1}/>
     </div>
     {travel==="idle"&&marks===0&&<div className="mx-auto grid max-w-xl justify-items-center gap-2">
       <p className="font-bold" data-sa-before>1 puluh · 9 sa</p>
       <button type="button" aria-label="Ketik guli baharu" className={secondary+" flex items-center justify-center gap-2 "+focus} onClick={()=>M(1)}>
         <ObjectPicture object="guli"/><span>Masukkan guli ini</span>
       </button>
     </div>}
     {travel==="idle"&&marks===1&&<p className="text-center font-bold" role="status" data-sa-gather>10 guli di Rumah Sa, belum dikumpulkan.</p>}
     {travel==="idle"&&marks===1&&!thought&&<Next disabled={audio.speaking} onClick={()=>setThought(true)}>Saya sudah fikir</Next>}
     {travel==="idle"&&marks===1&&thought&&<Next onClick={compare20}>Kumpulkan sepuluh guli</Next>}
     {travel==="puluh"&&<Next disabled={audio.speaking} onClick={()=>V("sa")}>Lihat Rumah Sa</Next>}
     {travel==="sa"&&<><Label n={20}/><p className="text-center font-bold">2 puluh · 0 sa</p><Next onClick={()=>{T(3);D(11)}}>Lihat nombor 11 hingga 20</Next></>}
   </div>}
   {stage===2&&step===3&&<div className={card}>
     {cue("catalog",scripts.catalog)}
     <div role="group" aria-label="Pilih nombor" className="mx-auto grid max-w-sm grid-cols-5 gap-1">
       {Array.from({length:10},(_,i)=>i+11).map(n=><button key={n} type="button" aria-pressed={browse===n}
        className={secondary+" !px-1 "+(browse===n?"!bg-amber-100":"")} onClick={()=>{D(n);audio.play("number-"+n)}}>{n}</button>)}
     </div>
     <Homes tens={place(browse).tens} loose={place(browse).ones}/>
     <Label n={browse}/><p className="text-center font-bold">{place(browse).tens} puluh · {place(browse).ones} sa</p>
     {listen("number-"+browse,"Dengar nombor")}
     <Next onClick={()=>{R("");go(3)}}>Cuba sendiri</Next>
   </div>}
   {stage===3&&<div className={card}>
     {cue(step===0?(result==="right"?"buildRight":result==="wrong"?"buildRetry":"build"):"explain")}
     <Homes tens={1} loose={built} marks={built} highlight={step===1?"puluh":undefined}/>
     {step===0&&result!=="right"&&<div className="flex flex-wrap justify-center gap-2">
       <button type="button" className={secondary} aria-label="Letak sebiji guli" disabled={built===9} onClick={()=>{B(b=>b+1);R("")}}><span className="inline-block w-7 align-middle"><ObjectPicture object="guli"/></span> Letak guli</button>
       {built>0&&<button type="button" className={secondary} onClick={()=>{B(b=>b-1);R("")}}>Ambil satu</button>}
     </div>}
     {step===0&&(result==="right"?<Next onClick={()=>T(1)}>Terangkan cara kamu</Next>:<Next onClick={()=>R(built===4?"right":"wrong")}>Semak jumlah</Next>)}
     {step===1&&<><Label n={14}/><p className="text-center">1 puluh · 4 sa</p><Next onClick={()=>go(4)}>Saya sudah terangkan</Next></>}
   </div>}
   {stage===4&&<div className={card+" border-amber-300 bg-amber-50"}>
     <p className="flex items-center gap-2 font-bold"><Layers aria-hidden="true" size={20}/>Kad Ingat · Kira dan sebut</p>
     {cue(recalled?"recallCheck":"recall")}
     <Homes tens={1} loose={2}/>
     {recalled?<><Label n={12}/>{listen("number-12","Dengar nombor")}<Next onClick={()=>go(5)}>Ke Pengukuhan</Next></>:
       <Next onClick={()=>C(true)}>Semak nombor</Next>}
   </div>}
   {stage===5&&<div className={card}>
     <p className="font-bold">Soalan {question+1} daripada {quiz.length}</p>
     {cue("question-"+q.id,q.ask)}
     {!q.picture&&q.object&&<Homes {...{tens:place(q.n).tens,loose:place(q.n).ones}} object={q.object} spread/>}
     <div className={"mx-auto grid w-full max-w-xl gap-2 "+(q.picture?"":"grid-cols-3")} role="group" aria-label="Pilihan jawapan">
       {q.options.map((n,i)=><div className={(audio.activeOption===i?"ring-2 ring-sky-700 ":"")+"rounded-xl"} key={n}>
        <button type="button" aria-pressed={pick===i} disabled={pick===q.answer||audio.speaking} className={secondary+" w-full break-words "+(pick===i?"!bg-amber-50":"")} onClick={()=>P(i)}>
          {q.picture?<><span>{optionLabel(i)}</span><Homes compact tens={1} loose={place(n).ones} spread/></>:n}
        </button>
        {listen(twentyOptionAudioKey(q,n,i),"Dengar "+optionLabel(i).toLowerCase(),i)}
       </div>)}
     </div>
     {pick!==-1&&cue(pick===q.answer?"right-"+q.id:"retry-"+q.id,pick===q.answer?right(q):retry(q))}
     {pick===q.answer&&<Next onClick={()=>{audio.stop();P(-1);if(question+1===quiz.length)go(6);else Q(question+1)}}>{question+1===quiz.length?"Tamatkan misi":"Soalan seterusnya"}</Next>}
   </div>}
   {stage===6&&<div className={card}><KenaliTwentyStory/>{cue("finish")}
     <aside className="space-y-2 rounded-xl border border-teal-200 p-3" aria-label="Latihan menulis pilihan">
       {cue("nextWriting")}
       {writingTo&&<Link to={writingTo} className={primary+" w-fit"}>Sambung ke Tulis 11–20</Link>}
     </aside>{!preview&&mapTo&&<Link className={secondary+" mx-auto flex w-fit items-center justify-center"} to={mapTo}>Kembali ke peta</Link>}<Next secondaryAction={!preview} onClick={()=>{Q(0);P(-1);B(0);R("");A(-1);V("idle");C(false);setThought(false);introAttempted.current=false;setIntroState("idle");go(0)}}>{preview?"Ulang pratonton":"Ulang pembelajaran"}</Next></div>}
   {preview&&<p className="text-sm text-slate-700" data-review-slot={TWENTY_LESSON_ID}>Pratonton nota sedia ada. Kemajuan tidak disimpan.</p>}
 </NumberMissionFrame></div></NextCueContext.Provider>;
}


export function Kp2027TwentyStudent({mapTo,writingTo}){
 const {studentId,data,loading}=useStudentData();
 if(loading)return <p role="status">Memuatkan nota…</p>;
 if(!canOpenKp2027Kenali(studentId,data))return <p role="status">Nota ini untuk profil murid Tahun 1 yang sudah disahkan.</p>;
 return <Kp2027TwentyReview key={studentId} preview={false} mapTo={mapTo} writingTo={writingTo??null}/>;
}
