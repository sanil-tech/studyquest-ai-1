import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Coins, Sparkles } from "lucide-react";
import BadgeArtwork, { hasBadgeArtwork } from "@/components/student/BadgeArtwork";
import SkylerStoryCard from "@/components/student/SkylerStoryCard";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { getCreatureById, getCreatureStageProgress } from "@/lib/avatarSystem";
import { rewardPresentation } from "@/lib/subtopicRewardPresentation.mjs";
import { getTeacherVoiceState, subscribeTeacherVoice } from "@/lib/teacherVoice";
import {cleanMissionNickname} from "@/lib/sukuMissionCopy.mjs";
import {waitForRewardSound} from "@/lib/subtopicRewardSound.mjs";
import coinSound from "@/assets/audio/studyquest-syiling-ting.wav";
import adventureSound from "@/assets/audio/studyquest-sambutan-ceria.mp3";
import hatchSound from "@/assets/audio/studyquest-numerix-menetas.wav";
import { missionCelebrationBadges } from "@/lib/achievements";
import {REWARD_TRANSFER_TIMING,STUDENT_REWARD_ART} from "@/lib/studentRewardArt.mjs";
import "./subtopicRewardNotice.css";

const seen=new Set(), playedSounds=new Set();
function useRewardSound(receipt,hatch,enabled,pace,output){
  const id=receipt?.receipt;
  useEffect(()=>{
    if(!id||!enabled||playedSounds.has(id))return;
    const player=output.current??new Audio(hatch?hatchSound:coinSound);
    player.volume=pace==="adventure" ? .50 : .55;
    const stop=()=>player.pause();
    const activeMedia=()=>Array.from(document.querySelectorAll("audio")).some(a=>!a.paused&&!a.ended&&!a.muted&&a.volume>0);
    const voiceBusy=()=>["loading","playing"].includes(getTeacherVoiceState().status);
    const cancel=waitForRewardSound({
      busy:()=>document.hidden||voiceBusy()||activeMedia(),
      quietFor:pace==="adventure"?REWARD_TRANSFER_TIMING.audioQuietMs:500,
      play:()=>{
        playedSounds.add(id);
        if(playedSounds.size>256)playedSounds.delete(playedSounds.values().next().value);
        void player.play().catch(()=>{});
      }
    });
    const silenceForVoice=(event)=>{if(event.target!==player&&event.target instanceof HTMLAudioElement&&!event.target.muted)stop();};
    const stopWhenHidden=()=>{if(document.hidden)stop();};
    const unsubscribe=subscribeTeacherVoice(({status})=>{if(status==="loading"||status==="playing")stop();});
    document.addEventListener("play",silenceForVoice,true);
    document.addEventListener("visibilitychange",stopWhenHidden);
    return ()=>{
      cancel();stop();unsubscribe();
      document.removeEventListener("play",silenceForVoice,true);
      document.removeEventListener("visibilitychange",stopWhenHidden);
    };
  },[id,hatch,enabled,pace,output]);
}
function CoinBalance({receipt,motion,pace}) {
  const [value,setValue]=useState(motion?receipt.coinsBefore:receipt.coinsAfter);
  useEffect(()=>{
    if(!motion)return;
    let tick, start;
    const count=now=>{
      start??=now;
      const [delay,span]=pace==="adventure"?[REWARD_TRANSFER_TIMING.firstCoinMs+REWARD_TRANSFER_TIMING.coinFallMs,420]:pace==="add-sub"?[560,820]:[470,620];
      const ratio=Math.min(1,Math.max(0,(now-start-delay)/span));
      setValue(Math.round(receipt.coinsBefore+(receipt.coinsAfter-receipt.coinsBefore)*ratio));
      if(ratio<1)tick=requestAnimationFrame(count);
    };
    tick=requestAnimationFrame(count);
    return ()=>cancelAnimationFrame(tick);
  },[receipt,motion,pace]);
  return <><strong aria-hidden="true">{value}</strong><span className="sr-only">{receipt.coinsAfter}</span></>;
}
const creatureForReceipt = (receipt) => receipt?.companionScene === "skyler-bundar" ? "atlas" : "mat";
function Companion({receipt,motion,pace,egg}) {
  const {xpBefore,xpAfter}=receipt;
  const creatureId=creatureForReceipt(receipt);
  const companionName=getCreatureById(creatureId).name;
  const before=getCreatureStageProgress(creatureId,xpBefore), after=getCreatureStageProgress(creatureId,xpAfter);
  const hatch=before.currentStage.stage===1&&after.currentStage.stage>=2;
  const goal=after.nextStage?.xpRequired;
  const transfer=motion&&pace==="adventure";
  const [displayXp,setDisplayXp]=useState(()=>transfer?xpBefore:xpAfter);
  useEffect(()=>{
    if(!transfer)return;
    const timer=window.setTimeout(()=>setDisplayXp(xpAfter),REWARD_TRANSFER_TIMING.eggUpdateMs);
    return ()=>window.clearTimeout(timer);
  },[transfer,xpAfter]);
  return <div className="sq-celebrate-companion" data-hatch={hatch?"yes":undefined}>
    <div ref={egg} aria-hidden="true" className="sq-celebrate-egg">
      {(after.currentStage.stage===1||hatch&&motion)&&<svg className="sq-celebrate-shell" viewBox="0 0 64 64">
        <path d="M32 5C20 5 12 26 12 42c0 12 8 17 20 17s20-5 20-17C52 26 44 5 32 5Z" fill="#fef4c9" stroke="#a15f30" strokeWidth="2.5"/>
        <path d="M19 34q13 13 27 0" fill="none" stroke="#319484" strokeWidth="3" strokeLinecap="round"/>
        <path d="M25 22l4 2m12 18 3-3" stroke="#c88949" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>}
      {after.currentStage.stage>=2&&<span className="sq-celebrate-numerix">{after.currentStage.emoji}</span>}
    </div>
    <div className="min-w-0 flex-1">
      <p className="font-extrabold">{hatch?companionName+" menetas!":after.currentStage.stage===1?"Telur "+companionName:companionName+" · "+after.currentStage.name}</p>
      <p className="text-sm font-semibold">
        <span aria-hidden="true">{goal==null?displayXp+" XP":displayXp+" / "+goal+" XP"}</span>
        <span className="sr-only">{goal==null?xpAfter+" XP":xpAfter+" daripada "+goal+" XP"}</span>
      </p>
      {goal!=null&&<div role="progressbar" aria-label={`Kemajuan ${companionName} ke tahap seterusnya`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={after.percent} className="sq-celebrate-meter">
        <span style={{"--sq-from":(hatch?0:before.percent)+"%","--sq-to":after.percent+"%"}}/>
      </div>}
    </div>
  </div>;
}
function MapAction({onMap}) {
  return onMap?<button type="button" onClick={onMap} className="min-h-11 inline-flex items-center gap-2 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"><ArrowLeft size={18} aria-hidden="true"/>Kembali ke peta</button>:null;
}
const confettiColours=["#1a9478","#ffc842","#ab66db","#f17281","#57bcee"];
function AdventureConfetti() {
  const shapes=Array.from({length:24},(_,i)=>{
    const side=i<12?-1:1,j=i%12;
    return <i key={i} style={{
      "--sq-confetti-tone":confettiColours[(j+Math.floor(i/12))%confettiColours.length],
      "--sq-confetti-edge":(side<0?8:92)+"%",
      "--sq-confetti-x":(side*-1*(12+(j*11)%95))+"px",
      "--sq-confetti-y":(28+(j*17)%100)+"px",
      "--sq-confetti-turn":(side*(45+(j*29)%280))+"deg",
      "--sq-confetti-delay":((j%4)*39)+"ms",
    }}/>;
  });
  return <span className="sq-celebrate-confetti" aria-hidden="true">{shapes}</span>;
}

export function ReviewCongratulations({nickname=""}) {
 const name=cleanMissionNickname(nickname);
 return <section className="sq-celebrate" data-variant="review" data-motion="yes" data-pace="adventure">
  <AdventureConfetti/>
  <div className="sq-celebrate-heading">
   <img src={suku} alt="Suku Penyu" width="64" height="64"/>
   <div className="min-w-0">
    <h3 className="break-words text-2xl font-black sm:text-3xl">{name?"Tahniah, "+name+"!":"Tahniah!"}</h3>
    <p className="font-semibold">Kamu sudah selesai ulang kaji.</p>
   </div>
   <Sparkles aria-hidden="true" className="sq-celebrate-spark"/>
  </div>
 </section>;
}

function AdventureXpFlight({card,source,egg}) {
  const [path,setPath]=useState(null);
  useEffect(()=>{
    const root=card.current,origin=source.current,destination=egg.current;
    if(!root||!origin||!destination)return;
    const measure=()=>{
      const bounds=root.getBoundingClientRect(),from=origin.getBoundingClientRect(),to=destination.getBoundingClientRect();
      // The native dialog has zero-sized children until showModal runs.
      if(!bounds.width||!from.width||!to.width)return;
      const fromX=from.left+from.width/2,fromY=from.top+from.height/2;
      setPath({
        "--sq-flight-x":(fromX-bounds.left)+"px",
        "--sq-flight-y":(fromY-bounds.top)+"px",
        "--sq-flight-dx":(to.left+to.width/2-fromX)+"px",
        "--sq-flight-dy":(to.top+to.height/2-fromY)+"px",
      });
    };
    const frame=requestAnimationFrame(measure);
    const observer=typeof ResizeObserver==="function"?new ResizeObserver(measure):null;
    observer?.observe(origin);observer?.observe(destination);
    return ()=>{cancelAnimationFrame(frame);observer?.disconnect();};
  },[card,source,egg]);
  if(!path)return null;
  return <img className="sq-celebrate-xp-flight" src={STUDENT_REWARD_ART.xp} alt="" aria-hidden="true" style={path}/>;
}

function NewAward({reward,onMap,receipt,audioEnabled,pace,preview}) {
  const core=reward.xp>0;
  const title=useRef(null), card=useRef(null), xpArt=useRef(null), egg=useRef(null), sfx=useRef(null);
  const adventure=pace==="adventure";
  const timing=adventure?Object.fromEntries(Object.entries(REWARD_TRANSFER_TIMING).map(([name,ms])=>["--sq-"+name,ms+"ms"])):undefined;
  const newBadges=core?missionCelebrationBadges(receipt):[];
  const hatch=Boolean(core&&receipt&&getCreatureStageProgress(creatureForReceipt(receipt),receipt.xpBefore).currentStage.stage===1&&getCreatureStageProgress(creatureForReceipt(receipt),receipt.xpAfter).currentStage.stage>=2);
  useRewardSound(receipt,hatch,audioEnabled,core?pace:undefined,sfx);
  const [motion]=useState(()=>Boolean(core&&receipt?.receipt&&!seen.has(receipt.receipt)&&
    typeof window!=="undefined"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches));
  useEffect(()=>{if(receipt?.receipt){seen.add(receipt.receipt);if(seen.size>256)seen.delete(seen.values().next().value);}},[receipt?.receipt]);
  useEffect(()=>{
    if(!core)return;
    const frame=requestAnimationFrame(()=>title.current?.focus());
    return ()=>cancelAnimationFrame(frame);
  },[core]);
  if(!core)return <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 font-bold text-amber-950">
      <p role="status" className="flex items-center gap-2"><Coins size={20} aria-hidden="true"/>Laluan Rahsia selesai! +{reward.coins} syiling{receipt?" · Baki "+receipt.coinsAfter:""}</p>
      <MapAction onMap={onMap}/>
    </div>;
  return <section ref={card} className="sq-celebrate" aria-label="Sambutan Misi Berjaya" style={timing} data-motion={motion?"yes":"no"} data-pace={pace}>
    {adventure&&audioEnabled&&receipt&&<audio ref={sfx} data-sq-reward-sfx="" src={adventureSound} preload="none" hidden aria-hidden="true"/>}
    {motion&&pace==="adventure"&&<AdventureConfetti/>}
    <div className="sq-celebrate-heading">
      <img src={suku} alt="Suku Penyu" width="64" height="64"/>
      <div>
        <h3 tabIndex={-1} ref={title} className="text-2xl font-black focus:outline-none sm:text-3xl">Misi Berjaya!</h3>
        <p className="font-semibold">Syabas! Kamu berjaya selesaikan misi Suku.</p>
      </div>
      <Sparkles aria-hidden="true" className="sq-celebrate-spark"/>
    </div>
    <div className="sq-celebrate-stats" role="status" aria-label={`${preview?"Ganjaran contoh":"Ganjaran disimpan"}: ${reward.coins} syiling dan ${reward.xp} XP`}>
      <div className="sq-celebrate-chip sq-celebrate-coins">
        {!adventure&&<Coins size={22} aria-hidden="true"/>}
        <div>{adventure&&<span className="sq-celebrate-destination">Dompet Syiling</span>}<strong>+{reward.coins} syiling</strong>
        {receipt&&<p className="text-sm">Baki: <CoinBalance receipt={receipt} motion={motion} pace={pace}/></p>}</div>
        {adventure&&<span className="sq-celebrate-wallet-vault" aria-hidden="true">
          <img src={STUDENT_REWARD_ART.coins} alt="" width="400" height="320"/>
          <span className="sq-celebrate-wallet-slot"/>
          {motion&&Array.from({length:Math.min(reward.coins,5)},(_,i)=><i key={i} style={{"--sq-i":i,"--sq-x":((i-2)*14)+"px"}}/>)}
        </span>}
        {!adventure&&motion&&Array.from({length:Math.min(reward.coins,5)},(_,i)=><i aria-hidden="true" key={i} style={{"--sq-i":i,"--sq-x":((i-2)*20)+"px"}}/>)}
      </div>
      <div className="sq-celebrate-chip sq-celebrate-xp">
        {!adventure&&<Sparkles size={22} aria-hidden="true"/>}
        <div>{adventure&&<span className="sq-celebrate-destination">Mata pengalaman</span>}<strong>+{reward.xp} XP</strong></div>
        {adventure&&<img ref={xpArt} className="sq-celebrate-xp-art" src={STUDENT_REWARD_ART.xp} alt="" aria-hidden="true" width="400" height="320"/>}
      </div>
    </div>
    {newBadges.length > 0 && (
      <div role="status" className="rounded-2xl border border-[#EAD29A] bg-[#FFF7E0] p-3 text-[#533609] sm:p-4">
        <p className="text-sm font-bold">Lencana baharu!</p>
        <ul className="mt-2 space-y-2">
          {newBadges.map((badge) => (
            <li key={badge.id} className="flex items-center gap-3">
              <div className={`grid shrink-0 place-items-center ${hasBadgeArtwork(badge)
                ? "sq-celebrate-badge-art size-20 sm:size-24"
                : "size-11 rounded-full border-2 border-[#D2A84D] bg-[#FFE7A8]"}`}>
                <BadgeArtwork badge={badge} className={hasBadgeArtwork(badge) ? "size-full drop-shadow-md" : "text-2xl leading-none"} />
              </div>
              <div>
                <p className="font-heading text-lg font-extrabold">{badge.name}</p>
                <p className="text-sm">{badge.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm">Disimpan dalam koleksi lencana kamu.</p>
      </div>
    )}
    {receipt&&<Companion receipt={receipt} motion={motion} pace={pace} egg={egg}/>}
    {adventure&&motion&&receipt&&<AdventureXpFlight card={card} source={xpArt} egg={egg}/>}
    {receipt?.companionScene === "skyler-bundar" && <SkylerStoryCard completed audioEnabled={audioEnabled} />}
    <MapAction onMap={onMap}/>
  </section>;
}

export default function SubtopicRewardNotice({reward,onMap,audioEnabled=false,pace,preview=false}) {
  if(!reward)return null;
  if(reward.status==="awarded"){
    const receipt=rewardPresentation(reward);
    return <NewAward key={receipt?.receipt||String(reward.xp>0)} reward={reward} receipt={receipt} onMap={onMap} audioEnabled={audioEnabled} pace={pace} preview={preview}/>;
  }
  const message=reward.status==="pending_review"?"Kemajuan disimpan. Ganjaran masih dalam semakan.":
    ["already_completed","already_claimed"].includes(reward.status)?"Sudah selesai. Tiada ganjaran pendua.":"";
  return message?<div className="space-y-2 rounded-xl bg-emerald-50 p-3 font-bold text-emerald-950"><p role="status">{message}</p><MapAction onMap={onMap}/></div>:null;
}
