import React,{useLayoutEffect,useRef,useState} from "react";
import confetti from "canvas-confetti";
import applause from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
import {playBeforeNarration} from "@/lib/practiceApplause.mjs";

export function usePracticeCelebration(scope, enabled=true){
 const fired=useRef(new Set()), player=useRef(null), stopAudio=useRef(null), burst=useRef(null), canvas=useRef(null);
 const stop=()=>{stopAudio.current?.();stopAudio.current=null;player.current?.pause();};
 useLayoutEffect(()=>()=>{
   stopAudio.current?.();
   stopAudio.current=null;
   player.current?.pause();
   burst.current?.reset();
   canvas.current?.remove();
   burst.current=null;canvas.current=null;
 },[scope,enabled]);
 useLayoutEffect(()=>()=>{player.current?.remove();player.current=null;},[]);
 const reward=(onDone)=>{
   if(scope==null||fired.current.has(scope))return false;
   fired.current.add(scope);
   try{
     if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
       const el=document.createElement("canvas");
       el.setAttribute("aria-hidden","true");
       el.dataset.practiceConfetti="true";
       Object.assign(el.style,{position:"fixed",inset:"0",width:"100%",height:"100%",zIndex:"80",pointerEvents:"none"});
       document.body.append(el);canvas.current=el;
       const engine=confetti.create(el,{resize:true,disableForReducedMotion:true});
       burst.current=engine;
       void Promise.resolve(engine({particleCount:45,spread:88,startVelocity:36,ticks:52,scalar:.92,
          origin:{x:.5,y:.7},colors:["#fbbf24","#f97316","#ec4899","#8b5cf6","#22c55e","#3b82f6"]}))
         .then(()=>{el.remove();if(canvas.current===el){canvas.current=null;burst.current=null;}});
     }
   }catch{canvas.current?.remove();canvas.current=null;}
   if(!enabled){onDone?.();return true;}
   if(!player.current){
     const audio=document.createElement("audio");
     audio.src=applause;audio.preload="auto";
     audio.dataset.practiceApplause="true";
     audio.setAttribute("aria-hidden","true");
     document.body.append(audio);
     player.current=audio;
   }
   stopAudio.current=playBeforeNarration(player.current,onDone);
   return true;
 };
 return {reward,stop};
}

export function useDraftPracticeCelebration(scope){
 const [sound,setSound]=useState(true);
 const celebration=usePracticeCelebration(scope,sound);
 return {...celebration,sound,toggle:()=>{celebration.stop();setSound(v=>!v);}};
}

export function PracticeSoundSwitch({celebration}){
 return <button type="button" aria-pressed={celebration.sound}
   onClick={celebration.toggle} className="min-h-11 max-w-full rounded-xl border border-teal-700 bg-white px-3 py-2 text-sm font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
    Bunyi sorakan: {celebration.sound?"hidup":"senyap"}
 </button>;
}
