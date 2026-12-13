import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {MissionPersonalGreeting} from "./SukuMissionPersonal";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,reviewQuestionSlot,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import NumberNeighborsCard from "./NumberNeighborsCard";
import NumberNeighborsRecall from "./NumberNeighborsRecall";
import NumberBoardTrack from "./NumberBoardTrack";
import {numberBoardState} from "@/lib/numberBoardTrack.mjs";
import React,{useState} from "react";
import {NumberTouchPrompt} from "./NumberTouchPrompt";
import {susunan,demo,core,bonus} from "@/data/susunanNombor.mjs";

const missionIllustration = "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/b413876d5be2fdff233a278f1d168695_pembukaan-susunan-nombor-29-31.webp";

const action="min-h-12 rounded-xl bg-teal-900 px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const tile="min-h-12 min-w-12 rounded-xl border-2 border-emerald-700 bg-white px-3 text-xl font-bold text-teal-950 disabled:opacity-50";
const panel="space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5";
const stages=["Misi","Susun papan","Cari jiran","Lompat sama jauh","Pengukuhan","Pilihan","Pilihan","Refleksi"];
function JumpDiagram({n,up,down}){
 const marks=Array.from({length:2*n+1},(_,i)=>i);
 return <figure className="space-y-2 rounded-xl border border-emerald-200 bg-teal-50 p-2 sm:p-4">
 <figcaption className="font-bold">Setiap lengkung melompat {n} petak.</figcaption>
 <svg viewBox="0 0 324 130" role="img" aria-label={`Menaik: ${up.join(", ")}. Menurun: ${down.join(", ")}. Setiap lompatan meliputi ${n} petak pada garis.`} className="w-full">
 {[up,down].map((row,i)=><g key={i} transform={`translate(0 ${i*62})`}>
 <line x1="28" y1="38" x2="296" y2="38" stroke="#326e5c" strokeWidth="2"/>
 {marks.map(j=><line key={j} x1={28+268*j/(2*n)} y1={j%n===0?33:36} x2={28+268*j/(2*n)} y2={j%n===0?44:41} stroke="#326e5c" strokeWidth="2"/>)}
 {[28,162].map(x=><g key={x} transform={`translate(${x} 0)`}>
 <path d={i?"M134 34Q67-10 3 34":"M0 34Q67-10 131 34"} fill="none" stroke={i?"#944400":"#09624d"} strokeWidth="2.5"/>
 <path d={i?"M10 25L2 34l11 1":"M121 25l11 9-11 1"} fill="none" stroke={i?"#944400":"#09624d"} strokeWidth="2.5" strokeLinecap="round"/>
 </g>)}
 {(i?[...row].reverse():row).map((val,j)=><text key={val} x={28+j*134} y="58" textAnchor="middle" fill="#183d32" fontWeight="700" fontSize="16">{val}</text>)}
 </g>)}
 </svg>
 <p className="text-sm">Atas: menaik ke kanan. Bawah: menurun ke kiri.</p>
 </figure>;
}
function TapNumberLine({onNext}){
 const [place,setPlace]=useState(33),[retry,setRetry]=useState(false);
 const complete=place===29;
 return <div className={panel}>
  <NumberTouchPrompt name="jump"/>
  <div className="overflow-x-auto" role="group" aria-label="Petak pada garis nombor"><div className="grid min-w-[17.75rem] grid-cols-6 gap-1">
   {[29,30,31,32,33,34].map(n=><button type="button" key={n} className={tile+" !min-w-11 !px-1"+(n===place?" !bg-emerald-100":"")} aria-pressed={n===place} disabled={complete} onClick={()=>{if(n===place-1){setPlace(n);setRetry(false);}else setRetry(true);}}>{n}</button>)}
  </div></div>
  <p role="status">{retry?"Sentuh petak betul-betul di kiri nombor sekarang.":complete?"Dua lompatan siap.":place===31?"Satu lompatan siap. Ulang sekali lagi.":(33-place)%2+" daripada 2 petak."}</p>
  {complete&&<button type="button" className={action} onClick={onNext}>Cuba isi nombor</button>}
 </div>;
}
function Question({q,next,lastLabel,onCorrect,audioIndex}){
 const voice=useReviewAnswerAudio();
 const [chosen,C]=useState([]),[wrong,W]=useState(false);
 const sorted=q.kind==="sort",length=sorted?q.answer.length:1,done=chosen.length===length;
 const pick=n=>{if(done)return;const expected=sorted?q.answer[chosen.length]:q.answer;if(n===expected){C([...chosen,n]);W(false);if(chosen.length+1===length)voice.reward(onCorrect);}else W(true);};
 const board=numberBoardState(q,chosen);
 const spoken=useReviewedChoices("order",!done&&!wrong?reviewQuestionSlot(audioIndex,"ask"):null,q.prompt,q.choices);
 return <div className={panel}>
 <ReviewNarration slot={reviewQuestionSlot(audioIndex,done?"correct":wrong?"retry":"ask")} waiting={voice.waiting} onClock={spoken.onClock}/>
 <p className="text-xl font-bold leading-snug">{q.prompt}</p>
 <NumberBoardTrack {...board}/>
 <div className="sq-choice-row sq-choice-row--numbers" role="group" aria-label="Pilihan nombor">{q.choices.map((n,i)=><button data-suku-option-speaking={!chosen.includes(n)&&spoken.talking===i?"true":undefined} type="button" className={tile} key={n} disabled={done||chosen.includes(n)} onClick={()=>pick(n)}>{n}</button>)}</div>
 <p role="status" className={`rounded-lg text-base ${done?"bg-emerald-100 p-2":wrong?"bg-amber-100 p-2":""}`}>{done?q.explanation:wrong?q.hint:sorted&&chosen.length?`${chosen.length} daripada ${length} papan sudah disusun.`:""}</p>
 {done&&<button type="button" className={action} onClick={()=>next(sorted?chosen:chosen[0])}>{lastLabel||"Seterusnya"}</button>}
 </div>;
}
export default function SusunanNomborPreview({onMap,student=false}){
 const progress=useReviewNumberProgress();
 const [step,S]=useState(0),[index,I]=useState(0),[model,M]=useState(0),[practice,R]=useState(false),[hint,H]=useState(false),[stepped,setStepped]=useState(false);
 const celebration=useDraftPracticeCelebration(step===4||step===6?step+":"+index:null);
 const [n,up,down]=susunan.stages[2].models[model];
 const phase=step===0?0:step<3||step===3&&!practice?1:step===3?2:step===8?3:4;
 return <section aria-label={(student?"Pengembaraan ":"Pratonton ")+"Susunan Nombor"} className="sq-lesson-frame space-y-4 rounded-2xl border border-teal-200 bg-emerald-50 p-3 text-teal-950 sm:p-7">
 <header className="space-y-2 rounded-xl bg-teal-950 p-4 text-white sm:p-5">
 <p className="text-sm font-bold text-emerald-100">Kebun Suku Penyu · Susunan Nombor</p>
 <h2 className="text-xl font-bold leading-tight sm:text-3xl">{step===7?"Misi selesai!":step===0?susunan.title:step===8?"Ingat":stages[step]}</h2>
 </header>
 <SukuTrail stage={phase} furthest={phase} complete={step>=5&&step<=7}/>
 <ReviewNarrationSwitch/><ReviewNarration slot={step===0?"misi":step===3&&!practice?(n===2?"teroka-2":"lompat-"+n):step===8?(hint?"ingat-jawapan":"ingat"):null}/>
 {step===0&&<><MissionPersonalGreeting/><MissionStoryFrame src={missionIllustration} width={1200} height={800} alt="Papan kayu 29 di kiri dan 31 di kanan. Suku Penyu memegang papan tanpa nombor di atas ruang kosong di antara kedua-duanya."/><div className={panel}><div><h3 className="font-bold">Cerita permulaan</h3><p>{susunan.story}</p></div><div><h3 className="font-bold">Misi kamu</h3><p className="text-lg font-semibold">“{susunan.mission}”</p></div><button type="button" className={action} onClick={()=>S(1)}>Mula pengembaraan</button></div></>}
 {step===1&&<><div className="grid gap-2 sm:grid-cols-2"><NumberBoardTrack values={[14,15,16]} caption="Menaik: kecil ke besar"/><NumberBoardTrack values={[16,15,14]} tone="gold" caption="Menurun: besar ke kecil"/></div><Question key="demo-1" audioIndex={0} q={demo[0]} next={()=>S(2)} lastLabel="Cari nombor jiran"/></>}
 {step===2&&<NumberNeighborsCard renderAudio={slot=><ReviewNarration slot={slot}/>} onNext={()=>S(3)}/>}
 {step===3&&!practice&&<div className={panel}><p>Lihat satu jenis lompatan pada satu masa.</p><div className="sq-choice-row" role="group" aria-label="Pilih saiz lompatan">{susunan.stages[2].models.slice(0,4).map(([size],i)=><button type="button" key={size} className={tile} aria-pressed={i===model} style={i===model?{backgroundColor:"#a7f3d0"}:undefined} onClick={()=>M(i)}>{size} petak</button>)}</div><JumpDiagram n={n} up={up} down={down}/><button type="button" className={action} onClick={()=>R(true)}>Cuba satu lompatan</button></div>}
 {step===3&&practice&&!stepped&&<TapNumberLine onNext={()=>setStepped(true)}/>}
 {step===3&&practice&&stepped&&<Question key="demo-2" audioIndex={1} q={demo[1]} next={()=>S(8)} lastLabel="Buka kad imbas"/>}
 {step===8&&<RecallReveal prompt="Nombor manakah yang betul-betul sebelum 30?" answer="29 betul-betul sebelum 30. Lihat papan di sebelah kiri 30." revealed={hint} onReveal={()=>H(v=>!v)} onNext={()=>S(4)}><NumberNeighborsRecall revealed={hint}/></RecallReveal>}
 {step===4&&<><p className="font-bold">Latihan {index+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Question key={core[index].id} audioIndex={index+2} q={core[index]} onCorrect={celebration.reward} next={answer=>progress.take(index,answer,()=>index===4?(I(0),S(5)):I(index+1))}/></>}
 {step===5&&<SukuMissionSuccess mission="order" onMap={onMap} onBonus={()=>S(6)}/>}
 {step===6&&<><p className="font-bold">Soalan pilihan {index+1} daripada 5</p>{index===2&&<JumpDiagram n={4} up={susunan.stages[2].models[4][1]} down={susunan.stages[2].models[4][2]}/>}<PracticeSoundSwitch celebration={celebration}/><Question key={bonus[index].id} audioIndex={index+7} q={bonus[index]} onCorrect={celebration.reward} next={answer=>progress.take(index+5,answer,()=>index===4?S(7):I(index+1))}/></>}
 {step===7&&<SukuMissionSuccess mission="order" onMap={onMap}/>}
 {!student&&<p className="text-sm">Pratonton draf · Tiada TP, XP atau syiling</p>}
 </section>;
}
