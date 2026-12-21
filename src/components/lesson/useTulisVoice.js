import { useEffect, useRef, useState } from "react";
import { tulisAudioPlan, tulisAsset } from "../../../base44/shared/tulisTwentyAudio.mjs";
export function useTulisVoice(blocks,manifest,opening){
 const player=useRef(null), cancel=useRef(null), ticket=useRef(0);
 const [urls,U]=useState({}),[enabled,E]=useState(true),[last,L]=useState(null),[failed,F]=useState(false);
 useEffect(()=>{
  let current=true;
  tulisAudioPlan(blocks).then(plan=>{
    if(!current||!plan)return;
    const existing=Object.fromEntries(Object.entries(plan).filter(([k,h])=>tulisAsset(manifest?.[k],h)).map(([k])=>[k,manifest[k].url]));
    if(opening){
      delete existing.misi;
      for(const key of ["sapaan","misi"]) {
        const url=opening[key]?.url;
        try{
          const link=new URL(url);
          if(link.origin==="https://media.base44.com"&&link.pathname.startsWith("/files/public/6a3f271e41dc4ee0d0d5abdf/")&&!link.username&&!link.password) existing[key]=url;
        }catch{/* No valid clip; visible script remains accessible. */}
      }
    }
    U(existing);
  }).catch(()=>{if(current) U({});});
  return ()=>{current=false};
 },[blocks,manifest,opening]);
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
 return {player,urls,enabled,last,failed,play,toggle:()=>{
   if(enabled)stop();
   E(!enabled);
   if(!enabled&&last)play(last,{force:true});
 }, replay:()=>play(last), mediaError:()=>{stop();F(true)}};
}

