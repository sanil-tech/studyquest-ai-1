import React,{useEffect,useState} from "react";
import {preflightVersion,decideStoryDiagramReview} from "@/lib/storyDiagramPreflight.mjs";
import receipts from "@/data/kssr/storyDiagramRenderEvidence.json";

export default function StoryDiagramPreflightPanel({check,mission}){
 const [sig,setSig]=useState(null);
 useEffect(()=>{
  let active=true;
  if (check?.packet) preflightVersion(check.packet).then(version=>{if(active)setSig({packet:check.packet,version});}).catch(()=>{if(active)setSig(null);});
  return ()=>{active=false;};
 },[check?.packet]);
 if(!check?.enabled)return null;
 const version=sig?.packet===check.packet?sig.version:null;
 const verdict=decideStoryDiagramReview(check,{version,receipt:receipts[mission],scope:"visual"});
 return <section aria-label="Prasemakan Cerita dan Rajah" className="rounded-xl border border-emerald-200 bg-white p-4 text-sm" data-story-diagram-preflight={verdict.canReview?"ready":"blocked"}>
  <h2 className="font-bold text-emerald-950">Prasemakan Cerita dan Rajah</h2>
  <p><strong>{verdict.status}</strong> · {check.ledger?.length??0} kad · Rintis draf sahaja</p>
  <p>Spesifikasi: {check.authoring?"sah untuk penyediaan aset":"perlu pembaikan sebelum aset"} · {check.audioPending?.length??0} slot audio belum disahkan.</p>
  {version&&<p>Versi kandungan: <code>{version.slice(0,12)}</code></p>}
  {verdict.errors.length>0&&<ul className="list-disc pl-6">{verdict.errors.map((e,i)=><li key={i}>{e}</li>)}</ul>}
  <details><summary className="cursor-pointer">Lihat lejar keadaan kad</summary>
    <ul className="space-y-2">{check.ledger?.map(r=><li key={r.id}><strong>{r.id}</strong>: {r.state?.initial} → {r.state?.during} → {r.state?.end}<p>Dedahan: {r.state?.reveal} · Cuba salah: {r.state?.wrong} · Ulang: {r.state?.reset}</p></li>)}</ul>
  </details>
  <p className="font-semibold">Keputusan PO kekal berasingan. Panel ini tidak menerbitkan nota atau meluluskan audio.</p>
 </section>;
}
