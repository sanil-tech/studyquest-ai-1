import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,reviewQuestionSlot,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallCard } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import SukuWelcome from "./SukuWelcome";
import SukuMissionBrief from "./SukuMissionBrief";
import PatternNumberLine from "./PatternNumberLine";
import PatternMissionChoice from "./PatternMissionChoice";
import React, { useEffect, useRef, useState } from "react";
import {NumberTouchPrompt} from "./NumberTouchPrompt";
import { Leaf, Flower2, Footprints } from "lucide-react";
import { patternDraft, patternQuestions, patternCore, patternBonus } from "../../../base44/shared/polaNomborDraft.mjs";

const button="min-h-12 rounded-xl border-2 border-transparent bg-emerald-900 px-4 py-2 font-bold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900";
const slot="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border-2 px-2 text-xl font-black tabular-nums";
const getQuestion=id=>patternQuestions.find(q=>q.id===id);
const audioQuestionIds=[...patternQuestions.filter(q=>q.id.startsWith("guided-")),...patternCore,...patternBonus].map(q=>q.id);
const missionQuestion=getQuestion("guided-step");
function Signs({values, continuous=false}){
  return <ol className={continuous?"mx-auto grid w-full max-w-md grid-cols-5 gap-1 sm:gap-2":"flex flex-wrap justify-center gap-2"} aria-label="Papan tanda nombor">{values.map((v,i)=>
    <li key={i} aria-label={v===null?"Ruang kosong":String(v)} className={(continuous?"flex min-h-11 min-w-0 items-center justify-center rounded-lg border-2 text-lg font-black tabular-nums":slot)+" "+(v===null?"border-dashed border-emerald-700 bg-white text-emerald-950":"border-amber-500 bg-amber-100 text-amber-950")}>{v??"?"}</li>
  )}</ol>;
}
function RepeatDiagram({example}){
  return <ol aria-label="Dua kumpulan yang sama" className="mx-auto grid w-full max-w-lg grid-cols-2 gap-2 sm:gap-4">
    {Array.from({length:example.copies},(_,i)=><li key={i} className="min-w-0 space-y-2 rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-2 text-center sm:p-4">
      <p className="text-sm font-extrabold text-emerald-950">Kumpulan {i+1}</p>
      {example.group.map(item=>{
        const Icon=item.icon==="leaf"?Leaf:Flower2;
        return <div key={item.icon} className="rounded-lg border border-emerald-100 bg-white px-1 py-2">
          <div aria-hidden="true" className={"flex justify-center gap-1 "+(item.icon==="leaf"?"text-emerald-800":"text-fuchsia-800")}>
            {Array.from({length:item.count},(_,j)=><Icon key={j} aria-hidden="true" className="size-5 shrink-0 sm:size-6"/>)}
          </div>
          <span className="mt-1 block text-sm font-bold">{item.count} {item.noun}</span>
        </div>;
      })}
    </li>)}
  </ol>;
}
function NumberGrid({values}){
  const highlighted=new Set(values);
  return <details className="max-w-sm rounded-xl border border-sky-300 bg-white p-2">
    <summary className="cursor-pointer rounded-md px-2 py-2 text-sm font-bold text-sky-950">Lihat pada petak 100</summary>
    <p className="px-1 py-2 text-sm">Cari nombor yang berbingkai tebal.</p>
    <div className="grid grid-cols-10 gap-px" role="group" aria-label={"Petak 100. Nombor berbingkai: "+values.join(", ")}>
      {Array.from({length:100},(_,i)=><span key={i} aria-hidden="true" className={"flex aspect-square items-center justify-center rounded-sm text-[0.7rem] tabular-nums sm:text-xs "+(highlighted.has(i+1)?"border-2 border-sky-800 bg-sky-100 font-black text-sky-950":"border border-slate-200 bg-white text-slate-700")}>{i+1}</span>)}
    </div>
  </details>;
}
function Task({q,next,label,onCorrect,touchFirst=false}){
  const [answer,setAnswer]=useState(null);
  const correct=answer===q.answer;
  const [target,setTarget]=useState(false);
  const mayAnswer=!touchFirst||target||!q.shown.includes(null);
  const voice=useReviewAnswerAudio();
  const spoken=useReviewedChoices("pattern",mayAnswer&&answer===null?reviewQuestionSlot(audioQuestionIds.indexOf(q.id),"ask"):null,q.prompt,q.options);
  return <section className="space-y-3">
    {mayAnswer?<ReviewNarration slot={reviewQuestionSlot(audioQuestionIds.indexOf(q.id),correct?"correct":answer!==null?"retry":"ask")} waiting={voice.waiting} onClock={spoken.onClock}/>:<NumberTouchPrompt name="blank"/>}
    {mayAnswer&&<p className="text-lg font-bold">{q.prompt}</p>}
    {!mayAnswer?<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Papan tanda pola">{q.shown.map((part,i)=>part==null?<button key={i} type="button" className={slot+" border-teal-700 bg-white"} aria-label="Papan kosong" onClick={()=>setTarget(true)}>?</button>:<span key={i} className={slot+" border-teal-100 bg-teal-50"}>{part}</span>)}</div>:<Signs values={correct?q.terms:q.shown} continuous={q.id==="guided-step"}/>}
    <div className="sq-choice-row" role="group" aria-label="Pilihan jawapan">{q.options.map((v,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} type="button" key={v} onClick={()=>{if(correct)return;setAnswer(v);if(v===q.answer)voice.reward(onCorrect);}} disabled={correct||!mayAnswer} className={button}>{v}</button>)}</div>
    {answer!==null&&<p role="status" className="rounded-xl bg-emerald-50 p-3">{correct?"Betul! "+q.explanation:q.hint}</p>}
    {correct&&<button type="button" className={button} onClick={()=>next(answer)}>{label}</button>}
  </section>;
}
function Flash({q,next,label}){
  const [shown,setShown]=useState(false);
  if(q.rule.step) return <RecallCard title="Cari pola">
    <ReviewNarration slot={q.id+(shown?"-belakang":"-hadapan")}/>
    <p className="text-lg font-bold">Naik atau turun berapa langkah?</p>
    <PatternNumberLine values={q.terms} showSteps={shown}/>
    {shown&&<p role="status" className="rounded-xl bg-emerald-50 p-3 font-semibold">{q.explanation}</p>}
    <div className="flex flex-wrap justify-center gap-2">
      <button type="button" aria-expanded={shown} onClick={()=>setShown(v=>!v)} className={button}>{shown?"Lihat soalan semula":"Lihat jawapan"}</button>
      {shown&&<button type="button" onClick={next} className={button}>{label}</button>}
    </div>
  </RecallCard>;
  return <RecallCard title="Cari pola">
    <ReviewNarration slot={q.id+(shown?"-belakang":"-hadapan")}/>
    <button type="button" onClick={()=>setShown(v=>!v)} aria-pressed={shown} className="block min-h-32 w-full rounded-xl border-2 border-emerald-700 bg-white p-4 text-left text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
      <span className="block font-bold">{shown?q.explanation:q.prompt}</span>
      {!shown&&<span className="my-3 block font-black text-emerald-950">{q.shown.join(" · ")}</span>}
      <span className="mt-3 block text-sm text-emerald-900">{shown?"Ketik kad untuk lihat soalan semula.":"Fikir dahulu. Ketik kad untuk lihat jawapan."}</span>
    </button>
    {shown&&<button type="button" onClick={next} className={button}>{label}</button>}
  </RecallCard>;
}
function StoryIllustration({highlightBlank=false}){
  return <div className="relative overflow-hidden rounded-2xl bg-emerald-50">
    <img src="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/69d9dee715b8aa7e664e9122ad6dbef7_pembukaan-pola-batas.webp" alt={patternDraft.art.alt} width={1200} height={800}
      className="block h-auto w-full" decoding="async"/>
    {highlightBlank&&<span aria-hidden="true" className="pointer-events-none absolute rounded-md ring-2 ring-white outline outline-2 outline-offset-2 outline-emerald-800" style={{left:"63.6%",top:"61.6%",width:"10.8%",height:"9.1%"}}/>}
  </div>;
}
export default function PolaNomborDraftPreview({onMap}){
  const progress=useReviewNumberProgress();
  const [stage,setStage]=useState(-1);
  const [index,setIndex]=useState(0);
  const [bonus,setBonus]=useState(false);
  const [missionSolved,setMissionSolved]=useState(false);
  const successHeading=useRef(null);
  const atMissionEnd=stage===6&&!bonus&&index===patternCore.length;
  const celebration=useDraftPracticeCelebration(atMissionEnd?"finish-garden-label":stage===6&&index<5?bonus+":"+index:null);
  useEffect(()=>{
    if(atMissionEnd&&missionSolved)successHeading.current?.focus();
  },[atMissionEnd,missionSolved]);
  const lesson=patternDraft.steps[stage];
  const go=()=>{setIndex(0);setStage(s=>s+1);};
  const advance=(count)=>index+1<count?setIndex(i=>i+1):go();
  const bank=bonus?patternBonus:patternCore;
  const q=bank[index];
  const phase=stage<0?0:[0,1,1,1,2,3,4,4][stage];
  return <article className="sq-lesson-frame overflow-hidden rounded-3xl border border-emerald-200 bg-white text-slate-900" aria-label="Pratonton Pola Nombor: Misi Label Batas Kebun">
    <header className="bg-emerald-950 px-4 py-5 text-white sm:px-6">
      <p className="flex items-center gap-2 text-sm font-bold text-emerald-200"><Footprints aria-hidden="true" size={18}/> Pola Nombor · Kebun Suku Penyu</p>
      <h2 className="text-3xl font-black">{patternDraft.title}</h2>
    </header>
    <div className="space-y-4 p-4 sm:p-6"><SukuTrail stage={phase} furthest={phase} complete={missionSolved&&(atMissionEnd||bonus||stage===7)}/>
      <ReviewNarrationSwitch/><ReviewNarration slot={stage<0?"sapaan":stage===0?"misi":stage>=1&&stage<=3?"teroka-"+(stage-1):null}/>
      {stage<0&&<SukuWelcome action={<button type="button" className={button} onClick={go}>Mula pengembaraan</button>}>{patternDraft.greeting}</SukuWelcome>}
      {lesson&&!atMissionEnd&&<h3 className="text-xl font-black">{lesson.title}</h3>}
      {stage===0&&<>
        <MissionStoryFrame><StoryIllustration/></MissionStoryFrame>
        <div className="space-y-1"><p className="text-base leading-relaxed">{patternDraft.story}</p></div>
        <SukuMissionBrief actionLabel={lesson.action} onStart={go}>{patternDraft.mission}</SukuMissionBrief>
      </>}
      {stage>=1&&stage<=3&&<>
        {stage===1?<RepeatDiagram example={patternDraft.examples.repeat}/>:<PatternNumberLine values={lesson.visual}/>}
        <p>{lesson.text}</p>
        {stage===2&&<NumberGrid values={lesson.visual}/>}
        <button type="button" className={button} onClick={go}>{lesson.action}</button>
      </>}
      {stage===4&&<><Task touchFirst key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Lihat label batas":"Imbas kembali"}/></>}
      {stage===5&&<><p>Kad {index+1} daripada 2.</p><Flash key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Kad seterusnya":"Mula latihan pengukuhan"}/></>}
      {stage===6&&(q?<><p>{bonus?"Pilihan":"Teras"} · Soalan {index+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Task key={q.id} q={q} onCorrect={celebration.reward} next={answer=>progress.take((bonus?5:0)+index,answer,()=>bonus&&index===4?go():setIndex(i=>i+1))} label={index===4?(bonus?"Tamat misi":"Isi label terakhir"):"Soalan seterusnya"}/></>:
        atMissionEnd&&!missionSolved?<PatternMissionChoice renderNarration={(cue,onClock)=><ReviewNarration slot={cue} onClock={onClock}/>} solution={missionQuestion.answer} choices={[27,29,28]} onSolved={()=>progress.finish(()=>{if(!celebration.reward(()=>setMissionSolved(true)))setMissionSolved(true);})}>
          <MissionStoryFrame><StoryIllustration highlightBlank/></MissionStoryFrame>
        </PatternMissionChoice>:missionSolved&&<div ref={successHeading} tabIndex={-1} className="outline-none">
          <SukuMissionSuccess mission="pattern" onMap={onMap} onBonus={()=>{setBonus(true);setIndex(0);}}/>
        </div>)}
      {stage===7&&missionSolved&&<SukuMissionSuccess mission="pattern" onMap={onMap}/>}
    </div>
  </article>;
}