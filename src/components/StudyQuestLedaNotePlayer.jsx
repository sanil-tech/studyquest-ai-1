import React,{useEffect,useRef,useState} from "react";
import useStudyQuestMediaClock from "./useStudyQuestMediaClock";
import { Volume2 } from "lucide-react";

export default function StudyQuestLedaNotePlayer({clip,label,auto=false,pupil=false,enabled=true,ready=true,repeat=true,onClock,onBlocked}) {
  const player=useRef(null);
  const [issue,setIssue]=useState("");
  const [finished,setFinished]=useState(false);
  const url=clip?.url;
  const canPlay=Boolean(url&&(!pupil||(enabled&&ready)));
  useStudyQuestMediaClock(player,canPlay?url:"",onClock);
  function play(){
    if(!player.current)return;
    player.current.currentTime=0;
    void player.current.play().catch(()=>{setIssue("Audio belum dimainkan.");onBlocked?.();});
  }
  useEffect(()=>{
    if(!canPlay||!player.current)return;
    const current=player.current;
    let active=true;
    if(auto)Promise.resolve(current.play()).catch(()=>{if(active){setIssue(pupil?"Audio belum dimainkan.":"Tekan main untuk dengar Suku.");onBlocked?.();}});
    return ()=>{active=false;current.pause();};
  },[url,auto,canPlay,pupil]);
  if(!canPlay)return null;
  if(pupil)return <>
    <audio data-suku-voice ref={player} hidden aria-hidden="true" data-leda-note-slot={label} preload={auto?"auto":"none"} src={url} data-leda-review-player=""
      onPlaying={e=>{stopOtherNarration(e.currentTarget);setIssue("");setFinished(false);}}
      onEnded={()=>setFinished(true)} onError={()=>{setIssue("Audio belum dimainkan.");onBlocked?.();}}/>
    {(issue||(repeat&&finished))&&<button type="button"
      className="my-1 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-[#174E37] hover:bg-[#E8F3E9] focus-visible:outline focus-visible:outline-2"
      aria-label={(issue?"Dengar Suku: ":"Dengar semula: ")+label} onClick={play}>
      <Volume2 aria-hidden="true" className="size-4"/>{issue?"Dengar Suku":"Dengar semula"}
    </button>}
  </>;
  return <div data-leda-note-slot={label} className="my-2 min-w-0 space-y-1.5 rounded-xl border border-[#D2E5D5] bg-[#F4FAF2] p-2.5">
    <p className="text-sm font-extrabold text-[#174E37]">{label} · Leda</p>
    <audio data-suku-voice ref={player} controls preload={auto?"auto":"none"} className="block w-full min-w-0 max-w-sm"
      src={url} data-leda-review-player="" aria-label={"Dengar "+label+" · Leda"}
      onPlay={e=>{
        stopOtherNarration(e.currentTarget);
        setIssue("");
      }}
      onError={()=>setIssue("Audio tidak dapat dimuatkan. Kamu masih boleh baca nota.")}/>
    {issue&&<p className="text-xs font-bold text-[#526554]" role="status">{issue}</p>}
  </div>;
}

function stopOtherNarration(source){
  source.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(other=>{if(source!==other)other.pause();});
  window.speechSynthesis?.cancel();
}
