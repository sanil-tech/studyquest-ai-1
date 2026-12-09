import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {BANDING_MISSION,BANDING_TITLE} from "../../../base44/shared/lebihKurang.mjs";
import "./lebihKurangJourney.css";

import STORY_ART from "@/assets/images/dua-bakul-suku.webp";
const steps=["Cerita","Padankan benih","Banding puluh dan sa","Garis nombor","Cuba sendiri","Pengukuhan"];
const button="lk-action";
const seq=n=>Array.from({length:n},(_,i)=>i);
function Pairing({a,b,onNext}){
 const [marked,M]=useState([0,0]),[show,S]=useState(false);
 const pairs=Math.min(...marked),done=pairs===Math.min(a,b);
 return <div className="lk-section"><p>Ketik satu benih di setiap bakul untuk membuat satu pasangan.</p>
 <div className="lk-baskets">{[a,b].map((count,side)=><div className="lk-box" key={side}><h3>Bakul {side?"B":"A"}</h3><div className="lk-seeds">{seq(count).map(i=>{
 const selected=i<marked[side],available=!selected&&i===marked[side]&&!done&&marked[side]<=marked[1-side];
 return <button className="lk-seed" data-pair={i<pairs} data-left={show&&i>=pairs} key={i} type="button" disabled={!available} onClick={()=>M(previous=>previous.map((n,s)=>s===side?n+1:n))} aria-label={"Bakul "+(side?"B":"A")+", benih "+(i+1)} aria-pressed={selected}><i aria-hidden="true"/>{i<pairs&&<span aria-hidden="true">✓</span>}</button>;
 })}</div></div>)}</div>
 <p role="status">{show?"Bakul B masih ada "+(b-a)+" benih tanpa pasangan. "+b+" lebih daripada "+a+"; "+a+" kurang daripada "+b+".":done?"Semak bakul yang masih ada benih tanpa pasangan.":pairs+" pasangan. "+(marked[0]>marked[1]?"Sekarang ketik benih Bakul B.":marked[1]>marked[0]?"Sekarang ketik benih Bakul A.":"Pilih benih untuk pasangan seterusnya.")}</p>
 {done&&<button className={button} onClick={show?onNext:()=>S(true)}>{show?"Banding nombor lebih besar":"Lihat baki benih"}</button>}</div>;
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
export default function LebihKurangJourney({blocks}){
 const [step,S]=useState(-1),[part,P]=useState(0),[index,I]=useState(0),[bonus,B]=useState(false),[done,D]=useState(false),[recall,setRecall]=useState(false),head=useRef(null);
 const [,objective,concept,worked,practice,quiz,takeaway,end]=useMemo(()=>blocks.map(x=>x.content),[blocks]);
 const celebration=useDraftPracticeCelebration(step===5&&!done?index:null);
 const q=quiz.questions[index];
 const phase=step<1?0:step<4?1:step===4?2:step===6?3:4;
 useEffect(()=>{if(step>=0)head.current?.focus();},[step,part,index,bonus,done]);
 return <section className="lk-shell" aria-label="Pratonton Lebih atau Kurang">
 <header className="lk-head"><p>Kebun Suku Penyu · Lebih atau Kurang</p><h2 ref={head} tabIndex={-1}>{done?"Misi selesai!":step<0?BANDING_TITLE:step===6?"Ingat":steps[step]}</h2></header>
 <div className="lk-body"><SukuTrail stage={phase} furthest={phase} complete={done}/>
 {step<0&&<button className={button} onClick={()=>S(0)}>Mula pengembaraan</button>}
 {step===0&&<div className="lk-story">{STORY_ART&&<MissionStoryFrame src={STORY_ART} alt="Suku Penyu melihat dua bakul bekalan benih di kebun." width={1080} height={720} />}<div className="lk-section"><p className="lk-prompt">“{BANDING_MISSION}”</p><button className={button} onClick={()=>S(1)}>Jom padankan</button></div></div>}
 {step===1&&<Pairing {...concept.pairing} onNext={()=>S(2)}/>}
 {step===2&&<CompareModels key={part} model={part===0?concept.compare:concept.compareOnes} second={part===1} onNext={()=>part===0?P(1):S(3)}/>}
 {step===3&&<NumberLine line={worked.line} onNext={()=>S(4)}/>}
 {step===4&&<Question q={practice.question} next="Buka kad imbas" onNext={()=>S(6)}/>}
 {step===6&&<RecallReveal prompt="Jika bilangan puluh sama, bahagian mana yang kita bandingkan?" answer="Bandingkan bilangan sa." revealed={recall} onReveal={()=>setRecall(v=>!v)} onNext={()=>S(5)}/>}
 {step===5&&(done?<div className="lk-section"><p role="status">{end.text}</p><p>{takeaway.text}</p><p>{objective.text}</p></div>:index===5&&!bonus?<div className="lk-section"><p>Lima latihan selesai. Kamu boleh tamatkan misi atau cuba lima soalan pilihan.</p><div className="lk-actions"><button className={button} onClick={()=>B(true)}>Cuba 5 soalan pilihan</button><button className="lk-option" onClick={()=>D(true)}>Tamat pengembaraan</button></div></div>:<div className="lk-section"><p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Question key={index} q={q} onCorrect={celebration.reward} next={index===4?"Selesai lima latihan":index===9?"Tamat pengembaraan":"Soalan seterusnya"} onNext={()=>index===9?D(true):I(index+1)}/></div>)}
 <p className="lk-foot">Pratonton sahaja. Tiada TP, syiling atau XP. Narasi Suku belum dijana.</p>
 </div></section>;
}
