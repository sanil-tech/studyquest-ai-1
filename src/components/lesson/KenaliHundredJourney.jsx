import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,reviewQuestionSlot,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import SukuWelcome from "./SukuWelcome";
import React, { useEffect, useRef, useState } from "react";
import { modelHundred, regroupNinetyNine, makeHundredQuestions } from "../../../base44/shared/kenaliHundred.mjs";
import storyImage from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import "./kenaliHundred.css";
import {NumberTouchPrompt} from "./NumberTouchPrompt";

const stages=["Cerita","Bilang bersama","Satu lagi jadi seratus","Cuba sendiri","Kad imbas","Pengukuhan"];
const main="min-h-11 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-offset-2";
const soft="min-h-11 rounded-xl border border-emerald-800 bg-white px-4 py-2 font-semibold text-emerald-950 focus-visible:outline focus-visible:outline-offset-2";
const list=n=>Array.from({length:n},(_,i)=>i);
function Dulang({counted=false, highlight=false}){
  return <span aria-hidden="true" className={"kh-tray"+(counted?" kh-counted":"")+(highlight?" kh-new":"")}>{list(10).map(i=><i key={i}/>)}</span>;
}
function Board({trays,loose,interactive=false,trayCount=0,seedCount=0,onTray,onSeed,marks,highlightSeed=-1,highlightTray=-1,reserveSeedSpace=false}){
  return <div className="kh-board space-y-3 rounded-2xl border border-amber-200 p-3 sm:p-4">
    <div><p className="mb-1 font-bold text-emerald-950">Dulang penuh</p><div className="kh-trays">
      {list(trays).map(i=>{
        if(!interactive)return <Dulang key={i} highlight={i===highlightTray}/>;
        const checked=marks?marks.has("tray"+i):i<trayCount;
        return <button key={i} type="button" className="kh-piece" aria-label={(marks?"Tanda dulang ":"Kira dulang ")+(i+1)} aria-pressed={checked} onClick={()=>onTray(i)}>
          <Dulang counted={checked}/>{checked?<span className="kh-checked" aria-hidden="true">✓</span>:!marks&&i===trayCount?<span className="kh-next" aria-hidden="true">→</span>:null}
        </button>;
      })}
    </div>{!interactive&&<span className="sr-only">{trays} dulang. Sepuluh benih setiap dulang.</span>}</div>
    <div className="border-t border-amber-200 pt-2"><p className="mb-1 font-bold text-emerald-950">Benih di luar dulang</p><div className="kh-seeds">
      {loose?list(loose).map(i=>{
        if(!interactive)return <span aria-hidden="true" key={i} className={"kh-seed"+(i===highlightSeed?" kh-new kh-seed-added":"")}><span/></span>;
        const checked=marks?marks.has("seed"+i):i<seedCount;
        return <button key={i} type="button" className={checked?"kh-seed kh-counted":"kh-seed"} aria-label={(marks?"Tanda benih ":"Kira benih di luar dulang ")+(i+1)} aria-pressed={checked} onClick={()=>onSeed(i)}>
          <span aria-hidden="true"/>{checked?<strong className="kh-checked" aria-hidden="true">✓</strong>:!marks&&trayCount===trays&&i===seedCount?<strong className="kh-next" aria-hidden="true">→</strong>:null}
        </button>;
      }):<p>Tiada.</p>}
      {reserveSeedSpace&&<span aria-hidden="true" className="kh-seed kh-seed-space"/>}
    </div>{!interactive&&loose>0&&<span className="sr-only">{loose} benih di luar dulang.</span>}</div>
  </div>;
}
function OneTrayIntro({onNext}){
  return <div className="space-y-3">
    <ReviewNarration slot="teroka-0"/><p className="text-lg font-bold">Lihat satu dulang penuh.</p>
    <figure className="kh-model rounded-2xl border border-amber-200 bg-amber-50 p-3" aria-label="Dulang sepuluh ruang. Satu benih dalam setiap ruang.">
      <div className="kh-model-tray">
        {[0,1].map(row=><div className="kh-model-row" key={row}>
          <div className="kh-model-cells" aria-hidden="true">
            {list(5).map(i=><span className="kh-pocket" key={i}><i/></span>)}
          </div>
          <span className="kh-row-count" aria-label={(row===0?"Baris atas: ":"Baris bawah: ")+"lima benih"}>5 benih</span>
        </div>)}
      </div>
      <figcaption className="kh-model-total">1 dulang penuh = 10 benih</figcaption>
    </figure>
    <p>Baris atas ada lima ruang. Baris bawah pun ada lima ruang.</p>
    <p>Setiap ruang diisi satu benih. Jadi, <strong>satu dulang penuh ada sepuluh benih.</strong></p>
    <button className={main} onClick={onNext}>Bilang dulang</button>
  </div>;
}
function CountAlong({number,onNext}){
  const m=modelHundred(number);
  const [trays,T]=useState(0),[loose,L]=useState(0),[hint,H]=useState("");
  const total=trays*10+loose, all=trays===m.trays&&loose===m.loose;
  return <div className="space-y-3">
    <ReviewNarration slot={total?"bilang-"+total:"teroka-dulang"}/>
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
    <ReviewNarration slot={["teroka-99","teroka-tambah","teroka-100"][phase]}/>
    <p>{["Ada sembilan dulang penuh dan sembilan benih di luar. Semuanya 99.","Satu benih tadi menjadikan jumlahnya 100. Sekarang masukkan 10 benih di luar ke dalam satu dulang kosong.","Kini ada sepuluh dulang penuh. Jumlah masih 100. Kita hanya pindahkan benih, bukan tambah lagi. Sebut: seratus."][phase]}</p>
    <Board {...diagram} reserveSeedSpace={phase===0} highlightSeed={phase===1?before.loose:-1} highlightTray={phase===2?after.trays-1:-1}/>
    {phase>0&&<p className="kh-legend"><span aria-hidden="true"/>{phase===1?"Garis biru: benih yang baru ditambah.":"Garis biru: dulang baharu yang diisi."}</p>}
    <div role="status" className="rounded-xl bg-emerald-50 p-3 font-bold">
      {phase===1?<><p className="text-xl tabular-nums">99 + 1 = 100</p><p>Tambah satu biji benih. Sekarang ada seratus benih.</p></>
      :<p>{phase===0?"99 · sembilan puluh sembilan":"Jumlah kekal 100 · seratus"}</p>}
    </div>
    <button type="button" className={main} onClick={phase===2?onNext:()=>P(phase+1)}>{["Tambah 1 biji benih","Isi satu dulang baharu","Cuba sendiri"][phase]}</button>
  </div>;
}
function PickNumber({q,onNext,nextLabel,onCorrect,audioIndex,audioPrefix,touchFirst=false}){
  const voice=useReviewAnswerAudio();
  const [selected,S]=useState(null);
  const correct=selected===q.correctIndex;
  const [trays,T]=useState(0),[loose,L]=useState(0),[hint,H]=useState("");
  const counted=!touchFirst||trays===q.trays&&loose===q.loose;
  const spoken=useReviewedChoices("hundred",selected===null&&counted?(audioPrefix??reviewQuestionSlot(audioIndex,"ask")):null,q.instruction,q.options);
  return <div className="space-y-3">
    <ReviewNarration slot={audioPrefix?(touchFirst&&selected===null&&!counted?null:audioPrefix+(selected===null?"":correct?"-jawapan":"-petunjuk")):reviewQuestionSlot(audioIndex,selected===null?"ask":correct?"correct":"retry")} waiting={voice.waiting} onClock={spoken.onClock}/>
    {touchFirst&&selected===null?<NumberTouchPrompt name="count42"/>:<p className="font-semibold">{q.instruction}</p>}
    {touchFirst?<Board {...q} interactive trayCount={trays} seedCount={loose}
      onTray={i=>{if(i===trays){T(i+1);H("");}else if(i>trays)H("Sentuh dulang bertanda anak panah dahulu.");}}
      onSeed={i=>{if(trays<q.trays){H("Sentuh semua dulang penuh dahulu.");return;}if(i===loose){L(i+1);H("");}else if(i>loose)H("Sentuh benih bertanda anak panah dahulu.");}}/>:<Board {...q}/>}
    {touchFirst&&<p role="status">{hint||(!counted?(trays<q.trays?"Kira dulang sepuluh-sepuluh dahulu.":"Sekarang bilang benih satu-satu."):"Sekarang pilih jumlah.")}</p>}
    <div className="sq-choice-row" role="group" aria-label="Pilihan jawapan">{q.options.map((o,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} key={o} type="button" className={selected===i&&correct?main:soft} disabled={correct||!counted} onClick={()=>{if(correct||!counted)return;S(i);if(i===q.correctIndex)voice.reward(onCorrect);}}>{o}</button>)}</div>
    <p role="status" className="min-h-6">{selected!==null&&(correct?"Betul! "+q.number+" ialah "+q.word+".":q.hint)}</p>
    {correct&&<button className={main} onClick={()=>onNext(q.options[selected])}>{nextLabel}</button>}
  </div>;
}
function Flash({number,onNext,last}){
  const [revealed,setRevealed]=useState(false);
  const [marks,setMarks]=useState(()=>new Set());
  const m=modelHundred(number);
  const mark=(id)=>setMarks(current=>{
    const next=new Set(current);
    if(next.has(id))next.delete(id);
    else next.add(id);
    return next;
  });
  return <RecallReveal prompt="Bilang dulang penuh, kemudian benih di luar. Ketik untuk menanda jika perlu."
    answer={<><strong className="block text-3xl tabular-nums">{m.number} · {m.word}</strong><span>{m.trays} dulang sepuluh, tambah {m.loose} benih di luar.</span></>}
    revealed={revealed} onReveal={()=>{if(revealed)setMarks(new Set());setRevealed(v=>!v);}} onNext={onNext}
    nextLabel={last?"Mula pengukuhan":"Kad seterusnya"} retryLabel="Kira semula">
    <ReviewNarration slot={revealed?"ingat-"+number:"ingat-hadapan"}/>
    <Board {...m} interactive={!revealed} marks={marks} onTray={i=>mark("tray"+i)} onSeed={i=>mark("seed"+i)}/>
  </RecallReveal>;
}
const independent={...modelHundred(42),instruction:"Bilang dulang penuh, kemudian bilang benih di luar. Pilih angka.",options:["24","40","42"],correctIndex:2,hint:"Kira empat dulang sepuluh-sepuluh. Kemudian kira benih di luar."};
const flash=[28,53,80,100];
export default function KenaliHundredJourney({plan,onMap,student=false}){
  const progress=useReviewNumberProgress();
  const [step,S]=useState(-1),[index,I]=useState(0),[optional,O]=useState(false),[done,D]=useState(false);
  const celebration=useDraftPracticeCelebration(step===5&&!done?index:null);
  const h=useRef(null);
  const phase=[0,0,1,1,2,3,4][step+1];
  const questions=makeHundredQuestions(plan);
  const go=(s,i=0)=>{S(s);I(i);};
  useEffect(()=>{if(step>=0)h.current?.focus();},[step,index,optional,done]);
  return <section aria-label={(student?"Pengembaraan ":"Pratonton ")+"Kenali 21 hingga 100"} className="sq-lesson-frame kh-shell min-w-0 overflow-hidden rounded-3xl border border-emerald-200 bg-[#fcfaf2] text-slate-950">
    <header className="space-y-2 bg-[#124a38] p-4 text-white">
      <p className="font-bold text-emerald-100">Kebun Suku Penyu · Kenali 21 hingga 100</p>
      <h2 tabIndex={-1} ref={h} className="text-2xl font-extrabold">{done?"Misi selesai!":step<0?"Bekalan Benih Suku Penyu":stages[step]}</h2>
    </header>
    <div className="space-y-3 p-4"><SukuTrail stage={phase} furthest={phase} complete={done||step===5&&index>=5}/>
      <ReviewNarrationSwitch/><ReviewNarration slot={step<0?"sapaan":step===0?"misi":null}/>
      {step<0&&<SukuWelcome action={<button type="button" className={main} onClick={()=>go(0)}>Mula pengembaraan</button>}>
        Jom ke kebun! Suku dah bawa benih untuk ditanam.
      </SukuWelcome>}
      {step===0&&<div className="kh-story">
        <MissionStoryFrame src={storyImage} alt="Suku Penyu membawa beg benih ke kebun." width={1080} height={720} />
        <div className="space-y-3"><p className="text-lg font-bold">“Tolong Suku bilang bekalan ini. Berapa biji benih yang kita ada untuk kebun?”</p><button className={main} onClick={()=>go(1)}>Jom bilang</button></div>
      </div>}
      {step===1&&(index===0?<OneTrayIntro onNext={()=>go(1,1)}/>:<CountAlong key={index} number={index===1?24:36} onNext={()=>index===1?go(1,2):go(2)}/>)}
      {step===2&&<Regroup onNext={()=>go(3)}/>}
      {step===3&&<PickNumber touchFirst audioPrefix="cuba-42" q={independent} onNext={()=>go(4)} nextLabel="Buka kad imbas"/>}
      {step===4&&<><p>Kad {index+1} daripada {flash.length}</p><Flash key={index} number={flash[index]} last={index===flash.length-1} onNext={()=>index===flash.length-1?go(5):go(4,index+1)}/></>}
      {step===5&&(done?<SukuMissionSuccess mission="hundred" onMap={onMap}/>:index===5&&!optional?
        <SukuMissionSuccess mission="hundred" onMap={onMap} onBonus={()=>O(true)}/>:
        <><p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><PickNumber audioIndex={index} key={index} q={questions[index]} onCorrect={celebration.reward} onNext={answer=>progress.take(index,answer,()=>index===9?D(true):I(index+1))} nextLabel={index===9?"Tamat pengembaraan":index===4?"Selesai lima latihan":"Soalan seterusnya"}/></>)}
      {!student&&<p className="border-t border-emerald-100 pt-2 text-sm text-slate-700">Pratonton sahaja. Tiada rekod TP, syiling atau XP.</p>}
    </div>
  </section>;
}