import React from "react";
import {Volume2,VolumeX} from "lucide-react";

export default function SukuVoiceToggle({enabled,onToggle,dark=false}) {
 const label=enabled?"Senyapkan suara Suku":"Hidupkan suara Suku";
 return <button type="button" aria-label={label} aria-pressed={Boolean(enabled)} title={label} onClick={onToggle}
   className={"inline-grid size-11 shrink-0 place-items-center rounded-xl border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 "+(dark?"border-white/40 bg-white/15 text-white hover:bg-white/25":"border-emerald-700/35 bg-emerald-50 text-emerald-950 hover:bg-emerald-100")}>
  {enabled?<Volume2 size={23} aria-hidden="true"/>:<VolumeX size={23} aria-hidden="true"/>}
 </button>;
}
