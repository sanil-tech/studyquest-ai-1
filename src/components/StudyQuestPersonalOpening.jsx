import React,{useEffect,useState} from "react";
import StudyQuestLedaNotePlayer from "./StudyQuestLedaNotePlayer";
import {localMalayMissionVoice} from "@/lib/sukuMissionCopy.mjs";

// A pupil's name is never sent to a speech API or stored in a recording.
export default function StudyQuestPersonalOpening({clip,script,enabled,ready}){
  const [fallback,setFallback]=useState(false);
  useEffect(()=>{
    if(!enabled||!ready)return;
    const engine=window.speechSynthesis;
    const Utterance=window.SpeechSynthesisUtterance;
    if(!script||!engine||!Utterance){setFallback(true);return;}
    let disposed=false;
    let utterance;
    let discovery;
    let watchdog;
    const cleanupDiscovery=()=>{
      window.clearTimeout(discovery);
      engine.removeEventListener?.("voiceschanged",tryVoice);
    };
    const useLeda=()=>{
      if(disposed)return;
      cleanupDiscovery();
      window.clearTimeout(watchdog);
      if(utterance){utterance.onerror=null;engine.cancel();}
      setFallback(true);
    };
    function tryVoice(){
      if(disposed||utterance)return;
      const voice=localMalayMissionVoice(engine.getVoices());
      if(!voice)return;
      cleanupDiscovery();
      utterance=new Utterance(script);
      utterance.voice=voice;
      utterance.lang=voice.lang;
      utterance.rate=.89;
      utterance.onstart=()=>window.clearTimeout(watchdog);
      utterance.onerror=useLeda;
      watchdog=window.setTimeout(useLeda,2500);
      try{engine.speak(utterance);}catch{useLeda();}
    }
    engine.addEventListener?.("voiceschanged",tryVoice);
    discovery=window.setTimeout(useLeda,300);
    tryVoice();
    return ()=>{
      disposed=true;
      cleanupDiscovery();
      window.clearTimeout(watchdog);
      if(utterance){utterance.onerror=null;engine.cancel();}
    };
  },[enabled,ready,script]);
  if(!fallback)return null;
  return <StudyQuestLedaNotePlayer pupil enabled={enabled} ready={ready} repeat={false}
    clip={clip} auto={enabled&&ready} label="Sapaan dan misi"/>;
}
