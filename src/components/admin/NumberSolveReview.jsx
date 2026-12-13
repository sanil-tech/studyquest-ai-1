import React, { useContext, useEffect, useRef, useState } from "react";
import { SOLVE_DRAFT as d, solveNarration, twoDigitRows } from "../../../base44/shared/numberSolveDraft.mjs";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import { MissionPersonalGreeting } from "@/components/lesson/SukuMissionPersonal";
import { RecallReveal } from "@/components/lesson/RecallCard";
import ReviewNarration, { ReviewNarrationSwitch } from "@/components/lesson/ReviewNarration";
import { ReviewNarrationContext } from "@/lib/reviewNarrationContext";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { previewMissionAward } from "@/lib/missionClosingFlow.mjs";
import SukuTrail from "@/components/lesson/SukuTrail";
import mascot from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

const allNarration=solveNarration();
const panel="min-w-0 space-y-3 rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5";
const primary="min-h-12 max-w-full rounded-xl bg-emerald-900 px-4 py-2 font-extrabold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const option="min-h-12 min-w-0 rounded-xl border-2 border-teal-700 bg-white px-3 py-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default";
const row="flex flex-wrap justify-center gap-2 pt-1";
const frame="min-w-0 space-y-2 rounded-xl border border-emerald-200 bg-[#f7fbf3] p-2 sm:p-4";
const titles=["Bina nombor","Banding","Bundar","Pola","Teka nombor"];
const focusClass=(on)=>on?"border-amber-700 bg-amber-100 ring-2 ring-amber-300":"border-teal-200 bg-white";

export function VillageScene({filled=false}){
  return <MissionStoryFrame>
    <svg viewBox="0 0 600 170" role="img" aria-label="Pondok kayu di taman sekolah dengan papan pameran" className="block h-auto w-full">
      <rect width="600" height="170" fill="#e0f5ee"/>
      <path d="M0 114Q85 30 152 100Q243 35 326 122Q409 48 496 100Q547 60 600 108V170H0Z" fill="#8dc7a0"/>
      <path d="M0 133Q160 112 269 144T600 129V170H0Z" fill="#b9d88a"/>
      <path d="M165 72h270v76H165z" fill="#e6b87a" stroke="#805c3c" strokeWidth="5"/>
      <path d="M130 77L202 30h204l65 47z" fill="#d87650" stroke="#773f30" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M175 76v74m251-74v74m-251-7h250" fill="none" stroke="#805c3c" strokeWidth="7"/>
      <rect x="230" y="87" width="140" height="39" rx="7" fill="#fff7df" stroke="#805c3c" strokeWidth="3"/>
      <path d="M243 106h114" stroke="#b56d48" strokeWidth="3" strokeDasharray="6 6"/>
    </svg>
    <div className="-mt-6 relative flex items-center justify-center gap-2 px-2 pb-2">
      <img src={mascot} alt="Suku Penyu, pembimbing" width="48" height="48" className="size-12 rounded-full border-2 border-white object-cover"/>
      <strong className="rounded-xl border border-emerald-200 bg-white px-3 py-1">Pameran Koleksi</strong>
    </div>
    <ol aria-label={filled?"Kad pameran sudah diisi":"Kad pameran belum diisi"} className="grid grid-cols-2 gap-1 px-2 pb-2 min-[560px]:grid-cols-5">
      {d.labels.map(([name,value],i)=><li key={name} className="grid min-h-20 min-w-0 content-start gap-1 rounded-lg border border-emerald-200 bg-white p-1.5 text-center">
        <span className="text-xs font-extrabold text-emerald-900">{i+1}. {name}</span>
        <span className="flex min-h-10 items-center justify-center rounded border border-dashed border-emerald-400 bg-emerald-50 px-1 text-xs font-bold">{filled?value:<><span className="sr-only">Belum diisi</span><span aria-hidden="true">—</span></>}</span>
      </li>)}
    </ol>
  </MissionStoryFrame>;
}
function Visual({kind,visual:v,show=""}){
  if(kind==="digits"){
    const rows=twoDigitRows(v.digits);
    return <div className={frame}>
      <div className={row} aria-label="Kad digit">{v.digits.map(x=><span key={x} className="grid size-12 place-items-center rounded-xl border-2 border-teal-700 bg-white text-2xl font-black">{x}</span>)}</div>
      {show&&<table className="mx-auto w-full max-w-sm border-separate border-spacing-1 text-center tabular-nums">
        <caption className="font-bold">Jadual nombor yang dibina</caption><thead><tr><th scope="col">Digit puluh</th><th scope="col">Nombor</th></tr></thead>
        <tbody>{v.digits.map((x,i)=><tr key={x}><th scope="row" className={"rounded border p-2 "+focusClass(i===0&&show!=="row3")}>{x}</th>
          <td className={"rounded border p-2 "+focusClass(i===0&&show==="row1")}>{show==="row3"||show==="row1"&&i===0?rows[i].join(" · "):"—"}</td></tr>)}</tbody>
      </table>}
    </div>;
  }
  if(kind==="compare")return <div className={frame}>
    <figure aria-label="Rajah perbandingan bilangan guli">
      <div className="grid grid-cols-[3rem_1fr] items-center gap-1 text-center text-sm font-bold">
        <span>{v.more??"Aina"}</span><span className={"rounded border p-1 "+focusClass(show==="bar")}>{v.start}</span>
        <span>{v.less??"Adam"}</span><div className="grid grid-cols-5 gap-1"><span className="col-span-4 rounded border border-teal-300 bg-white p-1">{show==="back"?v.start-v.delta:"?"}</span><span className="rounded border border-amber-500 bg-amber-50 p-1" aria-label={v.delta+" guli beza"}>{v.delta}</span></div>
      </div>
      <figcaption className="mt-2 text-sm">Baris {v.less??"Adam"} lebih pendek sebanyak {v.delta} guli.</figcaption>
    </figure>
    {show==="back"&&<div aria-label="Undur pada garis nombor dari kanan ke kiri"><p className="text-center text-sm font-bold">← Undur {v.delta} langkah</p><ol className={row+" tabular-nums"}>{Array.from({length:v.delta+1},(_,i)=><li className={"rounded-lg border px-2 py-1 font-bold "+focusClass(i===0||i===v.delta)} key={i}>{v.start-v.delta+i}</li>)}</ol></div>}
  </div>;
  if(kind==="round")return <figure className={frame}>
    <figcaption className="text-center font-bold">Puluh terdekat</figcaption>
    <div className="relative mx-auto flex max-w-sm justify-between gap-1 rounded-xl border border-teal-300 bg-white p-2 text-lg font-bold"><span>{v.target}</span><span>{v.target+5}</span><span>{v.target+10}</span></div>
    {show==="tested"&&<div className={row}><p className="rounded-lg border border-amber-500 bg-amber-100 p-2">{v.target+1}, {v.target+2}, {v.target+3} dan {v.target+4} → {v.target}</p><p className="rounded-lg border border-teal-600 bg-white p-2">{v.target+5} → {v.target+10}</p></div>}
  </figure>;
  if(kind==="pattern")return <figure className={frame}>
    <figcaption className="text-center font-bold">Kumpulan manik</figcaption>
    <ol className="flex flex-wrap justify-center gap-1">{v.pattern.map((n,i)=><li key={i} className={"grid min-h-11 min-w-11 place-items-center rounded-lg border px-1 "+focusClass(show==="unit"?i<2:show==="whole"&&i===v.pattern.length-1)} aria-label={n===null?"Ruang kosong":n+" manik"}>
      {n===null?<strong aria-hidden="true">?</strong>:<><span className="flex flex-wrap justify-center gap-0.5" aria-hidden="true">{Array.from({length:n},(_,j)=><span key={j} className="size-2.5 rounded-full bg-teal-800"/>)}</span><b aria-hidden="true">{n}</b></>}
    </li>)}</ol>
  </figure>;
  return <figure className={frame}><figcaption className="text-center font-bold">Jadual puluh dan sa</figcaption>
    <div className="mx-auto grid max-w-sm grid-cols-2 gap-2 text-center">
      {[["Puluh",show?Math.floor(v.tensValue/10):v.tensHint??v.tensValue,"tens"],["Sa",show==="ones"?v.ones:show==="tens"?"?":v.onesHint??v.ones,"ones"]].map(([name,value,key])=><div key={key} className={"min-w-0 rounded-lg border p-2 "+focusClass(show===key)}><b>{name}</b><div className="break-words font-bold">{value}</div></div>)}
    </div>
  </figure>;
}

export default function NumberSolveReview({onMap}){
  const audio=useContext(ReviewNarrationContext);
  const [stage,setStage]=useState(0),[furthest,setFurthest]=useState(0);
  const [intro,setIntro]=useState(true),[i,setI]=useState(0),[j,setJ]=useState(0);
  const [reveal,setReveal]=useState(false),[response,setResponse]=useState(null);
  const [playing,setPlaying]=useState(null),[group,setGroup]=useState("core"),[end,setEnd]=useState("");
  const [read,setRead]=useState(false),[speaking,setSpeaking]=useState(false),[waiting,setWaiting]=useState(false);
  const ref=useRef(null);
  const model=d.demos[i], question=stage===2?d.practice[i]?.[j]:stage===4&&!end?d[group][i]:null;
  const result=response===null?null:response===question?.answer?"right":"retry";
  const celebration=useDraftPracticeCelebration(question?.key);
  const readSlot=playing===null?null:"pilihan-"+question?.key+"-"+playing;
  const defaultSlot=end?null:stage===0?(intro?"sapaan":"misi"):stage===1?"demo-"+i+"-"+j:
    stage===3?(reveal?"ingat-jawapan-":"ingat-")+i:question?(result==="right"?"jawapan-":result==="retry"?"petunjuk-":"soalan-")+question.key:null;
  const activeSlot=readSlot??(question&&read&&!result?null:defaultSlot);
  const url=(slot)=>audio?.urls?.["solve-"+slot];
  const profile="Draf semakan · Belum diterbitkan";
  const readAvailable=Boolean(audio?.enabled&&question?.choices.every((_,k)=>url("pilihan-"+question.key+"-"+k)));
  useEffect(()=>{ref.current?.focus();},[stage,i,j,intro,end]);
  function clear(){setReveal(false);setResponse(null);setPlaying(null);setRead(false);setSpeaking(false);setWaiting(false);}
  function go(next){clear();setI(0);setJ(0);setStage(next);setFurthest(f=>Math.max(f,next));setEnd("");}
  function choose(k){if(result==="right")return;setPlaying(null);setRead(true);setResponse(k);if(k===question.answer){setWaiting(true);if(!celebration.reward(()=>setWaiting(false)))setWaiting(false);}}
  function nextExample(){if(j+1<model.steps.length)setJ(j+1);else if(i<4){setI(i+1);setJ(0);}else go(2);}
  function nextQuestion(){
    if(result!=="right")return;
    clear();
    if(stage===2){ if(j+1<d.practice[i].length)setJ(j+1);else if(i<4){setI(i+1);setJ(0);}else go(3); }
    else if(i<4)setI(i+1);else setEnd(group);
  }
  function voiceEnded(){
    setSpeaking(false);
    if(playing!==null){if(playing<2)setPlaying(playing+1);else{setPlaying(null);setRead(true);}}
    else if(readAvailable&&!read&&!result&&question)setPlaying(0);
  }
  const nextLabel=stage===2?(i===4?"Pergi ke Ingat":j+1<d.practice[i].length?"Cuba langkah seterusnya":"Cuba kad seterusnya"):
    i===4?(group==="bonus"?"Selesai Bonus":"Selesai"):"Soalan seterusnya";
  const startBonus=()=>{setGroup("bonus");setI(0);setEnd("");clear();};
  return <section aria-label="Pratonton Selesaikan" className="sq-lesson-frame mx-auto max-w-3xl space-y-3 rounded-3xl border-2 border-teal-200 bg-emerald-50/40 p-3 text-teal-950 sm:p-5">
    <header className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold">{profile}</p><h2 className="text-2xl font-black">Nombor hingga 100: Selesaikan</h2></div><ReviewNarrationSwitch/></header>
    <SukuTrail stage={stage} furthest={furthest} complete={Boolean(end)} onGoTo={end||group==="bonus"?undefined:go}/>
    {activeSlot&&allNarration[activeSlot]&&<ReviewNarration key={activeSlot} slot={"solve-"+activeSlot} waiting={waiting} onPlayback={event=>{if(event)voiceEnded();else if(playing!==null)setSpeaking(true);}}/>}
    {!end&&<span ref={ref} tabIndex={-1} className="sr-only">Langkah pembelajaran semasa</span>}
    {stage===0&&(intro?<article className={panel}><img src={mascot} alt="Suku Penyu" width="96" height="96" className="mx-auto size-24 rounded-full object-cover"/><MissionPersonalGreeting invitation="Dah sedia untuk mulakan pengembaraan hari ini?"/><div className={row}><button type="button" className={primary} data-suku-required onClick={()=>setIntro(false)}>Lihat misi</button></div></article>:
      <article className={panel}><VillageScene/><h3 className="text-xl font-black">{d.title}</h3><p>{d.mission}</p><div className={row}><button type="button" className={primary} data-suku-required onClick={()=>go(1)}>Mulakan Pengembaraan</button></div></article>)}
    {stage===1&&<article className={panel}><p className="text-sm font-bold">Teroka · {i+1} / 5</p><h3 className="text-xl font-black">{model.title}</h3><p aria-live="polite">{model.steps[j].cue}</p><Visual kind={model.kind} visual={model.visual} show={model.steps[j].focus}/>
      <div className={row}><button type="button" className={primary} data-suku-required onClick={nextExample}>{j+1<model.steps.length?"Lihat langkah seterusnya":i===4?"Pergi ke Cuba":"Lihat contoh seterusnya"}</button></div></article>}
    {stage===3&&<RecallReveal title={"Kad "+(i+1)+" / 5: "+titles[i]} prompt={d.recall[i].prompt} answer={d.recall[i].answer} revealed={reveal} onReveal={()=>setReveal(x=>!x)} onNext={()=>{setReveal(false);if(i===4)go(4);else setI(i+1);}} nextLabel={i===4?"Pergi ke Pengukuhan":"Kad seterusnya"}>
      <Visual kind={d.recall[i].kind} visual={d.recall[i].visual}/></RecallReveal>}
    {question&&<article className={panel}>
      <PracticeSoundSwitch celebration={celebration}/>
      <p className="text-sm font-bold">{stage===2?"Cuba · Kad "+(i+1)+" / 5":(group==="bonus"?"Bonus":"Pengukuhan")+" · Soalan "+(i+1)+" / 5"}</p><h3 className="text-xl font-black">{question.prompt}</h3>
      {question.key==="ca1"?<div className={frame}><div className={row}><strong className="rounded-lg border border-teal-300 bg-white px-3 py-2">Puluh: 1</strong><strong className="rounded-lg border-2 border-amber-600 bg-amber-50 px-3 py-2">Sa: ?</strong></div></div>:<Visual kind={question.kind} visual={question.visual}/>}
      <div className="mx-auto grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Pilihan jawapan" data-suku-choice-group>
        {question.choices.map((label,k)=><button type="button" key={label} className={option+(playing===k&&speaking?" outline outline-2 outline-offset-2 outline-amber-700 ring-2 ring-amber-200":"")} aria-pressed={response===k} disabled={result==="right"} onClick={()=>choose(k)}>{question.kind==="pattern"&&<span aria-hidden="true" className="mb-1 flex justify-center gap-1">{Array.from({length:Number(label)},(_,m)=><span className="size-2.5 rounded-full bg-emerald-800" key={m}/>)}</span>}{label}</button>)}
      </div>
      {readAvailable&&!result&&<div className={row}><button type="button" className={option} onClick={()=>{setRead(false);setPlaying(0);}}>Dengar pilihan jawapan</button></div>}
      {result&&<p role="status" className={"rounded-xl border p-3 font-bold "+(result==="right"?"border-emerald-300 bg-emerald-50":"border-amber-300 bg-amber-50")}>{result==="right"?question.feedback:question.hint}</p>}
      {result==="right"&&<div className={row}><button type="button" className={primary} data-suku-required onClick={nextQuestion}>{nextLabel}</button></div>}
    </article>}
    {end==="core"&&<SukuMissionSuccess mission="solve" onMap={onMap} onBonus={startBonus} scene={<VillageScene filled/>} story={{speech:d.ending,ready:true,audioUrl:url("penutup")}} reward={previewMissionAward("solve")} previewReward/>}
    {end==="bonus"&&<article className={panel}><h3 className="text-xl font-black">Syabas! Bonus selesai.</h3><p>Ini pratonton. Tiada kemajuan atau ganjaran sebenar disimpan.</p><div className={row}><button type="button" className={primary} onClick={()=>setEnd("core")}>Kembali ke Misi Berjaya</button></div></article>}
  </section>;
}
