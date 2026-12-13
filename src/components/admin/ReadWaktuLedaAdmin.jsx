import {publicMissionAudioUrl} from "../../../base44/shared/numberMissionSuccess.mjs";
import React,{useState} from "react";
import {base44} from "@/api/base44Client";
import {READ_SCRIPTS,READ_CLIPS} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
const storageKey="studyquest-leda-sebut-waktu-v1-20261213";
const primary=new Map();
for(const [key,script] of Object.entries(READ_SCRIPTS))if(!primary.has(script))primary.set(script,key);
const sample="teroka-1-2";
const appId="6a3f271e41dc4ee0d0d5abdf";
const allowed=url=>publicMissionAudioUrl(url,appId);
async function clipUrl(item){
 if(allowed(item.url))return item.url;
 if(typeof item.audioBase64!=="string")throw Error(item.error||"Tiada fail WAV.");
 const data=Uint8Array.from(atob(item.audioBase64),x=>x.charCodeAt(0));
 const header=new TextDecoder().decode(data.slice(0,12));
 if(data.length<=44||!header.startsWith("RIFF")||header.slice(8,12)!=="WAVE")throw Error("Fail WAV tidak sah.");
 const file=new File([data],"studyquest-leda-"+item.key+".wav",{type:"audio/wav"});
 const core=base44.integrations.Core;
 const asset=await (core.UploadPublicFile||core.UploadFile).call(core,{file});
 const url=asset?.file_url||asset?.url;
 if(!allowed(url))throw Error("Muat naik tidak memulangkan pautan fail StudyQuest.");
 return url;
}
function initial(){
 let cached={};try{cached=JSON.parse(localStorage.getItem(storageKey)||"{}");}catch{}
 return Object.fromEntries(Object.entries({...READ_CLIPS,...cached}).filter(([slot,url])=>Object.hasOwn(READ_SCRIPTS,slot)&&allowed(url)));
}
export default function ReadWaktuLedaAdmin(){
 const [clips,setClips]=useState(initial),[working,setWorking]=useState(false),[error,setError]=useState(""),[manifestUrl,setManifestUrl]=useState("");
 async function saveManifest(){
  if(working||manifestUrl)return;setWorking(true);setError("");
  try{
   const file=new File([JSON.stringify(clips)],"studyquest-sebut-waktu-leda.json",{type:"application/json"});
   const core=base44.integrations.Core;const asset=await (core.UploadPublicFile||core.UploadFile).call(core,{file});
   const url=asset?.file_url||asset?.url;
   if(!allowed(url))throw Error("Manifest tidak dipulangkan oleh storan.");
   setManifestUrl(url);
  }catch(e){setError(e?.message||"Manifest gagal disimpan.");}
  finally{setWorking(false);}
 }
 function save(next){setClips(next);try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{}}
 async function run(all){
  if(working)return;
  setWorking(true);setError("");
  const next={...clips};
  const todo=all?[...primary.values()].filter(k=>!next[k]):next[sample]?[]:[sample];
  try{
   for(let i=0;i<todo.length;i+=4){
    const raw=await base44.functions.invoke("prepareSebutWaktuLeda",{slots:todo.slice(i,i+4)});
    const body=raw?.data;
    if(body?.voice!=="Leda"||!Array.isArray(body?.rows))throw Error(body?.error||"Tiada hasil daripada Base44.");
    const failed=[];
    for(const item of body.rows){
     if(!Object.hasOwn(READ_SCRIPTS,item.key))continue;
     try{
       const url=await clipUrl(item);
       for(const [k,script] of Object.entries(READ_SCRIPTS))if(script===READ_SCRIPTS[item.key])next[k]=url;
     }catch(e){failed.push(e.message);}
    }
    save({...next});
    if(failed.length)throw Error(failed.join("; "));
   }
  }catch(e){setError(e?.response?.data?.error||e?.message||"Penjanaan gagal.");}
  finally{setWorking(false);}
 }
 return <section aria-label="Audio Leda admin" className="my-3 space-y-2 rounded-xl border p-3">
  <strong>Audio Leda · Bahasa Melayu Malaysia · draf</strong>
  <p role="status">{Object.keys(clips).length} daripada {Object.keys(READ_SCRIPTS).length} slot ada fail{working?" · sedang menjana":""}</p>
  <button type="button" onClick={()=>run(false)} disabled={working||!!clips[sample]}>Jana sampel Leda</button>
  <button type="button" onClick={()=>run(true)} disabled={working||!clips[sample]||Object.keys(clips).length===Object.keys(READ_SCRIPTS).length}>Jana baki klip Leda</button>
  {!!Object.keys(clips).length&&<button disabled={working||Boolean(manifestUrl)} onClick={saveManifest}>Simpan manifest draf</button>}
  {manifestUrl&&<a href={manifestUrl}>Manifest draf tersimpan</a>}
  {error&&<p role="alert">{error}</p>}
  {clips[sample]&&<><audio src={clips[sample]} controls preload="metadata"/><a href={clips[sample]}>Sampel Leda WAV</a></>}
  {!!Object.keys(clips).length&&<details><summary>Rekod fail audio</summary><a download="studyquest-sebut-waktu-leda.json" href={"data:application/json;charset=utf-8,"+encodeURIComponent(JSON.stringify(clips))}>Muat turun manifest Leda</a><label>Manifest Leda<textarea readOnly value={JSON.stringify(clips)}/></label></details>}
 </section>
}

