import React,{useEffect,useState} from "react";
import {preflightVersion,decideStoryDiagramReview,verifyExistingAudio} from "@/lib/storyDiagramPreflight.mjs";
import {profileForDiagrams} from "@/lib/storyDiagramProfiles.mjs";
import receipts from "@/data/kssr/storyDiagramRenderEvidence.json";
import builds from "@/data/kssr/storyDiagramBuildEvidence.json";
import audioManifest from "@/data/kssr/storyDiagramAudioEvidence.json";
const raw=import.meta.glob(["/src/data/kssr/draftStudioAdapter.mjs", "/src/lib/storyDiagramContracts.mjs", "/src/lib/storyDiagramPreflight.mjs", "/src/lib/storyDiagramProfiles.mjs", "/src/components/lesson/StudioDraftJourney.jsx", "/src/components/lesson/SpokenChoiceButtons.jsx", "/src/lib/spokenChoicePlan.mjs", "/src/index.css", "/src/components/lesson/KenaliWaktuDial.jsx", "/src/components/lesson/KenaliWaktuAssessmentVisual.jsx", "/src/components/lesson/Bentuk{Diagram,StoryHero}.jsx", "/src/components/lesson/Data{Diagram,StoryHero}.jsx", "/src/components/lesson/Sukatan{Diagram,StoryHero,BodyVisual}.jsx", "/src/components/lesson/Jisim3DProps.jsx", "/src/components/lesson/jisim3DAtlas.mjs", "/src/components/lesson/sukatanVisualCue.css", "/src/components/lesson/sukatanBodyArt.mjs", "/src/components/lesson/sukatanStoryDraftArt.mjs", "/src/data/kssr/bab6StoryPreflight.mjs", "/src/lib/sukatanMassPreview.mjs", "/src/lib/sukatanIndependentMeasure.mjs", "/tailwind.config.js", "/vite.config.js"],{query:"?raw",import:"default"});
export default function StoryDiagramPreflightPanel({check,mission}){
 const [sig,setSig]=useState(null);
 useEffect(()=>{
  let active=true;
  const packet=check?.packet, profile=profileForDiagrams(packet?.spec.rendererVersion);
  if(packet&&profile&&profile.renderer.every(p=>Object.hasOwn(raw,"/"+p))){
   Promise.all([Promise.all(profile.renderer.map(p=>raw["/"+p]())).then(rendererSources=>preflightVersion({content:packet,rendererSources})),verifyExistingAudio(check,audioManifest)])
    .then(([version,verified])=>{if(active)setSig({packet,version,verified});}).catch(()=>{if(active)setSig(null);});
  }
  return ()=>{active=false;};
 },[check]);
 if(!check?.enabled)return null;
 const version=sig?.packet===check.packet?sig.version:null;
 const verified=sig?.packet===check.packet?sig.verified:check;
 const verdict=decideStoryDiagramReview(verified,{version,receipt:receipts[mission],buildEvidence:builds[mission],scope:"visual"});
 return <section aria-label="Prasemakan Cerita dan Rajah" className="rounded-xl border border-emerald-200 bg-white p-4 text-sm" data-story-diagram-preflight={verdict.canReview?"ready":"blocked"}>
  <h2 className="font-bold text-emerald-950">Prasemakan Cerita dan Rajah</h2>
  <p><strong>{verdict.status}</strong> · {check.ledger?.length??0} kad · Draf sahaja</p>
  <p>Spesifikasi: {check.authoring?"sah untuk penyediaan aset":"perlu pembaikan sebelum aset"} · {verified.audioPending?.length??0} slot audio tiada padanan atau hash; {verified.verifiedAudioSlots??0} slot disahkan secara teknikal. Semakan sebutan berasingan.</p>
  {version&&<p>Versi kandungan: <code>{version.slice(0,12)}</code></p>}
  {verdict.errors.length>0&&<ul className="list-disc pl-6">{verdict.errors.map((e,i)=><li key={i}>{e}</li>)}</ul>}
  <details><summary className="cursor-pointer">Lihat lejar keadaan kad</summary>
    <ul className="space-y-2">{check.ledger?.map(r=><li key={r.id}><strong>{r.id}</strong>: {r.state?.initial} → {r.state?.during} → {r.state?.end}<p>Dedahan: {r.state?.reveal} · Cuba salah: {r.state?.wrong} · Ulang: {r.state?.reset}</p></li>)}</ul>
  </details>
  <p className="font-semibold">Keputusan PO kekal berasingan. Panel ini tidak menerbitkan nota atau meluluskan audio.</p>
 </section>;
}
