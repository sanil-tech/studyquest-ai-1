import AddSubTouchPractice from "@/components/AddSubTouchPractice.jsx";
import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import {getAddSubDemoVoice} from "@/data/kssr/tambahTolakDemoLedaAssets.mjs";
import StudyQuestLedaNotePlayer from "@/components/StudyQuestLedaNotePlayer.jsx";
import addSubAnswerCueLedger from "@/data/kssr/tambahTolakPilihanCues.json";
import {matchingAddSubChoiceCue,addSubSpokenChoice} from "@/data/kssr/tambahTolakPilihanCue.mjs";
import "@/components/lesson/spokenChoiceButtons.css";
import { ADD_SUB_NOTE_LEDA, noteLedaClip } from "@/data/kssr/tambahTolakLedaHentianAssets.mjs";
import StudyQuestLedaReview,{onLedaReviewPlay} from "@/components/StudyQuestLedaReview.jsx";
import {ADD_SUB_LEDA_AUDIO} from "@/data/kssr/tambahTolakLedaAudio.mjs";
import {tolakLagiLedaSample} from "@/data/kssr/tambahTolakLedaPreview.mjs";
import StudyQuestPersonalOpening from "@/components/StudyQuestPersonalOpening.jsx";
import MissionCelebrationDialog from "@/components/lesson/MissionCelebrationDialog";
import SubtopicRewardNotice from "@/components/lesson/SubtopicRewardNotice";
import {missionClosingGate,previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import {sukuGreeting,sukuMissionChallenge} from "@/lib/sukuMissionCopy.mjs";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ClipboardList, Volume2 } from "lucide-react";
import { ADD_SUB_CHAPTER, ADD_SUB_PROJECTS, ADD_SUB_SOURCES, ADD_SUB_STOPS } from "@/data/kssr/tambahTolakTahun1.mjs";
import StudyQuestTeachingCount,{TeachingToken} from "@/components/StudyQuestTeachingCount.jsx";
import {countNarration} from "@/data/kssr/tambahTolakLedaCueAssets.mjs";
import {teachingCountSequence} from "@/data/kssr/tambahTolakUrutanKiraan.mjs";
import StudyQuestQuestionDiagram from "@/components/StudyQuestQuestionDiagram.jsx";
import {buildQuestionDiagram} from "@/data/kssr/tambahTolakRajahSoalan.mjs";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail.jsx";
import StudyQuestRibbonRecall from "@/components/StudyQuestRibbonRecall.jsx";
import StudyQuestMemoryCard from "@/components/StudyQuestMemoryCard.jsx";
import {ADD_SUB_MEMORY_CARDS} from "@/data/kssr/tambahTolakKadIngat.mjs";
import AddSubDemonstration from "@/components/AddSubDemonstration.jsx";
import StudyQuestBundle from "@/components/StudyQuestBundle.jsx";
import {buildAddSubDemo,buildPencilPlaceIntro,buildPracticeDemo} from "@/data/kssr/tambahTolakDemo.mjs";
import { ADD_SUB_TRANSFER } from "@/data/kssr/tambahTolakSemakTahun1.mjs";
import { ADD_SUB_STORIES } from "@/data/kssr/tambahTolakCeritaTahun1.mjs";
import { buildMissionPraise } from "@/data/kssr/tambahTolakPujian.mjs";
import { ADD_SUB_STORY_MEDIA } from "@/data/kssr/tambahTolakCeritaMedia.mjs";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

const btn="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#C6DCCE] bg-white px-3.5 py-2 text-sm font-bold text-[#1A4D38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6845] disabled:opacity-50";
const strong=btn+" border-[#174E37] !bg-[#174E37] !text-white";
const surface="rounded-3xl border border-[#DBE9DC] bg-white shadow-sm";
const eqClass="flex min-h-14 flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#F0F7F1] px-4 py-3 text-center text-2xl font-black tabular-nums text-[#1E5038]";
const formatEq=(v)=>{
  const first=v[0],op=v[1],second=v[2],result=v[3];
  return [first,op,second,"=",result ?? "□"];
};

function Objects({n,icon="🌟",compact=false,countPrefix}) {
  return <span aria-hidden="true" className={"flex max-w-[15rem] flex-wrap justify-center leading-none "+(compact?"gap-0.5 text-base sm:gap-1 sm:text-xl":"gap-1 text-xl sm:text-2xl")}>
    {n===0 ? <span className="text-sm text-[#4B6557]">Kosong</span> : Array.from({length:n},(_,i)=><TeachingToken key={i} id={countPrefix+i} className={countPrefix?"min-w-6 min-h-6":""}>{icon==="🎀"?<span className="inline-block h-2 w-5 rounded-sm bg-rose-500 ring-1 ring-rose-700/30" />:icon}</TeachingToken>)}
  </span>;
}
function Group({n,icon,label,color="",shape,countPrefix}) {
  const dish=shape==="plate"?"rounded-[50%] border-2 border-[#809D8B] bg-white ring-2 ring-inset ring-[#EDF1ED]":(shape==="tray"||shape==="pack")?"rounded-xl border-2 border-[#AC835A] bg-[#FFF7E9] ring-2 ring-inset ring-[#E8D5BE]":"";
  return <div className={"flex min-w-[6rem] flex-1 flex-col items-center gap-2 rounded-2xl border border-[#DDEADD] px-3 py-3 text-center "+(color || "bg-white")}>
    <p className="text-xs font-bold text-[#446254]">{label}</p>
    {dish?<div data-container={shape} className={"flex min-h-12 min-w-20 max-w-full items-center justify-center px-4 py-2 "+dish}><Objects n={n} icon={icon} countPrefix={countPrefix}/></div>:<Objects n={n} icon={icon} countPrefix={countPrefix}/>}
    <p className="text-xl font-extrabold tabular-nums">{n}</p>
  </div>;
}
function Places({n,icon,label,split=false,countRow}) {
  const packWord=icon==="🌰"?"paket":"ikat";
  const unit=icon==="🌰"?"biji":icon==="🎀"?"jalur":"batang";
  const loose=icon==="🌰"?"biji di luar paket":unit+" longgar";
  const [h,t,u]=[Math.floor(n/100),Math.floor(n%100/10)-(split?1:0),n%10+(split?10:0)];
  const ten=t<0 ? t+10 : t; const hundreds=t<0 ? h-1 : h;
  return <div className="space-y-2 rounded-2xl border border-[#DDEADD] bg-white p-3 text-center">
    <p className="text-sm font-bold">{label}</p>
    <div className={"grid gap-2 "+(hundreds>0?"grid-cols-[.6fr_1fr_1fr]":"grid-cols-2")}>
      {hundreds>0&&<div className="rounded-lg bg-blue-50 p-2"><p className="text-xs font-bold">Ratus</p><p className="text-2xl font-black">{hundreds}</p></div>}
      <div className="rounded-lg bg-[#DDEFE3] p-2"><p className="text-xs font-bold">Puluh</p>
        <div aria-hidden="true" className="mt-1 flex flex-wrap justify-center gap-1">{Array.from({length:ten},(_,i)=><TeachingToken key={i} id={"t"+countRow+"-"+i}><StudyQuestBundle icon={icon} className="h-9 w-12 shrink-0"/></TeachingToken>)}</div>
        <p className="mt-1 text-sm font-black">{ten===0?"Tiada "+packWord:ten+" "+packWord+" = "+(ten*10)+" "+unit}</p>
      </div>
      <div className="rounded-lg bg-[#FFF0CB] p-2"><p className="text-xs font-bold">Sa</p><Objects n={u} icon={icon} countPrefix={countRow===undefined?undefined:"s"+countRow+"-"} /><p className="mt-1 text-sm font-black">{u+" "+loose}</p></div>
    </div>
  </div>;
}
function BalancePlate({parts,icon,label}) {
  const isFruit=icon==="🍓";
  const total=parts.reduce((sum,n)=>sum+n,0);
  return <div className="flex min-w-0 flex-col items-center rounded-xl border border-[#D7E9DB] bg-white p-2 text-center">
    <p className="mb-1 text-xs font-bold text-[#315741]">{label}</p>
    <div role="img" aria-label={parts.length===2?parts[0]+" dan "+parts[1]+", jumlah "+total:"Jumlah "+total}
         data-container={isFruit?"plate":undefined} className={"flex min-h-14 w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-1 py-1 sm:gap-x-3 "+(isFruit?"rounded-[45%] border border-[#88A193] bg-[#FCFEFC] ring-2 ring-inset ring-[#E8F1EA]":"")}>
      {parts.map((n,i)=><Objects n={n} icon={icon} compact key={i}/>)}
    </div>
  </div>;
}

function Visual({visual,question=false}) {
  if (!visual) return null;
  const {kind,values:v,icon,labels}=visual;
  let body;
  if(kind.startsWith("ribbon-"))body=<StudyQuestRibbonRecall kind={kind} values={v}/>;
  else if(kind==="memory-count")body=<div className="flex flex-wrap justify-center gap-2" role="img"
      aria-label={icon==="🧁"?"Kek cawan untuk dibilang":"Pek pelekat untuk dibilang"}>
    {v.map((n,i)=><div key={i} className={"flex min-h-12 min-w-12 items-center justify-center border px-2 py-2 "+(icon==="🧁"?(v.length===1?"rounded-xl bg-[#FFF7E9]":"rounded-[50%] bg-white"):"rounded-xl bg-[#FFF7DD]")}><Objects icon={icon} n={n}/></div>)}
  </div>;
  else if(kind==="groups") body=<div className="flex flex-wrap gap-2">{v.map((n,i)=><Group key={i} countPrefix={"g"+i+"-"} n={n} label={icon==="🍓"?(i===0?(question?"Di atas pinggan":"Pinggan Aina"):(question?"Strawberi tambahan":"Dulang Adam")):v.length===1?"Bilangan asal":(icon==="🧁"?"Piring ":icon==="⭐"?"Pek ":"Kumpulan ")+(i+1)} shape={icon==="🍓"?(i===0?"plate":"tray"):icon==="🍪"?"tray":icon==="🧁"?"plate":icon==="⭐"?"pack":undefined} icon={icon} color={i%2===1?"bg-[#FFF7DD]":"bg-[#EFF7EF]"} />)}</div>;
  else if(kind==="join") body=<Group n={v[0]+v[1]} label={"Digabungkan: "+v[0]+" dan "+v[1]} icon={icon} color="bg-[#EFF7EF]" />;
  else if(kind==="remove") body=<div className="grid grid-cols-2 gap-2"><Group n={v[0]-v[1]} icon={icon} label={icon==="🧁"?"Masih di dulang":"Masih ada"} shape={icon==="🧁"?"tray":undefined} color="bg-[#EFF7EF]"/><Group n={v[1]} icon={icon} label={icon==="🧁"?"Di piring":"Sudah diambil"} shape={icon==="🧁"?"plate":undefined} color="bg-[#FFF7DD]"/></div>;
  else if(kind==="start") body=<Group n={v[0]} icon={icon} label="Sebelum diambil" shape={icon==="🍪"||icon==="🧁"?"tray":undefined} color="bg-[#EFF7EF]"/>;
  else if(kind==="compare") body=<div className="space-y-2 rounded-2xl border bg-[#F2F8F3] p-3">
    <p className="text-center text-xs font-bold">Padankan satu dengan satu</p>
    <div className="flex flex-wrap justify-center gap-2">{Array.from({length:v[0]},(_,i)=><div key={i} className={"grid w-10 place-items-center rounded-lg p-1 text-lg "+(i<v[1]?"bg-white":"bg-[#FFEDBD]")}><span>{icon}</span><span className="text-xs">{i<v[1]?"│":" "}</span><span>{i<v[1]?icon:""}</span></div>)}</div>
    <p className="text-center text-sm font-bold">{v[0]-v[1]} tidak berpasangan</p></div>;
  else if(kind==="places") body=<div className="grid gap-2 sm:grid-cols-2">{v.map((n,i)=><Places key={i} countRow={i} n={n} icon={icon} label={(labels?.[i]||(v.length===1?(icon==="🎀"?"Jumlah jalur reben":icon==="🌰"?"Jumlah biji benih":"Jumlah pensel"):i===0?"Kumpulan pertama":"Kumpulan kedua"))+": "+n} />)}</div>;
  else if(kind==="trade") body=<div className="grid grid-cols-2 gap-2"><Group n={v[0]} label="Sa sebelum ditukar" icon={icon}/><Places n={v[0]} icon={icon} label="Selepas ditukar"/></div>;
  else if(kind==="regroup") body=<div className="grid gap-2 sm:grid-cols-2"><Places n={v[0]} icon={icon} label="Sebelum buka ikat" /><Places n={v[0]} icon={icon} label="Selepas buka satu ikat" split /></div>;
  else if(kind==="line") {
    const backwards = v.length>1 && v.at(-1)<v[0];
    const distances = v.slice(1).map((n,i)=>Math.abs(n-v[i]));
    const uneven = new Set(distances).size>1;
    const values=question?[v[0]]:(backwards?[...v].reverse():v);
    body=<div className="rounded-2xl bg-[#EDF6EF] p-3">
      <p className="mb-2 text-center text-xs font-bold">{uneven?"Jejak langkah · bukan mengikut skala":"Garis nombor"} · Mula pada {v[0]}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold">
        {question&&backwards&&<span className="px-1 text-lg" aria-hidden="true">… ←</span>}
        {values.map((n,i)=><React.Fragment key={i}>{i>0&&<span aria-hidden="true" className="text-[#277454]">{backwards?"←":"→"}</span>}<span
          className={"grid min-h-9 min-w-9 place-items-center rounded-lg border px-1 "+(n===v[0]?"border-[#689879] bg-[#D8EDDB]":"border-[#BCD5BF] bg-white")}><TeachingToken id={"n"+i} className="min-w-6">{n}</TeachingToken></span></React.Fragment>)}
        {question&&!backwards&&<span className="px-1 text-lg" aria-hidden="true">→ …</span>}
      </div>
      {!question&&values.length>1&&<p className="mt-2 text-center text-xs">{backwards?"Undur":"Maju"}</p>}
    </div>;
  } else if(kind==="balance"||kind==="balance-reverse"||kind==="balance-pairs") {
    const [a,b,c,d]=v;
    const left=kind==="balance-reverse"?String(c):a+" + "+b;
    const right=kind==="balance-reverse"?a+" + "+b:kind==="balance-pairs"?c+" + "+d:String(c);
    const value=a+b;
    body=<div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 text-center text-lg font-black sm:gap-2 sm:text-2xl">
        <div className="rounded-xl border border-[#D8B46E] bg-[#FFF0CB] px-1 py-2 text-[#65491B]">{left}</div>
        <span className="text-3xl text-[#145334]">=</span>
        <div className="rounded-xl border border-[#7DB695] bg-[#DDF2E4] px-1 py-2 text-[#16472F]">{right}</div>
      </div>
      {icon&&<div className="grid grid-cols-2 gap-2">
        <BalancePlate parts={kind==="balance-reverse"?[value]:[a,b]} icon={icon} label="Jumlah di kiri"/>
        <BalancePlate parts={kind==="balance-reverse"?[a,b]:[value]} icon={icon} label="Jumlah di kanan"/>
      </div>}
    </div>;
  } else if(kind==="column") {
    body=<div className="mx-auto w-52 max-w-full rounded-2xl bg-[#EDF6EF] p-3 font-mono text-xl font-bold tabular-nums">
      <div className="grid grid-cols-4 text-center text-xs"><span></span><span>Ratus</span><span>Puluh</span><span>Sa</span></div>
      {[v[0],v[2],v[3]].map((n,i)=><div key={i} className={"grid grid-cols-4 text-center "+(i===2?"border-t-2 border-[#4E8464]":"")}>
        <span>{i===1?v[1]:""}</span>{[...String(n).padStart(3," ")].map((digit,j)=><span key={j}>{digit}</span>)}
      </div>)}</div>;
  } else if(kind==="repeat") {
    const [op,...nums]=v;
    const result=nums.reduce((a,b)=>op==="+"?a+b:a-b);
    body=<div className={eqClass}>{nums.map((n,i)=><React.Fragment key={i}>{i>0&&<span>{op}</span>}<TeachingToken className="min-w-8" id={"r"+i}>{n}</TeachingToken></React.Fragment>)} <span>=</span> <TeachingToken id="r-result" className="min-w-8">{result}</TeachingToken></div>;
  } else if(kind==="equation"||kind==="equation-prompt") {
    body=<div className={eqClass}>{formatEq(v).map((item,i)=><span key={i}>{typeof item==="number"?<TeachingToken id={"e"+i} className="min-w-9 px-1">{item}</TeachingToken>:item}</span>)}</div>;
  }
  return body?<figure className="my-4">{body}</figure>:null;
}

function AnimatedTeachingVisual({visual,clip,cueKey,enabled,pupil}){
  const sequence=useMemo(()=>teachingCountSequence(visual),[visual]);
  return <StudyQuestTeachingCount sequence={sequence} clip={clip} cueKey={cueKey} enabled={enabled} pupil={pupil} isQuantity={visual.kind==="groups"||visual.kind==="places"}>
    <Visual visual={visual}/>
  </StudyQuestTeachingCount>;
}

function AutoTerokaDemo({noteClip,autoLeda,pupil,children}){
  const [introDone,setIntroDone]=useState(false);
  const start=()=>setIntroDone(true);
  return <>
    {noteClip&&(!pupil||!introDone)&&<StudyQuestLedaNotePlayer pupil={pupil} clip={noteClip} enabled={autoLeda} auto={autoLeda} label="Penerangan Teroka" repeat={false}
      onClock={clock=>{if(clock.status==="ended")start();}} onBlocked={start}/>}
    {children(pupil&&(introDone||!noteClip||!autoLeda))}
  </>;
}

function Question({question,onCorrect,showAfterCorrect,topicId,narrationSlot,autoLeda,pupil=false}) {
  const [replay,setReplay]=useState(false);
  const [answer,setAnswer]=useState("");
  const done=answer===question.answer;
  const promptClip=noteLedaClip(topicId,narrationSlot);
  const cue=matchingAddSubChoiceCue(addSubAnswerCueLedger,topicId,narrationSlot,promptClip,question.choices);
  const [speaking,setSpeaking]=useState(-1);
  const feedbackClip=answer?noteLedaClip(topicId,narrationSlot+(done?"-jawapan":"-petunjuk")):null;
  const symbolic=question.choices.every(choice=>["+","−","="].includes(choice));
  const numerical=question.choices.every(choice=>/^\d+$/.test(choice));
  const compact=symbolic||numerical;
  const choiceType=symbolic?"symbol":numerical?"number":"text";
  const instruction=symbolic?"Pilih satu tanda.":numerical?"Pilih satu nombor.":"Pilih satu jawapan.";
  const signNames={"+":"Tanda tambah","−":"Tanda tolak","=":"Tanda sama dengan"};
  const choiceClass="flex min-h-16 w-full min-w-0 items-center justify-center break-words rounded-xl border-2 border-[#B8D6C2] bg-white px-2 py-2 text-center font-black text-[#163D2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6845] sm:min-h-[4.5rem] sm:px-3 ";
  return <div>
    <h3 className="text-xl font-extrabold leading-snug text-[#163D2B] sm:text-2xl">{question.stem}</h3>
    <StudyQuestQuestionDiagram diagram={buildQuestionDiagram(question,topicId)} confirmedAnswer={done?answer:undefined} answerKind={choiceType==="text"?"operation":choiceType}/>
    {promptClip&&(!pupil||!answer)&&<StudyQuestLedaNotePlayer pupil={pupil} enabled={autoLeda} key={promptClip.url} clip={promptClip} label="Soalan dan pilihan" auto={autoLeda&&!answer} onClock={clock=>setSpeaking(addSubSpokenChoice(cue,clock))}/>}
    <fieldset data-suku-choice-group className="mt-4 min-w-0">
      <legend className="mb-2 text-base font-black text-[#214F36]">{instruction}</legend>
      <div className={"grid gap-2 "+(compact?"grid-cols-3":"grid-cols-1 lg:grid-cols-3")}>{question.choices.map((choice,i)=>
        <button key={choice} type="button" data-suku-option-speaking={!answer&&(!pupil||autoLeda)&&speaking===i?"true":undefined} data-choice-size={choiceType} aria-label={signNames[choice]} disabled={done} aria-pressed={answer===choice}
          className={choiceClass+(compact?"text-[2rem] leading-none sm:text-[2.4rem] ":"text-lg leading-snug sm:text-xl ")+(answer===choice?(done?"!border-[#3B8151] !bg-[#DDF2E2]":"!border-[#A56F16] !bg-[#FFF4CF]"):(done?"opacity-60":"hover:border-[#418360] hover:bg-[#F1F8EE]"))}
          onClick={()=>{setAnswer(choice);if(choice===question.answer)onCorrect?.(choice);}}>{choice}</button>)}</div>
    </fieldset>
    <p aria-live="polite" className={answer?"mt-2 text-base leading-relaxed":""}>
      {done?<span className="font-bold text-[#1C6342]">Betul. {question.feedback}</span>:answer?<span className="text-[#744C13]">Cuba lagi. {question.hint}</span>:null}
    </p>
    {feedbackClip&&(!pupil||!replay)&&<StudyQuestLedaNotePlayer pupil={pupil} enabled={autoLeda} key={feedbackClip.url} clip={feedbackClip} label={done?"Maklum balas":"Petunjuk"} auto={autoLeda}/>}
    {done&&showAfterCorrect&&<button type="button" className={btn+" mt-2"} aria-expanded={replay} onClick={()=>setReplay(v=>!v)}>{replay?"Tutup cara kira":"Lihat cara kira"}</button>}
    {done&&replay&&showAfterCorrect}
  </div>;
}

function StoryArt({media,alt,closing=false,onReady}) {
  const src=closing?media?.closing:media?.opening;
  return src?<img className="block aspect-[2/1] w-full bg-[#DFE9DD] object-cover object-center" src={src} alt={alt} decoding="async" onLoad={onReady} onError={onReady}/>:null;
}

function downloadDraft() {
  const questionText = (q,i) => (i+1) + ". " + q.stem + "\n   Pilihan: " + q.choices.join(" | ");
  const note = ["# StudyQuest · Matematik Tahun 1 · Tambah dan Tolak", "Draf untuk semakan. Pengukuhan formatif, bukan penetapan TP.", ...ADD_SUB_CHAPTER.flatMap((n,i) => [
    "## "+(i+1)+". "+n.title,
    "Buku Teks Jilid 1, halaman "+n.pages+" · DSKP asal "+n.dskp.join(", ")+" · Penjajaran Edisi 3 "+n.alignment.join(", "),
    "### Misi\n"+ADD_SUB_STORIES[n.id].title+"\n\n"+ADD_SUB_STORIES[n.id].opening+"\n\nSuku: "+ADD_SUB_STORIES[n.id].challenge,
    "### Teroka\n"+n.worked.map(w=>"- **"+w.title+":** "+w.say+"\n  Rajah: "+w.visual.kind+" · "+w.visual.values.join(" | ")).join("\n"),
    "### Cuba\n"+questionText(n.practice,0),
    "### Ingat\n"+ADD_SUB_MEMORY_CARDS[n.id].map(c=>"- "+c.front+" · "+c.cue+" → "+c.back).join("\n"),
    "### Pengukuhan: 5 teras\n"+n.core.map(questionText).join("\n"),
    "### Misi Berjaya\n"+ADD_SUB_STORIES[n.id].closing+"\n\n"+n.reflection,
    "### Bonus pilihan\n"+n.bonus.map(questionText).join("\n"),
    ...(n.extension?[n.extension]:[]),
    ...(n.teacherExtension?["Catatan guru: "+n.teacherExtension]:[]),
    "### Semak kefahaman dengan contoh baharu\n"+ADD_SUB_TRANSFER[n.id].join("\n"),
    "### Skema guru\nCuba: "+n.practice.answer+" · Teras: "+n.core.map(q=>q.answer).join(" | ")+" · Bonus: "+n.bonus.map(q=>q.answer).join(" | "),
    ...ADD_SUB_PROJECTS.filter(project=>project.after===n.id).map(project=>project.name+": "+project.task),
  ])].join("\n\n");
  const url=URL.createObjectURL(new Blob([note],{type:"text/markdown;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="StudyQuest-Tahun-1-Tambah-dan-Tolak.md";
  document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function readNote(text,setAudioMessage) {
  const engine=window.speechSynthesis;
  const voice=engine?.getVoices()?.find(v=>v.lang.toLowerCase()==="ms-my") || engine?.getVoices()?.find(v=>v.lang.toLowerCase().startsWith("ms"));
  if(!voice){setAudioMessage("Suara Bahasa Melayu tidak tersedia pada peranti ini. Skrip ditunjukkan di bawah.");return;}
  engine.cancel();
  const clip=new SpeechSynthesisUtterance(text.replaceAll("+"," tambah ").replaceAll("−"," tolak ").replaceAll("="," sama dengan "));
  clip.voice=voice;clip.lang=voice.lang;clip.rate=.84;engine.speak(clip);setAudioMessage("Bacaan pratonton peranti, bukan rakaman Leda.");
}

export default function AdminAddSubPreview() {
  const [params]=useSearchParams();
  return <AddSubPreviewContent key={params.get("ujian-murid")==="1"?"test-flow":"studio-review"}/>;
}

export function PublishedAddSubJourney({student}) {
  return <AddSubPreviewContent key={student.lessonVersionId} student={student}/>;
}
function AddSubPreviewContent({student}) {
  const [params,setParams]=useSearchParams();
  const live=!!student;
  const review=student?.review===true;
  const saved=student?.checkpoint;
  const testFlow=live||params.get("ujian-murid")==="1";
  const topic=ADD_SUB_CHAPTER.find(n=>n.id===(live?student.mission:params.get("misi"))) || ADD_SUB_CHAPTER[0];
  const story=ADD_SUB_STORIES[topic.id];
  const art=ADD_SUB_STORY_MEDIA[topic.id];
  const transfer=ADD_SUB_TRANSFER[topic.id];
  const memoryCards=ADD_SUB_MEMORY_CARDS[topic.id];
  const [touchDone,setTouchDone]=useState(false);
  const [stage,setStage]=useState(()=>{
    if(review)return 0;
    if(live)return student.completed&&!saved?.bonus?4:saved?.stage??0;
    if(testFlow)return 0;
    const initial=ADD_SUB_STOPS.findIndex(stop=>stop.toLowerCase()===params.get("hentian"));
    return Math.max(0,initial);
  });
  const [example,setExample]=useState(()=>{
    if(live)return saved?.stage===1?saved.index:0;
    if(testFlow||params.get("hentian")!=="teroka")return 0;
    const requested=Number(params.get("kad"));
    return Number.isInteger(requested)&&requested>=1&&requested<=topic.worked.length?requested-1:0;
  });
  const [card,setCard]=useState(()=>{
    if(live)return saved?.stage===3?saved.index:0;
    if(testFlow||params.get("hentian")!=="ingat")return 0;
    const requested=Number(params.get("kad"));
    return Number.isInteger(requested)&&requested>=1&&requested<=memoryCards.length?requested-1:0;
  });
  const [flip,setFlip]=useState(()=>live&&saved?.flipped===true);
  const [quiz,setQuiz]=useState(()=>{
    if(live)return saved?.stage===4?saved.index:0;
    if(testFlow||params.get("hentian")!=="pengukuhan")return 0;
    const requested=Number(params.get("soalan"));
    const list=params.get("bonus")==="1"?topic.bonus:topic.core;
    return Number.isInteger(requested)&&requested>=1&&requested<=list.length?requested-1:0;
  });
  const [correct,setCorrect]=useState(false);
  const [cubaCorrect,setCubaCorrect]=useState(false);
  const [furthest,setFurthest]=useState(()=>live?(student.completed?4:saved?.furthest??0):testFlow?0:4);
  const [bonus,setBonus]=useState(()=>live?(saved?.bonus===true&&!student.bonusClaimed):!testFlow&&params.get("hentian")==="pengukuhan"&&params.get("bonus")==="1");
  const [complete,setComplete]=useState(()=>review?false:live?(student.completed&&(!saved?.bonus||student.bonusClaimed)):!testFlow&&params.get("hentian")==="pengukuhan"&&params.get("paparan")==="penutup"&&params.get("bonus")!=="1");
  const [audioMessage,setAudioMessage]=useState("");
  const [memoryAudio,setMemoryAudio]=useState(false);
  const [sampleNickname,setSampleNickname]=useState(()=>live?student.nickname:"Nisa");
  const [autoLeda,setAutoLeda]=useState(testFlow);
  function toggleVoice(){
    window.speechSynthesis?.cancel();
    setAutoLeda(!autoLeda);
  }
  const [answers,setAnswers]=useState(()=>live?saved?.answers??[]:[]);
  const [picked,setPicked]=useState("");
  const [reward,setReward]=useState(null);
  const [closingVoiceStatus,setClosingVoiceStatus]=useState("waiting");
  const [celebrationOpen,setCelebrationOpen]=useState(false);
  const [celebrationSeen,setCelebrationSeen]=useState(false);
  const [bonusClaimed,setBonusClaimed]=useState(()=>student?.bonusClaimed===true);
  const [busy,setBusy]=useState(false);
  const [saveError,setSaveError]=useState("");
  const saveQueue=useRef(Promise.resolve());
  const submitLock=useRef(false);
  const [loadedArt,setLoadedArt]=useState("");

  function resetCelebration() {
    setCelebrationOpen(false);
    setCelebrationSeen(false);
    setClosingVoiceStatus("waiting");
  }
  function startBonus() {
    resetCelebration();
    setAnswers([]);setPicked("");setCorrect(false);setBonus(true);setComplete(false);setQuiz(0);
  }
  function start(id) {
    resetCelebration();
    setReward(null);
    setTouchDone(false);setStage(0);setExample(0);setCard(0);setFlip(false);setQuiz(0);setCorrect(false);setBonus(false);setComplete(false);setAudioMessage("");
    setCubaCorrect(false);setFurthest(testFlow?0:4);
    setParams(testFlow?{misi:id,"ujian-murid":"1"}:{misi:id},{replace:true});
  }
  function go(next,advance=false) {
    if(live&&busy)return;
    if(testFlow){
      if(next>furthest&&!advance)return;
      if(advance&&next!==stage+1)return;
      if(advance&&stage===2&&!cubaCorrect)return;
      if(advance&&stage===3&&!flip)return;
      if(advance)setFurthest(n=>Math.max(n,next));
      if(next===2)setCubaCorrect(false);
    }
    resetCelebration();
    setReward(null);
    setAnswers([]);setPicked("");setSaveError("");
    if(next===2)setTouchDone(false);
    setStage(next);setExample(0);setCard(0);setFlip(false);setQuiz(0);setCorrect(false);setBonus(false);setComplete(false);setAudioMessage("");
  }
  useEffect(()=>{
    if(!student||review||complete)return;
    const index=stage===1?example:stage===3?card:stage===4?quiz:0;
    const state={stage,furthest,index,flipped:stage===3&&flip,bonus:stage===4&&bonus,answers:stage===4?answers:[]};
    const job=saveQueue.current.catch(()=>{}).then(()=>student.saveCheckpoint(state));
    saveQueue.current=job;
    job.catch(()=>setSaveError("Kemajuan terakhir belum disimpan. Cuba lagi sebelum keluar."));
  },[student,review,stage,furthest,example,card,quiz,flip,bonus,answers,complete]);

  async function nextQuestion(){
    if(!correct||submitLock.current)return;
    if(!live||review){setCorrect(false);if(quiz===4)setComplete(true);else setQuiz(n=>n+1);return;}
    const next=[...answers,picked];
    if(quiz<4){setAnswers(next);setPicked("");setQuiz(quiz+1);setCorrect(false);return;}
    submitLock.current=true;setBusy(true);setSaveError("");
    try{
      await saveQueue.current.catch(()=>student.saveCheckpoint({stage:4,furthest:4,index:4,flipped:false,bonus,answers}));
      const result=await student.finish(bonus,next);
      resetCelebration();
      setReward(result?.reward?{...result.reward,celebration:result.celebration}:null);
      if(bonus)setBonusClaimed(true);
      setCorrect(false);setComplete(true);
    }catch(err){setSaveError(err?.message||"Kemajuan belum disimpan. Cuba lagi.");}
    finally{submitLock.current=false;setBusy(false);}
  }

  useEffect(()=>()=>window.speechSynthesis?.cancel(),[topic.id,stage,example,card,quiz,complete,bonus]);
  const memory=memoryCards[card];
  const row=topic.worked[example];
  const pencilIntro=topic.id==="tambah-mudah"&&example===0;
  const demo=stage===1?(pencilIntro?buildPencilPlaceIntro():buildAddSubDemo(row.visual,topic.id)):null;
  const practiceDemo=stage===2?buildPracticeDemo(topic.practice,topic.id):null;
  const activeQ=(bonus?topic.bonus:topic.core)[quiz];
  const mainEnding=stage===4&&complete&&!bonus&&!review;
  const praise=mainEnding?buildMissionPraise(topic.id,live?student.nickname:sampleNickname):null;
  const nickname=live?student.nickname:sampleNickname;
  const openingGreeting=sukuGreeting(nickname);
  // Keep the pupil's name in the greeting; the read-along invitation must match the recording.
  const openingChallenge=story.exactOpeningReadAlong?story.challenge:sukuMissionChallenge(story.challenge,nickname);
  const ledaPart=stage===0?"opening":mainEnding?"closing":null;
  const ledaClip=ledaPart?ADD_SUB_LEDA_AUDIO[topic.id]?.[ledaPart]:null;
  const artKey=topic.id+":"+ledaPart;
  const readyForStory=loadedArt===artKey||!(mainEnding?art?.closing:art?.opening);
  const coreAward=live?reward:previewMissionAward(topic.id);
  const canCelebrate=mainEnding&&Boolean(coreAward);
  const gate=missionClosingGate({active:canCelebrate,artReady:readyForStory,hasClip:Boolean(ledaClip),
    voiceEnabled:autoLeda||closingVoiceStatus==="playing",voiceStatus:closingVoiceStatus});
  function openCelebration() {
    setCelebrationSeen(true);
    setCelebrationOpen(true);
  }
  function closingClock(clock) {
    if(clock.status==="ended"||clock.status==="playing"||clock.status==="paused")setClosingVoiceStatus(clock.status);
  }
  useEffect(()=>{
    if(gate==="auto"&&!celebrationSeen)openCelebration();
  },[gate,celebrationSeen]);
  useEffect(()=>{
    if(!canCelebrate||!readyForStory||!autoLeda||!ledaClip||closingVoiceStatus!=="waiting")return;
    const fallback=window.setTimeout(()=>setClosingVoiceStatus("blocked"),8000);
    return ()=>window.clearTimeout(fallback);
  },[canCelebrate,readyForStory,autoLeda,ledaClip,closingVoiceStatus]);
  const noteSlot=stage===1?"teroka-"+(example+1):stage===3?"ingat-"+(card+1)+(flip?"-jawapan":""):"";
  const activeQuestionSlot=stage===2?"cuba":stage===4&&!complete?(bonus?"bonus-":"teras-")+(quiz+1):"";
  const noteClip=noteLedaClip(topic.id,noteSlot);
  const audioCount=Object.values(ADD_SUB_NOTE_LEDA).reduce((total,slots)=>total+Object.keys(slots).length,0);

  const ledaSample=tolakLagiLedaSample(topic.id,sampleNickname,ledaPart);
  const closingSpeech=praise?[story.closing,praise.greeting,praise.achievement,"Hari ini kamu belajar:",praise.learning].join(" "):story.closing;
  const script=stage===0?openingGreeting+" "+story.opening+" "+openingChallenge:stage===1?(example===0?story.bridge+" ":"")+row.say:stage===2?topic.practice.stem:stage===3?(flip?memory.back:memory.front):complete?(bonus?"Laluan bonus selesai.":closingSpeech):activeQ.stem;
  const project=ADD_SUB_PROJECTS.find(p=>p.after===topic.id);
  const i=ADD_SUB_CHAPTER.indexOf(topic);

  return <main className="min-h-screen bg-[#F4F8F2] pb-12 text-[#163D2B]">
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        {live?<button className={btn} type="button" onClick={student.onMap}><ArrowLeft aria-hidden="true" className="size-4"/> Kembali ke peta</button>:<Link className={btn} to="/admin/content-studio"><ArrowLeft aria-hidden="true" className="size-4" /> Admin Studio</Link>}
        {!live&&(testFlow?<Link className={btn} to={"?misi="+topic.id}>Keluar ujian laluan murid</Link>:<Link className={btn} to={"?misi="+topic.id+"&ujian-murid=1"}>Uji laluan murid</Link>)}
        {!testFlow&&<button type="button" className={btn} onClick={downloadDraft}><ClipboardList aria-hidden="true" className="size-4" /> Muat turun nota &amp; skema</button>}
      </div>
      <header className="rounded-3xl bg-[#163E2C] p-5 text-white sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wide text-[#FFE6AA]">Matematik Tahun 1 · Bab 2{!live&&" · Draf semakan"}</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold">Tambah dan Tolak</h1>
        {!live&&<p className="mt-2 text-sm text-[#DFEDE2]">12 subtopik · 5 soalan teras dan 5 bonus setiap subtopik. Tiada rekod murid atau ganjaran sebenar ditulis.</p>}
      </header>
      {!testFlow&&<StudyQuestLedaReview topics={ADD_SUB_CHAPTER} tracks={ADD_SUB_LEDA_AUDIO} initialOpen={params.get("semak-audio")==="1"}/>}
      {testFlow&&!live&&<p className="rounded-xl bg-[#FFF1CA] p-3 text-sm font-bold">Ujian laluan murid. Tiada kemajuan atau ganjaran sebenar disimpan.</p>}
      <div className={live?"mx-auto max-w-3xl":"grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]"}>
        {!live&&<aside className={surface+" h-fit p-4"}>
          <label htmlFor="add-subtopic" className="text-sm font-bold">Pilih subtopik</label>
          <select id="add-subtopic" className="mt-2 min-h-11 w-full rounded-lg border border-[#BDD5C5] p-2 text-sm" value={topic.id} onChange={e=>start(e.target.value)}>
            {ADD_SUB_CHAPTER.map((item,n)=><option key={item.id} value={item.id}>{n+1}. {item.title}</option>)}
          </select>
          {!testFlow&&(mainEnding||stage===0)&&<div className="mt-4 rounded-xl bg-[#EDF5ED] p-3">
            <label htmlFor="sample-learner-nickname" className="text-sm font-bold">Nama contoh murid</label>
            <input id="sample-learner-nickname" className="mt-1 min-h-11 w-full rounded-lg border border-[#BDD5C5] bg-white px-2 text-sm" value={sampleNickname} onChange={event=>{window.speechSynthesis?.cancel();setSampleNickname(event.target.value);}} maxLength={32} aria-describedby="sample-learner-note"/>
            <p id="sample-learner-note" className="mt-1 text-xs">Pratonton sahaja. Nama ini tidak disimpan.</p>
          </div>}
          <ol className="mt-4 hidden space-y-1 lg:block">{ADD_SUB_CHAPTER.map((item,n)=><li key={item.id}><button type="button" aria-current={topic.id===item.id?"step":undefined}
            onClick={()=>start(item.id)} className={btn+" w-full justify-start text-left "+(topic.id===item.id?"!bg-[#E1F0E3]":"")}>{n+1}. {item.title}</button></li>)}</ol>
        </aside>}
        <section className={surface+" min-w-0 space-y-4 p-4 sm:p-6"}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#4F715F]">Misi {i+1} · {topic.place}</p>
            <h2 className="mt-1 font-heading text-2xl font-black">{topic.title}</h2></div>
            <SukuVoiceToggle enabled={autoLeda} onToggle={toggleVoice}/>
          </div>
          {review&&<p className="rounded-xl bg-[#EAF5E9] px-3 py-2 text-sm font-bold">Ulang Kaji · Rekod misi asal kekal.</p>}
          <StudyQuestPreviewTrail stage={stage} furthest={furthest} onSelect={go} done={stage===4&&complete&&!bonus&&!review}/>
          {!testFlow&&<div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[#42604E]">{audioCount} bacaan nota dan latihan.</span>
          </div>}
          {ledaClip?<>{live&&student.studentId&&nickname
            ? <StudyQuestPersonalOpening key={ledaClip.url+":"+student.studentId+":"+nickname+":"+autoLeda} clip={ledaClip} studentId={student.studentId}
              mission={topic.id} part={ledaPart} enabled={autoLeda} ready={readyForStory}
              onClock={mainEnding?closingClock:undefined}
              onBlocked={mainEnding?()=>setClosingVoiceStatus("blocked"):undefined}/>
            : <StudyQuestLedaNotePlayer key={ledaClip.url} pupil={testFlow} enabled={autoLeda} ready={readyForStory} repeat={false} clip={ledaClip} label={mainEnding?"Misi Berjaya":"Sapaan dan misi"} auto={autoLeda&&readyForStory}
              onClock={mainEnding?closingClock:undefined}
              onBlocked={mainEnding?()=>setClosingVoiceStatus("blocked"):undefined}/>}
            {!testFlow&&<details className="text-sm"><summary className="cursor-pointer font-bold">Lihat skrip bacaan</summary><p>{ledaClip.script}</p></details>}</>:stage===1?null:noteClip?
            <StudyQuestLedaNotePlayer key={noteClip.url} pupil={testFlow} enabled={autoLeda} clip={noteClip} label={stage===1?"Penerangan Teroka":flip?"Jawapan Kad Ingat":"Soalan Kad Ingat"} auto={autoLeda}/>:
            (testFlow||noteLedaClip(topic.id,activeQuestionSlot))?null:
            <button type="button" className={btn} onClick={event=>{
              event.currentTarget.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(player=>player.pause());
              if(stage===3)setMemoryAudio(true);readNote(script,setAudioMessage);
            }}><Volume2 aria-hidden="true" className="size-4" /> Dengar bacaan peranti</button>}
          {saveError&&<p className="text-sm font-bold text-amber-900" role="alert">{saveError}</p>}
          {audioMessage&&<p role="status" className="text-sm">{audioMessage}</p>}
          {!testFlow&&ledaSample&&<div className="space-y-1 rounded-2xl border border-[#C5DCC8] bg-[#EDF5ED] p-3" data-leda-nisa-sample="">
            <p className="text-sm font-bold">{mainEnding?"Penutup":"Sapaan"} Leda · contoh sebutan nama Nisa</p>
            <audio key={ledaSample} controls preload="none" className="block w-full max-w-sm" src={ledaSample}
              aria-label={mainEnding?"Dengar penutup Leda dengan nama Nisa":"Dengar sapaan Leda dengan nama Nisa"}
              data-leda-review-player="" onPlay={onLedaReviewPlay}/>
          </div>}
          {stage===0&&<article aria-label="Babak pembuka" className="overflow-hidden rounded-3xl border border-[#D4E7D6] bg-[#F4F9F1]">
            <div data-suku-mission-greeting="" className="flex items-center gap-3 border-b border-[#D4E7D6] bg-[#EAF5E9] px-4 py-3 sm:px-6">
              <img className="size-10 shrink-0 rounded-full object-cover" src={suku} alt=""/>
              <div className="min-w-0 [overflow-wrap:anywhere]"><p className="text-xs font-bold text-[#456653]">Suku Penyu</p><p className="font-extrabold">{openingGreeting}</p></div>
            </div>
            <StoryArt media={art} alt={story.openingAlt} onReady={()=>setLoadedArt(topic.id+":opening")}/>
            <div className="space-y-3 p-4 sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#406850]">Babak pembuka</p>
              <h3 className="font-heading text-2xl font-black sm:text-3xl">{story.title}</h3>
              <p className="max-w-[57ch] text-base leading-relaxed sm:text-lg">{story.opening}</p>
              <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-3 text-[#174E37] shadow-sm">
                <img className="size-12 shrink-0 rounded-xl object-cover" src={suku} alt=""/>
                <div><p className="text-sm font-black">Suku Penyu</p><p className="font-bold leading-snug" data-suku-mission-invitation="">{openingChallenge}</p></div>
              </div>
            </div>
          </article>}
          {stage===1&&<div>
            <p className="mb-2 text-sm font-bold">Kad Teroka {example+1}/{topic.worked.length}</p>
            {example===0&&<p className="mb-3 rounded-xl bg-[#EEF6EB] px-3 py-2 text-sm font-bold text-[#245C40]">{story.bridge}</p>}
            <h3 className="text-xl font-black">{topic.id==="selesaikan"&&example===1?"Tolak sembilan daripada 25":row.title}</h3><p className="mt-2 leading-relaxed">{demo?"Lihat rajah dan ikut kiraan Suku satu demi satu.":row.say}</p>{demo?<AutoTerokaDemo key={topic.id+":"+example} noteClip={topic.id==="selesaikan"&&example===1?null:noteClip} autoLeda={autoLeda} pupil={testFlow}>{autoStart=>
              <AddSubDemonstration autoStart={autoStart} cueKey={topic.id+":"+noteSlot} pupil={testFlow} steps={demo} clipForStep={step=>countNarration(topic.id+":"+noteSlot+":"+step,getAddSubDemoVoice(topic.id,noteSlot,step))} audioEnabled={autoLeda} bundleIcon={row.visual.icon||(topic.id==="tambah-lagi"?"🌰":topic.id==="tolak-lagi"?"🎀":"✏️")} completeVisual={row.visual.kind==="column"?<Visual visual={row.visual}/>:null}/>
            }</AutoTerokaDemo>:<AnimatedTeachingVisual key={topic.id+":"+example+":"+autoLeda} visual={row.visual} clip={countNarration(topic.id+":"+noteSlot,noteClip)} cueKey={topic.id+":"+noteSlot} enabled={autoLeda} pupil={testFlow}/>}
            <div className="mt-3 flex gap-2"><button type="button" className={btn} disabled={example===0} onClick={()=>setExample(n=>n-1)}>Kad sebelumnya</button>
              <button type="button" className={strong} onClick={()=>example+1<topic.worked.length?setExample(n=>n+1):go(2,true)}>{example+1<topic.worked.length?"Kad seterusnya":"Pergi ke Cuba"}</button></div>
          </div>}
          {stage===2&&!touchDone&&<AddSubTouchPractice key={topic.id+"-touch"} mission={topic.id} voice={autoLeda} onFinish={()=>setTouchDone(true)}/>}
          {stage===2&&touchDone&&<Question key={topic.id+"-practice"} question={topic.practice} pupil={testFlow} topicId={topic.id} narrationSlot="cuba" autoLeda={autoLeda} onCorrect={()=>setCubaCorrect(true)}
            showAfterCorrect={practiceDemo?<AddSubDemonstration autoStart={testFlow} cueKey={topic.id+":cuba"} pupil={testFlow} steps={practiceDemo} clipForStep={step=>countNarration(topic.id+":cuba:"+step,getAddSubDemoVoice(topic.id,"cuba",step))} audioEnabled={autoLeda} listenOnOpen bundleIcon={topic.practice.proof?.show?.icon}/>:null}/>}
          {stage===3&&<StudyQuestMemoryCard card={memory} count={memoryCards.length} index={card} flipped={flip} requireAnswer={testFlow}
            onFlip={()=>{if(flip)window.speechSynthesis?.cancel();else if(memoryAudio&&!noteLedaClip(topic.id,"ingat-"+(card+1)+"-jawapan"))readNote(memory.back,setAudioMessage);setFlip(!flip);}}
            onBack={()=>{setFlip(false);setCard(v=>Math.max(0,v-1));}}
            onNext={()=>{if(card+1===memoryCards.length)go(4,true);else{setFlip(false);setCard(v=>v+1);}}}
            given={memory.given?<Visual visual={memory.given}/>:null}
            visual={memory.visual===memory.given?null:<Visual visual={memory.visual}/>}/>}
          {stage===4&&(!complete?<div>
            <p className="mb-2 text-sm font-bold">{bonus?"Bonus pilihan":"Soalan teras"} {quiz+1}/5</p>
            <Question key={topic.id+"-"+bonus+"-"+quiz} question={activeQ} pupil={testFlow} topicId={topic.id} narrationSlot={activeQuestionSlot} autoLeda={autoLeda} onCorrect={choice=>{setPicked(choice);setCorrect(true);}}/>
            <button type="button" disabled={!correct||busy} className={strong+" mt-2"} onClick={nextQuestion}>
              {busy?"Menyimpan…":quiz===4?"Selesaikan":"Soalan seterusnya"}<ArrowRight aria-hidden="true" className="size-4" /></button>
          </div>:<article className="overflow-hidden rounded-3xl border border-[#D4E7D6] bg-[#E7F5E7]">
            {!review&&live&&bonus&&reward&&<div className="p-3 pb-0 sm:p-4 sm:pb-0">{student.renderReward?.(reward,autoLeda)}</div>}
            {!bonus&&!review&&<StoryArt media={art} alt={story.closingAlt} closing onReady={()=>setLoadedArt(topic.id+":closing")}/>}
            <div className="space-y-3 p-4 sm:p-6">
            <h3 className="flex items-center gap-2 text-xl font-black"><Check aria-hidden="true" className="size-5" />{review?"Ulang Kaji Selesai":bonus?"Bonus selesai":"Babak penutup"}</h3>
            <p className="max-w-[57ch] text-base leading-relaxed sm:text-lg">{review?"Bagus, kamu sudah ulang kaji!":bonus?"Bagus! Kamu habiskan latihan bonus.":story.closing}</p>
            {praise&&<section aria-label="Pesanan Suku" className="flex items-start gap-3 rounded-2xl border border-[#C5DCC8] bg-white p-3 sm:p-4">
              <img className="size-11 shrink-0 rounded-xl object-cover sm:size-14" src={suku} alt=""/>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-xs font-bold text-[#456653]">Pesanan Suku</p>
                <p className="text-lg font-black text-[#174E37]">{praise.greeting}</p>
                <p className="mt-1 leading-snug">{praise.achievement}</p>
                <p className="mt-2 font-bold">Hari ini kamu belajar</p>
                <p className="leading-snug">{praise.learning}</p>
              </div>
            </section>}
            {!review&&!bonus&&topic.extension&&<p className="text-sm">{topic.extension}</p>}
            <div className="flex flex-wrap gap-2">
              {canCelebrate&&gate!=="waiting"&&<button type="button" className={strong} onClick={openCelebration}>Lihat sambutan</button>}
              {canCelebrate&&gate==="waiting"&&closingVoiceStatus==="paused"&&
                <button type="button" className={btn} onClick={()=>setClosingVoiceStatus("blocked")}>Teruskan tanpa audio</button>}
              {(!canCelebrate||celebrationSeen)&&<>
                {review&&student.onBonus&&<button type="button" className={btn} onClick={student.onBonus}>Cuba Bonus Asal</button>}
                {!review&&live&&student.completed&&student.onReview&&<button type="button" className={btn} onClick={student.onReview}>Ulang Kaji</button>}
                {!review&&!bonus&&!bonusClaimed&&<button type="button" className={btn} onClick={startBonus}>Cuba Bonus</button>}
                {live?<button type="button" className={strong} onClick={student.onMap}>Kembali ke peta</button>:i+1<ADD_SUB_CHAPTER.length&&<button type="button" className={strong} onClick={()=>start(ADD_SUB_CHAPTER[i+1].id)}>Pengembaraan seterusnya <ArrowRight aria-hidden="true" className="size-4"/></button>}
              </>}
            </div>
            </div>
          </article>)}
          <MissionCelebrationDialog open={canCelebrate&&celebrationOpen} onClose={()=>setCelebrationOpen(false)} preview={!live} actions={<>
            {!bonusClaimed&&<button type="button" className={btn} onClick={startBonus}>Cuba Bonus</button>}
            {live?<>{student.onNext&&<button type="button" className={strong} onClick={student.onNext}>Pengembaraan seterusnya <ArrowRight aria-hidden="true" className="size-4"/></button>}
              <button type="button" className={student.onNext?btn:strong} onClick={student.onMap}>Kembali ke peta</button></>:
             i+1<ADD_SUB_CHAPTER.length?<button type="button" className={strong} onClick={()=>start(ADD_SUB_CHAPTER[i+1].id)}>Pengembaraan seterusnya <ArrowRight aria-hidden="true" className="size-4"/></button>:
             <Link className={strong} to="/admin/content-studio">Kembali ke Admin Studio</Link>}
            <button type="button" className={btn} onClick={()=>setCelebrationOpen(false)}>Tutup</button>
          </>}>
           {live?student.renderReward?.(coreAward,autoLeda&&(!ledaClip||closingVoiceStatus==="ended")):
             <SubtopicRewardNotice preview pace="adventure" reward={coreAward} audioEnabled={autoLeda&&(!ledaClip||closingVoiceStatus==="ended")}/>}
          </MissionCelebrationDialog>
          {(stage===0||stage===2)&&<button type="button" className={strong} disabled={stage===2&&(!touchDone||testFlow&&!cubaCorrect)} onClick={()=>go(stage+1,true)}>{stage===0?"Jom Teroka":"Pergi ke Ingat"} <ArrowRight aria-hidden="true" className="size-4"/></button>}
          {!testFlow&&<details className="rounded-2xl border border-[#DCEEDE] px-3 py-2 text-sm">
            <summary className="flex min-h-10 cursor-pointer items-center gap-2 font-bold"><ClipboardList aria-hidden="true" className="size-4"/> Catatan semakan guru <ChevronDown aria-hidden="true" className="ml-auto size-4"/></summary>
            <div className="space-y-2 pb-2">
              <p>Buku teks Jilid 1, halaman {topic.pages}. DSKP asal: {topic.dskp.join(", ")}. Rujukan Penjajaran Edisi 3: {topic.alignment.join(", ")}.</p>
              {topic.teacherExtension&&<p><strong>Pengayaan:</strong> {topic.teacherExtension}</p>}
              {project&&<p><strong>{project.name}:</strong> {project.task}</p>}
              <p><strong>Padanan ilustrasi:</strong> {topic.art}</p><p>Skrip aktif: {noteClip?.script||noteLedaClip(topic.id,activeQuestionSlot)?.script||ledaClip?.script||script}</p>
              <p><strong>Semak kefahaman dengan contoh baharu:</strong> {transfer[0]}</p>
              <p><strong>Tanda murid faham:</strong> {transfer[1]}</p>
              <p>Soalan pengukuhan bersifat formatif; tiada Tahap Penguasaan ditetapkan secara automatik.</p>
            </div>
          </details>}
        </section>
      </div>
      {!live&&<footer className="flex flex-wrap gap-4 text-sm text-[#4F715F]">
        <BookOpen aria-hidden="true" className="size-5" />
        <a href={ADD_SUB_SOURCES.textbook} className="underline" target="_blank" rel="noreferrer">Buku teks Jilid 1</a>
        <a href={ADD_SUB_SOURCES.dskp} className="underline" target="_blank" rel="noreferrer">DSKP</a>
        <a href={ADD_SUB_SOURCES.alignment} className="underline" target="_blank" rel="noreferrer">Penjajaran Edisi 3</a>
      </footer>}
    </div>
  </main>;
}
