import React,{useState} from "react";
import {base44} from "@/api/base44Client";
import {READ_SCRIPTS,READ_CLIPS} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
const storageKey="studyquest-leda-sebut-waktu-v1-20261213";
const primary=new Map();
for(const [key,script] of Object.entries(READ_SCRIPTS))if(!primary.has(script))primary.set(script,key);
const sample="teroka-1-2";
const allowed=url=>typeof url==="string"&&url.startsWith("https://media.base44.com/files/public/");
function initial(){
 let cached={};try{cached=JSON.parse(localStorage.getItem(storageKey)||"{}");}catch{}
 return Object.fromEntries(Object.entries({...READ_CLIPS,...cached}).filter(([slot,url])=>Object.hasOwn(READ_SCRIPTS,slot)&&allowed(url)));
}
export default function ReadWaktuLedaAdmin(){
 const [clips,setClips]=useState(initial),[working,setWorking]=useState(false),[error,setError]=useState("");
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
    for(const item of body.rows){
     if(!allowed(item.url)||!Object.hasOwn(READ_SCRIPTS,item.key))continue;
     for(const [k,script] of Object.entries(READ_SCRIPTS))if(script===READ_SCRIPTS[item.key])next[k]=item.url;
    }
    save({...next});
    const failed=body.rows.filter(x=>!allowed(x.url));
    if(failed.length)throw Error(failed.map(f=>f.error||"Klip gagal").join("; "));
   }
  }catch(e){setError(e?.response?.data?.error||e?.message||"Penjanaan gagal.");}
  finally{setWorking(false);}
 }
 return <section aria-label="Audio Leda admin" className="my-3 space-y-2 rounded-xl border p-3">
  <strong>Audio Leda · Bahasa Melayu Malaysia · draf</strong>
  <p role="status">{Object.keys(clips).length} daripada {Object.keys(READ_SCRIPTS).length} slot ada fail{working?" · sedang menjana":""}</p>
  <button type="button" onClick={()=>run(false)} disabled={working||!!clips[sample]}>Jana sampel Leda</button>
  <button type="button" onClick={()=>run(true)} disabled={working||!clips[sample]||Object.keys(clips).length===Object.keys(READ_SCRIPTS).length}>Jana baki klip Leda</button>
  {error&&<p role="alert">{error}</p>}
  {clips[sample]&&<><audio src={clips[sample]} controls preload="metadata"/><a href={clips[sample]}>Sampel Leda WAV</a></>}
  {!!Object.keys(clips).length&&<details><summary>Rekod fail audio</summary><label>Manifest Leda<textarea readOnly value={JSON.stringify(clips)}/></label></details>}
 </section>
}

