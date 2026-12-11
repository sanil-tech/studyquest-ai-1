import React,{useId,useState} from "react";
import {ArrowLeft,ArrowRight,Eye,Layers,RotateCcw} from "lucide-react";
import {ADD_SUB_EQUALS_ART} from "@/data/kssr/tambahTolakKadMedia.mjs";
import "./studyQuestPreviewCards.css";

const symbols={"＝":["eq","Simbol dua garis mendatar"],"＋":["plus","Simbol dua garis bersilang"],"−":["minus","Simbol satu garis mendatar"]};
const control="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6544] disabled:opacity-50";
const secondary=control+" border-[#BBD4C4] bg-white text-[#1A4D38]";
const primary=control+" border-[#174E37] bg-[#174E37] text-white";

function FocusCue({cue}){
  const [failed,setFailed]=useState(false);
  const info=symbols[cue];
  if(!info)return <div className="sq-memory-glyph">{cue}</div>;
  if(info[0]==="eq"&&ADD_SUB_EQUALS_ART&&!failed)return <img className="sq-memory-symbol-img" alt={info[1]} src={ADD_SUB_EQUALS_ART} onError={()=>setFailed(true)}/>;
  return <div className="sq-memory-symbol" role="img" aria-label={info[1]} data-sign={info[0]}><b aria-hidden="true"/></div>;
}

export default function StudyQuestMemoryCard({card,count,index,flipped,onFlip,onBack,onNext,given,visual,requireAnswer=false,tapToFlip=false}) {
  const last=index===count-1;
  const faceId=useId();
  return <section className="mx-auto max-w-2xl space-y-3" aria-label="Kad Ingat">
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm font-bold">
      <span className="flex items-center gap-2 text-[#234F3B]"><Layers size={17} aria-hidden="true"/> Kad Ingat</span>
      <span className="rounded-full bg-[#E8F3E8] px-2.5 py-1 font-bold text-[#234F3B]">Kad {index+1} daripada {count}</span>
    </div>
    <div className="h-1.5 overflow-hidden rounded-full bg-[#E1EBE2]" aria-hidden="true">
      <div className="h-full rounded-full bg-[#36845A]" style={{width:((index+1)/count*100)+"%"}}/>
    </div>
    {tapToFlip?<article className="sq-memory-flip" data-flipped={flipped} aria-label="Kad imbas">
      <div className="sq-memory-flip-inner" id={faceId}>
        <div className="sq-memory-face sq-memory-flip-side sq-memory-flip-front" aria-hidden={flipped}>
          <div className="sq-memory-cue"><FocusCue key={card.id} cue={card.cue}/></div>
          <div className="sq-memory-flip-content">
            {card.front&&<h3>{card.front}</h3>}{given}
            <span className="sq-memory-flip-hint"><RotateCcw size={16} aria-hidden="true"/> Sentuh kad untuk selak</span>
          </div>
        </div>
        <div className="sq-memory-face sq-memory-flip-side sq-memory-flip-back" aria-hidden={!flipped}>
          <div className="sq-memory-flip-content">
            <p className="sq-memory-flip-kicker">Jawapan</p>
            <p className="sq-memory-flip-answer">{card.back}</p>
            {visual||given}
            <span className="sq-memory-flip-hint"><RotateCcw size={16} aria-hidden="true"/> Sentuh kad untuk kembali</span>
          </div>
        </div>
      </div>
      <button className="sq-memory-flip-hit" type="button" aria-expanded={flipped} aria-controls={faceId}
        aria-label={flipped?"Selak kembali ke hadapan":"Selak kad untuk lihat jawapan"} onClick={onFlip}/>
      <span className="sr-only" aria-live="polite">{flipped?card.back:"Bahagian hadapan kad."}</span>
    </article>:<article className="sq-memory-face" aria-label={flipped?"Bahagian jawapan":"Bahagian soalan"}>
      <div className="sq-memory-cue"><FocusCue key={card.id} cue={card.cue}/></div>
      <div className="p-4 sm:px-6 sm:py-5">
        <h3 className="mx-auto max-w-[40ch] text-center text-lg font-extrabold leading-snug text-[#174D36] sm:text-xl">{card.front}</h3>
        {given&&!flipped&&<div className="mt-3">{given}</div>}
        {flipped&&<div className="sq-memory-answer" id="sq-flashcard-answer" aria-live="polite" aria-atomic="true">
          <p className="mx-auto max-w-[48ch] text-center text-base font-bold leading-relaxed">{card.back}</p>
          {visual||given}
        </div>}
        <div className="mt-3 flex justify-center">
          <button type="button" className={flipped?secondary:primary} aria-expanded={flipped} aria-controls={flipped?"sq-flashcard-answer":undefined} onClick={onFlip}>
            {flipped?<RotateCcw size={17} aria-hidden="true"/>:<Eye size={18} aria-hidden="true"/>}{flipped?"Kembali ke soalan":"Lihat jawapan"}
          </button>
        </div>
      </div>
    </article>}
    <div className="flex flex-wrap justify-between gap-2">
      <button type="button" className={secondary} disabled={index===0} onClick={onBack}><ArrowLeft size={16} aria-hidden="true"/>Kad sebelumnya</button>
      <button type="button" className={secondary} disabled={requireAnswer&&!flipped} onClick={onNext}>{last?"Pergi ke Pengukuhan":"Kad seterusnya"}<ArrowRight size={16} aria-hidden="true"/></button>
    </div>
  </section>;
}
