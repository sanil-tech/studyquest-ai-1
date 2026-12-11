import {NumberClosingRewardContext} from "@/lib/numberClosingRewardContext";
import MissionEndReward from "./MissionEndReward";
import {NumberMissionPraise} from "./SukuMissionPersonal";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import {ReviewLedaPreviewContext} from "@/lib/reviewLedaPreviewContext";
import React,{useContext,useEffect,useId,useRef,useState} from "react";
import NumberFinaleScene from "@/components/lesson/NumberFinaleScene";
import MissionRecapAvatar from "./MissionRecapAvatar";
import { Check, Map, Sparkles } from "lucide-react";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { NUMBER_MISSION_SUCCESS, savedMissionSuccessUrl } from "../../../base44/shared/numberMissionSuccess.mjs";

export default function SukuMissionSuccess({ mission, onMap, onBonus, clips, audioEnabled=false, waiting=false, scene, story, reward, previewReward=false, closingUrl, onNext }) {
  const id=useId(), heading=useRef(null), spoke=useRef(""), player=useRef(null), visual=useRef(null);
  const [blockedClip,setBlockedClip]=useState("");
  const [endedClip,setEndedClip]=useState("");
  const [artReady,setArtReady]=useState(false);
  const closingReward=useContext(NumberClosingRewardContext);
  const copy=NUMBER_MISSION_SUCCESS[mission];
  const reviewClip=useContext(ReviewLedaPreviewContext);
  const trial=useContext(ReviewNarrationContext);
  const speech=story?.speech ?? copy?.speech;
  const previewUrl=!story&&reviewClip?.mission===mission&&reviewClip?.script===speech?reviewClip.url:"";
  useEffect(()=>{heading.current?.focus();},[mission]);
  const ending=trial?.ending;
  const clip=closingUrl||(story ? (story.ready ? story.audioUrl : "") : (savedMissionSuccessUrl(mission,clips)||(ending?.mission===mission&&ending?.script===copy?.speech?ending.url:"")));
  audioEnabled=trial?trial.enabled:audioEnabled;
  const award=reward??closingReward?.reward;
  const mock=previewReward||closingReward?.preview===true;
  const next=onNext??closingReward?.onNext;
  const core=award?.status==="awarded"&&award.xp>0;
  useEffect(()=>{
    const root=visual.current;
    if(!root)return;
    let frame;
    const check=()=>{if(Array.from(root.querySelectorAll("img")).every(img=>img.complete))setArtReady(true);};
    root.addEventListener("load",check,true);
    root.addEventListener("error",check,true);
    frame=requestAnimationFrame(check);
    const fallback=window.setTimeout(()=>setArtReady(true),4500);
    return ()=>{root.removeEventListener("load",check,true);root.removeEventListener("error",check,true);cancelAnimationFrame(frame);window.clearTimeout(fallback);};
  },[mission]);

  useEffect(()=>{
    const audio=player.current;
    if(!audio||!clip||!audioEnabled||previewUrl||spoke.current===clip)return;
    let active=true;
    void audio.play().then(()=>{if(active)spoke.current=clip;}).catch(()=>{if(active)setBlockedClip(clip);});
    const late=window.setTimeout(()=>{if(active&&audio.currentTime===0&&(audio.readyState<2||audio.paused))setBlockedClip(clip);},4000);
    return ()=>{active=false;window.clearTimeout(late);audio.pause();};
  },[audioEnabled,clip,previewUrl]);
  function retryAudio(){
    const audio=player.current;
    if(!audio||!clip||!audioEnabled)return;
    if(audio.readyState<2)audio.load();
    void audio.play().then(()=>{spoke.current=clip;setBlockedClip("");}).catch(()=>setBlockedClip(clip));
  }
  if(!copy)return null;
  return <section aria-labelledby={id} data-mission-success={mission} className="min-w-0 space-y-4 text-[#142e22]">
    {clip&&!previewUrl&&<audio ref={player} src={clip} preload={audioEnabled?"auto":"none"} aria-hidden="true" onPlaying={()=>{setBlockedClip("");setEndedClip("");}} onEnded={()=>setEndedClip(clip)} onError={()=>setBlockedClip(clip)}/>}
    {audioEnabled&&clip&&blockedClip===clip&&!previewUrl&&<button type="button" onClick={retryAudio} className="min-h-11 rounded-xl border border-emerald-700 bg-white px-4 py-2 font-bold text-emerald-900">Dengar ucapan Suku</button>}
    {previewUrl&&<audio className="w-full max-w-sm" controls preload="none" aria-label="Dengar Leda · Misi Berjaya" src={previewUrl}/>}
    <div ref={visual} data-mission-hero className="grid min-w-0 items-start gap-4 overflow-hidden rounded-[1.6rem] border border-emerald-200 bg-gradient-to-br from-[#eaf6df] to-[#fff6db] p-4 shadow-sm sm:grid-cols-[6.25rem_minmax(0,1fr)] sm:p-6">
      <div className="relative w-fit">
        <img src={suku} alt="Suku Penyu" width="96" height="96" className="size-[76px] rounded-full border-4 border-white bg-emerald-100 object-cover shadow-sm sm:size-24"/>
        <span className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border-2 border-white bg-emerald-800 text-white"><Check className="size-4" aria-hidden="true"/></span>
      </div>
      <div className="min-w-0 space-y-3">
        <p className="flex items-center gap-2 text-sm font-bold text-emerald-900"><Sparkles className="size-4 shrink-0" aria-hidden="true"/>{copy.mission}</p>
        <h3 id={id} tabIndex={-1} ref={heading} className="break-words text-2xl font-extrabold leading-tight focus:outline-none sm:text-3xl">Misi berjaya!</h3>
        <div className="space-y-1 rounded-2xl border border-emerald-100 bg-white/95 p-3 sm:p-4">
          <p className="text-sm font-bold text-emerald-900">Suku Penyu</p>
          <NumberMissionPraise mission={mission} noRecap/>
        </div>
        {scene ?? <NumberFinaleScene mission={mission}/>}
      </div>
    </div>
    <aside data-mission-recap aria-labelledby={id+"-recap"} className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-3 rounded-2xl border border-teal-200 bg-[#f4faf8] px-4 py-3 sm:px-5">
      <MissionRecapAvatar/>
      <div className="min-w-0">
        <h4 id={id+"-recap"} className="mb-1 text-base font-extrabold text-teal-950">Hari ini kamu belajar</h4>
        <p className="break-words text-base leading-relaxed text-[#183b32]">{copy.recap}</p>
      </div>
    </aside>
    {award&&<MissionEndReward key={award?.celebration?.receipt||award.status} reward={award} preview={mock}
      artReady={artReady} hasClip={Boolean(clip&&!previewUrl)} voiceEnabled={!!audioEnabled}
      voiceStatus={blockedClip===clip&&clip?"blocked":endedClip===clip&&clip?"ended":"waiting"}
      sound={!!audioEnabled&&(closingReward?.sound??true)} onMap={onMap} onBonus={onBonus} onNext={next}/>}
    {!core&&(onMap||onBonus)&&<div className="grid gap-2 sm:flex sm:flex-wrap">
          {onMap&&<button type="button" disabled={waiting} onClick={onMap} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 disabled:opacity-60"><Map className="size-4 shrink-0" aria-hidden="true"/>Kembali ke peta</button>}
          {onBonus&&<button type="button" disabled={waiting} onClick={onBonus} className="min-h-12 rounded-xl border border-emerald-700 bg-white px-4 py-2 font-bold text-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 disabled:opacity-60">Cuba soalan bonus</button>}
    </div>}
  </section>;
}
