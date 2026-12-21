import React from "react";
import SukuTrail from "./SukuTrail";
import SukuVoiceToggle from "./SukuVoiceToggle";

export default function NumberMissionFrame({name, top, stageLabel, headingRef, trailStage, completed=false, voice, replay, children}) {
  return <section lang="ms" className="space-y-4 rounded-3xl border border-emerald-200 bg-white p-4 text-slate-950 sm:p-6" aria-label={"Pengembaraan "+name}>
    {top}
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-sm font-bold uppercase tracking-wide text-teal-800">{name} · Suku Penyu</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{stageLabel}</h2></div>
      {voice&&<div className="flex flex-wrap justify-end gap-2" aria-label="Kawalan suara">
        <SukuVoiceToggle enabled={voice.enabled} onToggle={voice.toggle}/>{replay}
      </div>}
    </div>
    <SukuTrail stage={trailStage} furthest={trailStage} complete={completed}/>
    {children}
  </section>;
}
