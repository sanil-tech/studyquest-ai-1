import React, { useEffect, useRef, useState } from "react";
import { markTwenty, TWENTY_MISSION_DISPLAY } from "../../../base44/shared/kenaliTwentyLearning.mjs";
import KenaliTwentyStory from "./KenaliTwentyStory";

const nextStyle="min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800";
const optStyle="min-h-12 rounded-xl border border-teal-700 bg-white px-4 py-2 text-lg font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const headings=["Cerita","Bilang bersama","Cuba sendiri","Padan Bersama","Kad imbas","Pengukuhan"];

function Trays({groups,picked=[],mark,labels=false,challenge=false,freeMark=false}) {
  return <div className="grid max-w-2xl gap-3 sm:grid-cols-2" aria-label="Dua bekas guli">
    {groups.map((count,g)=><section key={g} aria-label={g===0?"Bekas pertama":"Bekas kedua"} className="min-w-0 rounded-xl border-2 border-teal-200 bg-teal-50 p-2">
      <p className="mb-2 font-semibold">{g===0?(challenge?"Bekas pertama":"Kumpulan 10"):(challenge?"Bekas kedua":"Guli di bekas kedua")}</p>
      <div className="grid grid-cols-5 gap-1">
      {Array.from({length:10},(_,i)=>{
        const id=g*10+i, present=i<count, seen=picked.includes(id), current=!freeMark&&id===picked.length;
        const inner=<span className={"mx-auto flex aspect-square w-7 max-w-full items-center justify-center rounded-full border-2 text-xs font-bold "+(seen?"border-teal-800 bg-amber-200":present?"border-teal-800 bg-teal-300":"border-dashed border-slate-300 bg-white")}>{seen?(labels?id+1:"✓"):null}</span>;
        return present&&mark?<button key={id} className={"min-h-11 rounded-md "+(current?"ring-2 ring-teal-800":"")} type="button"
          aria-label={seen?"Guli sudah dikira":current?"Guli seterusnya":"Guli belum dikira"} aria-disabled={freeMark?seen:!current} onClick={()=>mark(id)}>{inner}</button>:
          <span key={id} className="grid min-h-11 place-items-center" aria-hidden={!present} role={present?"img":undefined} aria-label={present?"Sebiji guli":undefined}>{inner}</span>;
      })}
      </div>
    </section>)}
  </div>;
}
const quizInstructions={
  count:"Bilang guli dalam kedua-dua bekas. Ketik jumlahnya.",
  name:"Lihat angka ini. Ketik perkataan yang sepadan.",
  digit:"Baca perkataan ini. Ketik angka yang sepadan."
};

function FlashCard({model,picked,onMark,revealed,onReveal}) {
  const answerRef=useRef(null);
  useEffect(()=>{
    if(revealed) answerRef.current?.focus();
  },[revealed]);
  return <div className="max-w-2xl [perspective:1000px]">
    <div className={"relative grid rounded-xl border-2 border-teal-600 [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-500 "+(revealed?"[transform:rotateY(180deg)]":"")}>
      <div className="relative col-start-1 row-start-1 rounded-xl bg-white p-3 [backface-visibility:hidden]" aria-hidden={revealed}>
        {revealed?<Trays groups={model.groups} challenge/>:
          <Trays groups={model.groups} picked={picked} mark={onMark} challenge freeMark/>}
      </div>
      <div className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-xl bg-teal-50 p-4 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!revealed}>
        {revealed&&<>
          <p ref={answerRef} tabIndex={-1} className="text-xl font-bold text-teal-950"><strong className="text-3xl">{model.number}</strong> · {model.word}</p>
          <p>{model.number===20?"Setiap bekas ada 10 guli.":"Bekas pertama ada 10 guli. Bekas kedua ada "+model.groups[1]+" guli."} Semuanya ada {model.number} guli.</p>
        </>}
      </div>
    </div>
    <button type="button" className={optStyle+" mt-3"} aria-pressed={revealed} onClick={onReveal}>
      {revealed?"Lihat gambar semula":"Semak jumlah"}
    </button>
  </div>;
}

export default function KenaliTwentyJourney({lesson, preview=true}) {
  const get=t=>lesson.blocks.find(b=>b.block_type===t)?.content||{};
  const guide=get("CONCEPT_CPA").examples.filter(m=>m.number===13||m.number===20), practice=get("INTERACTIVE_PRACTICE").examples;
  const bank=get("KNOWLEDGE_CHECK").questions, flash=get("KEY_TAKEAWAY").models;
  const bridge=get("INTERACTIVE_PRACTICE").bridge;
  const [stage,S]=useState(-1), [index,I]=useState(0), [picked,P]=useState([]), [choice,C]=useState(null), [revealed,R]=useState(false), [finished,F]=useState(false);
  const go=(n,i=0)=>{S(n);I(i);P([]);C(null);R(false)};
  const current=stage===1?guide[index]:stage===2?practice[index]:stage===4?flash[index]:null;
  const q=bank[index];
  const name=m=><p className="text-xl font-bold text-teal-950"><strong className="text-3xl">{m.number}</strong> · {m.word}</p>;
  const button=(label,action)=><button type="button" className={nextStyle} onClick={action}>{label}</button>;
  return <section aria-label={preview?"Pratonton Kenali 11 hingga 20":"Kenali 11 hingga 20"} className="space-y-4 rounded-2xl border border-teal-100 bg-white p-4 text-slate-950 sm:p-6">
    <p className="text-sm font-bold uppercase text-teal-800">Kenali 11 hingga 20 · Suku Penyu</p>
    <h2 className="text-2xl font-extrabold">{stage<0?"Jom susun guli!":headings[stage]}</h2>
    {stage>=0&&<p className="text-sm font-semibold text-slate-600">Langkah {stage+1} / 6</p>}
    {stage<0&&<>{button("Mula pengembaraan",()=>go(0))}</>}
    {stage===0&&<>
      <KenaliTwentyStory/>
      <div className="max-w-3xl space-y-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
        <p className="font-bold text-teal-900">Misi Suku Penyu</p>
        <p className="text-lg">{TWENTY_MISSION_DISPLAY}</p>
      </div>
      {button("Bilang dengan Suku",()=>go(1))}
    </>}
    {(stage===1||stage===2)&&current&&<>
      <p className="text-lg">{stage===1?"Ketik guli dalam bingkai. Sebut nombor yang muncul.":"Ketik guli dalam bingkai, satu demi satu."}</p>
      {stage===1&&<p className="rounded-xl bg-amber-50 p-3 font-semibold">Bekas pertama ada 10 guli. Di bekas kedua, sambung bilang 11, 12 dan seterusnya. Jangan mula semula daripada 1.</p>}
      <Trays groups={current.groups} picked={picked} labels={stage===1} mark={i=>P(v=>markTwenty(v,i,current.number))}/>
      {picked.length===10&&<p role="status" className="font-bold">Sudah ada 10. Sekarang bilang guli di bekas kedua.</p>}
      {picked.length===current.number&&<>
        {stage===2&&!revealed?<><p>Sebut jumlahnya. Kemudian tekan Semak jumlah.</p>{button("Semak jumlah",()=>R(true))}</>:<>
          {name(current)}<p>{current.number===20?"Setiap bekas ada 10 guli. Semuanya 20 guli.":"Ada 10 guli dalam bekas pertama dan "+current.groups[1]+" guli lagi."}</p>
          {button("Seterusnya",()=>index+1<(stage===1?guide:practice).length?go(stage,index+1):go(stage+1))}
        </>}
      </>}
    </>}
    {stage===3&&bridge&&<>
      <h3 className="text-xl font-bold">{index===0?"Lihat contoh":"Giliran kamu"}</h3>
      {index===0?<><p>Lihat kedua-dua bekas. Ada {bridge.example.number} guli.</p>
        <Trays groups={bridge.example.groups} challenge/>
        <p>Ini angka <strong>{bridge.example.number}</strong>. Kita sebut <strong>{bridge.example.word}</strong>.</p>
        {button("Cuba satu padanan",()=>go(3,1))}</>:
        <><p>Baca perkataan ini. Ketik angka yang sepadan.</p><p className="text-2xl font-bold">{bridge.tryWord}</p>
          <div className="grid grid-cols-3 gap-2">{bridge.tryOptions.map(v=><button key={v} type="button" className={optStyle}
            disabled={choice===bridge.correct} onClick={()=>C(v)}>{v}</button>)}</div>
          {choice!==null&&<p role="status">{choice===bridge.correct?"Betul. "+bridge.correct+" disebut "+bridge.tryWord+".":"Cuba lagi. Baca nama nombor itu perlahan-lahan."}</p>}
          {choice===bridge.correct&&button("Buka kad imbas",()=>go(4))}
        </>}
    </>}
    {stage===4&&current&&<>
      <p>Kad {index+1} / {flash.length}</p>
      {!revealed&&<p className="text-lg">Ketik guli untuk menandanya. Bilang dalam kedua-dua bekas dan sebut jumlahnya.</p>}
      <FlashCard key={index} model={current} picked={picked}
        onMark={id=>P(v=>v.includes(id)?v:[...v,id])} revealed={revealed} onReveal={()=>R(v=>!v)}/>
      {revealed&&button(index+1<flash.length?"Kad seterusnya":"Mula pengukuhan",()=>index+1<flash.length?go(4,index+1):go(5))}
    </>}
    {stage===5&&(finished?<div role="status"><p>{get("MISSION_COMPLETE").text}</p><p>Cuba ingat: {get("LEARNING_OBJECTIVE").text}</p></div>:index===5&&!revealed?<><h3 className="text-lg font-bold">Lima latihan selesai!</h3>
      <p>Kamu boleh tamat di sini atau cuba lima soalan pilihan.</p>
      <div className="flex flex-wrap gap-2">{button("Cuba 5 soalan pilihan",()=>R(true))}{button("Tamat pengembaraan",()=>F(true))}</div></>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {1+index%5} / 5</p><h3 className="text-xl font-bold">{quizInstructions[q.skill]||q.stem}</h3>
      {q.cue&&<p className="text-3xl font-extrabold">{q.cue}</p>}
      {q.visual&&<Trays groups={q.visual} challenge/>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{q.options.map((v,i)=><button key={v} type="button" className={optStyle} disabled={choice===q.correct_index} onClick={()=>C(i)}>{v}</button>)}</div>
      {choice!==null&&<p role="status">{choice===q.correct_index?"Betul. "+q.explanation:"Cuba lagi. "+q.hint}</p>}
      {choice===q.correct_index&&button(index===9?"Tamat pengembaraan":"Seterusnya",()=>{if(index===9){F(true);return}I(index+1);C(null)})}
    </>)}
    {preview&&<p className="border-t border-teal-100 pt-3 text-sm text-slate-600">Pratonton draf sahaja. Tiada audio atau rekod kemajuan disimpan.</p>}
  </section>;
}
