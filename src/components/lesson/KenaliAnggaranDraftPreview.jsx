import { useState } from "react";
import { ANGGARAN_FLASH, ANGGARAN_OBJECTIVE, ANGGARAN_PRACTICE, ANGGARAN_QUESTIONS, ANGGARAN_STEPS, ANGGARAN_STORY, reviewAnggaranPractice } from "../../../base44/shared/kenaliAnggaranLearning.mjs";

const panel="space-y-3 rounded-2xl border border-teal-200 bg-white p-4";
const primary="min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2";
const secondary="min-h-12 rounded-xl border border-teal-700 bg-white px-4 py-2 font-bold text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2";
function Tray({count,label,color="#B45309",clue,object}) {
  return <figure className="m-0 min-w-0 rounded-xl border-2 border-teal-200 bg-teal-50 p-2">
    <figcaption className="text-sm font-bold text-teal-950">{label}</figcaption>
    <svg viewBox="0 0 225 76" className="w-full" role="img" aria-label={clue}>
      <rect x="2" y="2" width="221" height="72" rx="10" fill="#fffbeb" stroke="#92400e" strokeWidth="2"/>
      {Array.from({length:count},(_,i)=>{
        const x=13+(i%10)*22, y=15+Math.floor(i/10)*23;
        if(object==="blok")return <rect key={i} x={x-7} y={y-7} width="14" height="14" rx="1.5" fill={color} stroke="#431407"/>;
        if(object==="pemadam")return <rect key={i} x={x-8} y={y-5} width="16" height="10" rx="3" fill={color} stroke="#431407"/>;
        return <g key={i}><circle cx={x} cy={y} r="7" fill={color} stroke="#431407"/>
          <circle cx={object==="guli"?x-2:x} cy={object==="guli"?y-2:y} r={object==="guli"?2:4.5} fill="none" stroke="white" opacity=".85"/></g>;
      })}
    </svg>
  </figure>;
}
function Trays({anchors,actual,object}) {
  const [left,right]=anchors;
  const relative=actual>left?(right&&actual<right?"Lebih banyak daripada rujukan kiri dan kurang daripada rujukan kanan.":"Kelihatan lebih banyak daripada rujukan."):"Kelihatan kurang daripada rujukan.";
  const description=anchors.length===1&&Math.abs(actual-left)<=1?"Kelihatan hampir sama banyak dengan rujukan.":relative;
  return <div className={right?"grid gap-2 sm:grid-cols-3":"grid grid-cols-2 gap-2"}>
    <Tray object={object} count={left} label={"Rujukan: "+left} color="#B91C1C" clue={left+" "+object+" sebagai rujukan."}/>
    <Tray object={object} count={actual} label="Kumpulan misi" clue={description}/>
    {right&&<Tray object={object} count={right} label={"Rujukan: "+right} color="#1D4ED8" clue={right+" "+object+" sebagai rujukan."}/>}
  </div>;
}

export default function KenaliAnggaranDraftPreview(){
  const [stage,S]=useState(0),[step,D]=useState(0),[raw,V]=useState(""),[mark,M]=useState(null),[revealed,R]=useState(false);
  const [card,C]=useState(0),[index,I]=useState(0),[choice,B]=useState(null),[optional,O]=useState(false);
  const q=ANGGARAN_QUESTIONS[index];
  const correct=choice===q.correct;
  const check=(event)=>{event.preventDefault();M(reviewAnggaranPractice(raw))};
  function moveQuestion(){
    if(index===4||index===9){S(index===4?6:7);return}
    B(null);I(index+1);
  }
  return <main className="mx-auto max-w-3xl space-y-4 p-4 text-slate-950">
    <a href="/admin/content-studio" className="font-bold underline">Kembali ke Studio Kandungan</a>
    <header className={panel}>
      <p className="text-sm font-bold text-teal-800">Matematik Tahun 1 · SP 1.7.1 · Draf QA sahaja</p>
      <h1 className="text-2xl font-extrabold">Kenali Anggaran</h1>
      <p>Rajah menggunakan jumlah tepat. Ilustrasi buku cerita dan audio belum disediakan. Tiada rekod murid atau penerbitan.</p>
    </header>
    {stage===0&&<section className={panel}><h2 className="text-xl font-bold">Suku Penyu mengajak kamu ke meja kraf.</h2><button type="button" className={primary} onClick={()=>S(1)}>Mula pengembaraan</button></section>}
    {stage===1&&<section className={panel}><h2 className="text-xl font-bold">{ANGGARAN_STORY.title}</h2><p>{ANGGARAN_STORY.mission}</p>
      <Trays anchors={ANGGARAN_STORY.anchorCounts} actual={ANGGARAN_STORY.target} object={ANGGARAN_STORY.object}/>
      <button type="button" className={primary} onClick={()=>S(2)}>Lihat cara Suku menganggar</button></section>}
    {stage===2&&<section className={panel}><p>Langkah {step+1} / {ANGGARAN_STEPS.length}</p><h2 className="text-xl font-bold">{ANGGARAN_STEPS[step].title}</h2>
      <Trays anchors={ANGGARAN_STORY.anchorCounts} actual={ANGGARAN_STORY.target} object={ANGGARAN_STORY.object}/>
      <p role="status">{ANGGARAN_STEPS[step].text}</p>
      {step===3&&<div className="space-y-1 text-sm">
        <p>Anggaran dibuat sebelum kita tahu bilangan tepat. Kita bandingkan dengan rujukan, bukan membundarkan nombor yang diberi.</p>
        <p>Jika ada penutup yang sama saiz di rumah, asingkan satu kumpulan rujukan. Anggarkan kumpulan lain sebelum membilangnya.</p>
      </div>}
      <button type="button" className={primary} onClick={()=>step===3?S(3):D(step+1)}>{["Bandingkan kumpulan","Sebut anggaran","Semak dengan membilang","Cuba sendiri"][step]}</button></section>}
    {stage===3&&<section className={panel}><h2 className="text-xl font-bold">Cuba sendiri</h2><p>{ANGGARAN_PRACTICE.stem}</p>
      <Trays anchors={ANGGARAN_PRACTICE.anchors} actual={ANGGARAN_PRACTICE.actual} object={ANGGARAN_PRACTICE.object}/>
      <form className="flex flex-wrap items-end gap-2" onSubmit={check}><label className="grid gap-1 font-bold">Lebih kurang berapa?
        <input inputMode="numeric" value={raw} onChange={e=>{V(e.target.value);M(null);R(false)}} className="min-h-12 rounded-lg border-2 border-teal-700 p-2"/></label>
        <button className={secondary} type="submit">Semak anggaran</button></form>
      {mark&&<p role="status">{{invalid:"Tulis satu nombor bulat.",retry:"Cuba lagi. Pilih nombor yang lebih daripada 10 dan kurang daripada 20.",discuss:"Kamu gunakan rujukan. Cuba sebut sebabnya. Lihat sama ada kumpulan misi lebih dekat dengan satu dulang.",reasonable:"Anggaran ini munasabah. Cuba sebut sebabnya."}[mark]}</p>}
      {(mark==="reasonable"||mark==="discuss")&&<button type="button" className={secondary} onClick={()=>R(true)}>Bandingkan dengan kiraan</button>}
      {revealed&&<><p role="status">{ANGGARAN_PRACTICE.reveal}</p><button type="button" className={primary} onClick={()=>{R(false);S(4)}}>Buka kad imbas</button></>}</section>}
    {stage===4&&<section className={panel}><h2 className="text-xl font-bold">Kad imbas {card+1} / 3</h2><p>{ANGGARAN_FLASH[card].front}</p>
      <button className={secondary} type="button" onClick={()=>R(v=>!v)} aria-expanded={revealed}>{revealed?"Sembunyikan jawapan":"Semak jawapan"}</button>
      {revealed&&<><p role="status">{ANGGARAN_FLASH[card].back}</p><button className={primary} type="button" onClick={()=>{R(false);card===2?S(5):C(card+1)}}>{card===2?"Mula pengukuhan":"Kad seterusnya"}</button></>}</section>}
    {stage===5&&<section className={panel}><p>{optional?"Soalan pilihan":"Latihan pengukuhan"} {index%5+1} / 5</p><h2 className="text-xl font-bold">{q.stem}</h2>
      {q.visual&&<Trays {...q.visual}/>}
      <div className="grid gap-2">{q.choices.map((o,i)=><button className={secondary} key={o} type="button" aria-pressed={choice===i} disabled={correct} onClick={()=>B(i)}>{o}</button>)}</div>
      {choice!==null&&<p role="status">{correct?q.feedback:q.hint}</p>}
      {correct&&<button type="button" className={primary} onClick={moveQuestion}>Teruskan</button>}</section>}
    {stage===6&&<section className={panel}><h2 className="text-xl font-bold">Lima soalan selesai</h2><button type="button" className={secondary} onClick={()=>{O(true);I(5);B(null);S(5)}}>Cuba 5 soalan pilihan</button>{" "}<button type="button" className={primary} onClick={()=>S(7)}>Tamat pengembaraan</button></section>}
    {stage===7&&<section className={panel}><h2 className="text-xl font-bold">Refleksi Suku Penyu</h2><p>{ANGGARAN_OBJECTIVE}</p><p>Sebut satu anggaran dan terangkan rujukan yang kamu gunakan.</p></section>}
  </main>;
}
