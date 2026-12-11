import React from "react";
import {Headphones} from "lucide-react";

export function onLedaReviewPlay(event) {
  const player=event.currentTarget;
  player.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(other=>{
    if(other!==player)other.pause();
  });
  window.speechSynthesis?.cancel();
}

export function LedaReviewPlayer({clip,part,details=false}) {
  if(!clip)return null;
  const label=part==="opening"?"Sapaan dan misi":"Misi Berjaya";
  return <div className="min-w-0 space-y-2 rounded-xl border border-[#D2E5D5] bg-white p-3">
    <p className="text-sm font-extrabold text-[#174E37]">{label} · Leda</p>
    <audio controls preload="none" className="block w-full min-w-0 max-w-sm"
      data-leda-review-player="" src={clip.url} aria-label={"Dengar "+label+" · Leda"} onPlay={onLedaReviewPlay}/>
    {details&&<details className="text-sm leading-relaxed text-[#2D5140]">
      <summary className="cursor-pointer font-bold">Lihat skrip bacaan</summary>
      <p className="pt-1">{clip.script}</p>
    </details>}
  </div>;
}

export default function StudyQuestLedaReview({topics,tracks,initialOpen=false}) {
  const count=Object.values(tracks).reduce((n,parts)=>n+Object.keys(parts).length,0);
  return <details id="semakan-leda" {...(initialOpen?{open:true}:{})} className="rounded-2xl border border-[#C7DFCF] bg-[#F0F8EE] p-3 sm:p-4">
    <summary className="cursor-pointer rounded-lg px-1 py-1 font-extrabold text-[#174E37]">
      <span className="inline-flex items-center gap-2"><Headphones size={18} aria-hidden="true"/> Semak audio pembuka dan penutup · {count} klip Leda</span>
    </summary>
    <p className="mt-2 text-sm text-[#2D5140]">Pilih satu klip untuk dengar. Skrip ada di bawah setiap pemain. Rakaman ini tidak menyebut nama murid sebenar.</p>
    <ol className="mt-3 grid gap-3">
      {topics.map(({id,title},index)=><li key={id} className="min-w-0 rounded-xl border border-[#D6E6DA] bg-[#FBFEFA] p-3">
        <h3 className="mb-2 text-sm font-black">{index+1}. {title}</h3>
        <div className="grid min-w-0 gap-2 sm:grid-cols-2">
          {["opening","closing"].map(part=><LedaReviewPlayer key={part} clip={tracks[id]?.[part]} part={part} details/>)}
        </div>
      </li>)}
    </ol>
  </details>;
}
