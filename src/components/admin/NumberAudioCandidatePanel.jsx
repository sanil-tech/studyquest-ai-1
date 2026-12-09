import {useState} from "react";
import {base44} from "@/api/base44Client";
import snapshots from "@/data/numberPublishedReviewSnapshots.json";
import {buildNumberAudioCandidate} from "@/lib/numberAudioCandidate.mjs";
import {readNumberNarration} from "@/lib/reviewedNumberNarration";
import {readReviewLeda} from "@/lib/reviewedNumberLeda";

export default function NumberAudioCandidatePanel({appId}){
 const [candidate,setCandidate]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function load(){
   setBusy(true);setCandidate(null);setError("");
   try{
     const [endingRows,narrationRows]=await Promise.all([readReviewLeda(base44),readNumberNarration(base44)]);
     setCandidate(buildNumberAudioCandidate({appId,snapshots,endingRows,narrationRows}));
   }catch{
     setError("Rekod klip tidak dapat dibuka. Semak bahawa anda berada dalam persekitaran yang menyimpan klip semakan.");
   }finally{setBusy(false);}
 }
 function download(){
   const url=URL.createObjectURL(new Blob([JSON.stringify(candidate,null,2)],{type:"application/json"}));
   const a=document.createElement("a");
   a.href=url;a.download="studyquest-nombor-100-pautan-audio-calon.json";
   a.click();
   setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 return <section aria-label="Pautan audio versi calon" className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4">
   <h3 className="font-bold">Pautan audio versi calon · 14 subtopik</h3>
   <p className="text-sm">Baca klip tersimpan tanpa menjana suara atau mengubah nota live. Senarai ini untuk menyediakan draf dan ujian, bukan bukti audio sudah dimainkan pada akaun murid.</p>
   <button type="button" disabled={busy} className="min-h-11 rounded-lg border px-3 font-semibold" onClick={load}>{busy?"Menyemak pautan…":"Semak dan sediakan pautan calon"}</button>
   {error&&<p role="alert">{error}</p>}
   {candidate&&<>
     <p role="status">{candidate.topics.filter(t=>!t.missing.length).length}/14 subtopik ada semua rujukan klip dalam senarai semakan.</p>
     <ul className="space-y-1 text-sm">{candidate.topics.map(t=><li key={t.mission}><strong>{t.title}</strong>: {Object.keys(t.suku_audio||t.reviewedAudio).length} pautan · {t.missing.length?t.missing.length+" belum sepadan":t.mode==="published"?"salinan manifest dengan penutup":"perlu disambung ke nota murid"}</li>)}</ul>
     <button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" onClick={download}>Muat turun senarai pautan calon (JSON)</button>
     <details className="rounded-lg border px-3 py-2">
       <summary className="cursor-pointer font-semibold">Lihat atau salin JSON</summary>
       <label className="mt-2 block text-sm">Senarai pautan calon
         <textarea readOnly spellCheck={false} className="mt-1 w-full rounded border p-2 font-mono text-xs" rows={6} value={JSON.stringify(candidate,null,2)} onFocus={e=>e.currentTarget.select()}/>
       </label>
     </details>
   </>}
 </section>;
}
