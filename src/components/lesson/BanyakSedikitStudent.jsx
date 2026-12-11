import {MissionPersonalGreeting,NumberMissionPraise} from "./SukuMissionPersonal";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import React,{useContext,useMemo,useState} from "react";
import ReviewNarration,{ReviewNarrationSwitch} from "./ReviewNarration";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import RambutanMissionOutcome from "./RambutanMissionOutcome";
import {PracticeSoundSwitch,useDraftPracticeCelebration} from "./PracticeCelebration";
import {RecallReveal,RambutanPairs} from "./RecallCard";
import MissionStoryFrame from "./MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import MathVisualDiagram from "./MathVisualDiagram";
import {findCuratedMathYear1Lesson} from "@/data/kssr/matematikTahun1";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import {practiceQuestions} from "../../../base44/shared/numberCuratedQuestions.mjs";

function CompareFinish({onMap,onBonus}){
 return <section aria-label="Misi berjaya!" className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
  <ReviewNarration slot="mission-success"/>
  <img src={suku} alt="Suku Penyu" className="size-16 rounded-full object-cover"/><h3 className="text-2xl font-extrabold">Misi berjaya!</h3>
  <NumberMissionPraise mission="compare" noRecap/>
  <RambutanMissionOutcome art="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/34a7fd5a077b40a278c462f39be4b7dd_banyak-sedikit-penutup-padanan-meja.webp"/>
  <p><strong>Hari ini kamu belajar:</strong> Kumpulan yang ada buah berbaki lebih banyak. Jika tiada baki, kedua-dua kumpulan sama banyak.</p>
  <div className="flex flex-wrap gap-2"><button className={button} type="button" onClick={onMap}>Kembali ke peta</button>
  {onBonus&&<button className={neutral} type="button" onClick={onBonus}>Cuba soalan bonus</button>}</div>
 </section>;
}
export default function BanyakSedikitStudent({release,onMap,onCoreComplete,onBonusComplete,onReviewComplete}){
 const [enabled,setEnabled]=useState(true);
 const ctx=useMemo(()=>({enabled,toggle:()=>setEnabled(v=>!v),urls:Object.fromEntries(Object.entries(release.clips).map(([k,v])=>[k,v.url]))}),[enabled,release]);
 const lesson=useMemo(()=>findCuratedMathYear1Lesson({subtopic:release.name}),[release.name]);
 return <ReviewNarrationContext.Provider value={ctx}><CompareJourney lesson={lesson} title={release.name} onMap={onMap} onCoreComplete={onCoreComplete} onBonusComplete={onBonusComplete} onReviewComplete={onReviewComplete}/></ReviewNarrationContext.Provider>;
}
const button="min-h-11 max-w-full rounded-xl bg-teal-900 px-4 py-2 text-base font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const neutral="min-h-11 max-w-full rounded-xl border border-teal-700 bg-white px-4 py-2 text-base font-semibold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-70";
const card="min-w-0 space-y-4 break-words rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5";
function MobileVisual({visual}){
 return visual?<div className="mx-auto w-full min-w-0 max-w-xl overflow-x-auto"><MathVisualDiagram visual={visual}/></div>:null;
}
function CompareJourney({lesson,title,onMap,onCoreComplete,onBonusComplete,onReviewComplete}){
 const kind="compare";
 const narration=useContext(ReviewNarrationContext);
 const [stage,setStage]=useState(0),[furthest,setFurthest]=useState(0),[sample,setSample]=useState(0),[choice,setChoice]=useState(""),[reveal,setReveal]=useState(false),[index,setIndex]=useState(0),[offer,setOffer]=useState(false),[done,setDone]=useState(false);
 const [reward,setReward]=useState(null);
 const [savedAnswers,setSavedAnswers]=useState([]);
 const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState("");
 async function advance(){
   if(saving)return;
   setWaitingAudio(false);
   const answers=[...savedAnswers.slice(0,index),q.choices.indexOf(choice)];
   const submit=index===4?onCoreComplete:index===9?onBonusComplete:null;
   if(submit){
     setSaving(true);setSaveError("");
     try{setReward(await submit(answers.slice(index-4,index+1)));}catch(error){setSaveError(error?.message||"Ganjaran belum disimpan. Tekan butang untuk cuba lagi.");return;}
     finally{setSaving(false);}
   }
   setSavedAnswers(answers);
   if(index===4){setOffer(true);return;}
   if(index===9){setDone(true);onReviewComplete?.();return;}
   setChoice("");setIndex(i=>i+1);
 }
 const celebration=useDraftPracticeCelebration(stage===4&&!done?(!offer?index:null):null);
 const [waitingAudio,setWaitingAudio]=useState(false);
 const blocks=Object.fromEntries((lesson?.blocks??[]).map(b=>[b.block_type,b.content]));
 const story=blocks.STORY_HOOK;
 if(!story||!blocks.CONCEPT_CPA||!blocks.WORKED_EXAMPLE)return <p role="alert">Modul asal tidak dapat dimuatkan.</p>;
 const concept=blocks.CONCEPT_CPA, example=blocks.WORKED_EXAMPLE;
 const q=practiceQuestions(kind)[index];
 const c=[concept.concrete,concept.pictorial,{...concept.abstract,title:"Banyak, sedikit atau sama banyak"},{
  title:"Contoh padanan",explanation:example.correct_reasoning||example.problem_statement,visual:example.visual
 }][sample];
 const go=s=>{if(s===stage)return;setWaitingAudio(false);setStage(s);setFurthest(prev=>Math.max(prev,s));setChoice("");setReveal(false);};
 const tryStem="Bandingkan kumpulan 4 buah dengan kumpulan 7 buah. Kumpulan 4 buah …";
 const tryAnswer="lebih sedikit";
 const choices=["lebih sedikit","sama banyak","lebih banyak"];
 const flash={front:"Lihat dua baris buah. Ada buah yang tidak berpasangan?",back:<>Tiada buah berbaki. Kedua-dua kumpulan <strong>sama banyak</strong>.</>};
 const slot=done?null:stage===0?"misi":stage===1?"teroka-"+sample:stage===2?(choice?(choice===tryAnswer?"cuba-jawapan":"cuba-petunjuk"):"cuba"):stage===3?(reveal?"ingat-jawapan":"ingat"):offer?null:(choice?(choice===q.answer?"jawapan-":"petunjuk-"):"soalan-")+index;
 return <section aria-label={"Pengembaraan "+title} className="mx-auto w-full max-w-2xl min-w-0 space-y-4 text-teal-950">
  <h2 className="break-words text-2xl font-extrabold">{title}</h2>
  <SukuTrail stage={stage} furthest={furthest} complete={done||offer||index>=5} onGoTo={done||offer||index>=5?undefined:go}/>
  {(offer||done)&&<SubtopicRewardNotice audioEnabled={narration?.enabled&&celebration.sound} reward={reward}/> }
  <ReviewNarrationSwitch/><ReviewNarration slot={slot} waiting={waitingAudio}/>
  {done?<CompareFinish onMap={onMap}/>:<>
  {stage===0&&<div className={card}><MissionPersonalGreeting/>
   <MissionStoryFrame src={story.image_url} alt="Aina dan Adam membandingkan buah di kebun." />
   <h3 className="text-xl font-bold">Misi Suku Penyu</h3><p>{story.story_text}</p><p>{story.help_continuation}</p>
   <button type="button" className={button} onClick={()=>go(1)}>Mula pengembaraan</button>
  </div>}
  {stage===1&&<div className={card}><p className="text-sm font-semibold">Contoh {sample+1} daripada 4</p>
   <h3 className="text-xl font-bold">{c.title}</h3>
   <MobileVisual visual={c.visual}/><p className="whitespace-pre-line">{c.explanation}</p>
   <button type="button" className={button} onClick={()=>sample===3?go(2):setSample(i=>i+1)}>{sample===3?"Cuba sendiri":"Contoh seterusnya"}</button></div>}
  {stage===2&&<div className={card}><h3 className="text-xl font-bold">Cuba bersama Suku</h3><p>{tryStem}</p><MobileVisual visual={{type:"compare_groups",topLabel:"Kumpulan A",topCount:4,topItem:"rambutan",bottomLabel:"Kumpulan B",bottomCount:7,bottomItem:"rambutan",showPairing:false}}/>
   <div className="mx-auto grid w-full max-w-md gap-2 sm:grid-cols-3" role="group" aria-label="Pilihan jawapan">{choices.map(c=><button type="button" className={neutral} aria-pressed={choice===c} disabled={choice===tryAnswer} key={c} onClick={()=>setChoice(c)}>{c}</button>)}</div>
   {choice&&<p role="status">{choice===tryAnswer?"Betul! Kumpulan 7 ada tiga buah berbaki. Jadi kumpulan 4 lebih sedikit.":"Cuba padankan dua kumpulan itu satu dengan satu."}</p>}
   {choice===tryAnswer&&<button type="button" className={button} onClick={()=>go(3)}>Buka kad imbas</button>}
  </div>}
  {stage===3&&<RecallReveal prompt={flash.front} answer={flash.back} revealed={reveal} onReveal={()=>setReveal(v=>!v)} onNext={()=>go(4)}><RambutanPairs revealed={reveal}/></RecallReveal>}
  {stage===4&&!done&&!offer&&<PracticeSoundSwitch celebration={celebration}/>}
  {stage===4&&(offer?<CompareFinish onMap={onMap} onBonus={()=>{setIndex(5);setChoice("");setOffer(false);}}/>:<div className={card}><p>{index<5?"Teras":"Pilihan"} · Soalan {index%5+1} daripada 5</p><h3 className="text-xl font-bold">{q.stem}</h3><MobileVisual visual={q.visual}/>
    <div className="mx-auto grid w-full max-w-md gap-2 sm:grid-cols-3" role="group" aria-label="Pilihan jawapan">{q.choices.map(c=><button type="button" className={neutral} key={c} aria-pressed={choice===c} disabled={choice===q.answer} onClick={()=>{if(choice===q.answer)return;setChoice(c);if(c===q.answer){setWaitingAudio(true);if(!celebration.reward(()=>setWaitingAudio(false)))setWaitingAudio(false);}}}>{c}</button>)}</div>
    {choice&&<p role="status">{choice===q.answer?q.explanation:q.hint}</p>}
    {saveError&&<p role="alert">{saveError}</p>}{choice===q.answer&&<button type="button" className={button} disabled={saving} onClick={advance}>{index===9?"Tamat pengembaraan":index===4?"Selesai latihan teras":"Soalan seterusnya"}</button>}
  </div>)}
  </>}
 </section>;
}
