import React, { useEffect, useId, useRef, useState } from "react";
import { modelHundred, regroupNinetyNine, makeHundredQuestions } from "../../../base44/shared/kenaliHundred.mjs";
import storyImage from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import "./kenaliHundred.css";

const stages=["Cerita","Bilang bersama","Satu lagi jadi seratus","Cuba sendiri","Kad imbas","Pengukuhan"];
const main="min-h-11 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-offset-2";
const soft="min-h-11 rounded-xl border border-emerald-800 bg-white px-4 py-2 font-semibold text-emerald-950 focus-visible:outline focus-visible:outline-offset-2";
const list=n=>Array.from({length:n},(_,i)=>i);
function Dulang({counted=false}){
  return <span aria-hidden="true" className={counted?"kh-tray kh-counted":"kh-tray"}>{list(10).map(i=><i key={i}/>)}</span>;
}
function Board({trays,loose,interactive=false,trayCount=0,seedCount=0,onTray,onSeed,marks}){
  return <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
    <div><p className="mb-1 font-bold text-emerald-950">Dulang penuh</p><div className="kh-trays">
      {list(trays).map(i=>{
        if(!interactive)return <Dulang key={i}/>;
        const checked=marks?marks.has("tray"+i):i<trayCount;
        return <button key={i} type="button" className="kh-piece" aria-label={(marks?"Tanda dulang ":"Kira dulang ")+(i+1)} aria-pressed={checked} onClick={()=>onTray(i)}>
          <Dulang counted={checked}/>{checked?<span className="kh-checked" aria-hidden="true">✓</span>:!marks&&i===trayCount?<span className="kh-next" aria-hidden="true">→</span>:null}
        </button>;
      })}
    </div>{!interactive&&<span className="sr-only">{trays} dulang. Sepuluh benih setiap dulang.</span>}</div>
    <div className="border-t border-amber-200 pt-2"><p className="mb-1 font-bold text-emerald-950">Benih di luar dulang</p><div className="kh-seeds">
      {loose?list(loose).map(i=>{
        if(!interactive)return <span aria-hidden="true" key={i} className="kh-seed"><span/></span>;
        const checked=marks?marks.has("seed"+i):i<seedCount;
        return <button key={i} type="button" className={checked?"kh-seed kh-counted":"kh-seed"} aria-label={(marks?"Tanda benih ":"Kira benih di luar dulang ")+(i+1)} aria-pressed={checked} onClick={()=>onSeed(i)}>
          <span aria-hidden="true"/>{checked?<strong className="kh-checked" aria-hidden="true">✓</strong>:!marks&&trayCount===trays&&i===seedCount?<strong className="kh-next" aria-hidden="true">→</strong>:null}
        </button>;
      }):<p>Tiada.</p>}
    </div>{!interactive&&loose>0&&<span className="sr-only">{loose} benih di luar dulang.</span>}</div>
  </div>;
}
function OneTrayIntro({onNext}){
  return <div className="space-y-3">
    <p className="text-lg font-bold">Lihat satu dulang penuh.</p>
    <div className="kh-model rounded-2xl border border-amber-200 bg-amber-50 p-3" role="img" aria-label="Dua baris benih. Lima di atas dan lima di bawah. Sepuluh benih semuanya."><Dulang/></div>
    <p>Satu baris ada lima benih. Dua baris ada <strong>sepuluh benih</strong>.</p>
    <p>Jadi, setiap dulang penuh kita kira sebagai sepuluh.</p>
    <button className={main} onClick={onNext}>Bilang dulang</button>
  </div>;
}
function CountAlong({number,onNext}){
  const m=modelHundred(number);
  const [trays,T]=useState(0),[loose,L]=useState(0),[hint,H]=useState("");
  const total=trays*10+loose, all=trays===m.trays&&loose===m.loose;
  return <div className="space-y-3">
    <p>{trays<m.trays?"Ketik dulang yang bertanda anak panah. Bilang sepuluh-sepuluh.":!all?"Sekarang ketik benih yang bertanda anak panah. Bilang satu-satu.":"Bagus! Cuba sebut nombor ini."}</p>
    <Board {...m} interactive trayCount={trays} seedCount={loose} onTray={i=>{if(i===trays){T(i+1);H("");}else if(i>trays)H("Ketik dulu dulang yang bertanda anak panah.");}} onSeed={i=>{if(trays!==m.trays){H("Kira semua dulang penuh dahulu.");return;}if(i===loose){L(i+1);H("");}else if(i>loose)H("Ketik dulu benih yang bertanda anak panah.");}}/>
    <div className="rounded-xl bg-emerald-50 p-3" role="status">
      {total?<><strong className="text-2xl tabular-nums">{total}</strong><p className="font-bold">{total===10?"sepuluh":total===20?"dua puluh":total===30?"tiga puluh":modelHundred(total).word}</p></>:<p>Kiraan belum bermula.</p>}
      {hint&&<p>{hint}</p>}
    </div>
    {all&&<button className={main} onClick={onNext}>{number===24?"Cuba 36":"Lihat cara menjadi 100"}</button>}
  </div>;
}
function Regroup({onNext}){
  const [phase,P]=useState(0);
  const {before,after}=regroupNinetyNine();
  const diagram=phase===2?after:{trays:before.trays,loose:before.loose+(phase===1?1:0)};
  return <div className="space-y-3">
    <p>{["Ada sembilan dulang penuh dan sembilan benih di luar. Semuanya 99.","Satu benih tadi menjadikan jumlahnya 100. Sekarang masukkan 10 benih di luar ke dalam satu dulang kosong.","Kini ada sepuluh dulang penuh. Jumlah masih 100. Kita hanya pindahkan benih, bukan tambah lagi. Sebut: seratus."][phase]}</p>
    <Board {...diagram}/>
    <p role="status" className="rounded-xl bg-emerald-50 p-3 font-bold">{phase===0?"99 · sembilan puluh sembilan":phase===1?"100 · Sembilan dulang penuh dan 10 benih di luar.":"100 · seratus"}</p>
    <button className={main} onClick={phase===2?onNext:()=>P(phase+1)}>{["Tambah 1 benih","Isi satu dulang baharu","Cuba sendiri"][phase]}</button>
  </div>;
}
function PickNumber({q,onNext,nextLabel}){
  const [selected,S]=useState(null);
  const correct=selected===q.correctIndex;
  return <div className="space-y-3">
    <p className="font-semibold">{q.instruction}</p><Board {...q}/>
    <div className="kh-options">{q.options.map((o,i)=><button key={o} type="button" className={selected===i&&correct?main:soft} disabled={correct} onClick={()=>S(i)}>{o}</button>)}</div>
    <p role="status" className="min-h-6">{selected!==null&&(correct?"Betul! "+q.number+" ialah "+q.word+".":q.hint)}</p>
    {correct&&<button className={main} onClick={onNext}>{nextLabel}</button>}
  </div>;
}
function Flash({number,onNext,last}){
  const [flipped,F]=useState(false);
  const [marks,M]=useState(()=>new Set());
  const answerId=useId();
  const answerRef=useRef(null), revealRef=useRef(null), retrying=useRef(false);
  const m=modelHundred(number);
  useEffect(()=>{
    if(flipped)answerRef.current?.focus();
    else if(retrying.current){revealRef.current?.focus();retrying.current=false;}
  },[flipped]);
  const mark=(id)=>M(current=>{
    const next=new Set(current);
    if(next.has(id))next.delete(id);
    else next.add(id);
    return next;
  });
  return <div className="kh-flash space-y-3">
    <div className="space-y-1">
      <p className="font-bold">{flipped?"Bandingkan dengan nombor yang kamu sebut.":"Bilang dulang penuh, kemudian benih di luar. Sebut nombornya."}</p>
      <p className="text-sm text-slate-700">{flipped?"Kamu boleh cuba semula atau teruskan.":"Ketik dulang atau benih untuk menanda ✓ jika perlu."}</p>
    </div>
    <div className="kh-flip" data-flipped={flipped}>
      <div className="kh-flip-inner">
        <div className="kh-face" aria-hidden={flipped} inert={flipped?"":undefined}>
          <Board {...m} interactive marks={marks} onTray={i=>mark("tray"+i)} onSeed={i=>mark("seed"+i)}/>
        </div>
        <div id={answerId} className="kh-face kh-back rounded-2xl bg-emerald-800 p-4 text-center text-white" aria-hidden={!flipped}>
          {flipped&&<div ref={answerRef} tabIndex={-1} className="space-y-2">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-950">Jawapan</span>
            <strong className="block text-5xl tabular-nums">{m.number}</strong>
            <p className="text-xl font-bold">{m.word}</p>
          </div>}
        </div>
      </div>
    </div>
    <div className="kh-flash-actions">
      {flipped?<><button className={main} type="button" onClick={onNext}>{last?"Mula pengukuhan":"Kad seterusnya"}</button>
        <button className={soft} type="button" onClick={()=>{retrying.current=true;M(new Set());F(false);}}>Kira semula</button></>:
        <button ref={revealRef} className={main} type="button" aria-controls={answerId} onClick={()=>F(true)}>Lihat jawapan</button>}
    </div>
  </div>;
}
const independent={...modelHundred(42),instruction:"Bilang dulang penuh, kemudian bilang benih di luar. Pilih angka.",options:["24","40","42"],correctIndex:2,hint:"Kira empat dulang sepuluh-sepuluh. Kemudian kira benih di luar."};
const flash=[28,53,80,100];
export default function KenaliHundredJourney({plan}){
  const [step,S]=useState(-1),[index,I]=useState(0),[optional,O]=useState(false),[done,D]=useState(false);
  const h=useRef(null);
  const questions=makeHundredQuestions(plan);
  const go=(s,i=0)=>{S(s);I(i);};
  useEffect(()=>{if(step>=0)h.current?.focus();},[step,index,optional,done]);
  return <section aria-label="Pratonton Kenali 21 hingga 100" className="kh-shell min-w-0 overflow-hidden rounded-3xl border border-emerald-200 bg-[#fcfaf2] text-slate-950">
    <header className="space-y-2 bg-[#124a38] p-4 text-white">
      <p className="font-bold text-emerald-100">Kebun Suku Penyu · Kenali 21 hingga 100</p>
      <h2 tabIndex={-1} ref={h} className="text-2xl font-extrabold">{done?"Misi selesai!":step<0?"Bekalan Benih Suku Penyu":stages[step]}</h2>
      {step>=0&&<><p className="text-sm text-emerald-100">Langkah {step+1} daripada {stages.length}</p><div aria-hidden="true" className="grid grid-cols-6 gap-1">{stages.map((s,i)=><span key={s} className={i<=step?"h-1.5 rounded-full bg-amber-300":"h-1.5 rounded-full bg-emerald-700"}/>)}</div></>}
    </header>
    <div className="space-y-3 p-4">
      {step<0&&<button className={main} onClick={()=>go(0)}>Mula pengembaraan</button>}
      {step===0&&<div className="kh-story">
        <img src={storyImage} alt="Suku Penyu membawa beg benih ke kebun." className="w-full rounded-2xl" width="1080" height="720"/>
        <div className="space-y-3"><p className="text-lg font-bold">“Tolong Suku bilang bekalan ini. Berapa biji benih yang kita ada untuk kebun?”</p><button className={main} onClick={()=>go(1)}>Jom bilang</button></div>
      </div>}
      {step===1&&(index===0?<OneTrayIntro onNext={()=>go(1,1)}/>:<CountAlong key={index} number={index===1?24:36} onNext={()=>index===1?go(1,2):go(2)}/>)}
      {step===2&&<Regroup onNext={()=>go(3)}/>}
      {step===3&&<PickNumber q={independent} onNext={()=>go(4)} nextLabel="Buka kad imbas"/>}
      {step===4&&<><p>Kad {index+1} daripada {flash.length}</p><Flash key={index} number={flash[index]} last={index===flash.length-1} onNext={()=>index===flash.length-1?go(5):go(4,index+1)}/></>}
      {step===5&&(done?<div className="space-y-3"><p role="status">Syabas! Kita sudah tahu berapa banyak benih yang ada untuk kebun.</p><section className="rounded-xl bg-emerald-50 p-3" aria-label="Refleksi"><p className="text-sm font-bold text-emerald-950">Cuba sebut</p><p>Saya boleh membilang sepuluh-sepuluh, kemudian satu-satu.</p></section><p>Seterusnya, Suku perlukan label untuk bekalan benih.</p></div>:index===5&&!optional?
        <div className="space-y-3"><p>Syabas, lima latihan selesai! Kamu boleh tamat atau cuba lima soalan pilihan.</p><div className="flex flex-wrap gap-2"><button className={main} onClick={()=>O(true)}>Cuba 5 soalan pilihan</button><button className={soft} onClick={()=>D(true)}>Tamat pengembaraan</button></div></div>:
        <><p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} daripada 5</p><PickNumber key={index} q={questions[index]} onNext={()=>index===9?D(true):I(index+1)} nextLabel={index===9?"Tamat pengembaraan":index===4?"Selesai lima latihan":"Soalan seterusnya"}/></>)}
      <p className="border-t border-emerald-100 pt-2 text-sm text-slate-700">Pratonton sahaja. Tiada rekod TP, syiling atau XP. Audio Suku belum dijana.</p>
    </div>
  </section>;
}