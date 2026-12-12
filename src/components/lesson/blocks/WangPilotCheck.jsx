import React, { useState } from "react";
import MathVisualDiagram from "../MathVisualDiagram";
import { checkWangQuestions } from "@/services/studyQuestKenaliWangPilot.mjs";
export default function WangPilotCheck({content,onComplete}) {
  const [round,setRound]=useState("core");
  const [idx,setIdx]=useState(0);
  const [picked,setPicked]=useState(null);
  if (!checkWangQuestions(content.questions)) return <p role="alert">Semak semula draf soalan.</p>;
  const q=content.questions.filter(x=>x.round===round)[idx];
  const passed=picked===q.correct_index;
  const end=idx===4;
  function advance(){
    setPicked(null);
    if(!end) setIdx(idx+1);
    else if(round==="core"){ setIdx(0);setRound("bonus"); }
  }
  return <section className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border bg-white p-4 text-center">
    <p className="font-semibold">{round==="core" ? "Pengukuhan" : "Soalan Bonus"} · {idx+1} / 5</p>
    <h3 className="text-xl font-bold">{q.stem}</h3>
    <MathVisualDiagram visual={q.visual} />
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {q.options.map((option,i)=><button key={option} type="button" disabled={passed}
        onClick={()=>setPicked(i)} className="min-h-12 rounded-xl border px-3 py-2 text-lg font-semibold">{option}</button>)}
    </div>
    <p role="status">{picked===null ? "" : passed ? q.explanation : "Belum tepat. Cuba sekali lagi."}</p>
    {passed && (!end || round==="core") && <button type="button" onClick={advance}
      className="min-h-12 rounded-xl bg-emerald-800 px-4 text-white">{end ? "Cuba Soalan Bonus" : "Soalan Seterusnya"}</button>}
    {passed && end && <button type="button" onClick={onComplete}
      className="min-h-12 rounded-xl border px-4">Lihat Penutup Misi</button>}
    {round==="bonus" && !(passed && end) && <button type="button" onClick={onComplete}
      className="ml-2 min-h-12 rounded-xl border px-4">Lihat Penutup Misi</button>}
  </section>;
}
