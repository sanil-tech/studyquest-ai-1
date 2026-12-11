import React,{useEffect,useRef,useState} from "react";
import {base44} from "@/api/base44Client";
import {pecahanLedaPlan} from "@/data/kssr/pecahanLedaPlan.mjs";
import {appParams} from "@/lib/app-params";
import {publicMissionAudioUrl} from "../../base44/shared/numberMissionSuccess.mjs";

const project="6a3f271e41dc4ee0d0d5abdf";
export const usingPecahanDraft=appParams.functionsVersion==="branch:6b1baac7f1aa238472470c76";
const usable=x=>x?.voice==="leda"&&x?.locale==="ms-MY"&&publicMissionAudioUrl(x?.url,project);
const sampleId="satu-perdua--opening";
const unique=[...new Map(pecahanLedaPlan.map(x=>[x.script,x])).values()];
const scriptById=new Map(pecahanLedaPlan.map(x=>[x.id,x.script]));
const pause=ms=>new Promise(r=>setTimeout(r,ms));

export async function pecahanDraftStatus(){
 if(!usingPecahanDraft)return {};
 const res=await base44.functions.invoke("preparePecahanLedaDraft",{mode:"status"});
 if(res.data?.total!==pecahanLedaPlan.length||!Array.isArray(res.data?.clips))throw Error(res.data?.error||"Senarai audio draf belum tersedia.");
 return Object.fromEntries(res.data.clips.filter(x=>usable(x)&&scriptById.has(x.id)).map(x=>[x.id,x.url]));
}
export default function PecahanLedaDraftPanel({clips,onClips}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[progress,setProgress]=useState(null);
 const active=useRef(false),stop=useRef(false);
 useEffect(()=>()=>{stop.current=true;},[]);
 if(!usingPecahanDraft)return null;
 const status=async()=>{
  try{const values=await pecahanDraftStatus();onClips(values);setMessage("Senarai audio dikemas kini.");}
  catch(e){setMessage(e?.response?.data?.error||e?.message||"Sambungan suara belum tersedia.");}
 };
 const make=async(single)=>{
  if(active.current)return;
  active.current=true;stop.current=false;setBusy(true);setMessage("");
  try{
   const current=await pecahanDraftStatus();
   onClips(current);
   const saved=new Set(Object.keys(current).map(id=>scriptById.get(id)));
   const remaining=single?[pecahanLedaPlan.find(x=>x.id===sampleId)].filter(x=>!saved.has(x.script)):
    unique.filter(x=>!saved.has(x.script));
   setProgress({done:0,total:remaining.length});
   let completed=0, failure=null, jobs=[...remaining];
   const worker=async()=>{
    while(!failure&&!stop.current&&jobs.length){
     const item=jobs.shift();
     try{
      const {data}=await base44.functions.invoke("preparePecahanLedaDraft",{mode:"make",id:item.id});
      if(!usable(data)||data.id!==item.id)throw Error(data?.error||"Klip Leda tidak dapat disahkan.");
      for(const alias of pecahanLedaPlan)if(alias.script===item.script)current[alias.id]=data.url;
      completed++;setProgress({done:completed,total:remaining.length});onClips({...current});
      if(jobs.length)await pause(350);
     }catch(e){failure=e?.response?.data?.error||e?.message||"Penjanaan terhenti.";}
    }
   };
   await Promise.all(Array.from({length:single?1:3},worker));
   const verified=await pecahanDraftStatus();onClips(verified);
   if(failure)throw Error(failure);
   setMessage(stop.current?"Jeda. Klip siap kekal tersimpan.":single?"Sampel Leda tersimpan.":Object.keys(verified).length===pecahanLedaPlan.length?"Semua bacaan Leda disahkan tersimpan.":"Semak baki bacaan yang belum tersimpan.");
  }catch(e){setMessage(e?.response?.data?.error||e?.message||"Penjanaan terhenti.");}
  finally{active.current=false;setBusy(false);}
 };
 return <details className="fp-review">
  <summary>Jana audio Leda · Bahasa Melayu Malaysia</summary>
  <p>{Object.keys(clips).length} / {pecahanLedaPlan.length} bacaan tersedia dalam draf.</p>
  {progress&&<p role="status">Baki kelompok ini: {progress.done} / {progress.total} klip unik disiapkan.</p>}
  <div className="fp-actions">
   <button type="button" className="fp-btn" disabled={busy} onClick={()=>void make(true)}>Jana sampel Leda</button>
   <button type="button" className="fp-btn fp-primary" disabled={busy||!clips[sampleId]} onClick={()=>void make(false)}>Jana baki klip Leda</button>
   <button type="button" className="fp-btn" disabled={busy} onClick={()=>void status()}>Semak klip tersimpan</button>
   {busy&&<button type="button" className="fp-btn" onClick={()=>{stop.current=true;}}>Jeda selepas klip semasa</button>}
  </div>
  {message&&<p role="status">{message}</p>}
  {clips[sampleId]&&<audio aria-label="Sampel Leda Satu Perdua" controls preload="none" src={clips[sampleId]}/>}
 </details>;
}
