import {Link} from "react-router-dom";
import {listReviewedNumberDrafts,stageReviewedNumber} from "@/lib/stageReviewedNumber.mjs";
import {useState} from "react";
import {base44} from "@/api/base44Client";
import snapshots from "@/data/numberPublishedReviewSnapshots.json";
import {buildNumberAudioCandidate} from "@/lib/numberAudioCandidate.mjs";
import {readNumberNarration} from "@/lib/reviewedNumberNarration";
import {readReviewLeda} from "@/lib/reviewedNumberLeda";

export default function NumberAudioCandidatePanel({appId}){
 const [saved,setSaved]=useState([]),[saving,setSaving]=useState(false);
 const [opening,setOpening]=useState(false);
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
 async function reopen(){
   if(saving||opening)return;
   setOpening(true);setError("");
   try{const rows=await listReviewedNumberDrafts(base44);setSaved(rows);if(!rows.length)setError("Tiada draf ujian yang sepadan pada hos ini.");}
   catch{setError("Draf ujian belum dapat dibuka semula.");}
   finally{setOpening(false);}
 }
 async function stage(){
   if(saving||!candidate?.audioReferencesComplete)return;
   setSaving(true);setError("");setSaved([]);
   try{await stageReviewedNumber(base44,candidate,setSaved);}
   catch(e){setError(e?.message||"Draf belum dapat disimpan.");}
   finally{setSaving(false);}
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
   <button type="button" disabled={saving||opening} className="min-h-11 rounded-lg border px-3 font-semibold" onClick={reopen}>{opening?"Membuka senarai…":"Buka semula 10 draf murid"}</button>
     {saved.length>0&&<div aria-label="Draf ujian disimpan"><p aria-live="polite">{saved.length}/10 draf dibuka semula selepas disimpan.</p><ul>{saved.map(t=><li key={t.versionId}><Link className="font-semibold text-teal-800 underline" to={"/study/"+t.subjectId+"/"+t.topicId+"?lessonId="+t.lessonId+"&preview=true&lesson_version_id="+t.versionId}>{t.name} · Buka dalam paparan murid</Link></li>)}</ul></div>}
   {error&&<p role="alert">{error}</p>}
   {candidate&&<>
     <p role="status">{candidate.topics.filter(t=>!t.missing.length).length}/14 subtopik ada semua rujukan klip dalam senarai semakan.</p>
     <ul className="space-y-1 text-sm">{candidate.topics.map(t=><li key={t.mission}><strong>{t.title}</strong>: {Object.keys(t.suku_audio||t.reviewedAudio).length} pautan · {t.missing.length?t.missing.length+" belum sepadan":t.mode==="published"?"salinan manifest dengan penutup":"perlu disambung ke nota murid"}</li>)}</ul>
     <button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" onClick={download}>Muat turun senarai pautan calon (JSON)</button>
     <button type="button" disabled={saving||!candidate.audioReferencesComplete} className="min-h-11 rounded-lg bg-teal-900 px-3 font-semibold text-white disabled:opacity-60" onClick={stage}>{saving?"Menyimpan draf…":"Simpan 10 nota untuk ujian murid · Test Data"}</button>

     <details className="rounded-lg border px-3 py-2">
       <summary className="cursor-pointer font-semibold">Lihat atau salin JSON</summary>
       <label className="mt-2 block text-sm">Senarai pautan calon
         <textarea readOnly spellCheck={false} className="mt-1 w-full rounded border p-2 font-mono text-xs" rows={6} value={JSON.stringify(candidate,null,2)} onFocus={e=>e.currentTarget.select()}/>
       </label>
     </details>
   </>}
 </section>;
}
