import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import SukuWelcome from "./SukuWelcome";
import SukuMissionBrief from "./SukuMissionBrief";
import AnggaranJars from "./AnggaranJars";
import {NumberTouchPrompt,numberTouchTile} from "./NumberTouchPrompt";
import AnggaranPile from "./AnggaranPile";
import AnggaranCapCompare from "./AnggaranCapCompare";
import { BOTTLE_CAP_ART, WOODEN_BLOCK_ART } from "@/data/anggaranCapArt.mjs";
import { useEffect, useRef, useState } from "react";
import { ANGGARAN_FINAL, ANGGARAN_FLASH, ANGGARAN_PRACTICE, ANGGARAN_QUESTIONS, ANGGARAN_STEPS, ANGGARAN_STORY, reviewAnggaranPractice } from "../../../base44/shared/kenaliAnggaranLearning.mjs";

const storyArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/e34387c2090c974b3783bf5181c0c323_pembukaan-kenali-anggaran.webp";

const panel="space-y-4 rounded-2xl border border-[#C6DED0] bg-white p-4 shadow-sm sm:p-6";
const primary="min-h-12 w-full rounded-xl bg-[#0D5E4F] px-4 py-2 text-base font-bold text-white hover:bg-[#084C40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06493D] sm:w-auto";
const secondary="min-h-12 rounded-xl border-2 border-teal-800 bg-white px-4 py-2 text-base font-bold text-teal-950 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06493D] disabled:opacity-70";
const colors={red:["#A92631","#FFF2F2","#6C1A2C"],amber:["#A8600D","#FFF7DF","#713E07"],blue:["#225CA9","#EAF3FF","#183B79"]};

function Tray({count,role,caption,tone,clue,object,placement,highlight=false,reveal=false,obscure=false,rows=6}) {
  const [fill,bg,ink]=colors[tone];
  const height=16+rows*23;
  return <figure data-tray-role={role} className={"m-0 flex min-w-0 flex-col rounded-xl border-2 p-2 "+placement+(highlight?" ring-2 ring-offset-2 ring-emerald-800":"")} style={{background:bg,borderColor:ink}}>
    <figcaption className="min-h-14 text-sm font-bold leading-tight sm:text-base" style={{color:ink}}>
      <span className="block">{role}</span><span className="block mt-1">{caption}</span>
    </figcaption>
    <svg viewBox={`0 0 128 ${height}`} className="mx-auto block w-full max-w-44" role="img" aria-label={clue}>
      <rect x="2" y="2" width="124" height={height-4} rx="11" fill="#fffaf0" stroke={ink} strokeWidth="2"/>
      <rect x="7" y="7" width="114" height={height-14} rx="8" fill={bg} stroke={ink} strokeOpacity=".3"/>
      {obscure?<AnggaranPile object={object} count={count} capacity={rows*5} x={12} width={104} bottom={height-12} maxHeight={height-32}/>:Array.from({length:count},(_,i)=>{
        const x=18+(i%5)*23, y=19+Math.floor(i/5)*23;
        return <g key={i} data-est-object={object} aria-hidden="true">
          {object==="penutup botol"?<image href={BOTTLE_CAP_ART} x={x-10} y={y-10} width="20" height="20"/>:object==="blok"?<image href={WOODEN_BLOCK_ART} x={x-10.5} y={y-10.5} width="21" height="21"/>:object==="pemadam"?<rect x={x-8.5} y={y-5.8} width="17" height="11.6" rx="3" fill={fill} stroke={ink}/>:<>
            <circle cx={x} cy={y} r="8" fill={fill} stroke={ink}/>
            <circle cx={object==="guli"?x-2.5:x} cy={object==="guli"?y-2.5:y} r={object==="guli"?2:4.8} fill="none" stroke="white" opacity=".9"/>
          </>}
          {reveal&&<text x={x} y={y} dy=".35em" textAnchor="middle" paintOrder="stroke" stroke={ink} strokeWidth="1.8" fill="white" fontSize="8.5" fontWeight="bold">{i+1}</text>}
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
  if(reveal) return <div className="mx-auto w-full max-w-xs">
    <Tray object={object} count={actual} role="Bilangan sebenar" caption={countText(actual)} tone="amber"
      clue={countText(actual)+" selepas dibilang."} rows={Math.ceil(actual/5)} reveal/>
  </div>;
  return <div role="group" aria-label={"Bandingkan kumpulan "+object+" sama saiz"} className="space-y-2">
    <p className="text-sm font-bold text-[#345346]">Objek: {object} sama saiz</p>
    <div className={right?"grid grid-cols-12 gap-2 sm:grid-cols-3 sm:gap-3":"grid grid-cols-2 gap-2 sm:gap-3"}>
      <Tray object={object} count={left} obscure={!reveal} role="Dulang contoh" caption={countText(left)} tone="red" clue={countText(left)+" sebagai rujukan."} rows={rows}
        highlight={phase==="lihat"} placement={right?"col-span-6 col-start-1 row-start-1 sm:col-span-1":""}/>
      {right&&<Tray object={object} count={right} obscure={!reveal} role="Dulang contoh" caption={countText(right)} tone="blue" clue={countText(right)+" sebagai rujukan."} rows={rows}
        highlight={phase==="lihat"} placement="col-span-6 col-start-7 row-start-1 sm:col-span-1 sm:col-start-3"/>}
      <Tray object={object} count={actual} obscure={!reveal} role="Dulang misi" caption={reveal?countText(actual)+" tepat":"Belum dibilang"} tone="amber" rows={rows} reveal={reveal}
        clue={reveal?countText(actual)+" selepas dibilang.":description}
        highlight={phase==="banding"||phase==="anggar"} placement={right?"col-span-6 col-start-4 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1":""}/>
    </div>
  </div>;
}

function CountKitTray({count, reveal=true}) {
  return <div className="mx-auto w-full max-w-xs">
    <Tray object={ANGGARAN_STORY.object} count={count} role="Dulang kraf" caption={count+" penutup botol"}
      tone="amber" rows={4} reveal={reveal} clue={count+" penutup botol selepas dibilang."}/>
  </div>;
}

function KitKrafFinal({onComplete}) {
  const [guess, setGuess]=useState(null);
  const [counted, setCounted]=useState(false);
  const reasonable=guess===ANGGARAN_FINAL.suggested;
  const spoken=useReviewedChoices("estimate",!counted&&guess===null?"final-ask":null,ANGGARAN_FINAL.prompt,ANGGARAN_FINAL.options.map(n=>"Lebih kurang "+n));
  return <section className={panel} aria-labelledby="kit-kraf-final">
    <ReviewNarration onClock={spoken.onClock} slot={counted?"final-count":reasonable?"final-feedback":guess!==null?"final-hint":"final-ask"}/>
    <div className="text-center">
      <p className="text-sm font-bold text-emerald-900">Misi terakhir</p>
      <h2 id="kit-kraf-final" className="text-xl font-extrabold">Isi kit kraf</h2>
    </div>
    <MissionStoryFrame src={storyArt} width={1200} height={800}
      alt="Aina, Adam dan Suku melihat balang penutup botol di atas meja kraf." />
    {counted?<CountKitTray count={ANGGARAN_STORY.target} reveal={counted}/>:<>
      <p className="font-semibold">{ANGGARAN_FINAL.prompt}</p>
      <AnggaranJars anchors={ANGGARAN_STORY.anchorCounts} actual={ANGGARAN_STORY.target}/>
    </>}
    {!counted&&<div className="sq-choice-row" role="group" aria-label="Pilih anggaran">
      {ANGGARAN_FINAL.options.map((n,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} type="button" key={n} className={secondary}
        disabled={reasonable} aria-pressed={guess===n} onClick={()=>setGuess(n)}>Lebih kurang {n}</button>)}
    </div>}
    <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 font-semibold" hidden={guess===null}>
      {counted?ANGGARAN_FINAL.reveal:reasonable?ANGGARAN_FINAL.feedback:ANGGARAN_FINAL.hint}
    </p>
    <div className="flex justify-center">
      {reasonable&&!counted&&<button type="button" className={primary} onClick={()=>setCounted(true)}>{ANGGARAN_FINAL.countPrompt}</button>}
      {counted&&<button type="button" className={primary} onClick={onComplete}>Lihat kit kraf</button>}
    </div>
  </section>;
}

export default function KenaliAnggaranDraftPreview({onMap,student=false}){
  const progress=useReviewNumberProgress();
  const [stage,S]=useState(-1),[step,D]=useState(0),[raw,V]=useState(""),[mark,M]=useState(null),[revealed,R]=useState(false);
  const [card,C]=useState(0),[index,I]=useState(0),[choice,B]=useState(null),[optional,O]=useState(false);
  const [finalDone, setFinalDone]=useState(false);
  const celebration=useDraftPracticeCelebration(stage===6?"kit-kraf-final":stage===5?index:null);
  const focus=useRef(null);
  const phase=stage<2?0:stage===2?1:stage===3?2:stage===4?3:4;
  useEffect(()=>{if(stage>0)focus.current?.focus()},[stage,step,card,index]);
  const q=ANGGARAN_QUESTIONS[index];
  const quizSpoken=useReviewedChoices("estimate",stage===5&&choice===null?q.id+"-ask":null,q.stem,q.choices);
  const flash=ANGGARAN_FLASH[card];
  const correct=choice===q.correct;
  const voice=useReviewAnswerAudio();
  const check=(event)=>{event.preventDefault();M(reviewAnggaranPractice(raw))};
  function moveQuestion(){
    if(index===4||index===9){S(index===4?6:7);return}
    B(null);I(index+1);
  }
  return <section aria-label={(student?"Pengembaraan ":"Pratonton ")+"Kenali Anggaran"} className="sq-lesson-frame space-y-4 bg-[#F4F8F1] p-3 text-[#102F26] sm:p-6">
    <header className={panel}>
      <p className="text-sm font-bold text-teal-800">Matematik Tahun 1 · SP 1.7.1{!student&&" · Pratonton QA"}</p>
      <h1 className="text-3xl font-extrabold sm:text-4xl">Kenali Anggaran</h1>
      <p ref={focus} tabIndex={-1} className="sr-only">Peringkat {phase+1} daripada 5</p>
    </header>
    <SukuTrail stage={phase} furthest={phase} complete={finalDone}/>
    <ReviewNarrationSwitch/><ReviewNarration onClock={quizSpoken.onClock} waiting={stage===5&&voice.waiting} slot={stage<0?"greeting":stage===0?"mission":stage===2?ANGGARAN_STEPS[step].id:stage===3?(revealed?"practiceReveal":mark?"practice-"+mark:null):stage===4?flash.id+(revealed?"-back":"-front"):stage===5?q.id+(choice===null?"-ask":correct?"-feedback":"-hint"):null}/>
    {stage<0&&<SukuWelcome action={<button type="button" className={primary} onClick={()=>S(0)}>Mula pengembaraan</button>}>{ANGGARAN_STORY.greeting}</SukuWelcome>}
    {stage===0&&<section className={panel} aria-label="Misi Kit Kraf">
      <MissionStoryFrame src={storyArt} width={1200} height={800}
        alt="Aina, Adam dan Suku di meja kraf. Di atasnya ada balang bertutup dan dulang kosong." />
      <p className="max-w-prose text-lg leading-relaxed">{ANGGARAN_STORY.story}</p>
      <SukuMissionBrief actionLabel="Jom Teroka" onStart={()=>S(2)}>{ANGGARAN_STORY.mission}</SukuMissionBrief>
    </section>}
    {stage===2&&<section className={panel}><p className="text-sm font-bold text-teal-900">Panduan Suku · {step+1} / {ANGGARAN_STEPS.length}</p>
      <h2 className="text-2xl font-extrabold">{ANGGARAN_STEPS[step].title}</h2>
      <p role="status" className="rounded-xl border-l-4 border-teal-700 bg-teal-50 px-3 py-2 text-lg">{ANGGARAN_STEPS[step].text}</p>
      {step===3?<CountKitTray count={ANGGARAN_STORY.target}/>:<AnggaranJars anchors={ANGGARAN_STORY.anchorCounts}
        actual={ANGGARAN_STORY.target} phase={ANGGARAN_STEPS[step].id}/>}
      {step===3&&<div className="space-y-1 text-sm">
        <p>Anggaran dibuat sebelum kita tahu bilangan tepat. Kita bandingkan dengan rujukan, bukan membundarkan nombor yang diberi.</p>
        <p>Jika ada penutup yang sama saiz di rumah, asingkan satu kumpulan rujukan. Anggarkan kumpulan lain sebelum membilangnya.</p>
      </div>}
      <button type="button" className={primary} onClick={()=>step===3?S(3):D(step+1)}>{["Bandingkan kumpulan","Sebut anggaran","Semak dengan membilang","Cuba sendiri"][step]}</button></section>}
    {stage===3&&<section className={panel}><h2 className="text-xl font-bold">Cuba sendiri</h2>{!mark&&<NumberTouchPrompt name="estimate"/>}
      <Trays anchors={ANGGARAN_PRACTICE.anchors} actual={ANGGARAN_PRACTICE.actual} object={ANGGARAN_PRACTICE.object} reveal={revealed}/>
      <form className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" onSubmit={check}><label className="grid gap-1 font-bold">Lebih kurang berapa?
        <input inputMode="numeric" autoComplete="off" maxLength={2} readOnly={revealed} value={raw} onChange={e=>{V(e.target.value);M(null);R(false)}} className="min-h-12 rounded-lg border-2 border-teal-700 p-2"/></label>
        <div className="col-span-full grid grid-cols-5 gap-2" role="group" aria-label="Papan angka anggaran">
          {Array.from({length:10},(_,n)=><button type="button" className={numberTouchTile} key={n} disabled={revealed||raw.length>=2} onClick={()=>{V(raw+String(n));M(null);}}>{n}</button>)}
          <button type="button" className={numberTouchTile+" col-span-2"} disabled={!raw||revealed} onClick={()=>{V(raw.slice(0,-1));M(null);}}>Padam</button>
          <button className={secondary+" col-span-3"} disabled={!raw||revealed} type="submit">Semak anggaran</button>
        </div></form>
      {mark&&<p role="status">{{invalid:"Tulis satu nombor bulat.",retry:`Cuba lagi. Pilih nombor antara ${ANGGARAN_PRACTICE.anchors[0]} dan ${ANGGARAN_PRACTICE.anchors[1]}.`,reasonable:"Anggaran ini munasabah. Cuba sebut sebabnya."}[mark]}</p>}
      {mark==="reasonable"&&!revealed&&<button type="button" className={secondary} onClick={()=>R(true)}>Bandingkan dengan kiraan</button>}
      {revealed&&<><p role="status"><strong>Anggaran kamu: {Number(raw)} blok.</strong> {ANGGARAN_PRACTICE.reveal}</p><button type="button" className={primary} onClick={()=>{R(false);S(4)}}>Buka kad imbas</button></>}</section>}
    {stage===4&&<RecallReveal title={"Kad "+(card+1)+" daripada 3"} prompt={flash.context?null:flash.front}
      answer={flash.back} revealed={revealed} onReveal={()=>R(v=>!v)}
      onNext={()=>{R(false);card===2?S(5):C(card+1)}} nextLabel={card===2?"Mula pengukuhan":"Kad seterusnya"}>
      {card===0&&<AnggaranJars anchors={ANGGARAN_STORY.anchorCounts} actual={ANGGARAN_STORY.target}/>}
      {card===1&&<AnggaranCapCompare revealed={revealed}/>}
      {flash.context&&<><div className="mx-auto grid w-full max-w-lg grid-cols-2 items-stretch gap-2">
        {flash.context.map(c=><div key={c.name} className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-extrabold text-emerald-900">{c.name}</p><p className="mt-1 leading-snug">“{c.speech}”</p>
        </div>)}
      </div><p className="text-lg font-bold">{flash.front}</p></>}
    </RecallReveal>}
    {stage===5&&<section className={panel}><p>{optional?"Soalan pilihan":"Latihan pengukuhan"} {index%5+1} / 5</p><h2 className="text-xl font-bold">{q.stem}</h2><PracticeSoundSwitch celebration={celebration}/>
      {q.visual&&<Trays {...q.visual}/>}
      <div className="sq-choice-stack" role="group" aria-label="Pilihan jawapan">{q.choices.map((o,i)=><button data-suku-option-speaking={quizSpoken.talking===i?"true":undefined} className={secondary} key={o} type="button" aria-pressed={choice===i} disabled={correct} onClick={()=>{if(correct)return;B(i);if(i===q.correct)voice.reward(celebration.reward);}}>{o}</button>)}</div>
      {choice!==null&&<p role="status">{correct?q.feedback:q.hint}</p>}
      {correct&&<button type="button" className={primary} onClick={()=>progress.take(index,q.choices[choice],moveQuestion)}>{index===4?"Ke misi terakhir":"Teruskan"}</button>}</section>}
    {stage===6&&!finalDone&&<KitKrafFinal onComplete={()=>progress.finish(()=>{if(!celebration.reward(()=>setFinalDone(true)))setFinalDone(true)})}/>}
    {stage===6&&finalDone&&<SukuMissionSuccess mission="estimate" onMap={onMap} onBonus={()=>{O(true);I(5);B(null);S(5)}}/>}
    {stage===7&&finalDone&&<SukuMissionSuccess mission="estimate" onMap={onMap}/>}
    {!student&&<footer className="text-xs text-[#345346]">Draf ujian. Tiada rekod murid atau penerbitan.</footer>}
  </section>;
}
