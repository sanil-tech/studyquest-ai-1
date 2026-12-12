import React,{useEffect,useRef} from "react";
import {useLocation} from "react-router-dom";
import {sukuActionPriority,SUKU_VOICE_EVENT} from "@/lib/sukuActionTarget.mjs";
import "./suku-next-cue.css";

const AUDIO='audio[data-suku-voice]';
const CONTROL='button,summary,[role="button"]';
const CHOICES='[data-suku-choice-group],[role="group"][aria-label="Pilihan jawapan" i],.sq-choice-stack,.sq-choice-row';
const REGION='.pd-card,.fp-stage,.sq-lesson-frame,article,[role="region"],section';
function visible(node){
  return node instanceof HTMLElement&&node.getClientRects().length>0&&!node.closest('[hidden],[aria-hidden="true"],[inert]')&&getComputedStyle(node).visibility!=="hidden";
}
function actionable(node){
  return visible(node)&&!node.matches(":disabled,[aria-disabled='true']")&&!node.closest("nav,[role='navigation'],header,aside,footer");
}
function targetIn(root,anchor){
 const ancestor=anchor?.isConnected?anchor.parentElement?.closest(REGION):null;
 const scopes=ancestor&&ancestor!==root&&root.contains(ancestor)?[ancestor,root]:[root];
 for(const scope of scopes){
   // Simultaneous stimuli: cue only one area with the next useful action.
   const current=Array.from(scope.querySelectorAll('[data-suku-next="ready"],[data-suku-actions="ready"]')).find(actionable);
   if(current)return null; // lesson already supplies an explicit cue
   const group=Array.from(scope.querySelectorAll(CHOICES)).find(x=>visible(x)&&Array.from(x.querySelectorAll(CONTROL)).filter(actionable).length>=2);
   if(group)return {node:group,kind:"group"};
   const required=Array.from(scope.querySelectorAll('[data-suku-required]')).find(actionable);
   if(required)return {node:required,kind:"action"};
   // When a writing task is blank, the first thing to do is enter an answer.
   const emptyField=Array.from(scope.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]),textarea'))
      .find(el=>actionable(el)&&!el.readOnly&&!el.value.trim());
   if(emptyField)return {node:emptyField,kind:"input"};
   const options=Array.from(scope.querySelectorAll(CONTROL)).map(el=>[el,sukuActionPriority(el.getAttribute("aria-label")||el.textContent)]);
   const eligible=options.filter(([el,p])=>p>0&&actionable(el)&&!el.closest(CHOICES));
   // If a panel offers several taps with no neutral grouping, cue the onward button only.
   const top=eligible.reduce((best,entry)=>!best||entry[1]>best[1]?entry:best,null);
   if(top)return {node:top[0],kind:"action"};
 }
 return null;
}

export default function SukuActionGuide({children}){
  const wrap=useRef(null);
  const {pathname,search}=useLocation();
  useEffect(()=>{
    const root=wrap.current;if(!root)return;
    const playing=new Set();
    let timeout=0,marked=null,virtualId=null;
    const clear=()=>{window.clearTimeout(timeout);if(marked){marked.removeAttribute("data-suku-auto-cue");marked=null;}};
    const play=e=>{const node=e.target;if(!(node instanceof HTMLAudioElement)||!node.matches(AUDIO))return;playing.add(node);clear();};
    const pause=e=>{if(e.target instanceof HTMLAudioElement)playing.delete(e.target);};
    const show=anchor=>{
      clear();
      timeout=window.setTimeout(()=>{
        if(virtualId||Array.from(playing).some(el=>el.isConnected&&!el.ended&&!el.paused))return;
        const target=targetIn(root,anchor);
        if(!target)return;
        marked=target.node;
        marked.setAttribute("data-suku-auto-cue",target.kind);
      },160);
    };
    const end=e=>{const node=e.target;if(!(node instanceof HTMLAudioElement)||!node.matches(AUDIO)||!node.ended)return;playing.delete(node);show(node);};
    const signal=e=>{
      const {phase,id}=e.detail||{};
      if(phase==="playing"){virtualId=id;clear();}
      else if(virtualId===id){virtualId=null;if(phase==="ended")show(null);}
    };
    root.addEventListener("play",play,true);
    root.addEventListener("pause",pause,true);
    root.addEventListener("ended",end,true);
    root.addEventListener("click",clear,true);
    window.addEventListener(SUKU_VOICE_EVENT,signal);
    return ()=>{
      clear();
      root.removeEventListener("play",play,true);
      root.removeEventListener("pause",pause,true);
      root.removeEventListener("ended",end,true);
      root.removeEventListener("click",clear,true);
      window.removeEventListener(SUKU_VOICE_EVENT,signal);
    };
  },[pathname,search]);
  return <div className="contents" ref={wrap}>{children}</div>;
}
