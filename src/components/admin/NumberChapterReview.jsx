import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {MissionPersonalGreeting} from "@/components/lesson/SukuMissionPersonal";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch} from "@/components/lesson/ReviewNarration";
import {NumberTouchPrompt,numberTouchTile} from "@/components/lesson/NumberTouchPrompt";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import {findNarration,narrationKeys,readNumberNarration} from "@/lib/reviewedNumberNarration";
import {base44} from "@/api/base44Client";
import {readReviewLeda} from "@/lib/reviewedNumberLeda";
import {ReviewLedaPreviewContext} from "@/lib/reviewLedaPreviewContext";
import {findReviewedEnding,withReviewedMissionEnding} from "../../../base44/shared/reviewedNumberEnding.mjs";
import RambutanMissionOutcome from "@/components/lesson/RambutanMissionOutcome";
import BundarMissionOutcome from "@/components/lesson/BundarMissionOutcome";
import BundarDistanceGuide from "@/components/lesson/BundarDistanceGuide";
import BundarMissionDrive from "@/components/lesson/BundarMissionDrive";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal, RambutanPairs } from "@/components/lesson/RecallCard";
import siftArt from "@/assets/images/kenali-sifar-storybook.webp";
import tenArt from "@/assets/images/story_guli_bakul_bilik_1796077480061.jpg";
import twentyArt from "@/assets/images/kenali-11-20-storybook.webp";
import writeTwentyArt from "@/assets/images/tulis-11-20-storybook.webp";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import React,{useEffect,useState} from "react";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import KenaliTenJourney from "@/components/lesson/KenaliTenJourney";
import KenaliTwentyJourney from "@/components/lesson/KenaliTwentyJourney";
import TulisTwentyJourney from "@/components/lesson/TulisTwentyJourney";
import publishedSnapshots from "@/data/numberPublishedReviewSnapshots.json";
import { readTwentyJourney } from "../../../base44/shared/kenaliTwentyLearning.mjs";
import { readTulisRows } from "../../../base44/shared/tulisTwentyRelease.mjs";
import NumberBatchReview from "./NumberBatchReview";
import SukuTrail from "@/components/lesson/SukuTrail";
import {PadananPilot} from "@/pages/AdminPadananPreview";
import MathVisualDiagram from "@/components/lesson/MathVisualDiagram";
import KenaliHundredJourney from "@/components/lesson/KenaliHundredJourney";
import PlaceValueMissionPreview from "@/components/lesson/PlaceValueMissionPreview";
import LebihKurangJourney from "@/components/lesson/LebihKurangJourney";
import SusunanNomborPreview from "@/components/lesson/SusunanNomborPreview";
import PolaNomborDraftPreview from "@/components/lesson/PolaNomborDraftPreview";
import KenaliAnggaranDraftPreview from "@/components/lesson/KenaliAnggaranDraftPreview";
import hundredPlan from "@/data/kenali-21-100-draf-disemak.json";
import bandingPlan from "@/data/lebih-atau-kurang-pelan-disemak.json";
import { buildBandingDraft } from "../../../base44/shared/lebihKurang.mjs";
import { NUMBER_LABELS, practiceQuestions, publishedReviewPath } from "@/lib/numberChapterReview.mjs";

const publishedStoryArt = {
  "6b0f56ff80badfbfdf2a8fbf": {src:siftArt, width:1200, height:800, alt:"Dua bakul di beranda: bakul Aina berisi epal dan bakul Adam kosong."},
  "6b17fb6747998697494cbba2": {src:tenArt, alt:"Aina dan Adam bermain guli."},
  "6b1809819764159d77cc0d40": {src:twentyArt, width:1080, height:720, alt:"Suku Penyu melihat guli dan menunjukkan dua bekas di atas meja."},
  "6b189fbc3d6ad874a6fdb23c": {src:writeTwentyArt, width:1080, height:720, alt:"Suku Penyu memegang pensel sambil melihat kertas label."}
};
const rambutanFinishArt='https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/34a7fd5a077b40a278c462f39be4b7dd_banyak-sedikit-penutup-padanan-meja.webp';
const bundarEndArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/2b077034bdfecce9b8fb7bff11a3e6f3_kenali-bundar-penutup-haris-stesen-30.webp";
const bundarStory='https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/f6ffe2882b6785cb940a296818168b25_kenali-bundar-haris-suku-dua-stesen.png';
const bundarExamples=[
  {start:20,number:27,title:"Stesen mana lebih dekat?"},
  {start:20,number:23,title:"Cuba lihat arah yang satu lagi"},
  {start:20,number:25,title:"Bagaimana kalau sama jauh?"},
  {start:60,number:64,title:"Uji dengan nombor lain"},
];
const placePlan={guided:32,pair:85,ones:49,zero:70,tens:24,mirror:36};
const banding=buildBandingDraft(bandingPlan);
const bandingBlocks=Array.isArray(banding)?banding:banding?.blocks;
export const reviewedNumberJourneys={
  hundred:({onMap,student})=> <KenaliHundredJourney plan={hundredPlan} onMap={onMap} student={student}/>,
  place:({onMap,student})=> <PlaceValueMissionPreview plan={placePlan} onMap={onMap} student={student}/>,
  more:({onMap,student})=> Array.isArray(bandingBlocks)?<LebihKurangJourney blocks={bandingBlocks} onMap={onMap} student={student}/>:<p role="alert">Pelan bandingan belum sah.</p>,
  order:SusunanNomborPreview, pattern:PolaNomborDraftPreview, estimate:KenaliAnggaranDraftPreview
};
const button="min-h-11 max-w-full rounded-xl bg-teal-900 px-4 py-2 text-base font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const neutral="min-h-11 max-w-full rounded-xl border border-teal-700 bg-white px-4 py-2 text-base font-semibold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-70";
const card="min-w-0 space-y-4 break-words rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5";
function MobileVisual({visual}){
 return visual?<div className="mx-auto w-full min-w-0 max-w-xl overflow-x-auto"><MathVisualDiagram visual={visual}/></div>:null;
}
function BundarTouchDistance({onDone}){
 const [kiri,K]=useState(0),[kanan,N]=useState(0);
 return <div className="space-y-3"><NumberTouchPrompt name="route"/>
  <div className="grid grid-cols-2 gap-2" role="group" aria-label="Bawa kereta ke kedua-dua stesen">
   <button type="button" className={numberTouchTile} disabled={kiri===6} onClick={()=>K(kiri+1)}>← Stesen 70</button>
   <button type="button" className={numberTouchTile} disabled={kiri!==6||kanan===4} onClick={()=>N(kanan+1)}>Stesen 80 →</button>
  </div>
  <div className="grid grid-cols-2 gap-2 rounded-xl bg-emerald-50 p-3 text-center font-bold" role="status">
   <p>{kiri} langkah ke 70<br/><span aria-hidden="true">🚗</span> di {76-kiri}</p>
   <p>{kanan} langkah ke 80<br/><span aria-hidden="true">🚗</span> di {76+kanan}</p>
  </div>
  {kiri===6&&kanan===4&&<button type="button" className={numberTouchTile} onClick={onDone}>Bandingkan kedua-dua jarak</button>}
 </div>;
}
export function CuratedNumberJourney({kind,lesson,title,onMap,trialClips,student=false,onCoreComplete}){
 const progress=useReviewNumberProgress();
 const [stage,setStage]=useState(0),[furthest,setFurthest]=useState(0),[sample,setSample]=useState(0),[choice,setChoice]=useState(""),[reveal,setReveal]=useState(false),[index,setIndex]=useState(0),[offer,setOffer]=useState(false),[done,setDone]=useState(false);
 const [savedAnswers,setSavedAnswers]=useState([]);
 const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState("");
 async function advance(){
   if(saving)return;
   setWaitingAudio(false);
   if(index<5){
     const answers=[...savedAnswers,q.choices.indexOf(choice)];
     if(index===4&&onCoreComplete){
       setSaving(true);setSaveError("");
       try{await onCoreComplete(answers);}catch{setSaveError("Kemajuan belum disimpan. Tekan butang untuk cuba lagi.");return;}
       finally{setSaving(false);}
     }
     setSavedAnswers(answers);
   }
   if(index===4){setOffer(true);return;}
   if(index===9){setDone(true);return;}
   setChoice("");setIndex(i=>i+1);
 }
 const [roundSolved,setRoundSolved]=useState(false),[roundTried,setRoundTried]=useState(false);
 const celebration=useDraftPracticeCelebration(stage===4&&!done?(offer&&kind==="round"?"bundar-mission":!offer?index:null):null);
 const syncEffects=progress.onEffectsChange;
 useEffect(()=>{syncEffects?.(celebration.sound);},[syncEffects,celebration.sound]);
 const [waitingAudio,setWaitingAudio]=useState(false);
 const voice=React.useContext(ReviewNarrationContext);
 const [heardSlot,setHeardSlot]=useState(null);
 const q=practiceQuestions(kind)[index];
 const quizSpoken=useReviewedChoices(kind,stage===4&&!offer&&!choice&&!done?"soalan-"+index:null,q?.stem,q?.choices);
 const roundSpoken=useReviewedChoices("round",kind==="round"&&stage===2&&roundTried&&!choice?"cuba":null,"Bundarkan 76 kepada puluh terdekat.",["70","80","76"]);
 const blocks=Object.fromEntries((lesson?.blocks??[]).map(b=>[b.block_type,b.content]));
 const story=blocks.STORY_HOOK;
 if(!story||!blocks.CONCEPT_CPA||!blocks.WORKED_EXAMPLE)return <p role="alert">Modul asal tidak dapat dimuatkan.</p>;
 const concept=blocks.CONCEPT_CPA, example=blocks.WORKED_EXAMPLE;
 const comparison=kind==="compare";
 const endingScene=comparison?<RambutanMissionOutcome art={rambutanFinishArt}/>:<BundarMissionOutcome art={bundarEndArt}/>;
 const c=[concept.concrete,concept.pictorial,{...concept.abstract,title:comparison?"Banyak, sedikit atau sama banyak":"Petua puluh terdekat"},{
  title:comparison?"Contoh padanan":"Contoh bundar",explanation:example.correct_reasoning||example.problem_statement,visual:example.visual
 }][sample];
 const roundExample=bundarExamples[sample];
 const go=s=>{if(s===stage)return;setWaitingAudio(false);setRoundTried(false);setStage(s);setFurthest(prev=>Math.max(prev,s));setChoice("");setReveal(false);};
 const tryStem=comparison?"Bandingkan kumpulan 4 buah dengan kumpulan 7 buah. Kumpulan 4 buah …":"Bundarkan 76 kepada puluh terdekat.";
 const tryAnswer=comparison?"lebih sedikit":"80";
 const choices=comparison?["lebih sedikit","sama banyak","lebih banyak"]:["70","80","76"];
 const flash=comparison?{front:"Lihat dua baris buah. Ada buah yang tidak berpasangan?",back:<>Tiada buah berbaki. Kedua-dua kumpulan <strong>sama banyak</strong>.</>}:{front:"Antara 20 dan 30, ke mana kita bundarkan 25?",back:"30. Apabila jaraknya sama, pilih nombor puluh yang lebih besar."};
 const slot=done?null:stage===0?"misi":stage===1?"teroka-"+sample:stage===2?(choice?(choice===tryAnswer?"cuba-jawapan":"cuba-petunjuk"):"cuba"):stage===3?(reveal?"ingat-jawapan":"ingat"):offer?null:(choice?(choice===q.answer?"jawapan-":"petunjuk-"):"soalan-")+index;
 return <section aria-label={(student?"Pengembaraan ":"Pratonton ")+title} className="mx-auto w-full max-w-2xl min-w-0 space-y-4 text-teal-950">
  <div className="flex items-center justify-between gap-3"><h2 className="min-w-0 break-words text-2xl font-extrabold">{title}</h2><ReviewNarrationSwitch/></div>
  <SukuTrail stage={stage} furthest={furthest} complete={done||(comparison?(offer||index>=5):roundSolved)} onGoTo={done||offer||index>=5?undefined:go}/>
  <ReviewNarration slot={(comparison&&stage>=1&&stage<=3||!comparison&&stage===2&&!roundTried)?null:slot} waiting={waitingAudio} onClock={quizSpoken.onClock??roundSpoken.onClock} overrideUrl={roundSpoken.overrideUrl} onPlayback={setHeardSlot}/>
  {done?<SukuMissionSuccess mission={kind} onMap={onMap} scene={endingScene} clips={trialClips} audioEnabled={!!voice?.enabled}/>:<>
  {stage===0&&<div className={card}>
   <MissionPersonalGreeting/>
   {comparison?<MissionStoryFrame src={story.image_url} alt="Aina dan Adam membandingkan buah di kebun." />:<MissionStoryFrame src={bundarStory} width={1536} height={1024} alt="Haris dan Suku Penyu melihat kereta mainan yang berhenti di antara dua stesen kayu." />}
   <h3 className="text-xl font-bold">Misi Suku Penyu</h3><p>{comparison?story.story_text:"Kereta mainan Haris berhenti di nombor 27. Ada satu stesen di kiri dan satu lagi di kanan."}</p><p>{comparison?story.help_continuation:"Bantu Haris cari stesen yang lebih dekat. Suku akan tunjuk cara mengira jaraknya di Teroka."}</p>
   <button type="button" className={button} data-suku-next={comparison?(!voice?.enabled||!voice?.urls?.[slot]?"quiet":heardSlot===slot?"ready":undefined):undefined} onClick={()=>go(1)}>Mula pengembaraan</button>
  </div>}
  {comparison&&stage>=1&&stage<=3&&<PadananPilot learningStage={stage} onLearningStageChange={go} soundEnabled={Boolean(voice?.enabled)}/>}
  {!comparison&&stage===1&&<div className={card}><p className="text-sm font-semibold">Contoh {sample+1} daripada 4</p>
   <h3 className="text-xl font-bold">{comparison?c.title:roundExample.title}</h3>
   {comparison?<><MobileVisual visual={c.visual}/><p className="whitespace-pre-line">{c.explanation}</p></>:<BundarDistanceGuide {...roundExample} reveal/>}
   <button type="button" className={button} data-suku-next={!voice?.enabled||!voice?.urls?.[slot]?"quiet":heardSlot===slot?"ready":undefined} onClick={()=>{setHeardSlot(null);if(sample===3)go(2);else setSample(i=>i+1);}}>{sample===3?"Cuba sendiri":"Contoh seterusnya"}</button></div>}
  {!comparison&&stage===2&&!roundTried&&<div className={card}><BundarTouchDistance onDone={()=>setRoundTried(true)}/></div>}
  {!comparison&&stage===2&&roundTried&&<div className={card}><h3 className="text-xl font-bold">Cuba bersama Suku</h3><p>{tryStem}</p>{comparison?<MobileVisual visual={{type:"compare_groups",topLabel:"Kumpulan A",topCount:4,topItem:"rambutan",bottomLabel:"Kumpulan B",bottomCount:7,bottomItem:"rambutan",showPairing:false}}/>:<BundarDistanceGuide start={70} number={76} reveal={choice===tryAnswer}/>}
   <div className="sq-choice-stack" role="group" aria-label="Pilihan jawapan">{choices.map((c,i)=><button data-suku-option-speaking={roundSpoken.talking===i?"true":undefined} type="button" className={neutral} aria-pressed={choice===c} disabled={choice===tryAnswer} key={c} onClick={()=>setChoice(c)}>{c}</button>)}</div>
   {choice&&<p role="status">{choice===tryAnswer?(comparison?"Betul! Kumpulan 7 ada tiga buah berbaki. Jadi kumpulan 4 lebih sedikit.":"Betul! 76 lebih dekat dengan 80."):(comparison?"Cuba padankan dua kumpulan itu satu dengan satu.":"Kira jarak dari 76 ke 70 dan ke 80.")}</p>}
   {choice===tryAnswer&&<button type="button" className={button} onClick={()=>go(3)}>Buka kad imbas</button>}
  </div>}
  {!comparison&&stage===3&&<RecallReveal prompt={flash.front} answer={flash.back} revealed={reveal} onReveal={()=>setReveal(v=>!v)} onNext={()=>go(4)}>{comparison?<RambutanPairs revealed={reveal}/>:<BundarDistanceGuide start={20} number={25} reveal={reveal}/>}</RecallReveal>}
  {stage===4&&!done&&(!offer||(!comparison&&!roundSolved))&&<PracticeSoundSwitch celebration={celebration}/>}
  {stage===4&&(offer?(!comparison&&!roundSolved?<BundarMissionDrive renderNarration={cue=><ReviewNarration slot={cue}/>} onArrive={()=>progress.finish(()=>{if(!trialClips)celebration.reward();setRoundSolved(true);})}/>:<SukuMissionSuccess mission={kind} onMap={onMap} scene={endingScene} clips={trialClips} audioEnabled={!!trialClips&&!!voice?.enabled} onBonus={()=>{progress.onBonusStart?.();setIndex(5);setChoice("");setOffer(false);}}/>):<div className={card}><p>{index<5?"Teras":"Pilihan"} · Soalan {index%5+1} daripada 5</p><h3 className="text-xl font-bold">{q.stem}</h3><MobileVisual visual={q.visual}/>
    <div className="sq-choice-stack" role="group" aria-label="Pilihan jawapan">{q.choices.map((c,i)=><button data-suku-option-speaking={quizSpoken.talking===i?"true":undefined} type="button" className={neutral} key={c} aria-pressed={choice===c} disabled={choice===q.answer} onClick={()=>{if(choice===q.answer)return;setChoice(c);if(c===q.answer){setWaitingAudio(true);if(!celebration.reward(()=>setWaitingAudio(false)))setWaitingAudio(false);}}}>{c}</button>)}</div>
    {choice&&<p role="status">{choice===q.answer?q.explanation:q.hint}</p>}
    {saveError&&<p role="alert">{saveError}</p>}{choice===q.answer&&<button type="button" className={button} disabled={saving} onClick={()=>progress.take(index,choice,advance)}>{index===9?"Tamat pengembaraan":index===4?(comparison?"Selesai latihan teras":"Gerakkan kereta Haris"):"Soalan seterusnya"}</button>}
  </div>)}
  </>}
  {!student&&<p className="text-sm">{trialClips?"Ujian audio daripada klip Leda tersimpan.":"Pratonton tanpa audio baharu."} Tiada rekod TP, XP atau syiling.</p>}
 </section>;
}
function PublishedReview({entry,subtopic,onMap,trialEnding,appId}){
 const [open,setOpen]=useState(false);
 const rows=publishedSnapshots[entry.version];
 if(!rows?.length)return <p role="alert">Salinan semakan tidak tersedia.</p>;
 const blocks=rows.map(row=>{
   const content=trialEnding&&row.block_type==="STORY_HOOK"
    ? {...row.payload,suku_audio:withReviewedMissionEnding(row.payload.suku_audio,[trialEnding],entry.mission,appId)}
    : row.payload;
   return {block_order:row.order_number,block_type:row.block_type,title:row.title,content};
 });
 const lesson={lesson_id:entry.id,lesson_version_id:entry.version,meta:{subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",title:subtopic,sp_code:"1.2.1",mascot:"Suku Penyu"},blocks};
 const twenty=entry.mission==="twenty"?readTwentyJourney(blocks):null;
 const tulis=entry.mission==="writeTwenty"?readTulisRows(blocks.map(b=>({...b,order_number:b.block_order}))):null;
 return open?<div className="space-y-3">
  <button className={neutral} type="button" onClick={()=>setOpen(false)}>Kembali ke ringkasan {subtopic}</button>
  <p className="text-sm">Pratonton baca sahaja. Kemajuan murid tidak disimpan.</p>
  {entry.mission==="zero"?<LessonShellRenderer lessonShell={lesson} preferPublishedContent enableVisualDiagnostics onMap={onMap}/>:
   entry.mission==="ten"?<KenaliTenJourney lesson={lesson} isPreview onMap={onMap}/>:
   twenty?<KenaliTwentyJourney lesson={twenty} preview onMap={onMap}/>:
   tulis?<TulisTwentyJourney blocks={tulis.blocks} sukuAudio={tulis.sukuAudio} preview onMap={onMap}/>:
   <p role="alert">Kandungan tidak sepadan dengan nota yang dipilih.</p>}
 </div>:<div className={card}><h2 className="text-xl font-bold">{subtopic}</h2><p className="text-sm font-semibold">Gambar Misi · rujukan versi terbit</p><MissionStoryFrame {...publishedStoryArt[entry.id]}/><div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>setOpen(true)}>Buka nota penuh untuk semakan</button><a className={neutral+" inline-flex items-center"} href={"https://studyquest-ai-1.base44.app"+publishedReviewPath(entry)} target="_blank" rel="noopener noreferrer">Versi murid live (rujukan)</a></div><details className="space-y-2"><summary className="min-h-11 cursor-pointer font-bold">Pratonton kad penutup</summary><p className="text-sm">Contoh penutup selepas lima latihan utama. Klip semakan tersedia apabila sudah disimpan.</p><SukuMissionSuccess mission={entry.mission}/></details><p className="text-sm">Nota penuh menggunakan kandungan versi terbit dengan paparan cabang ini. Versi live tidak berubah.</p></div>;
}
export default function NumberChapterReview({entry,subtopic,legacyLesson,onMap}){
 const Branch=reviewedNumberJourneys[entry.id];
 const mission=entry.mission||entry.id;
 const [reviewAudio,setReviewAudio]=useState(null),[trial,setTrial]=useState(false);
 const [voiceState,setVoiceState]=useState(null),[voiceEnabled,setVoiceEnabled]=useState(true);
 const appId=base44.appId||"6a3f271e41dc4ee0d0d5abdf";
 const isMapped=narrationKeys([mission]).length>0;
 const canTrial=(entry.mode==="published"||isMapped)&&reviewAudio?.mission===mission;
 const trialEnding=canTrial&&trial?reviewAudio:null;
 useEffect(()=>{
   let current=true;
   setReviewAudio(null);
   readReviewLeda(base44).then(rows=>{
     const clip=findReviewedEnding(rows,mission,appId);
     if(current)setReviewAudio(clip||null);
   }).catch(()=>{});
   return ()=>{current=false;};
 },[appId,mission]);
 useEffect(()=>{
   if(!isMapped||!trial)return;
   let current=true;
   readNumberNarration(base44).then(rows=>{
     const urls=Object.fromEntries(narrationKeys([mission]).flatMap(key=>{
       const record=findNarration(rows,key,appId);
       return record?[[key.split(":")[1],record.url]]:[];
     }));
     if(current)setVoiceState({mission,urls});
   }).catch(()=>{if(current)setVoiceState({mission,error:true,urls:{}});});
   return ()=>{current=false;};
 },[trial,mission,appId,isMapped]);
 const audioCtx=trial&&isMapped?{urls:voiceState?.mission===mission?voiceState.urls:{},enabled:voiceEnabled,toggle:()=>setVoiceEnabled(v=>!v),ending:trialEnding}:null;
 if(entry.mode!=="published"&&!Branch&&!["batch","curated"].includes(entry.mode))return <p role="alert">Draf tidak ditemui.</p>;
 return <ReviewNarrationContext.Provider value={audioCtx}><ReviewLedaPreviewContext.Provider value={!trialEnding&&reviewAudio?.mission===mission?reviewAudio:null}><section aria-label={"Semakan bab: "+subtopic} className="sq-lesson-frame max-w-2xl space-y-3">
  <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">{NUMBER_LABELS[entry.mode]} · bukan penerbitan baharu</p>
  {canTrial&&<button type="button" className={neutral} aria-pressed={!!trialEnding} onClick={()=>{setVoiceEnabled(true);setTrial(v=>!v);}}>
    {isMapped?(trialEnding?"Matikan ujian audio Leda":"Uji audio Leda melalui aliran murid"):(trialEnding?"Matikan ujian penutup":"Uji audio penutup melalui aliran murid")}
  </button>}
  {trialEnding&&<p className="text-sm">Ujian baca sahaja. Klip yang belum dipautkan kekal senyap. Nota live tidak berubah.</p>}
  {audioCtx&&voiceState?.mission!==mission&&<p role="status">Memuatkan klip Leda untuk ujian…</p>}
  {audioCtx&&voiceState?.mission===mission&&voiceState.error&&<p role="alert">Klip Leda tidak dapat dimuatkan.</p>}
  {!trialEnding&&entry.mode!=="published"&&<details className="rounded-xl border border-emerald-100 bg-white p-3"><summary className="min-h-11 cursor-pointer font-bold">Pratonton kad penutup</summary><p className="mb-2 text-sm">Contoh untuk semakan guru. Murid melihatnya selepas latihan teras.</p><SukuMissionSuccess mission={entry.mission||entry.id} scene={entry.id==="compare"?<RambutanMissionOutcome art={rambutanFinishArt}/>:entry.id==="round"?<BundarMissionOutcome art={bundarEndArt}/>:undefined}/></details>}
  {entry.mode==="batch"?<NumberBatchReview key={trial?"trial":"review"} kind={entry.id} onMap={onMap}/>:entry.mode==="curated"?<CuratedNumberJourney key={trial?"trial":"review"} title={subtopic} kind={entry.id} lesson={legacyLesson} onMap={onMap} trialClips={trialEnding?withReviewedMissionEnding({},[trialEnding],mission,appId):null}/>:entry.mode==="published"?<PublishedReview key={trial?"trial":"review"} entry={entry} subtopic={subtopic} onMap={onMap} trialEnding={trialEnding} appId={appId}/>:<Branch onMap={onMap}/>}
 </section></ReviewLedaPreviewContext.Provider></ReviewNarrationContext.Provider>;
}
