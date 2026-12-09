import { useEffect, useRef, useState } from "react";
import { holdTenCountAudio, afterTenFeedback } from "@/lib/tenFeedbackAdvance.mjs";
import { twentyAudioPlan, twentyAsset } from "../../../base44/shared/kenaliTwentyAudio.mjs";
export function useTwentyVoice(lesson){
 const player=useRef(null), cancel=useRef(null), ticket=useRef(0);
 const [urls,U]=useState({}),[enabled,E]=useState(true),[speaking,S]=useState(false),[last,L]=useState(null),[failed,F]=useState(false);
 useEffect(()=>{
  let current=true;
  const manifest=lesson.blocks.find(b=>b.block_type==="STORY_HOOK")?.content?.suku_audio||{};
  twentyAudioPlan(lesson.blocks).then(plan=>{
    if(current)U(Object.fromEntries(Object.entries(plan||{}).filter(([k,h])=>twentyAsset(manifest[k],h)).map(([k])=>[k,manifest[k].url])));
  }).catch(()=>{if(current) U({});});
  return ()=>{current=false};
 },[lesson.blocks]);
 const stop=()=>{ticket.current++;cancel.current?.();cancel.current=null;player.current?.pause();S(false)};
 useEffect(()=>{
  const el=player.current;
  return ()=>{ticket.current++;cancel.current?.();el?.pause()};
 },[]);
 const play=(id,{hold=false,next,force=false}={})=>{
  stop();L(id||null);F(false);
  const el=player.current;
  if(!id||(!enabled&&!force)||!el||!urls[id])return;
  const run=ticket.current;
  el.src=urls[id];
  if(hold){
    S(true);
    cancel.current=holdTenCountAudio(el,()=>{cancel.current=null;S(false)},{delay:8500});
  } else if(next) cancel.current=afterTenFeedback(el,next);
  el.play().catch(err=>{
    if(run!==ticket.current)return;
    stop();
    if(err.name!=="AbortError")F(true);
  });
 };
 return {player,urls,enabled,stop,speaking,last,failed,play,toggle:()=>{
   if(enabled)stop();
   E(!enabled);
   if(!enabled&&last)play(last,{force:true,hold:/^(guide|ten|number-|total-)/.test(last)});
 }, replay:()=>play(last,{hold:/^(guide|ten|number-|total-)/.test(last)}), mediaError:()=>{stop();F(true)}};
}
