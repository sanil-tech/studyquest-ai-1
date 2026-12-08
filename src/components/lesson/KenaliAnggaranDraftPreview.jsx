import { useEffect, useRef, useState } from "react";
import storyArt from "@/assets/images/kenali-anggaran-kit-kraf.svg";
import { ANGGARAN_FLASH, ANGGARAN_OBJECTIVE, ANGGARAN_PRACTICE, ANGGARAN_QUESTIONS, ANGGARAN_STEPS, ANGGARAN_STORY, reviewAnggaranPractice } from "../../../base44/shared/kenaliAnggaranLearning.mjs";

const panel="space-y-4 rounded-2xl border border-[#C6DED0] bg-white p-4 shadow-sm sm:p-6";
const primary="min-h-12 w-full rounded-xl bg-[#0D5E4F] px-4 py-2 text-base font-bold text-white hover:bg-[#084C40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06493D] sm:w-auto";
const secondary="min-h-12 rounded-xl border-2 border-teal-800 bg-white px-4 py-2 text-base font-bold text-teal-950 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06493D] disabled:opacity-70";
const colors={red:["#A92631","#FFF2F2","#6C1A2C"],amber:["#A8600D","#FFF7DF","#713E07"],blue:["#225CA9","#EAF3FF","#183B79"]};
const phaseNames=["Misi","Lihat dan anggar","Cuba sendiri","Kad imbas","Pengukuhan","Refleksi"];
function Tray({count,role,caption,tone,clue,object,placement,highlight=false,reveal=false,rows=6}) {
  const [fill,bg,ink]=colors[tone];
  const height=16+rows*23;
  return <figure data-tray-role={role} className={"m-0 flex min-w-0 flex-col rounded-xl border-2 p-2 "+placement+(highlight?" ring-2 ring-offset-2 ring-emerald-800":"")} style={{background:bg,borderColor:ink}}>
    <figcaption className="min-h-14 text-sm font-bold leading-tight sm:text-base" style={{color:ink}}>
      <span className="block">{role}</span><span className="block mt-1">{caption}</span>
    </figcaption>
    <svg viewBox={`0 0 128 ${height}`} className="mx-auto block w-full max-w-44" role="img" aria-label={clue}>
      <rect x="2" y="2" width="124" height={height-4} rx="11" fill="#fffaf0" stroke={ink} strokeWidth="2"/>
      <rect x="7" y="7" width="114" height={height-14} rx="8" fill={bg} stroke={ink} strokeOpacity=".3"/>
      {Array.from({length:count},(_,i)=>{
        const x=18+(i%5)*23, y=19+Math.floor(i/5)*23;
        return <g key={i} data-est-object={object} aria-hidden="true">
          {object==="blok"?<rect x={x-8} y={y-8} width="16" height="16" rx="2" fill={fill} stroke={ink}/>:object==="pemadam"?<rect x={x-8.5} y={y-5.8} width="17" height="11.6" rx="3" fill={fill} stroke={ink}/>:<>
            <circle cx={x} cy={y} r="8" fill={fill} stroke={ink}/>
            <circle cx={object==="guli"?x-2.5:x} cy={object==="guli"?y-2.5:y} r={object==="guli"?2:4.8} fill="none" stroke="white" opacity=".9"/>
          </>}
          {reveal&&<text x={x} y={y} dy=".35em" textAnchor="middle" paintOrder="stroke" stroke={ink} strokeWidth="2" fill="white" fontSize="7" fontWeight="bold">{i+1}</text>}
        </g>;
      })}
    </svg>
  </figure>;
}
function Trays({anchors,actual,object,phase="",reveal=false}) {
  const [left,right]=anchors;
  const relative=actual>left?(right&&actual<right?"Lebih banyak daripada rujukan A dan kurang daripada rujukan B.":"Kelihatan lebih banyak daripada rujukan A."):"Kelihatan kurang daripada rujukan A.";
  const description=!right&&Math.abs(actual-left)<=1?"Kelihatan hampir sama banyak dengan rujukan A.":relative;
  const rows=Math.max(2,Math.ceil(Math.max(actual,...anchors)/5));
  const countText=(n)=>n+" "+object;
  return <div role="group" aria-label={"Bandingkan kumpulan "+object+" sama saiz"} className="space-y-2">
    <p className="text-sm font-bold text-[#345346]">Objek: {object} sama saiz</p>
    <div className={right?"grid grid-cols-12 gap-2 sm:grid-cols-3 sm:gap-3":"grid grid-cols-2 gap-2 sm:gap-3"}>
      <Tray object={object} count={left} role="Rujukan A" caption={countText(left)} tone="red" clue={countText(left)+" sebagai rujukan."} rows={rows}
        highlight={phase==="lihat"} placement={right?"col-span-6 col-start-1 row-start-1 sm:col-span-1":""}/>
      {right&&<Tray object={object} count={right} role="Rujukan B" caption={countText(right)} tone="blue" clue={countText(right)+" sebagai rujukan."} rows={rows}
        highlight={phase==="lihat"} placement="col-span-6 col-start-7 row-start-1 sm:col-span-1 sm:col-start-3"/>}
      <Tray object={object} count={actual} role="Kumpulan misi" caption={reveal?countText(actual)+" tepat":"Belum dibilang"} tone="amber" rows={rows} reveal={reveal}
        clue={reveal?countText(actual)+" selepas dibilang.":description}
        highlight={phase==="banding"||phase==="anggar"} placement={right?"col-span-6 col-start-4 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1":""}/>
    </div>
  </div>;
}

export default function KenaliAnggaranDraftPreview(){
  const [stage,S]=useState(0),[step,D]=useState(0),[raw,V]=useState(""),[mark,M]=useState(null),[revealed,R]=useState(false);
  const [card,C]=useState(0),[index,I]=useState(0),[choice,B]=useState(null),[optional,O]=useState(false);
  const focus=useRef(null);
  const phase=stage<2?0:stage===2?1:stage===3?2:stage===4?3:stage<7?4:5;
  useEffect(()=>{if(stage>0)focus.current?.focus()},[stage,step,card,index]);
  const q=ANGGARAN_QUESTIONS[index];
  const correct=choice===q.correct;
  const check=(event)=>{event.preventDefault();M(reviewAnggaranPractice(raw))};
  function moveQuestion(){
    if(index===4||index===9){S(index===4?6:7);return}
    B(null);I(index+1);
  }
  return <main className="mx-auto max-w-4xl space-y-4 bg-[#F4F8F1] p-3 text-[#102F26] sm:p-6">
    <a href="/admin/content-studio" className="inline-block py-2 text-sm font-bold underline">Kembali ke Studio Kandungan</a>
    <header className={panel}>
      <p className="text-sm font-bold text-teal-800">Matematik Tahun 1 · SP 1.7.1 · Pratonton QA</p>
      <h1 className="text-3xl font-extrabold sm:text-4xl">Kenali Anggaran</h1>
      <progress className="block w-full accent-[#0D5E4F]" aria-label="Langkah pengembaraan" value={phase+1} max={phaseNames.length}/>
      <p ref={focus} tabIndex={-1} className="text-sm font-bold text-[#345346]">Langkah {phase+1} / {phaseNames.length} · {phaseNames[phase]}</p>
    </header>
    {stage===0&&<section className={panel} aria-labelledby="anggaran-mission">
      <img className="block h-auto w-full rounded-xl border border-[#AFBC9D]" src={storyArt} width="960" height="480"
        alt="Suku Penyu menunjuk kit kraf di atas meja. Aina dan Adam melihat sebuah balang bertutup."/>
      <p className="text-sm font-bold uppercase tracking-wide text-[#6C3919]">Cerita permulaan</p>
      <p className="max-w-prose text-lg leading-relaxed">{ANGGARAN_STORY.story}</p>
      <div className="space-y-2 rounded-xl border border-teal-200 bg-teal-50 p-3">
        <h2 id="anggaran-mission" className="text-xl font-extrabold">Misi Suku Penyu: {ANGGARAN_STORY.title}</h2>
        <p className="text-lg">{ANGGARAN_STORY.mission}</p>
      </div>
      <button type="button" className={primary} onClick={()=>S(2)}>Mula pengembaraan</button>
    </section>}
    {stage===2&&<section className={panel}><p className="text-sm font-bold text-teal-900">Panduan Suku · {step+1} / {ANGGARAN_STEPS.length}</p>
      <h2 className="text-2xl font-extrabold">{ANGGARAN_STEPS[step].title}</h2>
      <p role="status" className="rounded-xl border-l-4 border-teal-700 bg-teal-50 px-3 py-2 text-lg">{ANGGARAN_STEPS[step].text}</p>
      <Trays anchors={ANGGARAN_STORY.anchorCounts} actual={ANGGARAN_STORY.target} object={ANGGARAN_STORY.object}
        phase={ANGGARAN_STEPS[step].id} reveal={step===3}/>
      {step===3&&<div className="space-y-1 text-sm">
        <p>Anggaran dibuat sebelum kita tahu bilangan tepat. Kita bandingkan dengan rujukan, bukan membundarkan nombor yang diberi.</p>
        <p>Jika ada penutup yang sama saiz di rumah, asingkan satu kumpulan rujukan. Anggarkan kumpulan lain sebelum membilangnya.</p>
      </div>}
      <button type="button" className={primary} onClick={()=>step===3?S(3):D(step+1)}>{["Bandingkan kumpulan","Sebut anggaran","Semak dengan membilang","Cuba sendiri"][step]}</button></section>}
    {stage===3&&<section className={panel}><h2 className="text-xl font-bold">Cuba sendiri</h2><p>{ANGGARAN_PRACTICE.stem}</p>
      <Trays anchors={ANGGARAN_PRACTICE.anchors} actual={ANGGARAN_PRACTICE.actual} object={ANGGARAN_PRACTICE.object} reveal={revealed}/>
      <form className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" onSubmit={check}><label className="grid gap-1 font-bold">Lebih kurang berapa?
        <input inputMode="numeric" autoComplete="off" maxLength={2} value={raw} onChange={e=>{V(e.target.value);M(null);R(false)}} className="min-h-12 rounded-lg border-2 border-teal-700 p-2"/></label>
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
    <footer className="text-xs text-[#345346]">Draf ujian. Skrip Leda belum dirakam/dijana. Tiada rekod murid atau penerbitan.</footer>
  </main>;
}
