import React,{useEffect,useRef,useState} from "react";

export default function StudyQuestLedaNotePlayer({clip,label,auto=false}) {
  const player=useRef(null);
  const [issue,setIssue]=useState("");
  const url=clip?.url;
  useEffect(()=>{
    if(!url||!player.current)return;
    const current=player.current;
    let active=true;
    if(auto)Promise.resolve(current.play()).catch(()=>{if(active)setIssue("Tekan main untuk dengar Suku.");});
    return ()=>{active=false;current.pause();};
  },[url,auto]);
  if(!clip)return null;
  return <div data-leda-note-slot={label} className="my-2 min-w-0 space-y-1.5 rounded-xl border border-[#D2E5D5] bg-[#F4FAF2] p-2.5">
    <p className="text-sm font-extrabold text-[#174E37]">{label} · Leda</p>
    <audio ref={player} controls preload={auto?"auto":"none"} className="block w-full min-w-0 max-w-sm"
      src={url} data-leda-review-player="" aria-label={"Dengar "+label+" · Leda"}
      onPlay={e=>{
        const source=e.currentTarget;
        source.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(other=>{if(source!==other)other.pause();});
        window.speechSynthesis?.cancel();
        setIssue("");
      }}
      onError={()=>setIssue("Audio tidak dapat dimuatkan. Kamu masih boleh baca nota.")}/>
    {issue&&<p className="text-xs font-bold text-[#526554]" role="status">{issue}</p>}
  </div>;
}
