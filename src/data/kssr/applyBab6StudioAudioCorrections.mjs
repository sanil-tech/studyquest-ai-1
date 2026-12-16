// Draft audition only. Never changes a saved release payload or live learner.
import {prepareJisimFruitStudy} from "./bab6JisimFruitStory.mjs";
import {BAB6_INTERACTION_SCRIPTS} from "./bab6InteractionAudio.mjs";
import corrections from "./bab6StudioAudioCorrections.json" with {type:"json"};
const base="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
const urlOK=u=>typeof u==="string"&&u.startsWith(base)&&/^[a-zA-Z0-9_.-]+\.(?:wav|audio)$/.test(u.slice(base.length));
const shaOK=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
const artOK=x=>x&&x.voice==="Leda"&&["gemini_3_8_flash_tts","gemini_2_5_flash_tts"].includes(x.model)&&urlOK(x.url)&&shaOK(x.wavSha256)&&Number.isFinite(x.duration)&&x.duration>.25;
export const RIBBON_ALIGNED_CUE = "teroka-reben-rapat-disahkan";
export const RIBBON_ALIGNED_SCRIPT = "Kedua-dua hujung kiri kini pada garisan mula yang sama.";
export function applyBab6StudioAudioCorrections(media,questions,{live=false,manifest=corrections}={}){
 const m=!live&&media?.format==="studio-suku-draft-v1"&&media.diagrams==="sukatan-v1"&&media.releaseReady!==true?manifest[media.kind]:null;
 if(!m||!media.scripts)return {media,questions};
 media=prepareJisimFruitStudy(media,{live});
 const scripts={...media.scripts,...BAB6_INTERACTION_SCRIPTS[media.kind]},clips={...media.clips},takes={...media.choiceTakes}, applied=[];
 if(media.kind==="kenali-panjang"&&media.explore?.some(x=>x.visual?.ribbonStage==="align"))scripts[RIBBON_ALIGNED_CUE]=RIBBON_ALIGNED_SCRIPT;
 let bank=questions;
 const order=m.optionsOrder;
 if(order&&media.kind==="ukur-panjang"){
  const q=questions?.[order.index], correct=q?.options?.[q.correct_index];
  const desired=order.options;
  const safe=q&&Array.isArray(desired)&&desired.length===3&&new Set(desired).size===3&&desired.every(x=>q.options.includes(x))&&desired.includes(correct)&&scripts["soalan-"+order.index+"-stem"]===order.stem&&desired.every((value,i)=>artOK(m.clips?.["soalan-"+order.index+"-pilihan-"+i])&&m.clips["soalan-"+order.index+"-pilihan-"+i].text===value+".");
  if(safe){
   bank=questions.map((item,i)=>i===order.index?{...item,options:desired,correct_index:desired.indexOf(correct)}:item);
   const prefix="soalan-"+order.index+"-pilihan-";
   desired.forEach((x,i)=>{scripts[prefix+i]=x+".";});
   delete takes["soalan-"+order.index];
  }
 }
 for(const [slot,a] of Object.entries(m.clips??{})){
  if(!artOK(a)||!scripts[slot]||a.text!==scripts[slot])continue;
  clips[slot]=a.url;applied.push(slot);
 }
 for(const [prefix,a] of Object.entries(m.takes??{})){
  if(!artOK(a)||!Array.isArray(a.windows)||!Array.isArray(a.segments))continue;
  const stemKey=prefix.startsWith("soalan-")?prefix+"-stem":prefix, groupSlots=Object.keys(scripts).filter(k=>k.startsWith(prefix+"-pilihan-")).sort((a,b)=>Number(a.split("-").at(-1))-Number(b.split("-").at(-1)));
  const stem=clips[stemKey];
  if(a.withExistingIntro&&(!urlOK(stem)||a.introText!==scripts[stemKey]))continue;
  const expected=(a.withExistingIntro?groupSlots:[stemKey,...groupSlots]).map(k=>scripts[k]);
  if(groupSlots.length<2||expected.length!==a.segments.length||expected.some((x,i)=>x!==a.segments[i])||a.windows.length!==groupSlots.length||a.windows.some(([lo,hi],i)=>!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||hi<=lo||hi>a.duration||(i>0&&a.windows[i-1][1]>lo)))continue;
  takes[prefix]={url:a.url, windows:a.windows,stemKey,intro:a.withExistingIntro?stem:null};
  if(!a.withExistingIntro)delete clips[stemKey];
  for(const k of groupSlots)delete clips[k];
  applied.push(prefix);
 }
 if(!applied.length)return {media,questions};
 return {media:{...media,scripts,clips,choiceTakes:takes,draftAudioCorrections:applied,pendingRibbonAudio:media.pendingRibbonAudio?.filter(slot=>!clips[slot])},questions:bank};
}

