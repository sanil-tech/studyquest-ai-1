import {WritingGuidePanels} from "@/components/Kp2027DigitGuide";
import Kp2027ActivityCard from "@/components/Kp2027ActivityCard";
import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import {MissionPersonalGreeting,NumberMissionPraise} from "./SukuMissionPersonal";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import SukuMissionSuccess from "./SukuMissionSuccess";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import React, { useEffect, useId, useRef, useState } from "react";
import { Check, Compass, Flag, Layers, PencilLine, Sparkles } from "lucide-react";
import storyImage from "@/assets/images/tulis-11-20-storybook.webp";
import { useTulisVoice } from "./useTulisVoice";
import { WRITING_WORDS, writingFeedback } from "../../../base44/shared/tulisTwentyAudio.mjs";
import { checkWriting } from "../../../base44/shared/tulisTwenty.mjs";

import "./tulisTwentyJourney.css";
import "./studyquestNoteLayout.css";
import "./suku-next-cue.css";
import {tulisTwentyActionCue} from "@/lib/tulisTwentyActionCue.mjs";

const guidedPaper=[11,14,20];
const paperWords=WRITING_WORDS;
const greetingTitle="Tulis 11 hingga 20";
const greetingScript="Tadi kita dah kira guli bersama. Eh, bekas guli kita belum ada label! Boleh bantu Suku buat label? Hari ini kita belajar tulis nombor sebelas hingga dua puluh.";
const labelInvitation="Ini kertas label kita. Mula-mula, tulis angka di atas. Di bawah, tulis nombor itu dalam perkataan. Jom tulis bersama Suku!";

function PaperMission({play,preview}){
  const [review,setReview]=useState("");
  const missionTitle=useId();
  const steps=[
    ["Sediakan label","Buat label 11 hingga 15 dahulu. Sambung 16 hingga 20 apabila kamu sedia."],
    ["Tulis nama nombor","Pada setiap label, tulis angka di atas. Tulis nama nombor di bawah."],
    ["Tunjuk hasil kamu","Baca satu nombor kepada ibu bapa atau guru. Minta mereka lihat tulisan kamu."]
  ];
  return <aside aria-labelledby={missionTitle} className="sq-paper overflow-hidden rounded-3xl border border-teal-200 bg-white shadow-sm">
    <div className="sq-paper-cover relative isolate overflow-hidden bg-teal-950 p-4 text-white">
      <div className="min-w-0 space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-200 px-3 py-1 text-sm font-extrabold text-teal-950"><span aria-hidden="true">✦</span> Misi bonus · Pilihan</span>
        <h3 id={missionTitle} className="sq-paper-title break-words font-extrabold leading-tight">Bengkel Label Suku Penyu</h3>
        <p className="text-teal-50">“Jom buat 10 label nombor untuk bengkel kita!”</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 160 104" className="sq-paper-art">
        <path d="M16 25h16m-8-8v16m112 46h18m-9-9v18M124 12h10m-5-5v10" stroke="#fcd56f" strokeWidth="2.5" strokeLinecap="round"/>
        <g transform="rotate(-13 66 58)"><path d="M36 33h49l18 24-18 23H36a5 5 0 0 1-5-5V38a5 5 0 0 1 5-5Z" fill="#78caba" stroke="#0e635a" strokeWidth="2"/><circle cx="90" cy="57" r="3" fill="#0e635a"/></g>
        <g transform="rotate(9 72 55)"><path d="M44 26h54l18 24-18 24H44a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5Z" fill="#fff1c9" stroke="#f6ca67" strokeWidth="2"/><circle cx="104" cy="50" r="3" fill="#a86d14"/><path d="M51 61h36" stroke="#b68941" strokeWidth="2" strokeDasharray="4 3"/><text x="51" y="50" fill="#134e4a" fontSize="16" fontWeight="800" fontFamily="sans-serif">11–20</text></g>
        <g transform="rotate(33 116 58)"><path d="M111 24h11v54l-5.5 12-5.5-12Z" fill="#ffca64" stroke="#172b2a" strokeWidth="1.5"/><path d="M111 24h11v9h-11Z" fill="#fb9076"/><path d="M111 77h11l-5.5 13Z" fill="#fff1c9"/><path d="m114 85 2.5 5 2.5-5Z" fill="#134e4a"/></g>
      </svg>
    </div>
    <div className="space-y-3 p-4">
      <details className="sq-paper-disclosure" onToggle={e=>{if(e.currentTarget.open)play("workshop");}}>
        <summary className="sq-paper-summary rounded-xl px-4 text-base font-bold">Buka misi bonus</summary>
        <div className="space-y-3 pt-3">
          <ol className="sq-paper-steps">
            {steps.map(([label,instruction],i)=><li key={label} className="sq-paper-step rounded-2xl border border-teal-100 bg-teal-50 p-3">
              <span aria-hidden="true" className="sq-paper-number">{i+1}</span>
              <div><h4 className="font-extrabold text-teal-950">{label}</h4><p>{instruction}</p></div>
            </li>)}
          </ol>
          <details className="sq-paper-disclosure rounded-xl border border-amber-200 bg-amber-50">
            <summary className="sq-paper-summary px-3 font-semibold">Lihat contoh jika perlu</summary>
            <div className="space-y-3 border-t border-amber-200 p-3">
              {[0,5].map(start=><section key={start} aria-label={start===0?"Contoh 11 hingga 15":"Contoh 16 hingga 20"}>
                <h4 className="mb-2 font-bold">{start===0?"Set 1 · 11–15":"Set 2 · 16–20"}</h4>
                <ul className="sq-paper-examples">{paperWords.slice(start,start+5).map((word,i)=>
                  <li className="flex min-w-0 items-baseline gap-2 rounded-lg bg-white px-2 py-1" key={word}><strong className="w-6 shrink-0 text-teal-900">{11+start+i}</strong><span>{word}</span></li>)}</ul>
              </section>)}
            </div>
          </details>
          <details className="sq-paper-disclosure rounded-xl border border-teal-200 bg-white">
            <summary className="sq-paper-summary px-3 font-semibold">Untuk ibu bapa atau guru</summary>
            <div className="space-y-3 border-t border-teal-100 p-3">
              <div className="space-y-2 rounded-xl border border-teal-100 bg-teal-50 p-3">
                <h4 className="font-extrabold text-teal-950">Dengar dan tulis · Pilihan</h4>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>Tutup contoh. Sebut satu nombor dari 11 hingga 20 tanpa tunjuk jawapan.</li>
                  <li>Minta anak tulis angka di atas dan nama nombor di bawah pada kertas.</li>
                  <li>Semak bersama: adakah angka itu betul, bentuknya jelas, dan nama nombor dieja dengan ruang yang betul?</li>
                </ol>
                <p className="text-sm text-teal-950">Puji satu perkara yang betul. Jika perlu, pilih satu bahagian untuk anak baiki.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={primary} onClick={()=>setReview("checked")}>Sudah saya semak</button>
                <button type="button" className={secondary} onClick={()=>setReview("again")}>Cuba baiki satu lagi</button>
              </div>
              <div role="status">
                {review==="checked"&&<div className="sq-paper-stamp rounded-xl border border-teal-200 bg-teal-50 p-3"><span aria-hidden="true">★</span><div><strong>Tahniah, pembuat label!</strong><p>Kamu sudah berlatih menulis di kertas.</p></div></div>}
                {review==="again"&&<p className="rounded-xl bg-amber-50 p-3">Pilih satu nombor untuk ditulis semula. Tunjukkan tulisan baharu kamu.</p>}
              </div>
              <p className="text-sm text-slate-700">{preview&&"Untuk pratonton sahaja. "}Maklum balas ini tidak disimpan.</p>
            </div>
          </details>
        </div>
      </details>
      <p className="text-sm text-slate-700">Pelajaran kamu sudah selesai. Kamu boleh buat misi ini sekarang atau kemudian.</p>
    </div>
  </aside>;
}

const primary="min-h-11 rounded-xl bg-teal-800 px-4 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const secondary="min-h-11 rounded-xl border border-teal-800 px-4 py-2 font-semibold text-teal-950 focus-visible:outline";
const stages=[0,1,2,2,3,4];
const titles=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];

const trailIcons=[Flag,Compass,PencilLine,Layers,Sparkles];
function WritingTrail({stage,done}){
  return <nav aria-label="Jejak Suku" className="sq-writing-trail">
    <div className="sq-writing-trail-header">
      <div><p className="sq-writing-trail-title">Jejak Suku</p><p className="sq-writing-trail-current">{done?"Misi selesai!":"Kamu di sini: "+titles[stage]}</p></div>
      <span className="sq-writing-trail-count">{stage+1} / {titles.length}</span>
    </div>
    <ol className="sq-writing-trail-list">
      {titles.map((title,i)=>{
        const completed=done||i<stage;
        const here=!done&&i===stage;
        const Icon=completed?Check:trailIcons[i];
        return <li key={title} aria-current={here?"step":undefined} className="sq-writing-stop" data-status={completed?"done":here?"here":"later"}>
          <span className="sq-writing-stop-icon"><Icon size={18} aria-hidden="true"/></span>
          <span className="sq-writing-stop-label">{title}</span>
          <span className="sr-only">{completed?", selesai":here?", langkah semasa":", belum tiba"}</span>
        </li>;
      })}
    </ol>
  </nav>;
}


function WritingBox({question,onNext,onFeedback,nextLabel="Seterusnya",saving=false,touchDigits=false,cueMode,waitForVoice=false}){
  const id=useId();
  const nextRef=useRef(null);
  const [draft,setDraft]=useState("");
  const [result,setResult]=useState(null);
  useEffect(()=>{if(result?.correct&&!waitForVoice&&!saving)nextRef.current?.focus();},[result,waitForVoice,saving]);
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(!result?.correct){const outcome=checkWriting(question,draft);setResult(outcome);onFeedback?.(outcome);}}}>
    <h3 id={id+"prompt"} className="text-lg font-bold">{question.instruction}</h3>
    <p id={id+"cue"} className="sq-note-label w-fit rounded-lg bg-teal-50 px-4 py-2 text-2xl font-bold">{question.cue}</p>
    <label htmlFor={id} className="block font-medium">Jawapan kamu</label>
    <input id={id} data-tulis-field-cue={!result?.correct?cueMode:undefined} aria-describedby={id+"prompt "+id+"cue"} value={draft} onChange={e=>{setDraft(e.target.value);setResult(null);}}
      inputMode={question.format==="angka"?"numeric":"text"} enterKeyHint="done" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
      maxLength={40} readOnly={Boolean(result?.correct)} className="block min-h-12 w-full rounded-xl border border-teal-800 px-3 text-lg focus:outline focus:outline-2"/>
    {touchDigits&&question.format==="angka"&&!result?.correct&&<div className="grid grid-cols-5 gap-2" role="group" aria-label="Papan digit">
      {Array.from({length:10},(_,i)=><button type="button" className={secondary} key={i} disabled={draft.length>=2} onClick={()=>{setDraft(v=>v+String(i));setResult(null);}}>{i}</button>)}
      <button type="button" className={secondary+" col-span-5"} disabled={!draft} onClick={()=>{setDraft(v=>v.slice(0,-1));setResult(null);}}>Padam digit terakhir</button>
    </div>}
    {!result?.correct&&<button type="submit" className={primary}>Semak jawapan</button>}
    <p role="status" aria-atomic="true" className="min-h-6 font-medium">{result?.message}</p>
    {result?.correct&&<button type="button" className={primary} data-suku-next={!saving?cueMode:undefined} ref={nextRef} onClick={()=>onNext(draft)} disabled={saving}>{nextLabel}</button>}
  </form>;
}

const paperStrokes={
  0:[["M30 16 C7 16 7 65 30 65 C53 65 53 16 30 16",[30,16]]],
  1:[["M30 16 V65",[30,16]]],
  2:[["M14 28 C14 9 51 11 46 31 C43 44 24 54 14 65 H49",[14,28]]],
  3:[["M13 24 C30 8 58 18 45 32 C41 37 33 39 28 39 C47 37 55 49 45 60 C36 69 22 68 13 59",[13,24]]],
  4:[["M38 16 L12 48 H49",[38,16]],["M39 22 V65",[39,22]]],
  5:[["M47 16 H16 L14 39 C20 34 32 32 41 37 C56 45 49 65 33 66 C23 67 16 63 12 58",[47,16]]],
  6:[["M42 17 C25 14 12 26 12 46 C12 60 20 66 32 66 C49 66 54 47 44 39 C35 32 22 36 13 45",[42,17]]],
  7:[["M12 16 H49 L25 66",[12,16]]],
  8:[["M30 38 C12 34 11 18 27 16 C45 13 54 29 36 37 C17 46 8 48 14 59 C20 69 42 69 49 59 C56 47 39 40 30 38",[30,38]]],
  9:[["M47 36 C40 45 24 45 15 37 C6 27 15 15 29 15 C42 15 48 25 48 38 C48 52 42 62 29 66",[47,36]]],
};

export function PaperWritingExample({number,guided=false,focus=null}){
  const mark=useId();
  const word=paperWords[number-11];
  const [first,last]=word.split(" ");
  const digits=String(number).split("");
  const directionGraphic=<svg viewBox="0 0 140 80" className="sq-note-object block w-full max-w-[220px] rounded-lg bg-teal-50" role="img"
      aria-label={`Bentuk angka ${number}. Titik jingga menunjukkan tempat mula. Anak panah menunjukkan arah.`}>
      <defs><marker id={mark} viewBox="0 0 9 9" refX="7" refY="4.5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#03665a"/></marker></defs>
      <path d="M6 67H134" stroke="#a3c9c1" strokeDasharray="3 3"/>
      {digits.map((digit,i)=><g key={i} transform={`translate(${12+62*i} 0)`}>
        {guided&&<rect x="-7" y="3" width="61" height="70" rx="7" className="sq-tulis-stroke-frame" data-active={focus===i}/>}
        {paperStrokes[digit].map(([d,[x,y]])=><g key={d}><path d={d} fill="none" stroke="#03665a" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#${mark})`}/>{guided&&focus===i&&<path d={d} pathLength="1" aria-hidden="true" className="sq-tulis-trace"/>}<circle cx={x} cy={y} r="3.2" fill="#d97706"/></g>)}
      </g>)}
    </svg>;
  const finishedExample=<svg viewBox="0 0 140 80" className="sq-tulis-side-glyph" role="img" aria-label={`Contoh angka ${number} siap ditulis`}>
    {digits.map((digit,i)=><g key={i} transform={`translate(${12+62*i} 0)`}>
      {paperStrokes[digit].map(([d])=><path key={d} d={d} fill="none" stroke="#03665a" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round"/>)}
    </g>)}
  </svg>;
  return <figure data-writing-focus={guided?focus??"all":undefined} className={guided?"sq-tulis-side-card sq-note-object w-full max-w-md space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-3":"sq-note-object w-full max-w-md space-y-2 rounded-2xl border border-teal-200 bg-white p-3"}>
    <figcaption className={guided?"sq-note-label text-xl font-extrabold text-teal-950":"sq-note-label font-bold text-teal-950"}>{guided?`Nombor ${number}`:`Contoh: ${number} · ${word}`}</figcaption>
    {guided?<WritingGuidePanels demonstration={directionGraphic} example={finishedExample}/>:directionGraphic}
    <p>{guided?<>Mula di titik jingga. Tulis <strong>{digits[0]}</strong> dahulu. Angkat pensel. Tulis <strong>{digits[1]}</strong> di sebelah kanan.</>:<>Mulakan pada titik jingga. Tulis <strong>{digits[0]}</strong> dahulu, kemudian <strong>{digits[1]}</strong>. Ikut anak panah.</>}</p>
    {guided&&<div className="sq-tulis-label-preview" aria-label="Nombor dalam perkataan">
      <span className="sq-tulis-word-focus" data-active={focus==="word"}><small>Dalam perkataan</small> <strong>{word}</strong></span>
    </div>}
    <p>{last?<>Tulis <strong>{first}</strong>, tinggalkan satu ruang, kemudian tulis <strong>{last}</strong>.</>:<>Tulis <strong>sebelas</strong> sebagai satu perkataan.</>}</p>
  </figure>;
}

export default function TulisTwentyJourney({blocks,sukuAudio,preview=true,workedExampleOrder,guidedReview=false,opening,onCoreComplete,onBonusComplete,onMap}){
  const [step,S]=useState(-1), [index,I]=useState(0), [seen,V]=useState(false), [bonus,B]=useState(false), [done,D]=useState(false);
  const [extraExample,setExtraExample]=useState(null);
  const [heardInvitation,setHeardInvitation]=useState(false);
  const heading=useRef(null), answer=useRef(null), coreAnswers=useRef([]), lock=useRef(false);
  const bonusAnswers=useRef([]),[reward,setReward]=useState(null);
  const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState("");
  const guided=(preview&&guidedReview)||Boolean(opening);
  const voice=useTulisVoice(blocks,sukuAudio,guided?opening:undefined);
  const greetingAttempted=useRef(false);
  useEffect(()=>{
    if(!opening||step!==-1||greetingAttempted.current||!voice.enabled||!voice.urls.sapaan)return;
    greetingAttempted.current=true;
    voice.play("sapaan");
  },[opening,step,voice.enabled,voice.urls.sapaan]);
  const [guide,setGuide]=useState(null);
  const [voiceTiming,setVoiceTiming]=useState(null);
  const currentExample=step===1?modelNumber(index):null;
  function modelNumber(i){return (guided?workedExampleOrder?.[i]:null)??blocks[2].content.models[i].number;}
  const trackFocus=n=>voice.enabled&&!voice.failed&&voice.last==="model-"+n?voiceTiming:null;
  const updateGuide=e=>{
    if(!guided)return;
    const a=e.currentTarget;
    const t=a.currentTime/a.duration;
    // Provisional landmarks for the existing full-length narration. Refine by ear before release.
    setVoiceTiming(a.paused||!(a.duration>0)?null:t<.18?null:t<.34?0:t<.61?1:"word");
  };
  const cancelGuide=()=>{if(guided){setVoiceTiming(null);setGuide(null);}};
  const runGuide=(phase)=>{voice.play(null);setGuide(phase);};
  const go=(s,i=0)=>{
    cancelGuide();
    if(guided)setExtraExample(null);
    S(s);I(i);V(false);
    if(!guided&&s===0 && heardInvitation && !voice.failed) return;
    voice.play(s===0?(guided&&!opening?null:"misi"):s===1?"model-"+modelNumber(i):s===2?"try-"+i:s===3?"paper-"+guidedPaper[i]:s===4?"flash-"+i:"quiz-"+i);
  };
  const finish=()=>{D(true);voice.play("finish");};
  const nextAnswer=async (value)=>{
    if(lock.current)return;
    if(index<5)coreAnswers.current[index]=value;
    else bonusAnswers.current[index-5]=value;
    const submit=index===4?onCoreComplete:index===9?onBonusComplete:null;
    if(submit){
      lock.current=true;setSaving(true);setSaveError("");
      try{setReward(await submit((index===4?coreAnswers:bonusAnswers).current.slice(0,5)));}
      catch(err){setSaveError(err?.message||"Kemajuan belum disimpan. Cuba sekali lagi.");return;}
      finally{lock.current=false;setSaving(false);}
    }
    if(index===9)finish();else{I(index+1);voice.play(index===4?null:"quiz-"+(index+1));}
  };
  const feedback=(question,result)=>voice.play(result.correct?"answer-"+question.number:writingFeedback(result));
  useEffect(()=>{if(step>=0)heading.current?.focus();},[step,index,bonus,done]);
  useEffect(()=>{if(step===4&&seen)answer.current?.focus();},[step,seen]);
  const data=i=>blocks[i].content;
  const cueMode=tulisTwentyActionCue({active:guided,enabled:voice.enabled,speaking:voice.speaking,failed:voice.failed,hasClip:Boolean(voice.urls[voice.last])});
  const next=(caption,fn)=> <button type="button" data-suku-next={step===-1&&opening&&voice.enabled&&voice.failed?undefined:cueMode} className={primary} onClick={fn}>{caption}</button>;
  const card=step===4?data(6).cards[index]:null;
  const q=step===5?data(5).questions[index]:null;
  const exploreContent=step===1&&<>
      <PaperWritingExample number={currentExample} guided={guided} focus={guide??(extraExample===null?trackFocus(currentExample):null)}/>
      {guided&&<div className="sq-tulis-visual-controls" role="group" aria-label="Lihat tulisan langkah demi langkah">
        {[["Angka kiri",0],["Angka kanan",1],["Perkataan","word"]].map(([label,value])=>
          <button type="button" key={value} className={secondary} aria-pressed={guide===value}
            onClick={()=>runGuide(value)}>{label}</button>)}
      </div>}
      <details key={guided?index:"all-models"} className="sq-paper-disclosure rounded-xl border border-teal-200 bg-white" onToggle={e=>{if(e.currentTarget.open){cancelGuide();voice.play("extra-open");}else if(guided){cancelGuide();setExtraExample(null);voice.play(null);}}}>
        <summary className="sq-paper-summary px-3 font-bold text-teal-950">Lihat semua contoh 11 hingga 20</summary>
        <div className="space-y-3 border-t border-teal-100 p-3">
          <p>Pilih nombor untuk lihat cara menulisnya.</p>
          <div className="grid grid-cols-5 gap-1" role="group" aria-label="Pilih contoh nombor">
            {paperWords.map((_,i)=><button key={i} type="button" aria-pressed={extraExample===11+i}
              className={`min-h-11 rounded-lg border px-1 text-lg font-bold ${extraExample===11+i?"border-teal-950 bg-teal-800 text-white":"border-teal-300 bg-teal-50 text-teal-950"}`}
              onClick={()=>{cancelGuide();setExtraExample(11+i);voice.play("model-"+(11+i));}}>{11+i}</button>)}
          </div>
          {extraExample!==null&&<div aria-live="polite"><PaperWritingExample number={extraExample} guided={guided} focus={trackFocus(extraExample)}/></div>}
        </div>
      </details>
      {guided?<div className="sq-note-action">{next(index<2?"Contoh seterusnya":"Cuba sendiri",()=>index<2?go(1,index+1):go(2))}</div>:
        next(index<2?"Contoh seterusnya":"Cuba sendiri",()=>index<2?go(1,index+1):go(2))}
    </>;
  return <section aria-label={preview?"Pratonton Tulis 11 hingga 20":"Tulis 11 hingga 20"} className="sq-tulis min-w-0 rounded-3xl border border-teal-200 bg-[#f9faf1] text-slate-950">
    <audio data-suku-voice ref={voice.player} preload="none" onError={voice.mediaError} onPlaying={updateGuide} onTimeUpdate={updateGuide} onPause={()=>{if(guided)setVoiceTiming(null);}} onEnded={()=>{voice.finish();if(guided)setVoiceTiming(null);}}/>
    <header className="sq-tulis-header space-y-2 rounded-t-3xl bg-teal-950 p-4 text-white">
    <div className="flex items-center justify-between gap-3"><div className="min-w-0">
    {opening&&<p className="text-sm font-semibold text-teal-100">KP2027 · Standard Kurikulum</p>}
    {!opening&&<p className="text-sm font-semibold text-teal-100">Tulis 11 hingga 20 · Suku Penyu</p>}
    <h2 tabIndex={-1} ref={heading} className="break-words text-2xl font-extrabold">{step===-1?(guided?greetingTitle:data(0).title):done?"Pengembaraan selesai":titles[stages[step]]}</h2>
    </div>{Object.keys(voice.urls).length>0&&<SukuVoiceToggle enabled={voice.enabled} onToggle={voice.toggle} dark/>}</div>
    {Object.keys(voice.urls).length>0&&<div className="flex flex-wrap gap-2">
      {step>=0&&voice.enabled&&voice.urls[voice.last]&&<button type="button" onClick={()=>{cancelGuide();voice.replay();}} className="min-h-11 rounded-xl border border-teal-100 px-3 font-semibold">Dengar lagi</button>}
    </div>}
    </header>
    <div className="sq-tulis-body space-y-4 p-4">
    {voice.failed&&<p role="status">Suara belum dapat dimainkan. Cuba dengar lagi atau ikut arahan pada kad.</p>}
    {step>=0&&<WritingTrail stage={stages[step]} done={done}/>}
    {step===-1&&<div className="sq-tulis-hero">
      <img src={storyImage} alt="Suku Penyu melihat kertas label dan meletakkan hujung pensel padanya." width="1080" height="720" className="sq-tulis-hero-image" />
      <div className="sq-tulis-hero-copy">
        <span className="sq-tulis-tag"><span aria-hidden="true">✦</span> Misi Label Suku</span>
        <h3 className="sq-tulis-display">{guided?"Jom sambung pengembaraan guli!":"Jom jadi pembuat label!"}</h3>
        {guided?<p className="sq-tulis-goal">{opening?.sapaan.script??greetingScript}</p>:<>
          <MissionPersonalGreeting invitation="Bekas guli saya belum berlabel. Boleh kamu bantu?"/>
          <p className="sq-tulis-goal">Misi kamu: tulis nombor 11 hingga 20 dalam angka dan perkataan.</p>
        </>}
        <div className="sq-note-action flex w-full flex-wrap items-center justify-center gap-2">
          {opening&&voice.enabled&&voice.urls.sapaan&&<button type="button" data-suku-next={voice.failed?"quiet":undefined} className={secondary} onClick={()=>{greetingAttempted.current=true;voice.play("sapaan");}}>{voice.failed?"Dengar sapaan Suku":"Dengar semula sapaan"}</button>}
          {!guided&&voice.enabled&&voice.urls.misi&&<button type="button" className={secondary} onClick={()=>{setHeardInvitation(true);voice.play("misi");}}>Dengar Suku</button>}
          {next(guided?"Ke Misi":"Mula pengembaraan",()=>go(0))}
        </div>
      </div>
    </div>}
    {step===0&&<div className="sq-tulis-mission">
      <span className="sq-tulis-tag">Misi kamu</span>
      <h3 className="text-2xl font-extrabold text-teal-950">Siapkan label bekas guli.</h3>
      <figure className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-amber-200 bg-white">
        <img src={storyImage} alt="Suku Penyu menunduk ke arah label dan meletakkan hujung penselnya pada kertas." width="1080" height="720" className="block h-auto w-full" />
        <figcaption className="px-3 py-2 text-sm font-semibold text-teal-950">Suku sudah sediakan pensel dan kertas label.</figcaption>
      </figure>
      <div className="mx-auto w-full max-w-md rounded-2xl border border-amber-200 bg-white p-3 text-left">
        <p className="mb-1 text-sm font-extrabold text-teal-900">Suku berkata</p>
        {guided?<p>“{opening?.misi.script??labelInvitation}”</p>:<>
          <p>“Bekas guli saya belum berlabel. Boleh kamu bantu?”</p>
          <p className="mt-2">Tulis angka di atas. Tulis nama nombor di bawah.</p>
        </>}
      </div>
      <div className="sq-note-label sq-tulis-label-pattern" aria-label="Contoh susun atur label: angka di atas, nama nombor di bawah"><span>Angka</span><span>Nama nombor</span></div>
      <div className="sq-note-action w-full">{next("Jom tulis label",()=>go(1))}</div>
    </div>}
    {step===1&&(guided?<Kp2027ActivityCard kind="tulis" title="Tulis nombor bersama Suku"
      step={(index+1)+" daripada 3"} stepLabel={"Kad tulisan "+(index+1)+" daripada 3"}
      lead="Lihat cara menulis di kiri. Contoh angka yang sudah siap ada di sebelah kanan.">
        {exploreContent}
      </Kp2027ActivityCard>:<><h3 className="text-lg font-bold">Tulis bersama Suku</h3><p>Lihat cara menulis nombor ini dalam angka dan perkataan.</p>{exploreContent}</>)}
    {step===2&&<WritingBox touchDigits cueMode={cueMode} waitForVoice={guided&&voice.speaking} key={"try"+index} question={data(4).examples[index]} onFeedback={result=>feedback(data(4).examples[index],result)} onNext={()=>index===0?go(2,1):go(3)} nextLabel={index===0?"Latihan seterusnya":"Tulis di kertas"}/>}
    {step===3&&<div className="space-y-3">
      <h3 className="text-lg font-bold">Cuba di kertas</h3>
      <p>Latihan {index+1} / {guidedPaper.length}</p>
      {guided?<p>Tulis nombor <strong>{guidedPaper[index]}</strong>. Tulis dalam angka di atas dan dalam perkataan di bawah.</p>:
        <p>Tulis angka <strong>{guidedPaper[index]}</strong>. Tulis nama nombor di bawah.</p>}
      {!seen?next("Saya dah cuba · Lihat contoh",()=>{V(true);voice.play("model-"+guidedPaper[index]);}):<>
        <PaperWritingExample number={guidedPaper[index]} guided={guided} focus={trackFocus(guidedPaper[index])}/>
        <p>Bandingkan tulisan kamu. Semak bentuk angka, ejaan dan ruang.</p>
        {index+1<guidedPaper.length&&next("Nombor seterusnya",()=>go(3,index+1))}
      </>}
      <button type="button" data-suku-next={seen&&index+1===guidedPaper.length?cueMode:undefined} className={seen&&index+1===guidedPaper.length?primary:secondary} onClick={()=>go(4)}>{guided&&!seen?"Tiada kertas · Ke kad imbas":"Teruskan ke kad imbas"}</button>
      {!seen&&!guided&&<p className="text-sm text-slate-700">Tiada kertas? Kamu boleh teruskan ke kad imbas.</p>}
    </div>}
    {card&&<>
      <p>Kad {index+1} / {data(6).cards.length}</p>
      <p>{card.format==="angka"?"Tulis dalam angka.":"Tulis dalam perkataan."} Cuba dahulu, kemudian ketik kad.</p>
      <div className="sq-note-object sq-tulis-flip" data-revealed={seen}>
        <div className="sq-tulis-flip-inner">
          <button type="button" data-suku-next={!seen?cueMode:undefined} aria-hidden={seen} tabIndex={seen?-1:0} disabled={seen} onClick={()=>{V(true);voice.play("answer-"+card.number);}} className="sq-tulis-face rounded-2xl border-2 border-teal-800 bg-teal-50 p-4 text-center focus-visible:outline focus-visible:outline-offset-2">
            <strong className="block text-3xl">{card.cue}</strong><span>Ketik kad untuk semak</span>
          </button>
          <div hidden={!seen} ref={answer} tabIndex={-1} className="sq-tulis-face sq-tulis-back rounded-2xl border-2 border-teal-800 bg-teal-800 p-4 text-center font-bold text-white">
            <span className="block text-sm">Jawapan</span>
            <span className="block text-2xl">{card.number} · {card.format==="angka"?card.cue:card.answer}</span>
          </div>
        </div>
      </div>
      {seen&&next(index<data(6).cards.length-1?"Kad seterusnya":"Mula pengukuhan",()=>index<data(6).cards.length-1?go(4,index+1):go(5))}
    </>}
    {step===5&&done&&bonus&&<SubtopicRewardNotice audioEnabled={voice.enabled} reward={reward} onMap={onMap}/>}
    {step===5&&(done?<><section className="sq-tulis-finale" aria-label="Misi Label Selesai">
      <div className="sq-note-object sq-tulis-seal" aria-hidden="true"><span>★</span></div>
      <div className="space-y-3">
        <span className="sq-tulis-tag">Misi Label Selesai</span>
        <h3 className="sq-tulis-display" role="status">{bonus?"Bonus selesai!":"Misi berjaya!"}</h3>
        {!bonus&&<NumberMissionPraise mission="writeTwenty"/>}
        <p>Kamu sudah selesaikan 5 latihan{bonus?" dan 5 soalan pilihan":""}. Terima kasih kerana membantu Suku!</p>
        <div className="sq-tulis-reflection" aria-label="Refleksi">
          <p className="font-bold text-teal-950">Cuba sebut:</p><p>{data(1).text}</p>
        </div>
      </div>
    </section><PaperMission play={voice.play} preview={preview}/></>:index===5&&!bonus?<><SukuMissionSuccess mission="writeTwenty" audioEnabled={voice.enabled} closingUrl={voice.urls.finish}
      reward={preview?previewMissionAward("writeTwenty"):reward} previewReward={preview} onMap={onMap||(()=>D(true))}
      onBonus={()=>{B(true);voice.play("quiz-5");}}/>
      <PaperMission play={voice.play} preview={preview}/></>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} / 5</p>
      {saveError&&<p role="alert">{saveError}</p>}
      <WritingBox saving={saving} cueMode={cueMode} waitForVoice={guided&&voice.speaking} key={"quiz"+index} question={q} onFeedback={result=>feedback(q,result)} onNext={nextAnswer} nextLabel={index===9?"Tamat pengembaraan":"Soalan seterusnya"}/>
    </>)}
    </div>
    <p className="m-4 border-t border-teal-100 pt-3 text-sm text-slate-600">{preview&&"Pratonton sahaja. "}Tulisan di kertas tidak dinilai atau disimpan oleh aplikasi.</p>
  </section>;
}