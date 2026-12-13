import {useNumberPlayerChoices} from "@/components/lesson/useNumberSpokenChoices";
import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import {MissionPersonalGreeting,NumberMissionPraise} from "./SukuMissionPersonal";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import SukuMissionSuccess from "./SukuMissionSuccess";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import React, { useEffect, useRef, useState } from "react";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { afterTenFeedback, holdTenCountAudio } from "@/lib/tenFeedbackAdvance.mjs";
import { ZERO_STAGES } from "@/lib/kenaliSifarJourney";
import SukuTrail from "./SukuTrail";
import { afterMissionPicturesPaint } from "@/lib/missionPictureAudio.mjs";
import storybook from "@/assets/images/story_guli_bakul_bilik_1796077480061.jpg";
import { NUMBER_WORDS } from "../../../base44/shared/kenaliTenLearning.mjs";
import { TEN_COPY, tenAudioPlan, tenCountClip, tenCountStep, tenQuestionPresentation } from "../../../base44/shared/kenaliTenAudio.mjs";
import { validZeroAudioAsset } from "../../../base44/shared/kenaliSifarAudioPlan.mjs";

const panel = "rounded-3xl border border-emerald-200 bg-white p-4 text-slate-950 sm:p-6";
const control = "min-h-12 rounded-xl px-4 py-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-50";
const forward = control + " bg-teal-800 text-white hover:bg-teal-900";
const outline = control + " border border-teal-700 text-teal-950 hover:bg-teal-50";
const steps = [3, 6, 10];

function Marbles({count, marks=[], onMark, ordered=false, showLabels=false, scatter=false, speaking=false}) {
  return <div data-suku-choice-group role="group" aria-label="Guli" className="grid max-w-md grid-cols-5 gap-1 rounded-2xl border border-teal-100 bg-teal-50 p-2 sm:gap-2 sm:p-3">
    {Array.from({length:count},(_,i)=>{
      const number=marks.indexOf(i)+1;
      const next=ordered && i===marks.length;
      const style=scatter ? {marginTop:(i*13%4)*5} : undefined;
      const ball=<span className={"mx-auto flex size-8 items-center justify-center rounded-full border-2 text-sm font-extrabold sm:size-10 "+
        (number ? "border-teal-900 bg-amber-200 text-teal-950" : "border-teal-800 bg-teal-400 shadow-inner shadow-white/80")}>
        {number ? (showLabels ? number : "✓") : null}
      </span>;
      return onMark ? <button key={i} type="button" style={style} aria-pressed={Boolean(number)}
        aria-label={number ? "Guli sudah dikira" : next ? "Guli seterusnya" : "Guli belum dikira"}
        aria-disabled={ordered && (!next || speaking)} className={"min-h-12 min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-800 "+(next ? "bg-white ring-2 ring-teal-800" : "")} onClick={()=>onMark(i)}>{ball}</button>
      : <span key={i} style={style} className="flex min-h-12 items-center" role="img" aria-label="Sebiji guli">{ball}</span>;
    })}
  </div>;
}

function Answers({options, selected, correct, onSelect, talking=-1}) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Pilihan jawapan">
    {options.map((option,i)=><button data-suku-option-speaking={talking===i?"true":undefined} key={option} type="button" aria-pressed={selected===i} disabled={selected===correct}
      className={outline+" flex min-w-0 items-center justify-center gap-2 "+(selected===i?(i===correct?"bg-emerald-100":"bg-amber-50"):"bg-white")}
      onClick={()=>onSelect(i)}><span className="text-sm font-medium text-slate-600">{["A","B","C","D"][i]}.</span><span className="text-xl">{option}</span></button>)}
  </div>;
}

function NumberCard({count}) {
  return <p className="flex items-baseline gap-3"><strong className="text-4xl text-teal-950">{count}</strong><span className="text-2xl font-bold">{NUMBER_WORDS[count]}</span></p>;
}

export default function KenaliTenJourney({lesson, isPreview = true, onCoreComplete, onBonusComplete, onMap}) {
  const data=t=>lesson.blocks.find(b=>b.block_type===t)?.content||{};
  const story=data("STORY_HOOK"), bank=data("KNOWLEDGE_CHECK").questions||[];
  const practiceCards=data("INTERACTIVE_PRACTICE").seed_data?.pairs||[];
  const flashes=data("KEY_TAKEAWAY").flashcards||[];
  const [stage,setStage]=useState(0), [step,setStep]=useState(0), [marks,setMarks]=useState([]);
  const [practice,setPractice]=useState(0), [practiceChoice,setPracticeChoice]=useState(null);
  const [flash,setFlash]=useState(0), [flipped,setFlipped]=useState(false);
  const [part,setPart]=useState(0), [index,setIndex]=useState(0), [choice,setChoice]=useState(null);
  const [result,setResult]=useState(false), [finished,setFinished]=useState(false);
  const coreAnswers=useRef([]);
  const saveStateRef=useRef("idle");
  const [saveState,setSaveState]=useState("idle");
  const [saveMessage,setSaveMessage]=useState("");
  const [urls,setUrls]=useState({}), [enabled,setEnabled]=useState(true), [last,setLast]=useState(null), [audioError,setAudioError]=useState(false);
  const player=useRef(null), title=useRef(null), quizQuestion=useRef(null);
  const storyPicture=useRef(null), guidePicture=useRef(null), narratedMission=useRef(false);
  const [loadedPictures,refreshPictures]=useState(0);
  const notePictureLoaded=()=>refreshPictures(n=>n+1);
  const cancelAdvance=useRef(null), playTicket=useRef(0), countHold=useRef(null);
  const [countSpeaking,setCountSpeaking]=useState(false);
  const count=steps[step], example=step===0, done=marks.length===count;
  const q=bank[part*5+index], qc=q&&tenQuestionPresentation(q);
  const askSlot=stage===4&&choice===null&&!result&&!finished?"question-"+(part*5+index):null;
  const talking=useNumberPlayerChoices(player,"ten",askSlot,enabled&&last===askSlot?urls[askSlot]:null,qc?.prompt,q?.options);
  const practiceCount=practiceCards[practice]?.count;
  const flashCount=flashes[flash]?.count;
  const practiceCorrect=practice%3;
  const practiceOptions=[practiceCount-1,practiceCount+1].map(String);
  practiceOptions.splice(practiceCorrect,0,String(practiceCount));

  useEffect(()=>{
    let active=true;
    const appId=import.meta.env.VITE_BASE44_APP_ID || "6a3f271e41dc4ee0d0d5abdf";
    tenAudioPlan(lesson.blocks).then(plan=>{
      if(active) setUrls(Object.fromEntries(Object.entries(plan||{}).filter(([id, hash])=>validZeroAudioAsset(story.suku_audio?.[id],hash,appId))
        .map(([id])=>[id,story.suku_audio[id].url])));
    }).catch(()=>{if(active)setUrls({})});
    return ()=>{active=false};
  },[lesson.blocks,story.suku_audio]);
  useEffect(()=>{if(stage>=0)title.current?.focus({preventScroll:true})},[stage]);
  useEffect(()=>{
    if(stage===4 && !result && !finished) quizQuestion.current?.focus({preventScroll:true});
  },[stage,part,index,result,finished]);
  useEffect(()=>{
    const audio=player.current;
    return ()=>{cancelAdvance.current?.();countHold.current?.();countHold.current=null;playTicket.current++;audio?.pause()};
  },[]);
  const stopAutoNext=()=>{
    cancelAdvance.current?.();cancelAdvance.current=null;playTicket.current++;
    if(countHold.current){countHold.current();countHold.current=null;setCountSpeaking(false)}
  };
  const play=(id, force=false, autoNext, holdCount=false)=>{
    stopAutoNext();
    const ticket=playTicket.current;
    setLast(id);setAudioError(false);
    const audio=player.current;
    audio?.pause();
    if((!enabled&&!force)||!audio||!urls[id]) return;
    audio.src=urls[id];
    if(autoNext) cancelAdvance.current=afterTenFeedback(audio,autoNext);
    if(holdCount){
      countHold.current=holdTenCountAudio(audio,()=>{countHold.current=null;setCountSpeaking(false)});
      setCountSpeaking(true);
    }
    audio.play().catch(error=>{
      if(ticket!==playTicket.current) return;
      stopAutoNext();
      if(error.name!=="AbortError")setAudioError(true);
    });
  };
  useEffect(()=>{
    if(stage!==0||!enabled||!urls.mission||narratedMission.current)return;
    return afterMissionPicturesPaint([storyPicture.current,guidePicture.current],()=>{
      narratedMission.current=true;
      play("mission");
    });
  },[stage,enabled,urls.mission,loadedPictures]);
  const go=(next,clip)=>{setStage(next);play(clip)};
  const toggleVoice=()=>{
    if(enabled){stopAutoNext();player.current?.pause()}
    setEnabled(!enabled);
    if(!enabled&&stage>0&&last)play(last,true,undefined,stage===1&&/^(number|total)-/.test(last));
  };
  function mark(i, teaching) {
    if(teaching && countHold.current) return;
    const next=tenCountStep(marks,i,teaching?count:practiceCount,teaching);
    if(next===marks) return;
    setMarks(next);
    if(teaching) play(tenCountClip(next.length,count),false,undefined,true);
  }
  const [reward,setReward]=useState(null);
  const bonusAnswers=useRef([]);
  const saveCore = async () => {
    if (!onCoreComplete || !["idle","error"].includes(saveStateRef.current)) return;
    saveStateRef.current="saving";setSaveState("saving");setSaveMessage("");
    try {
      setReward(await onCoreComplete(coreAnswers.current.slice(0,5)));
      saveStateRef.current="saved";setSaveState("saved");
    } catch (error) {
      saveStateRef.current="error";setSaveState("error");
      setSaveMessage(error?.message || "Kemajuan belum disimpan.");
    }
  };
  const nextQuiz=async (answer)=>{
    if(answer!==q.correct_index)return;
    if(part===0)coreAnswers.current[index]=answer;
    else {
      bonusAnswers.current[index]=answer;
      if(index===4&&onBonusComplete){
        if(saveStateRef.current==="saving")return;
        saveStateRef.current="saving";setSaveState("saving");setSaveMessage("");
        try{setReward(await onBonusComplete(bonusAnswers.current.slice(0,5)));saveStateRef.current="saved";setSaveState("saved");}
        catch(e){saveStateRef.current="saved";setSaveState("saved");setSaveMessage(e.message);return;}
      }
    }
    if(index===4){setResult(true);play(part===0?null:"finish");if(part===0)void saveCore();return}
    setChoice(null);setIndex(index+1);play("question-"+(part*5+index+1));
  };
  const chooseQuiz=i=>{
    setChoice(i);
    if(i!==q.correct_index) {play(q.visual?"practice-retry":"retry");return}
    const canAutoNext=index<4 && Boolean(urls["question-"+(part*5+index+1)]);
    play("answer-"+(part*5+index),false,canAutoNext ? ()=>nextQuiz(i) : undefined);
  };

  return <section className={panel+" space-y-4"} aria-label="Pengembaraan Kenali 1 hingga 10">
    {stage===4&&part===1&&(result||finished)&&<SubtopicRewardNotice audioEnabled={enabled} reward={reward} onMap={onMap}/>}
    {part===1&&saveMessage&&<p role="alert">{saveMessage}</p>}
    <audio data-suku-voice ref={player} preload="none" onError={()=>setAudioError(true)}/>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-sm font-bold uppercase tracking-wide text-teal-800">Kenali 1 hingga 10 · Suku Penyu</p>
        <h2 ref={title} tabIndex={-1} className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{ZERO_STAGES[stage]}</h2></div>
      {Object.keys(urls).length>0&&<div className="flex flex-wrap justify-end gap-2" aria-label="Kawalan suara">
        <SukuVoiceToggle enabled={enabled} onToggle={toggleVoice}/>
        {enabled&&urls[last]&&last!=="mission"&&<button className={outline} type="button" onClick={()=>play(last,false,undefined,stage===1&&/^(number|total)-/.test(last))}>Dengar lagi</button>}
      </div>}
    </div>
    <SukuTrail stage={stage} furthest={stage}/>
    {audioError&&<p role="status" className="text-sm text-slate-700">Bacaan belum dapat dimainkan. Kamu masih boleh baca dan teruskan.</p>}
    {stage===0&&<>
      <img ref={storyPicture} onLoad={notePictureLoaded} src={storybook} alt="Aina dan Adam bermain guli." className="max-h-64 w-full rounded-2xl bg-teal-50 object-contain"/>
      <div className="flex items-start gap-3 sm:gap-4">
        <img ref={guidePicture} onLoad={notePictureLoaded} src={sukuPortrait} width="72" height="72" alt="Suku Penyu" className="size-12 shrink-0 rounded-full border-2 border-emerald-200 bg-emerald-50 object-cover sm:size-[72px]"/>
        <div className="min-w-0 space-y-2">
          <h3 className="text-xl font-extrabold text-teal-950">Misi Suku Penyu: Jom kira guli!</h3>
          <MissionPersonalGreeting invitation={TEN_COPY.mission}/>
        </div>
      </div>
      <button className={forward} onClick={()=>go(1,"demo")}>Ke Teroka: kira bersama Suku</button>
    </>}
    {stage===1&&<>
      <p className="font-bold text-teal-900">Kumpulan {step+1} daripada 3</p>
      <h3 className="text-xl font-extrabold">{example?"Lihat contoh Suku":"Kira bersama Suku"}</h3>
      <p className="text-lg">{example?"Ketik Kira satu lagi. Sebut nombor yang muncul.":(enabled&&urls.guided?TEN_COPY.guided:"Ketik guli yang bercahaya. Sebut nombor yang muncul.")}</p>
      {example&&<p className="rounded-xl bg-amber-50 p-3 font-semibold">Suku tunjuk: satu guli, satu nombor. Nombor terakhir ialah jumlah semua guli.</p>}
      {example?<Marbles count={count} marks={marks} showLabels/>:
        <Marbles count={count} marks={marks} onMark={i=>mark(i,true)} ordered showLabels speaking={countSpeaking}/>}
      {marks.length>0&&<div role="status" className="rounded-2xl bg-teal-50 p-3">
        <p className="font-semibold">{done?"Nombor terakhir menunjukkan jumlah guli.":"Ikut sebut:"}</p><NumberCard count={marks.length}/>
      </div>}
      {example&&!done&&<button className={forward} disabled={countSpeaking} onClick={()=>mark(marks.length,true)}>Kira satu lagi</button>}
      {done&&<div className="flex flex-wrap gap-2">
        <button className={outline} onClick={()=>{setMarks([]);play(example?"demo":"guided")}}>Kira semula</button>
        <button className={forward} disabled={countSpeaking} onClick={()=>{setMarks([]);if(step===2)go(2,"practice");else{setStep(step+1);play("guided")}}}>{step===2?"Ke Cuba: kira sendiri":"Kumpulan seterusnya"}</button>
      </div>}
    </>}
    {stage===2&&practiceCards.length>0&&<>
      <p className="font-bold text-teal-900">Kad {practice+1} daripada {practiceCards.length}</p>
      <h3 className="text-xl font-extrabold">Berapa biji guli?</h3>
      <p className="text-lg">Kira guli. Ketik jika mahu tanda guli yang sudah dikira. Kemudian pilih angka.</p>
      <Marbles count={practiceCount} marks={marks} onMark={i=>practiceChoice!==practiceCorrect&&mark(i,false)}/>
      <Answers options={practiceOptions} selected={practiceChoice} correct={practiceCorrect} onSelect={i=>{setPracticeChoice(i);play(i===practiceCorrect?"correct-"+practiceCount:"practice-retry")}}/>
      {practiceChoice!==null&&<div role="status" className="rounded-2xl bg-teal-50 p-3">{practiceChoice===practiceCorrect?<><p>Betul! Ini jumlahnya.</p><NumberCard count={practiceCount}/></>:TEN_COPY["practice-retry"]}</div>}
      {practiceChoice===practiceCorrect&&<button className={forward} onClick={()=>{setMarks([]);if(practice===practiceCards.length-1)go(3,"recap");else{setPractice(practice+1);setPracticeChoice(null);play("practice")}}}>{practice===practiceCards.length-1?"Ke Ingat: buka kad imbas":"Kad seterusnya"}</button>}
    </>}
    {stage===3&&flashes[flash]&&<>
      <p className="font-bold text-teal-900">Kad {flash+1} daripada {flashes.length}</p>
      <p className="text-lg">{flipped?"Jumlah guli":TEN_COPY["flash-front"]}</p>
      {flipped?<div role="status" className="rounded-xl bg-teal-50 p-3"><NumberCard count={flashCount}/></div>:
        <Marbles count={flashCount} marks={marks} onMark={i=>setMarks(v=>tenCountStep(v,i,flashCount,false))}/>}
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={flipped} className={outline} onClick={()=>{
          setFlipped(!flipped);
          if(flipped)play("flash-front");else play("total-"+flashCount);
        }}>{flipped?"Lihat gambar semula":"Semak jumlah"}</button>
        {flipped&&<button type="button" className={forward} onClick={()=>{
          setMarks([]);if(flash===flashes.length-1)go(4,"question-0");
          else{setFlash(flash+1);setFlipped(false);play("flash-front")}
        }}>{flash===flashes.length-1?"Ke Pengukuhan: mula latihan":"Kad seterusnya"}</button>}
      </div>
    </>}
    {stage===4&&(finished?<div role="status"><h3 className="text-xl font-bold">Pengembaraan selesai!</h3>{part===1?<p>{TEN_COPY.finish}</p>:<NumberMissionPraise mission="ten"/>}</div>:result&&part===0?<SukuMissionSuccess mission="ten" audioEnabled={enabled} closingUrl={urls.finish}
      reward={isPreview?previewMissionAward("ten"):reward} previewReward={isPreview} waiting={!!onCoreComplete&&saveState!=="saved"}
      onMap={onMap||(()=>setFinished(true))} onBonus={()=>{setPart(1);setIndex(0);setChoice(null);setMarks([]);setResult(false);play("question-5")}}/>
      :result?<><h3 className="text-xl font-bold">Laluan Rahsia selesai!</h3>
      <button className={forward} onClick={()=>{setFinished(true);play("finish")}}>Tamat pengembaraan</button></>:q&&<>
      <p className="font-bold text-teal-900">{part===0?"Latihan":"Laluan Rahsia"} · Soalan {index+1} / 5</p>
      <h3 ref={quizQuestion} tabIndex={-1} className="text-xl font-extrabold">{qc.prompt}</h3>
      {qc.digit&&<p className="w-fit rounded-2xl bg-teal-50 px-5 py-2 text-5xl font-black">{qc.digit}</p>}
      {q.visual&&<Marbles count={q.visual.count} scatter={q.visual.layout==="scatter"}/>}
      <Answers talking={talking} options={q.options} selected={choice} correct={q.correct_index} onSelect={chooseQuiz}/>
      {choice!==null&&<p role="status" className="rounded-xl bg-teal-50 p-3 text-lg">{choice===q.correct_index?"Betul! "+q.explanation:(q.visual?TEN_COPY["practice-retry"]:TEN_COPY.retry)}</p>}
      {choice===q.correct_index&&<button className={forward} onClick={()=>nextQuiz(choice)}>{index===4?"Lihat ringkasan":"Soalan seterusnya"}</button>}
      {part===1&&<button className={outline} onClick={()=>{setFinished(true);play("finish")}}>Tamat latihan pilihan</button>}
    </>)}
    {stage===4 && (result || finished || part===1) && saveState!=="idle" &&
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <p role="status">{saveState==="saved"?"Kemajuan disimpan.":saveState==="saving"?"Menyimpan kemajuan…":saveMessage}</p>
        {saveState==="error"&&<button type="button" className={outline} onClick={saveCore}>Cuba simpan lagi</button>}
      </div>}
    <p className="border-t border-teal-100 pt-3 text-sm text-slate-600">{isPreview ? "Pratonton draf. Kemajuan dan ganjaran tidak disimpan." : "Ini latihan, bukan ujian."} {Object.keys(urls).length===0?"Audio Suku belum disediakan.":""}</p>
  </section>;
}

