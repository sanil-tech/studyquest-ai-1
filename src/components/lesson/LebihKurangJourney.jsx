import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,reviewQuestionSlot,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import SukuWelcome from "./SukuWelcome";
import {NumberTouchPrompt} from "./NumberTouchPrompt";
import { ArrowRight, Check, Hand } from "lucide-react";
import { bandingPairingState, markBandingSeed, bandingPairingAudioSlot } from "@/lib/bandingPairing.mjs";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {BANDING_MISSION,BANDING_TITLE} from "../../../base44/shared/lebihKurang.mjs";
import "./lebihKurangJourney.css";

import STORY_ART from "@/assets/images/dua-bakul-suku.webp";
const steps=["Cerita","Padankan benih","Banding puluh dan sa","Garis nombor","Cuba sendiri","Pengukuhan"];
const button="lk-action";
const seq=n=>Array.from({length:n},(_,i)=>i);
function Pairing({a,b,onNext,practice=false}){
 const [marked,M]=useState([0,0]),[show,S]=useState(false);
 const {pairs,limit,done,next}=bandingPairingState(marked,a,b);
 const baskets=["A","B"];
 return <div className="lk-section lk-pairing">
  {practice&&marked.every(n=>n===0)?<NumberTouchPrompt name="pair"/>:<ReviewNarration slot={show&&practice?"teroka-0-jawapan":bandingPairingAudioSlot(marked,a,b,show)}/>}
  <div className="lk-pair-steps" aria-label="Urutan membuat satu pasangan">
    {baskets.map((label,side)=><React.Fragment key={label}>
      {side===1&&<ArrowRight aria-hidden="true" className="size-4"/>}
      <span className="lk-pair-step" data-current={next===side} aria-current={next===side?"step":undefined}><b>{side+1}</b> Bakul {label}</span>
    </React.Fragment>)}
  </div>
  <p className="lk-pair-direction">{done?"Kita sudah buat "+pairs+" pasangan.":next===0?"Ketik benih bergaris biru di Bakul A.":"Ketik benih bergaris biru di Bakul B."}</p>
  <div className="lk-baskets">{[a,b].map((count,side)=><div className="lk-box" key={side} data-pair-turn={next===side}>
   <h3>Bakul {baskets[side]}</h3><div className="lk-seeds">{seq(count).map(i=>{
    const paired=i<pairs, selected=i<marked[side], available=next===side&&i===marked[side];
    return <button className="lk-seed" data-pair={paired} data-waiting={selected&&!paired} data-next={available}
      data-left={show&&!paired} key={i} type="button" disabled={!available}
      onClick={()=>M(previous=>markBandingSeed(previous,a,b,side,i))}
      aria-label={"Bakul "+baskets[side]+", benih "+(i+1)+(paired?", pasangan "+(i+1):available?", ketik sekarang":selected?", menunggu pasangan":"")}
      aria-pressed={selected}><i aria-hidden="true"/>{paired?<span className="lk-pair-badge" aria-hidden="true">{i+1}</span>:available?<Hand aria-hidden="true" className="lk-pair-hand"/>:selected?<span className="lk-pair-badge lk-pair-pending" aria-hidden="true">{i+1}</span>:null}</button>;
   })}</div></div>)}</div>
  <div className="lk-pair-evidence" role="status">
    {next===1?<p>Satu benih dari Bakul A sudah dipilih.</p>
     :pairs>0?<p><Check className="inline size-4 align-text-bottom" aria-hidden="true"/> {pairs} daripada {limit} pasangan siap.</p>
     :<p>Dua benih, satu dari setiap bakul, menjadi satu pasangan.</p>}
    {show&&<p>Bakul B ada {b-a} benih tanpa pasangan. Jadi, Bakul B ada lebih banyak benih.</p>}
  </div>
  {done&&<button type="button" className={button} onClick={show?onNext:()=>S(true)}>{show?(practice?"Bandingkan sendiri":"Bandingkan bekalan"):"Lihat benih tanpa pasangan"}</button>}
 </div>;
}
function Quantities({n,highlight,label,showTotal=true,showLooseCount=false}){
 const tens=Math.floor(n/10),ones=n%10;
 return <div className="lk-box lk-quantity">
   <h3>{label}</h3>{showTotal&&<p className="lk-amount">{n} benih</p>}
   <div className={highlight==="puluh"?"lk-group lk-highlight":"lk-group"}><p>Dulang penuh</p>
     <div className="lk-trays" role="img" aria-label={tens+" dulang, sepuluh benih setiap dulang"}>
       {tens===0?<span>Tiada</span>:seq(tens).map(i=><span className="lk-tray" key={i} aria-hidden="true">{seq(10).map(j=><i key={j}/>)}</span>)}
     </div>
   </div>
   <div className={highlight==="sa"?"lk-group lk-highlight":"lk-group"}><p>Benih di luar dulang</p>
     {showLooseCount&&<p className="lk-recall-count">{ones} benih</p>}
     <div className="lk-loose" role="img" aria-label={ones+" biji benih di luar dulang"}>
       {ones===0?<span>Tiada</span>:seq(ones).map(i=><i key={i} aria-hidden="true"/>)}
     </div>
   </div>
 </div>;
}
function CompareModels({model,second,onNext}){
 const [phase,P]=useState(0),{a,b}=model;
 const highlight=phase&&second?"sa":"puluh";
 const aTrays=Math.floor(a/10),bTrays=Math.floor(b/10);
 return <div className="lk-section">
   <ReviewNarration slot={phase===0?(second?"teroka-2":"teroka-1"):a===(second?53:29)&&b===(second?58:34)?(second?"teroka-2-jawapan":"teroka-1-jawapan"):null}/>
   <p className="lk-prompt">{phase===0?"Bandingkan dulang penuh dahulu.":second?"Lihat benih di luar dulang.":"Lihat semula bilangan dulang penuh."}</p>
   <p>Satu dulang penuh ada 10 benih.</p>
   <div className="lk-baskets"><Quantities n={a} label="Bekalan A" highlight={highlight}/><Quantities n={b} label="Bekalan B" highlight={highlight}/></div>
   {phase===1&&<div className="lk-feedback space-y-1" role="status">
     {second?<p>Kedua-dua bekalan ada {aTrays} dulang penuh. Di luar dulang, A ada {a%10} benih dan B ada {b%10} benih.</p>
       :<><p>A ada {aTrays} dulang penuh. B ada {bTrays} dulang penuh.</p><p>A ada lebih banyak benih di luar dulang, tetapi jumlah benih B lebih besar.</p></>}
     <p className="font-bold">{b} lebih daripada {a}. {a} kurang daripada {b}.</p>
   </div>}
   <button type="button" className={button} onClick={()=>phase?onNext():P(1)}>{phase?(second?"Lihat garis nombor":"Lihat dulang sama banyak"):(second?"Semak benih di luar":"Semak bilangan dulang")}</button>
 </div>;
}
function NumberLine({line,onNext}){
 const {a,b,min,max}=line, kecil=Math.min(a,b), besar=Math.max(a,b);
 return <div className="lk-section">
  <ReviewNarration slot={kecil===46&&besar===47?"teroka-3":null}/>
  <p className="lk-prompt">Lihat dua nombor yang ditanda.</p>
  <figure className="lk-number-figure" aria-label={"Garis nombor "+min+" hingga "+max}>
   <div className="lk-line" style={{"--ticks":max-min+1}}>
    {seq(max-min+1).map(i=>{const n=min+i;return <span className="lk-tick" data-value={n===kecil?"smaller":n===besar?"larger":undefined} key={n}><b>{n}</b></span>;})}
   </div>
   <figcaption><span>Kecil di kiri</span><span>Besar di kanan</span></figcaption>
  </figure>
  <p className="lk-feedback">{kecil} di sebelah kiri {besar}. Jadi, {kecil} kurang daripada {besar}.</p>
  <button type="button" className={button} onClick={onNext}>Cuba sendiri</button>
 </div>;
}
function Question({q,onNext,next,onCorrect,audioIndex,practiceAudio}){
 const voice=useReviewAnswerAudio();
 const [choice,C]=useState(null),ref=useRef(null);
 const right=q.correctIndex===choice;
 useEffect(()=>{if(right)ref.current?.focus();},[right]);
 const spoken=useReviewedChoices("more",choice===null?(practiceAudio?"cuba":reviewQuestionSlot(audioIndex,"ask")):null,q.instruction,q.options);
 return <div className="lk-section"><ReviewNarration onClock={spoken.onClock} waiting={voice.waiting} slot={practiceAudio?(choice===null?"cuba":right?"cuba-jawapan":"cuba-petunjuk"):reviewQuestionSlot(audioIndex,choice===null?"ask":right?"correct":"retry")}/><p className="lk-prompt">{q.instruction}</p>
 <div className="lk-baskets"><Quantities n={q.a} label="Bekalan A"/><Quantities n={q.b} label="Bekalan B"/></div>
 <div className="sq-choice-row" role="group" aria-label="Pilihan jawapan">{q.options.map((val,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} type="button" key={val} className="lk-option" aria-pressed={i===choice} disabled={right} onClick={()=>{if(right)return;C(i);if(i===q.correctIndex)voice.reward(onCorrect);}}>{val}</button>)}</div>
 {choice!==null&&<p className="lk-feedback" role="status">{right?"Betul! "+q.explanation:q.hint}</p>}
 {right&&<button type="button" ref={ref} className={button} onClick={()=>onNext(q.options[choice])}>{next}</button>}</div>;
}
export default function LebihKurangJourney({blocks,onMap,student=false}){
 const progress=useReviewNumberProgress();
 const [pairedPractice,setPairedPractice]=useState(false);
 const [step,S]=useState(-1),[part,P]=useState(0),[index,I]=useState(0),[bonus,B]=useState(false),[done,D]=useState(false),[recall,setRecall]=useState(false),head=useRef(null);
 const [,,concept,worked,practice,quiz]=useMemo(()=>blocks.map(x=>x.content),[blocks]);
 const celebration=useDraftPracticeCelebration(step===5&&!done?index:null);
 const q=quiz.questions[index];
 const phase=step<1?0:step<4?1:step===4?2:step===6?3:4;
 const isEnding=step===5&&(done||index===5&&!bonus);
 useEffect(()=>{if(step>=0)head.current?.focus();},[step,part,index,bonus,done]);
 return <section className="sq-lesson-frame lk-shell" aria-label={(student?"Pengembaraan ":"Pratonton ")+"Lebih atau Kurang"}>
 <header className="lk-head"><p>Kebun Suku Penyu · Lebih atau Kurang</p><h2 ref={head} tabIndex={-1}>{done?"Misi selesai!":step<0?BANDING_TITLE:step===6?"Ingat":steps[step]}</h2></header>
 <div className="lk-body"><SukuTrail stage={phase} furthest={phase} complete={done||step===5&&index>=5}/>
 <div data-lk-stage={phase} className={isEnding?"lk-stage-finish":"lk-stage"}>
 <ReviewNarrationSwitch/><ReviewNarration slot={step<0?"sapaan":step===0?"misi":step===6?recall?"ingat-jawapan":"ingat":null}/>
 {step<0&&<SukuWelcome action={<button type="button" className={button} onClick={()=>S(0)}>Mula pengembaraan</button>}>
   Jom ke batas kebun! Suku ada dua bakul benih untuk kita bandingkan.
 </SukuWelcome>}
 {step===0&&<div className="lk-story">{STORY_ART&&<MissionStoryFrame src={STORY_ART} alt="Suku Penyu melihat dua bakul bekalan benih di kebun." width={1080} height={720} />}<div className="lk-section"><p className="lk-prompt">“{BANDING_MISSION}”</p><button className={button} onClick={()=>S(1)}>Jom padankan</button></div></div>}
 {step===1&&<Pairing {...concept.pairing} onNext={()=>S(2)}/>}
 {step===2&&<CompareModels key={part} model={part===0?concept.compare:concept.compareOnes} second={part===1} onNext={()=>part===0?P(1):S(3)}/>}
 {step===3&&<NumberLine line={worked.line} onNext={()=>S(4)}/>}
 {step===4&&!pairedPractice&&<Pairing key="pairing-cuba" practice a={3} b={5} onNext={()=>setPairedPractice(true)}/>}
 {step===4&&pairedPractice&&<Question practiceAudio q={practice.question} next="Buka kad imbas" onNext={()=>S(6)}/>}
 {step===6&&<RecallReveal prompt="Jika dulang penuh sama banyak, apa yang kita bandingkan seterusnya?"
   answer={<>Bandingkan benih di luar dulang. Itulah bilangan sa. <strong>{concept.compareOnes.a%10} benih kurang daripada {concept.compareOnes.b%10} benih.</strong></>}
   revealed={recall} onReveal={()=>setRecall(v=>!v)} onNext={()=>S(5)}>
   <figure className="lk-recall-visual" aria-label="Dua bekalan dengan bilangan dulang penuh yang sama">
    <div className="lk-baskets">
     <Quantities n={concept.compareOnes.a} label="Bekalan A" showTotal={false} highlight={recall?"sa":undefined} showLooseCount={recall}/>
     <Quantities n={concept.compareOnes.b} label="Bekalan B" showTotal={false} highlight={recall?"sa":undefined} showLooseCount={recall}/>
    </div>
    <figcaption>{recall?"Lihat kumpulan benih yang ditanda.":"Lihat kedua-dua bekalan dahulu."}</figcaption>
   </figure>
 </RecallReveal>}
 {step===5&&(done?<SukuMissionSuccess mission="more" onMap={onMap}/>:index===5&&!bonus?<SukuMissionSuccess mission="more" onMap={onMap} onBonus={()=>B(true)}/>:<div className="lk-section"><p className="lk-quiz-count">{index<5?"Latihan utama":"Bonus pilihan"} · Soalan {index%5+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Question audioIndex={index} key={index} q={q} onCorrect={celebration.reward} next={index===4?"Selesai latihan utama":index===9?"Tamat pengembaraan":"Soalan seterusnya"} onNext={answer=>progress.take(index,answer,()=>index===9?D(true):I(index+1))}/></div>)}
 </div>
 {!student&&<p className="lk-foot">Pratonton sahaja. Tiada TP, syiling atau XP.</p>}
 </div></section>;
}
