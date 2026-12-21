import React,{useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {ChevronRight, Volume2, VolumeX, ArrowLeft, CheckCircle2, PenLine, Pencil} from "lucide-react";
import {MISSION,tenCountStep,practiceOptions,correctChoice,TRANSFER,optionAudioKey} from "@/lib/kp2027Chapter1";
import {KP_NARRATION_COPY,KP_QUESTION_ONLY} from "@/lib/kp2027QaNarration";
import {createQaPlayer,choiceTracks,questionTracks} from "@/lib/kp2027QaAudioQueue";
import {useRevealReadyAction} from "@/lib/useRevealReadyAction";
import {DigitGuide} from "@/components/Kp2027DigitGuide";
import Kp2027RecallCard from "@/components/Kp2027RecallCard";
import {Kp2027MissionStory} from "@/components/Kp2027MissionStory";
import {MissionComplete} from "@/components/Kp2027MissionComplete";
import { useStudentData } from "@/hooks/useStudentData";
import { canOpenKp2027Kenali } from "@/lib/kp2027KenaliRoute.mjs";
import {LifeTransferSuggestion} from "@/components/Kp2027PhysicalTransfer";
import glassMarble from "@/assets/kp2027GlassMarble";
import applause from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
const QA_AUDIO={...MISSION.audio, "qa-cheer":{url:applause,playbackRate:1,volume:0.35}};
const NUMBER_OPTIONS=optionAudioKey;
const track=(key,option)=>({key,option});
const NUMBER_WORDS=MISSION.words;
const control="min-h-12 rounded-xl px-4 py-3 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-50";
const forward=control+" bg-teal-800 text-white hover:bg-teal-900";
const outline=control+" border border-teal-700 text-teal-950 hover:bg-teal-50";
const actionCenter=" mx-auto flex w-fit max-w-full items-center justify-center gap-2 text-center";
const actionWide=" mx-auto flex w-full max-w-sm items-center justify-center gap-2 text-center";
const actionRow="flex flex-wrap items-center justify-center gap-2";
const STAGES=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
const steps=MISSION.cpa.map(x=>x.count);
function Marbles({count, marks=[], onMark, ordered=false, showLabels=false, scatter=false, rearranged=false, speaking=false, keepMarkFocus=false}) {
  return <div data-suku-choice-group role="group" aria-label="Guli" className={"mx-auto grid w-full max-w-md gap-1 rounded-2xl border border-teal-100 bg-teal-50 p-2 sm:gap-2 sm:p-3 "+(rearranged?"grid-cols-3":"grid-cols-5")}>
    {Array.from({length:count},(_,i)=>{
      const number=marks.indexOf(i)+1;
      const next=ordered && i===marks.length;
      const style=scatter ? {marginTop:(i*13%4)*5} : undefined;
      const ball=<span className="relative mx-auto block size-10 shrink-0 sm:size-12" data-glass-marble>
        <img src={glassMarble} alt="" width="144" height="144" draggable={false} className="pointer-events-none size-full object-contain"/>
        {number>0&&<span aria-hidden="true" data-count-mark className="absolute bottom-0 right-0 flex size-5 items-center justify-center rounded-full bg-amber-200 text-xs font-extrabold leading-none text-teal-950 ring-1 ring-teal-950">{showLabels?number:"✓"}</span>}
      </span>;
      const unavailable=Boolean(number)||speaking||(ordered&&!next);
      return onMark ? <button key={i} type="button" style={style} aria-pressed={Boolean(number)}
        aria-label={number ? "Guli sudah dikira" : next ? "Guli seterusnya" : "Guli belum dikira"}
        disabled={!keepMarkFocus&&unavailable} aria-disabled={keepMarkFocus?unavailable:undefined} tabIndex={keepMarkFocus&&unavailable?-1:undefined} className={"min-h-12 min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-800 "+(next ? "bg-white ring-2 ring-teal-800" : "")} onClick={()=>{if(!unavailable)onMark(i)}}>{ball}</button>
      : <span key={i} style={style} className="flex min-h-12 items-center" role="img" aria-label="Sebiji guli">{ball}</span>;
    })}
  </div>;
}

function Answers({options, selected, correct, onSelect, speaking=false, activeOption=null, onHear, enabled=true}) {
  return <div className="mx-auto grid w-full max-w-2xl grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-label="Pilihan jawapan">
    {options.map((option,i)=><div key={option} data-sq-option={i} data-sq-speaking={activeOption===i?"true":undefined} className={"col-span-2 min-w-0 rounded-xl "+(options.length===3&&i===0?"sm:col-start-2 ":"")+(options.length===3&&i===2?"col-start-2 sm:col-start-auto ":"")+(activeOption===i?"ring-4 ring-sky-500 bg-sky-50":"")}>
      <button type="button" aria-pressed={selected===i&&(selected===correct||!speaking)} disabled={speaking||selected===correct}
        className={outline.replace("disabled:opacity-50","")+" flex w-full min-w-0 flex-wrap items-center justify-center gap-1 "+(selected===i&&(selected===correct||!speaking)?(i===correct?"bg-emerald-100":"bg-amber-50"):"bg-white")}
        onClick={()=>onSelect(i)}><span className="text-sm font-medium text-slate-600">{["A","B","C","D"][i]}.</span><span className="break-all text-xl">{option}</span></button>
      {enabled&&onHear&&optionAudioKey(option)&&<button type="button" aria-label={"Dengar pilihan "+["A","B","C","D"][i]} disabled={speaking||selected===correct}
        className="mt-1 flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-teal-900 disabled:opacity-50" onClick={()=>onHear(option,i)}><Volume2 size={19}/></button>}
    </div>)}
  </div>;
}

function NumberCard({count}) {
  return <p className="flex items-baseline gap-3"><strong className="text-4xl text-teal-950">{count}</strong><span className="text-2xl font-bold">{NUMBER_WORDS[count]}</span></p>;
}


function GuidedCountFeedback({marked,count,extra,recall=false}) {
  const complete=marked===count;
  return <div data-guided-count-feedback role="status" aria-live="polite" aria-atomic="true" className={complete?
      "rounded-xl border border-emerald-200 bg-emerald-50 p-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 "+(recall?"text-center":""):
      "min-h-6 font-semibold text-teal-900 "+(recall?"text-center":"")}>
    {complete?<><p className="text-sm font-bold text-teal-900">Kiraan lengkap</p>{recall?
      <p className="mt-2 flex flex-wrap items-center justify-center gap-3"><strong className="grid min-h-14 min-w-14 place-items-center rounded-2xl bg-teal-800 px-2 text-4xl text-white">{count}</strong><span className="text-2xl font-extrabold text-teal-950 sm:text-3xl">{NUMBER_WORDS[count]}</span></p>:
      <NumberCard count={count}/>}{extra&&<p>{extra}</p>}</>:marked>0?<p>Guli yang sudah ditanda: {marked}</p>:null}
  </div>;
}

function KenaliSembilan(){
 const [stage,setStage]=useState(0),[step,setStep]=useState(0),[marks,setMarks]=useState([]),[practice,setPractice]=useState(0),[flash,setFlash]=useState(0),[quiz,setQuiz]=useState(0),[choice,setChoice]=useState(null),[transfer,setTransfer]=useState(false),[rearranged,setRearranged]=useState(false);
 const [writing,setWriting]=useState(0),[typed,setTyped]=useState(""),[writingResult,setWritingResult]=useState(null),[writingMode,setWritingMode]=useState(false);
 const [enabled,setEnabled]=useState(true),[speaking,setSpeaking]=useState(false),[audioStatus,setAudioStatus]=useState(""),[last,setLast]=useState(null),[cue,setCue]=useState(false),[activeOption,setActiveOption]=useState(null);
 const [pending,setPending]=useState(false),[fallbackAllowed,setFallbackAllowed]=useState(false),[visualStep,setVisualStep]=useState(null);
 const requirement=useRef(null), typingPanel=useRef(null);
 const [greetingPending,setGreetingPending]=useState(true);
 const locked=speaking||pending||(stage===0&&greetingPending);
 const player=useRef(null),audioQueue=useRef(null),latestMarks=useRef([]),title=useRef(null),portrait=useRef(null),greetingStarted=useRef(false),lastTracks=useRef([]);
 const getQueue=()=>{
   if(!audioQueue.current)audioQueue.current=createQaPlayer({
     audio:QA_AUDIO,element:()=>player.current,
     update:({speaking,activeOption,cue,status})=>{
       if(speaking!==undefined)setSpeaking(speaking);
       if(activeOption!==undefined)setActiveOption(activeOption);
       if(cue!==undefined)setCue(cue);
       if(status!==undefined)setAudioStatus(status);
     }
   });
   return audioQueue.current;
 };
 const pause=()=>audioQueue.current?.stop();
 const finishRequired=(run)=>{
   if(requirement.current!==run)return;
   requirement.current=null;setPending(false);setVisualStep(null);setFallbackAllowed(false);setCue(true);
 };
 const listenRequired=(run,force=false)=>{
   setVisualStep(null);setFallbackAllowed(false);
   getQueue().start(run.tracks,{audible:enabled||force,required:true,
     onComplete:()=>{finishRequired(run);if(run.after) getQueue().start(run.after,{audible:true});},
     onFailure:()=>{if(requirement.current===run)setFallbackAllowed(true);}});
   if(!enabled&&!force)setFallbackAllowed(true);
 };
 const playQueue=(tracks,{force=false,replay=tracks,required=true,after=null}={})=>{
   lastTracks.current=replay;setLast(replay[0]?.key??null);
   if(required){
     const run={tracks,after};requirement.current=run;setPending(true);setVisualStep(null);setCue(false);
     listenRequired(run,force);
   }else getQueue().start(tracks,{audible:enabled||force});
 };
 const play=(key,force=false,option=null)=>playQueue([track(key,option)],{force,required:option===null});
 const repeat=()=>{if(requirement.current){listenRequired(requirement.current,true);return;}
   if(lastTracks.current.length)playQueue(lastTracks.current,{force:true,required:false});};
 const playOptionalNarration=(key)=>{if(!requirement.current&&enabled)playQueue([track(key)],{required:false,replay:lastTracks.current});};
 const isBusy=()=>Boolean(requirement.current||audioQueue.current?.running);
 const mute=()=>{
   if(enabled){
     pause();setAudioStatus("");setEnabled(false);
     if(requirement.current)setFallbackAllowed(true);else setCue(true);
   }else{setEnabled(true);if(last)repeat();}
 };
 const visualTracks=requirement.current?.tracks.filter(t=>QA_AUDIO[t.key]?.script)??[];
 const openVisual=()=>{pause();setVisualStep(0);setAudioStatus("");};
 const visualContinue=()=>{
   const run=requirement.current;if(!run||visualStep===null)return;
   if(visualStep<visualTracks.length-1)setVisualStep(i=>i+1);
   else {finishRequired(run);setAudioStatus("Panduan tanpa bunyi digunakan.");}
 };
 const startGreeting=()=>{
   if(stage!==0||greetingStarted.current)return;
   const img=portrait.current?.querySelector('img[alt="Suku Penyu memperkenalkan diri sebagai pembimbing."]');
   if(!img?.complete||img.naturalWidth<64||img.hasAttribute("data-error-image"))return;
   greetingStarted.current=true;setGreetingPending(false);play("kp-sapaan");
 };
 useEffect(()=>{title.current?.focus({preventScroll:true})},[stage]);
 const greetingFallback=()=>{
   if(greetingStarted.current)return;
   greetingStarted.current=true;setGreetingPending(false);
   lastTracks.current=[track("kp-sapaan")];setLast("kp-sapaan");
   requirement.current={tracks:lastTracks.current};setPending(true);setFallbackAllowed(true);
 };
 useEffect(()=>{if(stage===0)startGreeting()},[stage,enabled]);
 useEffect(()=>{if(stage!==0)return;const timer=setTimeout(greetingFallback,8000);return ()=>clearTimeout(timer);},[stage]);
 useEffect(()=>()=>audioQueue.current?.stop(false),[]);
 const resetMarks=()=>{latestMarks.current=[];setMarks([])};
 const go=(next,clip)=>{
   if(requirement.current)return;resetMarks();setChoice(null);setStage(next);
   if(next===6)playQueue([track("finish")],{after:[track("qa-cheer")]});
   else if(Array.isArray(clip))playQueue(clip);else play(clip);
 };
 const mark=(i,count,ordered,narrate)=>{if(isBusy())return;const next=tenCountStep(latestMarks.current,i,count,ordered);if(next===latestMarks.current)return;latestMarks.current=next;setMarks(next);if(narrate){const ending=next.length===count&&[3,6].includes(count);play((ending?"total-":"number-")+next.length)}};
 const count=steps[step],pc=MISSION.practice[practice]?.count,opts=practiceOptions(pc??1),pcorrect=opts.indexOf(String(pc)),q=MISSION.questions[quiz],w=MISSION.writingPractice[writing];
 const hearOption=(value,i)=>{if(!isBusy())play(optionAudioKey(value),false,i)};
 const nextClass=forward+(cue&&!locked?" ring-4 ring-amber-300 motion-safe:animate-pulse":"");
 const flashCount=MISSION.flashcards[flash].count;
 const flashComplete=marks.length===flashCount;
 const finishCuba=()=>{go(4,"guided");setFlash(0)};
 const advanceWriting=()=>{
   if(requirement.current)return;
   if(typingPanel.current)typingPanel.current.open=false;
   setTyped("");setWritingResult(null);
   const nextCard=MISSION.writingPractice[writing+1];
   if(!nextCard){finishCuba();return;}
   setWriting(writing+1);
   playQueue([track("number-"+nextCard.number)],{required:false,replay:[track("kp-tulis-auto")]});
 };
 const markRecall=(i)=>{
   if(isBusy())return;
   const next=tenCountStep(latestMarks.current,i,flashCount,true);
   if(next===latestMarks.current)return;
   latestMarks.current=next;setMarks(next);
   if(next.length===flashCount)play(flashCount===9?"number-9":"total-"+flashCount);
 };
 const stepKey=[stage,stage===2?step+"-"+rearranged:stage===3?writingMode?"writing-"+writing:"practice-"+practice:stage===4?flash:stage===5?quiz:""].join(":");
 const readyToAdvance=stage===0?!locked:stage===1?!pending:
   stage===2?marks.length===count&&!locked:
   stage===3?!writingMode&&choice===pcorrect&&!locked:
   stage===4?flashComplete&&!locked:stage===5?correctChoice(q,choice)&&!locked:stage===6?!pending:false;
 const nextActionRef=useRevealReadyAction({ready:readyToAdvance,stepKey,suspended:stage===3&&writingMode});
 const practiceTracks=(options)=>[track("practice"),...choiceTracks(options,NUMBER_OPTIONS)];
 const quizTracks=(question)=>questionTracks(question,NUMBER_OPTIONS,{questionOnly:KP_QUESTION_ONLY});
 const transferTracks=[track("kp-pindahan"),...choiceTracks(TRANSFER.options,NUMBER_OPTIONS)];
 const retry=(feedback,prompt)=>playQueue([track(feedback),...prompt],{replay:prompt});
 const writingCheck=()=>{setWritingResult(typed.trim()===String(w.number));};
 const questionPrompt=q.visual?(q.visual.layout==="scatter"?"Berapa biji guli di sini? Kira setiap guli sekali.":"Berapa biji guli di sini?"):q.stem.startsWith("Apakah nama")?"Lihat angka ini. Apakah sebutannya?":q.stem;
 return <main lang="ms" className="min-h-screen bg-gradient-to-b from-emerald-50 to-slate-50 px-3 pb-8 pt-3 text-slate-950 sm:px-6">
  <div className="mx-auto max-w-3xl space-y-3">
   <header className="flex flex-wrap items-center justify-between gap-2"><Link to="/study?subject=math" className="inline-flex items-center gap-2 rounded-xl px-2 py-2 font-bold text-teal-900"><ArrowLeft size={18}/> Kembali ke peta</Link><span className="rounded-full bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950">Matematik Tahun 1 · KP2027</span></header>
   <section className="rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-7">
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3"><img width={1024} height={1024} src={MISSION.art.suku} alt="Suku Penyu" className="size-10 rounded-full object-cover ring-2 ring-emerald-200 min-[360px]:size-14"/><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-teal-900 min-[360px]:text-base">Kenali 1 hingga 9</p><h1 ref={title} tabIndex={-1} className="break-words text-xl font-extrabold min-[360px]:text-2xl sm:text-3xl">{STAGES[stage]}</h1></div><button type="button" className={outline+" !px-3 min-[360px]:!px-4"} aria-pressed={enabled} onClick={mute}>{enabled?<Volume2 size={20}/>:<VolumeX size={20}/>}<span className="sr-only">{enabled?"Matikan suara":"Hidupkan suara"}</span></button></div>
    <ol aria-label="Peringkat misi" className="my-4 flex gap-1">{STAGES.map((s,i)=><li key={s} title={s} aria-current={i===stage?"step":undefined} className={"h-2 flex-1 rounded-full "+(i<=stage?"bg-teal-700":"bg-slate-200")}><span className="sr-only">{s}</span></li>)}</ol>
    <audio ref={player} preload="auto"/>
    {audioStatus&&<p role="status" className="mb-3 rounded-lg bg-amber-50 p-2 text-sm text-amber-950">{audioStatus}</p>}
    {pending&&<p role="status" className="mb-2 text-sm font-semibold text-teal-900">{speaking?"Dengar Suku dahulu…":"Selesaikan panduan Suku dahulu."}</p>}
    {last&&MISSION.audio[last]&&<div className={"mb-3 "+actionRow}>
      {enabled&&<button type="button" className={outline+" inline-flex items-center justify-center gap-2 text-center"} disabled={speaking} onClick={repeat}><Volume2 size={18}/> Dengar suara Suku</button>}
      {speaking&&!pending&&<button type="button" className={outline+" text-center"} onClick={()=>{pause();setCue(true);setAudioStatus("")}}>Henti ulang dengar</button>}
      {pending&&fallbackAllowed&&visualStep===null&&<button type="button" className={outline+" text-center"} onClick={openVisual}>Buka panduan tanpa bunyi</button>}
    </div>}
    {pending&&visualStep!==null&&<section className="mb-4 space-y-2 rounded-xl border border-teal-200 bg-teal-50 p-3" aria-label="Panduan tanpa bunyi">
      <h2 className="text-lg font-bold">Lihat rajah dan baca bersama guru atau penjaga</h2>
      <p className="text-sm font-semibold">Bahagian {visualStep+1} daripada {visualTracks.length}</p>
      <p className="text-lg" aria-live="polite">{visualTracks[visualStep]?.option!=null&&<strong>{["A","B","C","D"][visualTracks[visualStep].option]}. </strong>}{QA_AUDIO[visualTracks[visualStep]?.key]?.script}</p>
      <button type="button" className={forward+actionCenter} onClick={visualContinue}>{visualStep+1<visualTracks.length?"Baca bahagian seterusnya":"Selesai baca panduan"}</button>
    </section>}
    <div className="space-y-4">
    {stage===0&&<><div ref={portrait} onLoadCapture={startGreeting} onErrorCapture={greetingFallback} className="grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center sm:p-6"><img width={1024} height={1024} src={MISSION.art.suku} alt="Suku Penyu memperkenalkan diri sebagai pembimbing." className="mx-auto block aspect-square w-full max-w-[220px] rounded-2xl object-cover ring-4 ring-white sm:max-w-none"/><div className="space-y-3 text-center sm:text-left"><p className="text-sm font-bold uppercase tracking-wide text-teal-800">Kenali pembimbing kita</p><h2 className="text-2xl font-extrabold text-teal-950 sm:text-3xl">Hai! Saya Suku Penyu.</h2><p className="text-lg leading-relaxed">Saya akan menemani kamu belajar Matematik. Jom kita kira bersama!</p><p className="font-semibold text-teal-900">Tekan Mula. Jom belajar!</p></div></div><button type="button" ref={nextActionRef} className={nextClass+actionWide} disabled={locked} onClick={()=>go(1,[track("kp-misi"),track("kp-objektif")])}>Mula <ChevronRight className="inline" size={20}/></button></>}
    {stage===1&&<><Kp2027MissionStory src={MISSION.art.story}/><h2 className="text-2xl font-extrabold text-teal-950">Jom kira guli!</h2><p className="text-lg">{KP_NARRATION_COPY["kp-misi"]}</p><p className="font-semibold">{KP_NARRATION_COPY["kp-objektif"]}</p><div className="rounded-xl border border-teal-200 bg-teal-50 p-3"><h3 className="flex items-center gap-2 font-bold"><Pencil size={22} aria-hidden="true"/> Cuba dengan pensel sebenar</h3><p>{KP_NARRATION_COPY["kp-pensel"]}</p>{enabled&&<button type="button" className={outline+actionCenter+" mt-3"} disabled={locked} onClick={()=>playOptionalNarration("kp-pensel")}><Volume2 size={18} aria-hidden="true"/> Dengar panduan pensel</button>}</div><button ref={nextActionRef} className={nextClass+actionCenter} disabled={pending} onClick={()=>go(2,"demo")}>Ke Teroka</button></>}
    {stage===2&&<><p className="font-bold text-teal-900">Kumpulan {step+1} daripada 3</p><h2 className="text-xl font-bold">{MISSION.cpa[step].title}</h2><p className="font-semibold">Kira satu demi satu. Berapa biji semuanya?</p><p className="text-lg">{step===0?"Ketik Kira satu lagi dan ikut sebut.":"Ketik guli yang bercahaya. Ikut sebut nombornya."}</p>
       {rearranged&&<p className="font-semibold">{KP_NARRATION_COPY["kp-susun"]}</p>}
       <Marbles count={count} marks={marks} onMark={step===0?undefined:i=>mark(i,count,true,true)} ordered={step!==0} showLabels rearranged={rearranged} speaking={locked}/>
       <GuidedCountFeedback marked={marks.length} count={count} extra={rearranged?"Susunan berubah. Jumlahnya masih sama.":"Nombor terakhir menunjukkan jumlah semua guli."}/>
       {step===0&&marks.length<count&&<button type="button" className={nextClass+actionCenter} disabled={locked} onClick={()=>mark(latestMarks.current.length,count,true,true)}>Kira satu lagi</button>}
       {marks.length===count&&<div className={actionRow}><button className={outline} disabled={locked} onClick={()=>{resetMarks();play(step?"guided":"demo")}}>Kira semula</button>{step===1&&!rearranged?<button ref={nextActionRef} className={nextClass} disabled={locked} onClick={()=>{resetMarks();setRearranged(true);play("kp-susun")}}>Ubah susunan guli</button>:<button ref={nextActionRef} className={nextClass} disabled={locked} onClick={()=>{resetMarks();setRearranged(false);if(step===2)go(3,practiceTracks(practiceOptions(MISSION.practice[0].count)));else{setStep(v=>v+1);play("guided")}}}>{step===2?"Ke Cuba":"Kumpulan seterusnya"}</button>}</div>}
    </>}
    {stage===3&&!writingMode&&<><p className="font-bold text-teal-900">Kad {practice+1} daripada {MISSION.practice.length}</p><h2 className="text-xl font-bold">Berapa biji guli?</h2><p>Kira guli. Ketik untuk menanda.</p><Marbles count={pc} marks={marks} onMark={i=>{if(choice!==pcorrect)mark(i,pc,false,false)}} scatter={practice%2===1} speaking={locked}/><Answers options={opts} selected={choice} correct={pcorrect} speaking={locked} activeOption={activeOption} onHear={hearOption} enabled={enabled} onSelect={i=>{if(isBusy())return;setChoice(i);if(i===pcorrect)playQueue([track("correct-"+pc),track("kp-next")]);else retry("practice-retry",practiceTracks(opts))}}/>
       {choice!==null&&<p role="status" className="rounded-xl bg-teal-50 p-3 font-bold">{choice===pcorrect?"Betul! "+NUMBER_WORDS[pc]+".":"Cuba lagi. Kira setiap guli sekali."}</p>}
       {choice===pcorrect&&<button ref={nextActionRef} className={nextClass+actionCenter} disabled={locked} onClick={()=>{resetMarks();setChoice(null);if(practice===MISSION.practice.length-1){setWritingMode(true);play("kp-tulis-auto")}else{setPractice(v=>v+1);playQueue(practiceTracks(practiceOptions(MISSION.practice[practice+1].count)))}}}>Seterusnya{practice===MISSION.practice.length-1&&<span className="ml-2 text-sm font-medium">· Cuba tulis</span>}</button>}
    </>}
    {stage===3&&writingMode&&<><p className="font-bold text-teal-900">Kad tulisan {writing+1} daripada {MISSION.writingPractice.length}</p><h2 className="text-xl font-bold"><PenLine className="inline" size={20}/> Tulis nombor</h2>
    <p className="font-semibold">{KP_NARRATION_COPY["kp-tulis-auto"]}</p><Marbles count={w.number}/>
    <DigitGuide n={w.number} word={NUMBER_WORDS[w.number]}/>
    <p>Tunjukkan tulisan di kertas kepada guru atau penjaga.</p>
    {enabled&&<button type="button" className={outline+actionCenter} disabled={locked} onClick={()=>playQueue([track("number-"+w.number)],{required:false})}><Volume2 size={20}/> Dengar nombor</button>}
    <button className={nextClass+actionWide} disabled={pending} onClick={advanceWriting}>{writing===MISSION.writingPractice.length-1?"Sudah salin · Ke Ingat":"Sudah salin · Seterusnya"}</button>
    <p className="text-sm text-slate-700">Guru atau penjaga boleh menyemak tulisan kamu di kertas.</p>
    <details ref={typingPanel} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <summary className="min-h-12 cursor-pointer py-3 font-semibold text-slate-700">Pilihan: semak angka dengan menaip</summary>
      <p id="writing-note" className="text-sm">Cuma menyemak angka yang ditaip. Tulisan tangan disemak di kertas.</p>
      <form onSubmit={e=>{e.preventDefault();if(typed.trim())writingCheck();}}>
      <label className="mt-2 block font-semibold" htmlFor="writing-answer">Taip angka</label>
      <input id="writing-answer" aria-describedby="writing-note" autoComplete="off" value={typed} onChange={e=>{setTyped(e.target.value);setWritingResult(null)}} inputMode="numeric" maxLength={1} className="min-h-12 w-full rounded-xl border-2 border-teal-300 p-3 text-xl"/>
      <button type="submit" className={outline+actionCenter+" mt-2"} disabled={!typed.trim()}>Semak angka yang ditaip</button>
      {writingResult!==null&&<p role="status" className="font-bold">{writingResult?"Betul, angka itu sepadan.":"Cuba taip angka sekali lagi."}</p>}
      </form>
    </details></>}
    {stage===4&&<>
      <Kp2027RecallCard index={flash} total={MISSION.flashcards.length}>
        <Marbles count={flashCount} marks={marks} onMark={markRecall} ordered showLabels speaking={locked} keepMarkFocus rearranged/>
        <GuidedCountFeedback marked={marks.length} count={flashCount} recall/>
      </Kp2027RecallCard>
      {flashComplete&&<div className={actionRow}>
        <button className={outline} disabled={locked} onClick={()=>{if(isBusy())return;resetMarks();play("guided")}}>Kira semula</button>
        <button ref={nextActionRef} className={nextClass} disabled={locked} onClick={()=>{if(isBusy())return;resetMarks();if(flash===MISSION.flashcards.length-1)go(5,quizTracks(MISSION.questions[0]));else{setFlash(v=>v+1);play("guided")}}}>{flash===MISSION.flashcards.length-1?"Ke Pengukuhan":"Kad seterusnya"}</button>
      </div>}
    </>}
    {stage===5&&!transfer&&<><p className="font-bold text-teal-900">Soalan {quiz+1} daripada {MISSION.questions.length}</p><h2 className="text-xl font-bold">{questionPrompt}</h2>{q.stem.startsWith("Apakah nama")&&<p className="text-center text-5xl font-extrabold text-teal-900">{q.stem.match(/\d+/)?.[0]}</p>}{q.visual&&<Marbles count={q.visual.count} marks={marks} onMark={i=>{if(choice!==q.correct_index)mark(i,q.visual.count,false,false)}} scatter={q.visual.layout==="scatter"} speaking={locked}/>}<Answers options={q.options} selected={choice} correct={q.correct_index} speaking={locked} activeOption={activeOption} onHear={hearOption} enabled={enabled} onSelect={i=>{if(isBusy())return;setChoice(i);if(correctChoice(q,i))play("answer-"+q.sourceIndex);else retry(q.visual?"practice-retry":"retry",quizTracks(q))}}/>
    {choice!==null&&<p role="status" className="rounded-xl bg-teal-50 p-3 font-bold">{correctChoice(q,choice)?q.explanation:"Cuba lagi. "+q.hint}</p>}
    {correctChoice(q,choice)&&<button ref={nextActionRef} className={nextClass+actionCenter} disabled={locked} onClick={()=>{resetMarks();setChoice(null);if(quiz===MISSION.questions.length-1){go(6,"finish")}else{setQuiz(v=>v+1);playQueue(quizTracks(MISSION.questions[quiz+1]))}}}>{quiz===MISSION.questions.length-1?"Misi berjaya":"Soalan seterusnya"}</button>}</>}
    {stage===6&&<>
      <MissionComplete art={MISSION.art} finishScript={MISSION.audio.finish.script} actionsLocked={pending} returnActionRef={nextActionRef} onRestart={()=>window.location.reload()}/>
      <LifeTransferSuggestion onListen={enabled?()=>playOptionalNarration("kp-cadangan"):null} disabled={locked}/>
      {!transfer&&<button type="button" disabled={pending} className={outline+actionCenter} onClick={()=>{resetMarks();setChoice(null);setTransfer(true);}}>Latihan pilihan: kad gambar Suku</button>}
    </>}
    {stage===6&&transfer&&<section className="space-y-3 rounded-2xl border border-teal-200 bg-white p-3" aria-label="Latihan pilihan kad gambar Suku">
      <h2 className="text-xl font-bold">Cuba kad gambar Suku jika mahu</h2><p className="text-lg">{KP_NARRATION_COPY["kp-pindahan"]}</p>
      {enabled&&<button type="button" className={outline+actionCenter} disabled={speaking} onClick={()=>playQueue(transferTracks,{required:false})}>Dengar arahan kad gambar</button>}
    <div role="group" aria-label="Kad gambar Suku" className="mx-auto grid w-full max-w-md grid-cols-4 gap-2 rounded-2xl bg-teal-50 p-2">{Array.from({length:TRANSFER.count},(_,i)=><button key={i} type="button" aria-label={marks.includes(i)?"Kad sudah dikira":"Kad belum dikira"} aria-pressed={marks.includes(i)} disabled={locked||marks.includes(i)||choice===TRANSFER.correct_index} className={"relative min-h-12 min-w-0 rounded-xl border-2 bg-white p-1 "+(marks.includes(i)?"border-teal-800":"border-slate-300")} onClick={()=>mark(i,TRANSFER.count,false,false)}><img src={MISSION.art.suku} alt="" width={1024} height={1024} loading="eager" className="block aspect-square w-full overflow-hidden rounded-lg object-contain"/>{marks.includes(i)&&<CheckCircle2 className="absolute bottom-1 right-1 rounded-full bg-white text-teal-800" size={22}/>}</button>)}</div>
    <Answers options={TRANSFER.options} selected={choice} correct={TRANSFER.correct_index} speaking={locked} activeOption={activeOption} onHear={hearOption} enabled={enabled} onSelect={i=>{if(isBusy())return;setChoice(i);if(i===TRANSFER.correct_index)playQueue([track("correct-7")],{required:false});else playQueue([track("retry"),...transferTracks],{required:false,replay:transferTracks})}}/>
    {choice!==null&&<p role="status" className="rounded-xl bg-teal-50 p-3 font-bold">{choice===TRANSFER.correct_index?"Betul! Tujuh keping kad.":"Cuba lagi. Tunjuk setiap kad sekali."}</p>}
    <button type="button" className={outline+actionCenter} onClick={()=>{pause();setTransfer(false);resetMarks();setChoice(null);setLast("finish");lastTracks.current=[track("finish")];setAudioStatus("");}}>Tutup latihan pilihan</button>
    </section>}
    </div>
   </section>
   <footer className="text-center text-xs text-slate-600">SP 1.1.1 (liputan separa) · m.s. 22–25 · Rekod Production tidak disambungkan.</footer>
  </div>
 </main>
}

export default function Kp2027KenaliSembilanPage() {
  const { studentId, data, loading } = useStudentData();
  if (loading) return <p role="status" className="p-5">Memuatkan nota…</p>;
  if (!canOpenKp2027Kenali(studentId, data)) {
    return <section className="mx-auto max-w-xl p-5">
      <h1 className="text-xl font-bold">Kenali 1–9</h1>
      <p>Nota ini untuk murid Tahun 1. Pastikan kamu sudah masuk ke profil murid.</p>
      <Link className="mt-3 inline-flex min-h-12 items-center underline" to="/study">Kembali ke peta</Link>
    </section>;
  }
  return <KenaliSembilan key={studentId}/>;
}
