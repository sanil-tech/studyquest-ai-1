import { useEffect, useRef, useState } from "react";
import { tulisAudioPlan, tulisAsset } from "../../../base44/shared/tulisTwentyAudio.mjs";
export function useTulisVoice(blocks,manifest){
 const player=useRef(null), cancel=useRef(null), ticket=useRef(0);
 const [urls,U]=useState({}),[enabled,E]=useState(true),[last,L]=useState(null),[failed,F]=useState(false);
 useEffect(()=>{
  let current=true;
  tulisAudioPlan(blocks).then(plan=>{
    if(current)U(Object.fromEntries(Object.entries(plan||{}).filter(([k,h])=>tulisAsset(manifest?.[k],h)).map(([k])=>[k,manifest?.[k].url])));
  }).catch(()=>{if(current) U({});});
  return ()=>{current=false};
 },[blocks,manifest]);
 const stop=()=>{ticket.current++;cancel.current?.();cancel.current=null;player.current?.pause()};
 useEffect(()=>{
  const el=player.current;
  return ()=>{ticket.current++;cancel.current?.();el?.pause()};
 },[]);
 const play=(id,{force=false}={})=>{
  stop();L(id||null);F(false);
  const el=player.current;
  if(!id||(!enabled&&!force)||!el||!urls[id])return;
  const run=ticket.current;
  el.src=urls[id];
  el.play().catch(err=>{
    if(run!==ticket.current)return;
    stop();
    if(err.name!=="AbortError")F(true);
  });
 };
 return {player,urls,enabled,stop,last,failed,play,toggle:()=>{
   if(enabled)stop();
   E(!enabled);
   if(!enabled&&last)play(last,{force:true});
 }, replay:()=>play(last), mediaError:()=>{stop();F(true)}};
}

