import NumberAudioCandidatePanel from "./NumberAudioCandidatePanel";
import NumberLedaNarrationPanel from "./NumberLedaNarrationPanel";
import React,{useEffect,useState} from "react";
import {base44} from "@/api/base44Client";
import {NUMBER_REVIEW} from "@/lib/numberChapterReview.mjs";
import {prepareReviewEndings,readReviewLeda} from "@/lib/reviewedNumberLeda";
import {findReviewedEnding,reviewedNumberEnding} from "../../../base44/shared/reviewedNumberEnding.mjs";

export const NUMBER_LEDA_APP_ID="6a3f271e41dc4ee0d0d5abdf";
export default function NumberLedaReviewPanel({marks=[]}){
  const topics=Object.entries(NUMBER_REVIEW).map(([name,e])=>({name,mission:e.mission||e.id}))
    .filter(t=>reviewedNumberEnding(t.mission));
  const selected=topics.filter(t=>marks.includes(t.name));
  const [rows,setRows]=useState([]),[state,setState]=useState(null),[running,setRunning]=useState(false),
    [loaded,setLoaded]=useState(false),[error,setError]=useState("");
  useEffect(()=>{
    let keep=true;
    readReviewLeda(base44).then(r=>{if(keep){setRows(r);setLoaded(true);}})
      .catch(()=>{if(keep)setError("Storan klip semakan belum dapat dibuka pada hos ini.");});
    return ()=>{keep=false;};
  },[]);
  async function run(missions){
    if(running||!loaded||!missions.length)return;
    setRunning(true);setError("");setState(null);
    try{
      await prepareReviewEndings({base44,missions,appId:NUMBER_LEDA_APP_ID,onProgress:p=>{setRows(p.rows);setState(p);}});
    }catch(e){setError(e?.response?.data?.error||e?.message||"Kelompok dihentikan. Sambung apabila tersedia.");}
    finally{setRunning(false);}
  }
  const stored=topics.filter(t=>findReviewedEnding(rows,t.mission,NUMBER_LEDA_APP_ID)).length;
  return <><NumberAudioCandidatePanel appId={NUMBER_LEDA_APP_ID}/><NumberLedaNarrationPanel topics={topics} selected={selected}/><section className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4" aria-label="Audio penutup untuk semakan">
    <h3 className="font-bold">Klip Leda · Misi Berjaya</h3>
    <p className="text-sm">Penutup sahaja. Sapaan, kad pembelajaran dan soalan perlu semakan audio berasingan. Ini bukan penerbitan kepada murid.</p>
    <p role="status">{loaded?stored+"/"+topics.length+" penutup sepadan disimpan.":"Menyemak storan klip…"}</p>
    {state&&<p className="text-sm" aria-live="polite">{state.reused+state.generated}/{state.total} · {state.reused} dikekalkan · {state.generated} dijana</p>}
    {error&&<p role="alert">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" disabled={running||!loaded||!selected.length} onClick={()=>run([selected[0]?.mission].filter(Boolean))}>Uji satu klip penutup</button>
      <button type="button" className="min-h-11 rounded-lg bg-teal-900 px-3 font-semibold text-white disabled:opacity-60" disabled={running||!loaded||!selected.length} onClick={()=>run(selected.map(t=>t.mission))}>Sambung penutup yang sudah disemak</button>
    </div>
    <ul className="space-y-2">{topics.map(t=>{
      const saved=findReviewedEnding(rows,t.mission,NUMBER_LEDA_APP_ID);
      return <li key={t.mission} className="rounded-lg border border-emerald-100 px-3 py-2"><span className="font-semibold">{t.name}</span>{" · "}{!marks.includes(t.name)?"Belum disemak":saved?"Disimpan":"Belum ada klip sepadan"}
        {saved&&<audio className="mt-2 w-full max-w-sm" aria-label={"Suku Penyu · Penutup "+t.name} controls preload="none" src={saved.url}/>}
      </li>;
    })}</ul>
  </section></>;
}
