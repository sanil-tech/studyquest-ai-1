import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallCard } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import React, { useState } from "react";
import { Leaf, Flower2, Footprints } from "lucide-react";
import { patternDraft, patternQuestions, patternCore, patternBonus } from "../../../base44/shared/polaNomborDraft.mjs";

const button="min-h-12 rounded-xl border-2 border-transparent bg-emerald-900 px-4 py-2 font-bold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900";
const slot="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border-2 px-2 text-xl font-black tabular-nums";
const getQuestion=id=>patternQuestions.find(q=>q.id===id);
function Signs({values}){
  return <ol className="flex flex-wrap gap-2" aria-label="Papan tanda nombor">{values.map((v,i)=>
    <li key={i} aria-label={v===null?"Ruang kosong":String(v)} className={slot+" "+(v===null?"border-dashed border-emerald-700 bg-white text-emerald-950":"border-amber-500 bg-amber-100 text-amber-950")}>{v??"?"}</li>
  )}</ol>;
}
function RepeatDiagram({example}){
  return <ol aria-label="Kumpulan yang berulang" className="grid gap-2 sm:grid-cols-3">
    {Array.from({length:example.copies},(_,i)=><li key={i} className="rounded-xl border-2 border-emerald-600 bg-emerald-50 p-2">
      <p className="mb-2 text-sm font-bold text-emerald-950">Kumpulan {i+1}</p>
      <div className="grid grid-cols-2 gap-1">
        {example.group.map(item=>{
          const Icon=item.icon==="leaf"?Leaf:Flower2;
          return <div key={item.icon} className="rounded-lg bg-white px-1 py-2 text-center" aria-label={item.count+" "+item.noun}>
            <div className={"flex min-h-5 flex-wrap justify-center gap-0.5 "+(item.icon==="leaf"?"text-emerald-800":"text-fuchsia-800")}>
              {Array.from({length:item.count},(_,j)=><Icon key={j} aria-hidden="true" size={18}/>)}
            </div>
            <span className="mt-1 block text-sm font-bold" aria-hidden="true">{item.count} {item.noun}</span>
          </div>;
        })}
      </div>
    </li>)}
  </ol>;
}
function NumberGroup({example}){
  return <ol aria-label="Contoh kumpulan tiga nombor" className="flex flex-wrap gap-2">
    {Array.from({length:example.copies},(_,i)=><li key={i} className="rounded-lg border-2 border-violet-600 bg-violet-50 px-3 py-2 text-lg font-bold text-violet-950">
      {example.group.join("  ·  ")}
    </li>)}
  </ol>;
}
function StepDiagram({values,delta}){
  const step=Math.abs(delta);
  const label=delta>0?"Naik "+step:"Turun "+step;
  return <ol aria-label="Laluan nombor, baca dari kiri ke kanan" className="flex items-center justify-start gap-0.5 rounded-xl bg-sky-50 p-2 sm:gap-2 sm:p-3">
    {values.map((n,i)=><li key={n} className="flex items-center gap-0.5 sm:gap-2">
      {i>0&&<span aria-label={label} className="min-w-7 text-center text-xs font-bold text-sky-950">
        <span aria-hidden="true">{delta>0?"+":"−"}{step}</span><span aria-hidden="true" className="block text-base leading-4">→</span>
      </span>}
      <span className="rounded-lg border-2 border-sky-700 bg-white px-1.5 py-1 text-lg font-black tabular-nums text-sky-950 sm:px-3">{n}</span>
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
function Task({q,next,label,onCorrect}){
  const [answer,setAnswer]=useState(null);
  const correct=answer===q.answer;
  return <section className="space-y-3">
    <p className="text-lg font-bold">{q.prompt}</p><Signs values={correct?q.terms:q.shown}/>
    <div className="flex flex-wrap gap-2" aria-label="Pilihan jawapan">{q.options.map(v=><button type="button" key={v} onClick={()=>{if(correct)return;setAnswer(v);if(v===q.answer)onCorrect?.();}} disabled={correct} className={button}>{v}</button>)}</div>
    {answer!==null&&<p role="status" className="rounded-xl bg-emerald-50 p-3">{correct?"Betul! "+q.explanation:q.hint}</p>}
    {correct&&<button type="button" className={button} onClick={next}>{label}</button>}
  </section>;
}
function Flash({q,next,label}){
  const [shown,setShown]=useState(false);
  return <RecallCard title="Cari pola">
    <button type="button" onClick={()=>setShown(v=>!v)} aria-pressed={shown} className="block min-h-32 w-full rounded-xl border-2 border-emerald-700 bg-white p-4 text-left text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
      <span className="block font-bold">{shown?q.explanation:q.prompt}</span>
      {!shown&&<span className="my-3 block font-black text-emerald-950">{q.shown.join(" · ")}</span>}
      <span className="mt-3 block text-sm text-emerald-900">{shown?"Ketik kad untuk lihat soalan semula.":"Fikir dahulu. Ketik kad untuk lihat jawapan."}</span>
    </button>
    {shown&&<button type="button" onClick={next} className={button}>{label}</button>}
  </RecallCard>;
}
function StoryIllustration(){
  return <figure className="overflow-hidden rounded-2xl bg-emerald-50">
    <img src="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/9cb36e02db384ab4bf17a37b1e7533e4_pola-nombor-cerita-suku-papan-tanda.png" alt={patternDraft.art.alt} width={1536} height={1024}
      className="block h-auto w-full" decoding="async"/>
  </figure>;
}
export default function PolaNomborDraftPreview(){
  const [stage,setStage]=useState(0);
  const [index,setIndex]=useState(0);
  const [bonus,setBonus]=useState(false);
  const [run,setRun]=useState(0);
  const celebration=useDraftPracticeCelebration(stage===6&&index<5?run+":"+bonus+":"+index:null);
  const lesson=patternDraft.steps[stage];
  const go=()=>{setIndex(0);setStage(s=>s+1);};
  const advance=(count)=>index+1<count?setIndex(i=>i+1):go();
  const bank=bonus?patternBonus:patternCore;
  const q=bank[index];
  const phase=[0,1,1,1,2,3,4,4][stage];
  return <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-emerald-200 bg-white text-slate-900" aria-label="Pratonton Jejak Papan Tanda">
    <header className="bg-emerald-950 px-4 py-5 text-white sm:px-6">
      <p className="flex items-center gap-2 text-sm font-bold text-emerald-200"><Footprints aria-hidden="true" size={18}/> Kebun Suku Penyu · SP 1.9.1 dan 1.9.2</p>
      <h2 className="text-3xl font-black">{patternDraft.title}</h2>
    </header>
    <div className="space-y-4 p-4 sm:p-6"><SukuTrail stage={phase} furthest={phase} complete={stage===7}/>
      <h3 className="text-xl font-black">{lesson.title}</h3>
      {stage===0&&<>
        <MissionStoryFrame><StoryIllustration/></MissionStoryFrame>
        <div className="space-y-1"><p className="text-sm font-bold text-emerald-800">Cerita Suku</p><p className="text-base leading-relaxed">{patternDraft.story}</p></div>
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <p className="mb-1 text-sm font-bold">Misi kamu</p><p className="font-semibold leading-relaxed">{patternDraft.mission}</p>
        </div>
        <button type="button" className={button} onClick={go}>Mula pengembaraan</button>
      </>}
      {stage>=1&&stage<=3&&<>
        {stage===1?<RepeatDiagram example={patternDraft.examples.repeat}/>:<StepDiagram values={lesson.visual} delta={lesson.delta}/>}
        <p>{lesson.text}</p>
        {stage===1&&<><p className="font-bold">Boleh juga ulang tiga nombor. Sebut: 1, 3, 5. Ulang dari 1.</p><NumberGroup example={patternDraft.examples.repeatThree}/></>}
        {stage===2&&<NumberGrid values={lesson.visual}/>}
        <button type="button" className={button} onClick={go}>{lesson.action}</button>
      </>}
      {stage===4&&<><p>{lesson.text}</p><Task key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Baiki tanda seterusnya":"Imbas kembali"}/></>}
      {stage===5&&<><p>Kad {index+1} daripada 2.</p><Flash key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Kad seterusnya":"Mula latihan pengukuhan"}/></>}
      {stage===6&&(q?<><p>{bonus?"Pilihan":"Teras"} · Soalan {index+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Task key={q.id} q={q} onCorrect={celebration.reward} next={()=>bonus&&index===4?go():setIndex(i=>i+1)} label={index===4?(bonus?"Tamat misi":"Selesai soalan teras"):"Soalan seterusnya"}/></>:
        <div className="space-y-3"><p>Lima soalan teras selesai. Kamu boleh tamat atau cuba lima soalan pilihan.</p><div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>{setBonus(true);setIndex(0);}}>Cuba soalan pilihan</button><button type="button" className={button} onClick={go}>Tamat misi</button></div></div>)}
      {stage===7&&<><p>{lesson.text}</p><div className="rounded-xl bg-emerald-50 p-4"><p className="mb-1 font-bold">Cuba sebut</p>{patternDraft.reflection.map(text=><p key={text}>{text}</p>)}</div><button type="button" className={button} onClick={()=>{setStage(0);setIndex(0);setBonus(false);setRun(v=>v+1);}}>Ulang pratonton</button></>}
    </div>
  </article>;
}