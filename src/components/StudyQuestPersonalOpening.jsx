import React,{useEffect,useState} from "react";
import StudyQuestLedaNotePlayer from "./StudyQuestLedaNotePlayer";
import {joinLedaSamples,monoWav} from "@/lib/composeStudentNameVoice.mjs";
import {ledaNameSlots} from "@/data/kssr/tambahTolakLedaNameSlots.mjs";

export default function StudyQuestPersonalOpening({clip,studentId,mission,part="opening",enabled,ready,onClock,onBlocked}){
  const [selection,setSelection]=useState(null);
  useEffect(()=>{
    if(!enabled||!ready)return;
    const slots=ledaNameSlots(mission,part);
    if(!studentId||!slots||!window.OfflineAudioContext){setSelection(clip);return;}
    let stopped=false, audioUrl="";
    const abort=new AbortController();
    const fallback=()=>{
      if(stopped)return;
      stopped=true;abort.abort();setSelection(clip);
    };
    const deadline=window.setTimeout(fallback,1800);
    async function assemble(){
      try{
        const {fetchStudentNameVoice}=await import("@/lib/studentNameVoice");
        const name=await fetchStudentNameVoice(studentId);
        if(stopped)return;
        if(!name){fallback();return;}
        const rate=24000;
        const ctx=new window.OfflineAudioContext(1,1,rate);
        const source=await fetch(clip.url,{signal:abort.signal,credentials:"omit"});
        if(!source.ok)throw Error("No lesson clip");
        const [original,spokenName]=await Promise.all([
          source.arrayBuffer().then(bytes=>ctx.decodeAudioData(bytes)),
          name.arrayBuffer().then(bytes=>ctx.decodeAudioData(bytes)),
        ]);
        if(stopped)return;
        const joined=joinLedaSamples(original.getChannelData(0),spokenName.getChannelData(0),rate,slots);
        if(!joined){fallback();return;}
        audioUrl=URL.createObjectURL(monoWav(joined,rate));
        stopped=true;setSelection({...clip,url:audioUrl});
      }catch{fallback();}
      finally{window.clearTimeout(deadline);}
    }
    void assemble();
    return ()=>{stopped=true;window.clearTimeout(deadline);abort.abort();if(audioUrl)URL.revokeObjectURL(audioUrl);};
  },[clip,enabled,ready,mission,part,studentId]);
  if(!selection)return null;
  return <StudyQuestLedaNotePlayer pupil enabled={enabled} ready={ready} repeat={false}
    clip={selection} onClock={onClock} onBlocked={onBlocked} auto={enabled&&ready} label={part==="closing"?"Misi Berjaya":"Sapaan dan misi"}/>;
}
