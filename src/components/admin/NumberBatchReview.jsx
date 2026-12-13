import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {MissionPersonalGreeting} from "@/components/lesson/SukuMissionPersonal";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch} from "@/components/lesson/ReviewNarration";
import {NumberTouchPrompt,numberTouchTile} from "@/components/lesson/NumberTouchPrompt";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import React,{useContext,useEffect,useId,useState} from "react";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import notes from "@/data/nombor-100-kelompok-disemak.json";
import {makeNumberTask,numberWord,splitTen,validNumberReview} from "../../../base44/shared/numberBatchReview.mjs";

import CombineExploreCard from "./CombineExploreCard";
import SnackCracker from "@/components/lesson/SnackCracker";
import SukuTrail from "@/components/lesson/SukuTrail";
import {TULIS_ZERO_STORY} from "@/lib/tulisZeroStory.mjs";
import {TULIS_TOUCH_STROKES,TULIS_TOUCH_CLIPS,tulisTouchTap} from "@/lib/tulisZeroTouchFlow.mjs";
import writeFinaleArt from "@/assets/images/tulis-0-10-papan-siap.webp";

function WriteFinale({onReady}){
 return <MissionStoryFrame className="relative [container-type:inline-size]" src={writeFinaleArt} width={1120} height={747}
   alt="Suku tersenyum. Dua orang kawan menjumpai laluan ke kebun di bawah papan tanda."
   onReady={onReady}
   overlay={<span className="absolute left-[72%] top-[36.5%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-[.65cqw] font-heading font-extrabold leading-none text-[#532C10]">
    <strong className="text-[10cqw]">{TULIS_ZERO_STORY.numeral}</strong>
    <span className="text-[5.4cqw]">{TULIS_ZERO_STORY.numberWord}</span>
   </span>}/>;
}

const writeMissionArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/934db072ca84c0ee25d7ec12a979311f_tulis-0-10-misi-papan-tanda-kosong.png";
const combineMissionArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/da327d36d3ff1c6c59afc3ba57bdbea3_kombinasi-misi.webp";
const garden={write:["#e2f3e6","#e7ac52"],combine:["#ffeccc","#62ab86"],solve:["#dff0fa","#db805b"]};
const button="min-h-11 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white disabled:opacity-60";
const secondary="min-h-11 rounded-xl border border-teal-700 bg-white px-3 py-2 font-semibold text-teal-950";
const card="min-w-0 rounded-2xl border border-teal-100 bg-white p-3 sm:p-5";
const showable=validNumberReview(notes);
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
function Story({type}){
  const [sky,accent]=garden[type];
  return <svg viewBox="0 0 620 275" role="img" aria-label={type==="write"?"Suku melihat papan tanda kosong di laluan.":type==="combine"?"Suku menyediakan bekas bekal di atas meja.":"Suku menyediakan label untuk meja pameran."} className="block aspect-[620/275] w-full">
    <rect width="620" height="275" fill={sky}/><circle cx="516" cy="52" r="30" fill="#fff1bb"/>
    <path d="M0 175Q141 77 300 154T620 142V275H0Z" fill="#9dce9d"/><path d="M0 205Q157 151 301 196T620 171V275H0Z" fill="#6eb689"/><path d="M81 275q100-94 249-70 75 11 166 70" fill="#f5e4b8"/>
    <ellipse cx="235" cy="225" rx="98" ry="19" fill="#0f4632" opacity=".16"/>
    <path d="M146 192q-18 15-12 25h36l9-18m39-5-4 25h34l12-27" fill="#7ec47d" stroke="#235a51" strokeWidth="5"/>
    <path d="M131 175q17-89 102-70 35 13 38 58l-14 36H151q-23-6-20-24Z" fill="#377d6a" stroke="#235a51" strokeWidth="5"/>
    <path d="M160 161l25-31 34 5 26 26-24 29-36 1Z" fill="#93cd78"/><path d="M239 169q19-18 41-11l23 21q-20 17-52 13" fill="#8acf83" stroke="#235a51" strokeWidth="5"/>
    <path d="M242 143q-10-24 4-37 16-18 39-8 23 8 20 30 0 28-34 28-18 0-29-13Z" fill="#9edb91" stroke="#235a51" strokeWidth="5"/>
    <ellipse cx="283" cy="118" rx="6" ry="8" fill="#163a32"/><circle cx="285" cy="115" r="2" fill="white"/><path d="M276 137q8 5 15 0" stroke="#235a51" strokeWidth="3" fill="none"/>
    {type==="write"?<><path d="M372 97v130m91-130v117" stroke="#916943" strokeWidth="12"/><rect x="338" y="81" width="155" height="73" rx="12" fill={accent} stroke="#855f35" strokeWidth="5"/><rect x="354" y="96" width="122" height="41" rx="6" fill="#fff5d6"/><path d="m381 174 53-21 4 7-54 21-11-1Z" fill="#ec9758" stroke="#885340" strokeWidth="2"/></>:<><path d="M357 183v47m166-47v47" stroke="#8a6552" strokeWidth="12"/><rect x="330" y="163" width="222" height="22" rx="9" fill="#e6ae70" stroke="#8a6552" strokeWidth="4"/>{type==="combine"?<><path d="M346 129h81l-10 31h-60Z" fill="#f1ab73" stroke="#945839" strokeWidth="4"/><path d="M450 119h81l-10 40h-60Z" fill={accent} stroke="#366a52" strokeWidth="4"/></>:<><path d="M353 105h101v57H353z" fill={accent} stroke="#8a6552" strokeWidth="4"/><rect x="363" y="113" width="81" height="34" rx="5" fill="#fff5dc"/><path d="m472 124 56 10-5 29-56-10Z" fill="#ffe4a3" stroke="#9d7551" strokeWidth="3"/></>}</>}
    <path d="M39 227q9-21 21-18m462 42q10-17 20-16" stroke="#3c8965" strokeWidth="5" strokeLinecap="round"/>
  </svg>;
}
function DigitGuide({n}){
 const id=useId().replaceAll(":","");
 const ds=String(n).split("");
 return <figure className="mx-auto w-full max-w-xs rounded-xl bg-amber-50 p-2 text-center">
  <svg viewBox="0 0 140 80" role="img" aria-label={"Arah menulis angka "+n+" berpandukan titik jingga."} className="mx-auto block h-32 max-w-full">
   <defs><marker id={id} viewBox="0 0 9 9" refX="7" refY="4.5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#08665a"/></marker></defs>
   {ds.map((digit,i)=><g key={i} transform={"translate("+((ds.length===1?38:10)+62*i)+" 0)"}>{(paperStrokes[digit]||[]).map(([d,[x,y]])=><g key={d}><path d={d} fill="none" stroke="#08665a" strokeWidth="3.7" strokeLinecap="round" markerEnd={"url(#"+id+")"}/><circle cx={x} cy={y} r="3" fill="#bd5706"/></g>)}</g>)}
  </svg><figcaption className="break-words text-lg font-bold">{n} · {numberWord(n)}</figcaption>
 </figure>
}
function WriteTraceNote({clip}){
 const [replay,setReplay]=useState(0);
 const narration=useContext(ReviewNarrationContext);
 return <div className="space-y-2"><p className="font-semibold">{clip.text}</p>
  <ReviewNarration key={replay} slot="jejak-angka" overrideUrl={clip.url}/>
  {narration?.enabled&&<button type="button" className={secondary} onClick={()=>setReplay(i=>i+1)}>Dengar semula arahan</button>}
 </div>;
}
function WriteTouchTrace({onDone}){
 const [digit,setDigit]=useState(0),[progress,setProgress]=useState(0),[wrong,setWrong]=useState(false);
 const marker=useId().replaceAll(":","");
 const stroke=TULIS_TOUCH_STROKES[digit],done=progress===stroke.order.length;
 const clip=done?TULIS_TOUCH_CLIPS[digit===0?"zero":"seven"]:wrong?TULIS_TOUCH_CLIPS.retry:null;
 function tap(index){
  const state=tulisTouchTap(stroke,progress,index);
  setProgress(state.progress);setWrong(state.wrong);
  if(digit===7&&state.progress===stroke.order.length)onDone();
 }
 return <div className="space-y-3">
  <h4 className="text-lg font-extrabold">{digit===0?"Jejak angka sifar":"Jejak angka tujuh"}</h4>
  <div aria-live="polite">{clip?<WriteTraceNote key={clip.url} clip={clip}/>:<NumberTouchPrompt key={digit} name="trace"/>}</div>
  <div className="relative mx-auto aspect-square w-full max-w-[15rem] rounded-xl border border-amber-300 bg-amber-50" role="group" aria-label={"Jejak angka "+stroke.name} data-suku-choice-group={digit===7&&!done?"":undefined}>
   <svg viewBox="0 0 100 100" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
    <defs><marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0f766e"/></marker></defs>
    <path d={stroke.guide} fill="none" stroke="#87b8af" strokeWidth="2" strokeDasharray="3 2" strokeLinecap="round"/>
    {stroke.segments.slice(0,Math.max(0,progress-1)).map((d,i)=><path key={i} d={d} fill="none" stroke="#0f766e" strokeWidth="3" strokeLinecap="round"/>)}
    {digit===0&&!done&&<path d="M34 20Q29 23 27 30" fill="none" stroke="#0f766e" strokeWidth="2" markerEnd={"url(#"+marker+")"}/>}
    {digit===7&&!done&&<path d="M46 23H60" fill="none" stroke="#0f766e" strokeWidth="2" markerEnd={"url(#"+marker+")"}/>}
   </svg>
   {stroke.points.map(([x,y],index)=>{
    const isNext=stroke.order[progress]===index, completed=stroke.order.slice(0,progress).includes(index);
    const guideTarget=digit===0&&isNext;
    const label=index===0?(guideTarget&&progress>0?"Sentuh semula titik mula":"Titik mula"):"Titik "+(index+1);
    return <button className={numberTouchTile+" absolute "+(guideTarget||index===0&&!progress?"!border-amber-700 !bg-amber-100":"")} style={{left:x+"%",top:y+"%",translate:"-50% -50%"}} key={index} type="button" disabled={done||completed&&!isNext} data-suku-required={guideTarget?"":undefined} aria-label={label} onClick={()=>tap(index)}>{completed&&!isNext?"✓":index===0&&progress>0?"↺":index+1}</button>;
   })}
  </div>
  {digit===0&&done&&<button type="button" className={button} data-suku-required onClick={()=>{setDigit(7);setProgress(0);setWrong(false);}}>Cuba angka tujuh</button>}
 </div>;
}
function Tray({n,label,green=false,onPick}){
 return <div className={"min-w-0 rounded-xl border-2 p-2 "+(green?"border-teal-600 bg-teal-50":"border-amber-600 bg-amber-50")}><p className="font-bold">{label}</p>
 <div role={onPick?"group":"img"} aria-label={n===0?"Bekas kosong":n+" snek"} className="flex min-h-11 flex-wrap items-start gap-1">{Array.from({length:n},(_,i)=>onPick?<button type="button" key={i} onClick={onPick} aria-label={"Alih satu snek dari "+label.toLowerCase()+", snek "+(i+1)} className={numberTouchTile}><SnackCracker className="size-7"/></button>:<SnackCracker key={i} className="size-7 shrink-0 sm:size-8"/>)}
 {!n&&<span aria-hidden="true" className="text-sm">Kosong</span>}</div></div>;
}
function Parts({a,b,onLeft,onRight}){
 return <div className="grid grid-cols-2 gap-2"><Tray n={a} label="Bekas kiri" onPick={onLeft}/><Tray n={b} label="Bekas kanan" onPick={onRight} green/></div>;
}
function Tens({n,label,object="benih"}){
 const [a,b]=splitTen(n);
 const shape=object==="pemadam"?"aspect-[2/1] rounded-[2px] bg-pink-600":object==="guli"?"aspect-square rounded-full bg-sky-700":"aspect-square rounded-[65%_35%] bg-teal-800";
 return <figure className="min-w-0 rounded-xl bg-teal-50 p-3" aria-label={a+" bekas sepuluh dan "+b+" "+object+" di luar"}>
 <figcaption className="font-bold">{label} · {object}</figcaption><div className="grid grid-cols-5 gap-1 py-2">{Array.from({length:a},(_,i)=><span key={i} className="grid grid-cols-5 gap-px rounded-md border border-teal-700 bg-white p-1" aria-label={"Sepuluh "+object}>{Array.from({length:10},(_,j)=><span key={j} aria-hidden="true" className={shape}/>)}</span>)}</div>
 <p className="text-sm">Objek di luar bekas</p><div className="flex flex-wrap gap-2 pt-1">{Array.from({length:b},(_,i)=><span key={i} aria-hidden="true" className={"w-4 "+shape}/>)}{!b&&<span>Tiada</span>}</div></figure>;
}
export function getBatchNumberKey(name){return Object.keys(notes).find(k=>notes[k].name===name);}
export default function NumberBatchReview({kind,onMap,student=false}){
 const progress=useReviewNumberProgress();
 const [selected,setSelected]=useState(null);
 const l=notes[kind];
 const [stage,S]=useState(0),[furthest,setFurthest]=useState(0),[step,P]=useState(0),[sample,N]=useState(null),[left,L]=useState(2);
 const [idx,Q]=useState(0),[response,R]=useState(""),[feedback,F]=useState(null),[revealed,V]=useState(false),[done,D]=useState(false),[bonus,B]=useState(false);
 const celebration=useDraftPracticeCelebration(stage===4&&!done&&(idx!==5||bonus)?idx:null);
 const syncEffects=progress.onEffectsChange;
 useEffect(()=>{syncEffects?.(celebration.sound);},[syncEffects,celebration.sound]);
 const [waitingAudio,setWaitingAudio]=useState(false);
 const [writeArtReady,setWriteArtReady]=useState(false),[writeFinaleReady,setWriteFinaleReady]=useState(false);
 const writeStory=kind==="write"?{speech:TULIS_ZERO_STORY.ending,ready:writeFinaleReady,audioUrl:done?"":TULIS_ZERO_STORY.endingAudio}:undefined;
 const writeScene=writeStory?<WriteFinale onReady={()=>setWriteFinaleReady(true)}/>:undefined;
 const [traced,setTraced]=useState(false),[sentuhKiri,setSentuhKiri]=useState(false),[sentuhKanan,setSentuhKanan]=useState(false);
 const [extraExample,setExtraExample]=useState(false),[movedInCuba,setMovedInCuba]=useState(false),[writeExamples,setWriteExamples]=useState(false);
 const nextExample=()=>{setExtraExample(false);setWriteExamples(false);N(null);P(step+1);};
 const moveCuba=delta=>{L(n=>Math.max(0,Math.min(6,n+delta)));setMovedInCuba(true);};
 const go=s=>{if(s===stage)return;setWaitingAudio(false);setExtraExample(false);setWriteExamples(false);N(null);setMovedInCuba(false);setTraced(false);setSentuhKiri(false);setSentuhKanan(false);L(2);S(s);setFurthest(prev=>Math.max(prev,s));P(0);V(false);F(null);R("");};
 if(!l||!showable)return <p role="alert">Draf perlu disemak; data pembelajaran belum sah.</p>;
 const q=l.items[idx],task=makeNumberTask(kind,q,idx),model=l.explore[step];
 const submit=value=>{if(feedback===true)return;const typed=String(value).trim().toLowerCase();const correct=typed===task.answer;setSelected(correct?typed:null);F(correct);if(correct){setWaitingAudio(true);if(!celebration.reward(()=>setWaitingAudio(false)))setWaitingAudio(false);}};
 const advance=()=>{setWaitingAudio(false);if(idx===9){D(true);return;}Q(idx+1);R("");F(null);};
 const slot=done?null:stage===0?"misi":stage===1?(kind==="combine"?null:kind==="write"&&writeExamples&&sample!==null?"teroka-contoh-"+sample:"teroka-"+step):stage===2?(kind==="combine"?(movedInCuba?"cuba-bahagian-"+left:null):kind==="write"?null:"cuba"):stage===3?(revealed?"ingat-jawapan":"ingat"):idx===5&&!bonus?null:(feedback===null?"soalan-":feedback?"jawapan-":"petunjuk-")+idx;
 const spoken=useReviewedChoices(kind,stage===4&&feedback===null&&!done?slot:null,task.stem,task.choices);
 return <section aria-label={(student?"Pengembaraan ":"Pratonton ")+l.name} className="sq-lesson-frame space-y-3 overflow-hidden rounded-3xl border-2 border-teal-200 bg-emerald-50/40 p-3 text-teal-950 sm:p-5">
  <header>{!student&&<p className="text-sm font-bold">Draf semakan · Skrip narasi belum diluluskan</p>}<div className="flex items-center justify-between gap-3"><h2 className="break-words text-2xl font-extrabold">{l.name}</h2><ReviewNarrationSwitch/></div></header>
  <SukuTrail stage={stage} furthest={furthest} complete={done||idx>=5} onGoTo={done||idx>=5?undefined:go}/>
  <ReviewNarration slot={slot} onClock={spoken.onClock} waiting={waitingAudio||(kind==="write"&&stage===0&&!writeArtReady)} overrideUrl={kind==="write"&&stage===0?TULIS_ZERO_STORY.introAudio:undefined}/>
  {done?<SukuMissionSuccess mission={kind} onMap={onMap} story={writeStory} scene={writeScene}/>:<>
   {stage===0&&<article className={card+" space-y-3"}><MissionPersonalGreeting/>{kind==="write"?<MissionStoryFrame src={writeMissionArt} width={1536} height={1024} onReady={()=>setWriteArtReady(true)} alt="Suku Penyu memegang sebatang pensel sambil melihat papan tanda kosong di tepi laluan."/>:kind==="combine"?<MissionStoryFrame src={combineMissionArt} width={1536} height={1024} alt="Suku Penyu melihat dua bekas bekal kosong, satu jingga dan satu hijau, di atas meja."/>:<MissionStoryFrame><Story type={kind}/></MissionStoryFrame>}<h3 className="text-xl font-extrabold">{l.missionTitle}</h3><p className="max-w-prose text-base leading-relaxed sm:text-lg">{kind==="write"?TULIS_ZERO_STORY.intro:l.call}</p><button className={button} onClick={()=>go(1)}>Mula pengembaraan</button></article>}
   {stage===1&&<article className={card+" space-y-3"}><p>Contoh {step+1} / {l.explore.length}</p><h3 className="text-xl font-bold">{kind==="combine"?["Kira dalam dua bekas","Alih satu snek","Bila satu bekas kosong"][step]:model.title}</h3>{kind!=="combine"&&<p>{model.say}</p>}
    {kind==="write"?<><DigitGuide n={model.numbers[0]}/><details key={step} onToggle={e=>{setWriteExamples(e.currentTarget.open);if(!e.currentTarget.open)N(null);}}><summary className="min-h-11 cursor-pointer py-2 font-bold">Lihat contoh 0 hingga 10</summary><div className="flex flex-wrap gap-1">{Array.from({length:11},(_,i)=><button key={i} aria-pressed={sample===i} className={secondary} onClick={()=>N(i)}>{i}</button>)}</div>{sample!==null&&<DigitGuide n={sample}/>}</details></>:kind==="combine"?<><CombineExploreCard key={step} pair={model.numbers} showMove={step===1} narrate={!extraExample}/>{step===2&&<details className="rounded-xl bg-teal-50 p-2" onToggle={e=>setExtraExample(e.currentTarget.open)}><summary className="min-h-11 cursor-pointer py-2 font-bold">Cuba satu lagi: hingga sepuluh</summary>{extraExample&&<CombineExploreCard pair={[5,5]}/>} </details>}</>:<div className="grid gap-2 sm:grid-cols-2">{model.numbers.map((n,i)=><Tens key={n} n={n} label={model.numbers.length===2?(i===0?"Koleksi A":"Koleksi B"):"Koleksi benih"}/>)}</div>}
    <button className={button} data-suku-required={kind==="write"?"":undefined} onClick={()=>step+1<l.explore.length?nextExample():go(2)}>{step+1<l.explore.length?"Contoh seterusnya":"Cuba sendiri"}</button></article>}
   {stage===2&&<article className={card+" space-y-3"}><h3 className="text-xl font-bold">Cuba bersama Suku</h3>{kind==="solve"&&<p>{l.try}</p>}
    {kind==="combine"?<>{!movedInCuba&&<NumberTouchPrompt name="combine"/>}<Parts a={left} b={6-left} onLeft={()=>{setSentuhKiri(true);moveCuba(-1);}} onRight={()=>{setSentuhKanan(true);moveCuba(1);}}/>{movedInCuba&&<p aria-live="polite">{numberWord(left)} dan {numberWord(6-left)}. Semuanya enam.</p>}</>:kind==="solve"?<Tens n={31} label="Koleksi benih"/>:<WriteTouchTrace onDone={()=>setTraced(true)}/>}
    <button type="button" className={button} disabled={kind==="write"&&!traced||kind==="combine"&&!(sentuhKiri&&sentuhKanan)} data-suku-required={kind==="write"&&traced?"":undefined} onClick={()=>go(3)}>Teruskan ke Ingat</button></article>}
   {stage===3&&<RecallReveal prompt={l.remember} answer={kind==="write"?"8 · lapan":kind==="combine"?"Dua dan tiga ialah lima.":"Empat puluh dan lima ialah empat puluh lima."}
    revealed={revealed} onReveal={()=>V(v=>!v)} onNext={()=>go(4)}>
    {kind==="write"?<p className="text-3xl font-extrabold">8</p>:kind==="combine"?<Parts a={2} b={3}/>:<Tens n={45} label="Koleksi benih"/>}
   </RecallReveal>}
   {stage===4&&(idx===5&&!bonus?<SukuMissionSuccess mission={kind} onMap={onMap} story={writeStory} scene={writeScene} onBonus={()=>{progress.onBonusStart?.();B(true);}}/>:<article className={card+" space-y-3"}>
    <PracticeSoundSwitch celebration={celebration}/><p className="text-sm font-bold">{idx<5?"Teras":"Pilihan"} · {idx%5+1} / 5</p><h3 className="text-xl font-bold">{task.stem}</h3>
    {kind==="combine"?<Parts a={q.a} b={q.b}/>:kind==="solve"?<div className="grid gap-2 sm:grid-cols-2"><Tens n={q.n} label="Koleksi A" object={q.object}/>{q.other&&<Tens n={q.other} label="Koleksi B" object={q.object}/>}</div>:<p className="rounded-xl bg-teal-50 p-3 text-2xl font-bold">{task.cue}</p>}
    {task.choices?<div className="sq-choice-stack" role="group" aria-label="Pilihan jawapan">{task.choices.map((opt,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} className={secondary} disabled={feedback===true} key={opt} onClick={()=>submit(opt)}>{opt}</button>)}</div>:<form className="mx-auto w-full max-w-lg space-y-2" onSubmit={e=>{e.preventDefault();submit(response);}}><label className="block font-semibold">Jawapan kamu<input disabled={feedback===true} autoComplete="off" inputMode={q.format==="angka"?"numeric":"text"} value={response} onChange={e=>R(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-teal-700 px-3"/></label>{feedback!==true&&<button className={secondary} type="submit">Semak tulisan</button>}</form>}
    {feedback!==null&&<p role="status" className="rounded-xl bg-amber-50 p-3 font-semibold">{feedback?"Betul, jawapannya "+task.answer+".":task.hint}</p>}{feedback===true&&<button className={button} onClick={()=>progress.take(idx,selected,advance)}>{idx===4?"Lihat pilihan seterusnya":idx===9?"Tamat pengembaraan":"Soalan seterusnya"}</button>}</article>)}
  </>}{!student&&<p className="text-sm">Pratonton draf. Tidak diterbitkan kepada murid.</p>}
 </section>
}