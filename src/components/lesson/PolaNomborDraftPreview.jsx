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
function Task({q,next,label}){
  const [answer,setAnswer]=useState(null);
  const correct=answer===q.answer;
  return <section className="space-y-3">
    <p className="text-lg font-bold">{q.prompt}</p><Signs values={correct?q.terms:q.shown}/>
    <div className="flex flex-wrap gap-2" aria-label="Pilihan jawapan">{q.options.map(v=><button type="button" key={v} onClick={()=>setAnswer(v)} disabled={correct} className={button}>{v}</button>)}</div>
    {answer!==null&&<p role="status" className="rounded-xl bg-emerald-50 p-3">{correct?"Betul! "+q.explanation:q.hint}</p>}
    {correct&&<button type="button" className={button} onClick={next}>{label}</button>}
  </section>;
}
function Flash({q,next,label}){
  const [shown,setShown]=useState(false);
  return <section className="space-y-3">
    <button type="button" onClick={()=>setShown(v=>!v)} aria-pressed={shown} className="block min-h-32 w-full rounded-xl border-2 border-emerald-700 bg-white p-4 text-left text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
      <span className="block font-bold">{shown?q.explanation:q.prompt}</span>
      {!shown&&<span className="my-3 block font-black text-emerald-950">{q.shown.join(" · ")}</span>}
      <span className="mt-3 block text-sm text-emerald-900">{shown?"Ketik kad untuk lihat soalan semula.":"Fikir dahulu. Ketik kad untuk lihat jawapan."}</span>
    </button>
    {shown&&<button type="button" onClick={next} className={button}>{label}</button>}
  </section>;
}
function StoryMap(){
  return <figure className="rounded-2xl bg-emerald-50 p-4 text-emerald-950">
    <svg viewBox="0 0 480 176" role="img" aria-label="Peta ringkas dari dua batas kebun ke pondok benih" className="block h-auto max-h-44 w-full rounded-xl">
      <rect width="480" height="176" fill="#D1FAE5"/>
      <path d="M12 158 C135 147 134 115 257 105 M467 154 C356 161 350 128 257 105 L257 54" fill="none" stroke="#FEF3C7" strokeWidth="25" strokeLinecap="round"/>
      <path d="M210 58 l46 -34 45 34 Z" fill="#92400E"/><rect x="220" y="58" width="72" height="39" rx="2" fill="#FBBF24"/><rect x="248" y="71" width="18" height="26" fill="#78350F"/>
      <g fill="#047857"><ellipse cx="68" cy="62" rx="53" ry="31"/><ellipse cx="411" cy="57" rx="53" ry="31"/></g>
    </svg>
    <figcaption className="mt-2 text-sm">Peta lakaran laluan kebun. Ilustrasi Suku belum dipasang.</figcaption>
  </figure>;
}
export default function PolaNomborDraftPreview(){
  const [stage,setStage]=useState(0);
  const [index,setIndex]=useState(0);
  const [bonus,setBonus]=useState(false);
  const lesson=patternDraft.steps[stage];
  const go=()=>{setIndex(0);setStage(s=>s+1);};
  const advance=(count)=>index+1<count?setIndex(i=>i+1):go();
  const bank=bonus?patternBonus:patternCore;
  const q=bank[index];
  return <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-emerald-200 bg-white text-slate-900" aria-label="Pratonton Jejak Papan Tanda">
    <header className="bg-emerald-950 px-4 py-5 text-white sm:px-6">
      <p className="flex items-center gap-2 text-sm font-bold text-emerald-200"><Footprints aria-hidden="true" size={18}/> Kebun Suku Penyu · SP 1.9.1 dan 1.9.2</p>
      <h2 className="text-3xl font-black">{patternDraft.title}</h2>
      <p className="mt-2 text-sm text-emerald-100">Langkah {stage+1} daripada {patternDraft.steps.length}</p>
    </header>
    <div className="space-y-4 p-4 sm:p-6">
      <h3 className="text-xl font-black">{lesson.title}</h3>
      {stage===0&&<><StoryMap/><p>{patternDraft.story}</p><button type="button" className={button} onClick={go}>{lesson.action}</button></>}
      {stage>=1&&stage<=3&&<>
        {stage===1&&<ol className="flex flex-wrap gap-2" aria-label="Daun, bunga, daun, bunga, daun, bunga">{lesson.visual.map((v,i)=><li className={slot+" border-emerald-200 text-emerald-950"} key={i}>{v===4?<Leaf aria-hidden="true" size={24}/>:<Flower2 aria-hidden="true" size={24}/>}</li>)}</ol>}
        <Signs values={lesson.visual}/><p>{lesson.text}</p><button type="button" className={button} onClick={go}>{lesson.action}</button>
      </>}
      {stage===4&&<><p>{lesson.text}</p><Task key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Baiki tanda seterusnya":"Imbas kembali"}/></>}
      {stage===5&&<><p>Kad {index+1} daripada 2.</p><Flash key={index} q={getQuestion(lesson.questionIds[index])} next={()=>advance(2)} label={index===0?"Kad seterusnya":"Mula latihan pengukuhan"}/></>}
      {stage===6&&(q?<><p>{bonus?"Pilihan":"Teras"} · Soalan {index+1} daripada 5</p><Task key={q.id} q={q} next={()=>bonus&&index===4?go():setIndex(i=>i+1)} label={index===4?(bonus?"Tamat misi":"Selesai soalan teras"):"Soalan seterusnya"}/></>:
        <div className="space-y-3"><p>Lima soalan teras selesai. Kamu boleh tamat atau cuba lima soalan pilihan.</p><div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>{setBonus(true);setIndex(0);}}>Cuba soalan pilihan</button><button type="button" className={button} onClick={go}>Tamat misi</button></div></div>)}
      {stage===7&&<><p>{lesson.text}</p><div className="rounded-xl bg-emerald-50 p-4"><p className="mb-1 font-bold">Cuba sebut</p>{patternDraft.reflection.map(text=><p key={text}>{text}</p>)}</div><button type="button" className={button} onClick={()=>{setStage(0);setIndex(0);setBonus(false);}}>Ulang pratonton</button></>}
    </div>
  </article>;
}
