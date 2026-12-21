import {createContext,useCallback,useContext,useEffect,useRef,useState} from "react";
import {hundredRecorded} from "@/lib/kp2027HundredRecorded.mjs";
import {twentyRecorded} from "@/lib/kp2027KenaliTwentyRecorded.mjs";

export const HundredVoice=createContext(null);
const clips={...hundredRecorded,n20:twentyRecorded["number-20"]};
const host="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
const asset=key=>typeof clips[key]?.url==="string"&&clips[key].url.startsWith(host)?clips[key]:null;

export function useHundredReviewVoice(){
 const [enabled,E]=useState(true),[busy,B]=useState(false),[failed,F]=useState(false);
 const allowed=useRef(true),last=useRef(null),current=useRef(null),serial=useRef(0);
 const dispose=useCallback(()=>{
  const c=current.current;
  current.current=null;
  if(c){ clearTimeout(c.deadline);c.audio.onplaying=null;c.audio.onended=null;c.audio.onerror=null;c.audio.pause(); }
 },[]);
 const stop=useCallback(()=>{serial.current++;dispose();B(false);},[dispose]);
 useEffect(()=>()=>{serial.current++;dispose();},[dispose]);
 const play=useCallback((requested,options={})=>{
  stop();F(false);
  const items=(Array.isArray(requested)?requested:[requested]).map(x=>typeof x==="string"?{key:x}:x).filter(Boolean);
  if(options.remember!==false){
   last.current=options.onCue?{items,options}:{items:items.map(({key})=>key),options:{}};
  }
  if(!allowed.current||!items.length||items.some(x=>!asset(x.key)))return false;
  const ticket=serial.current;
  B(true);options.onQueueStart?.();
  const finish=success=>{
   if(ticket!==serial.current)return;
   dispose();B(false);F(!success);options.onCue?.(null);options.onFinish?.(success);
  };
  function run(i){
   if(ticket!==serial.current)return;
   dispose();options.onCue?.(null);
   if(i===items.length){finish(true);return;}
   const item=items[i],clip=asset(item.key),audio=new Audio(clip.url);
   audio.preload="auto";audio.playbackRate=clip.playbackRate??.94;
   const deadline=setTimeout(()=>finish(false),42000);
   current.current={audio,deadline};
   let started=false;
   audio.onplaying=()=>{
    if(ticket!==serial.current||current.current?.audio!==audio||started)return;
    started=true;options.onCue?.(item.cue??null);
    options.onStart?.(Number.isFinite(audio.duration)?audio.duration/audio.playbackRate:0,i);
   };
   audio.onended=()=>{if(ticket===serial.current&&current.current?.audio===audio)run(i+1);};
   audio.onerror=()=>finish(false);
   audio.play().catch(()=>{if(current.current?.audio===audio)finish(false);});
  }
  run(0);
  return true;
 },[dispose,stop]);
 const toggle=()=>{allowed.current=!allowed.current;E(allowed.current);if(!allowed.current){stop();F(false);}};
 return {enabled,busy,failed,play,stop,toggle,replay:()=>{if(last.current?.items.length)play(last.current.items,last.current.options);},can:key=>Boolean(asset(key))};
}
export function useHundredVoice(){return useContext(HundredVoice);}
export function useHundredPrompt(key){
 const {play}=useHundredVoice();
 useEffect(()=>{if(key)play(key.split("|"));},[key,play]);
}
