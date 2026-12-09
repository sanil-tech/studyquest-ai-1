import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import SukuWelcome from "./SukuWelcome";
import { ArrowRight, Check, Hand } from "lucide-react";
import { bandingPairingState, markBandingSeed } from "@/lib/bandingPairing.mjs";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {BANDING_MISSION,BANDING_TITLE} from "../../../base44/shared/lebihKurang.mjs";
import "./lebihKurangJourney.css";

import STORY_ART from "@/assets/images/dua-bakul-suku.webp";
const steps=["Cerita","Padankan benih","Banding puluh dan sa","Garis nombor","Cuba sendiri","Pengukuhan"];
const button="lk-action";
const seq=n=>Array.from({length:n},(_,i)=>i);
function Pairing({a,b,onNext}){
 const [marked,M]=useState([0,0]),[show,S]=useState(false);
 const {pairs,limit,done,next}=bandingPairingState(marked,a,b);
 const baskets=["A","B"];
 return <div className="lk-section lk-pairing">
  <div className="lk-pair-steps" aria-label="Urutan membuat satu pasangan">
    {baskets.map((label,side)=><React.Fragment key={label}>
      {side===1&&<ArrowRight aria-hidden="true" className="size-4"/>}
      <span className="lk-pair-step" data-current={next===side} aria-current={next===side?"step":undefined}><b>{side+1}</b> Bakul {label}</span>
    </React.Fragment>)}
  </div>
  <p className="lk-pair-direction">{done?"Semua pasangan sudah dibuat.":next===0?"Mula di Bakul A. Ketik benih bergaris biru.":"Sekarang ke Bakul B. Ketik benih bergaris biru."}</p>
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
    {next===1?<p>Benih A dipilih. Pilih benih B untuk melengkapkan pasangan {pairs+1}.</p>
     :pairs>0?<p><Check className="inline size-4 align-text-bottom" aria-hidden="true"/> {pairs} daripada {limit} pasangan siap.</p>
     :<p>Dua benih, satu dari setiap bakul, menjadi satu pasangan.</p>}
    {show&&<p>Bakul B ada {b-a} benih tanpa pasangan. {b} lebih daripada {a}; {a} kurang daripada {b}.</p>}
  </div>
  {done&&<button type="button" className={button} onClick={show?onNext:()=>S(true)}>{show?"Banding nombor lebih besar":"Lihat baki benih"}</button>}
 </div>;
}
function Quantities({n,highlight}){
 const tens=Math.floor(n/10),ones=n%10;
 return <div className="lk-box"><h3>{n} benih</h3><div className={highlight==="puluh"?"lk-group lk-highlight":"lk-group"}><p>Dulang penuh</p><div className="lk-trays" role="img" aria-label={tens+" dulang, sepuluh benih setiap dulang"}>{tens===0?<span>Tiada</span>:seq(tens).map(i=><span className="lk-tray" key={i} aria-hidden="true">{seq(10).map(j=><i key={j}/>)}</span>)}</div></div><div className={highlight==="sa"?"lk-group lk-highlight":"lk-group"}><p>Benih di luar</p><div className="lk-loose" role="img" aria-label={ones+" biji benih di luar dulang"}>{ones===0?<span>Tiada</span>:seq(ones).map(i=><i key={i} aria-hidden="true"/>)}</div></div></div>;
}
function CompareModels({model,second,onNext}){
 const [phase,P]=useState(0),{a,b}=model;
 return <div className="lk-section"><p>{phase===0?"Lihat dua bekalan. Bandingkan dulang penuh dahulu.":second?"Bilangan dulang sama. Sekarang bandingkan benih di luar.":"Tiga dulang penuh lebih banyak daripada dua, walaupun benih di luarnya lebih sedikit."}</p>
 <div className="lk-baskets"><Quantities n={a} highlight={phase&&second?"sa":"puluh"}/><Quantities n={b} highlight={phase&&second?"sa":"puluh"}/></div>
 <p role="status">{phase===1?b+" lebih daripada "+a+". "+a+" kurang daripada "+b+".":""}</p>
 <button className={button} onClick={()=>phase?onNext():P(1)}>{phase?(second?"Lihat garis nombor":"Cuba jika dulang sama banyak"):(second?"Banding benih di luar":"Semak bilangan dulang")}</button></div>;
}
function NumberLine({line,onNext}){
 const {a,b,min,max}=line, kecil=Math.min(a,b), besar=Math.max(a,b);
 return <div className="lk-section"><p>Lihat kedudukan {kecil} dan {besar} pada garis nombor.</p>
 <div className="lk-line" aria-label={"Garis nombor "+min+" hingga "+max}>{seq(max-min+1).map(i=>{const n=min+i;return <span key={n}>{n===a||n===b?<strong>{n}</strong>:n}</span>;})}</div>
 <p>{kecil} di sebelah kiri {besar}. Jadi {kecil} kurang daripada {besar}.</p>
 <button className={button} onClick={onNext}>Cuba sendiri</button></div>;
}
function Question({q,onNext,next,onCorrect}){
 const [choice,C]=useState(null),ref=useRef(null);
 const right=q.correctIndex===choice;
 useEffect(()=>{if(right)ref.current?.focus();},[right]);
 return <div className="lk-section"><p className="lk-prompt">{q.instruction}</p>
 <div className="lk-baskets"><Quantities n={q.a}/><Quantities n={q.b}/></div>
 <div className="lk-options">{q.options.map((val,i)=><button type="button" key={val} className="lk-option" aria-pressed={i===choice} disabled={right} onClick={()=>{if(right)return;C(i);if(i===q.correctIndex)onCorrect?.();}}>{val}</button>)}</div>
 <p role="status">{choice===null?"":right?"Betul! "+q.explanation:q.hint}</p>
 {right&&<button ref={ref} className={button} onClick={onNext}>{next}</button>}</div>;
}
export default function LebihKurangJourney({blocks,onMap}){
 const [step,S]=useState(-1),[part,P]=useState(0),[index,I]=useState(0),[bonus,B]=useState(false),[done,D]=useState(false),[recall,setRecall]=useState(false),head=useRef(null);
 const [,,concept,worked,practice,quiz]=useMemo(()=>blocks.map(x=>x.content),[blocks]);
 const celebration=useDraftPracticeCelebration(step===5&&!done?index:null);
 const q=quiz.questions[index];
 const phase=step<1?0:step<4?1:step===4?2:step===6?3:4;
 useEffect(()=>{if(step>=0)head.current?.focus();},[step,part,index,bonus,done]);
 return <section className="lk-shell" aria-label="Pratonton Lebih atau Kurang">
 <header className="lk-head"><p>Kebun Suku Penyu · Lebih atau Kurang</p><h2 ref={head} tabIndex={-1}>{done?"Misi selesai!":step<0?BANDING_TITLE:step===6?"Ingat":steps[step]}</h2></header>
 <div className="lk-body"><SukuTrail stage={phase} furthest={phase} complete={done||step===5&&index>=5}/>
 {step<0&&<div className="mt-3"><SukuWelcome action={<button type="button" className={button} onClick={()=>S(0)}>Mula pengembaraan</button>}>
   Jom ke batas kebun! Suku ada dua bakul benih untuk kita bandingkan.
 </SukuWelcome></div>}
 {step===0&&<div className="lk-story">{STORY_ART&&<MissionStoryFrame src={STORY_ART} alt="Suku Penyu melihat dua bakul bekalan benih di kebun." width={1080} height={720} />}<div className="lk-section"><p className="lk-prompt">“{BANDING_MISSION}”</p><button className={button} onClick={()=>S(1)}>Jom padankan</button></div></div>}
 {step===1&&<Pairing {...concept.pairing} onNext={()=>S(2)}/>}
 {step===2&&<CompareModels key={part} model={part===0?concept.compare:concept.compareOnes} second={part===1} onNext={()=>part===0?P(1):S(3)}/>}
 {step===3&&<NumberLine line={worked.line} onNext={()=>S(4)}/>}
 {step===4&&<Question q={practice.question} next="Buka kad imbas" onNext={()=>S(6)}/>}
 {step===6&&<RecallReveal prompt="Jika bilangan puluh sama, bahagian mana yang kita bandingkan?" answer="Bandingkan bilangan sa." revealed={recall} onReveal={()=>setRecall(v=>!v)} onNext={()=>S(5)}/>}
 {step===5&&(done?<SukuMissionSuccess mission="more" onMap={onMap}/>:index===5&&!bonus?<SukuMissionSuccess mission="more" onMap={onMap} onBonus={()=>B(true)}/>:<div className="lk-section"><p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Question key={index} q={q} onCorrect={celebration.reward} next={index===4?"Selesai lima latihan":index===9?"Tamat pengembaraan":"Soalan seterusnya"} onNext={()=>index===9?D(true):I(index+1)}/></div>)}
 <p className="lk-foot">Pratonton sahaja. Tiada TP, syiling atau XP. Narasi Suku belum dijana.</p>
 </div></section>;
}
