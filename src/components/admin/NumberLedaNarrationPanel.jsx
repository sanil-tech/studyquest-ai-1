import React,{useEffect,useRef,useState} from "react";
import {base44} from "@/api/base44Client";
import {narrationKeys,findNarration,prepareNumberNarration,readNumberNarration} from "@/lib/reviewedNumberNarration";
const APP="6a3f271e41dc4ee0d0d5abdf";
export default function NumberLedaNarrationPanel({topics,selected}){
 const [rows,R]=useState([]),[ready,Y]=useState(false),[state,S]=useState(null),[error,E]=useState(""),[running,B]=useState(false);
 const stopped=useRef(false);
 const [sample,setSample]=useState("");
 const missions=selected.map(t=>t.mission);
 const keys=narrationKeys(missions), opening=narrationKeys(missions,true);
 const stored=list=>list.filter(k=>findNarration(rows,k,APP)).length;
 useEffect(()=>{let active=true;readNumberNarration(base44).then(r=>{if(active){R(r);Y(true)}}).catch(()=>{if(active)E("Inventori klip belum tersedia.")});return()=>{active=false};},[]);
 async function run(list,limit=30){
   if(!ready||running)return;
   const batch=list.filter(k=>!findNarration(rows,k,APP)).slice(0,limit);
   if(!batch.length)return;
   stopped.current=false;B(true);E("");S(null);
   try{await prepareNumberNarration({base44,keys:batch,appId:APP,shouldStop:()=>stopped.current,onProgress:p=>{R(p.rows);S(p);}})}
   catch(e){E(e?.response?.data?.error||e?.message||"Janaan berhenti. Klip yang sudah disimpan kekal.");}
   finally{B(false);}
 }
 return <section className="space-y-3 rounded-xl border border-teal-300 bg-white p-4" aria-label="Leda draf pembelajaran">
   <h3 className="font-bold">Leda · Sapaan, Misi dan Kad Pembelajaran</h3>
   <p className="text-sm">Klip semakan untuk draf, bukan penerbitan. Bilangan ini hanya untuk skrip yang sudah dipetakan. Klip sah tidak ditindih.</p>
   <p role="status">{ready?stored(opening)+"/"+opening.length+" pembukaan · "+stored(keys)+"/"+keys.length+" skrip dipetakan disimpan.":"Menyemak klip kad…"}</p>
   <div className="flex flex-wrap gap-2">
    <button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" disabled={!ready||running||stored(opening)===opening.length} onClick={()=>run(opening)}>Lengkapkan klip pembukaan</button>
    <button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" disabled={!ready||running||stored(keys)===keys.length} onClick={()=>run(keys)}>Sambung 30 klip seterusnya</button>
    <button type="button" className="min-h-11 rounded-lg bg-teal-900 px-3 font-semibold text-white disabled:opacity-60" disabled={!ready||running||stored(keys)===keys.length} onClick={()=>run([...opening,...keys.filter(k=>!opening.includes(k))],keys.length)}>Sambung semua klip dipetakan</button>
    {running&&<button type="button" className="min-h-11 rounded-lg border px-3 font-semibold" onClick={()=>{stopped.current=true;}}>Berhenti selepas klip ini</button>}
   </div>
   {state&&<p aria-live="polite">{state.done}/{state.total} · {state.generated} dijana · {state.reused} guna semula{state.provider?" · Sumber klip terakhir: "+(state.provider==="base44"?"Base44":"Gemini"):""}</p>}
   {error&&<p role="alert">{error}</p>}
   {!!rows.length&&<details className="space-y-2"><summary>Semak sampel klip draf</summary>
     <label className="block">Pilih klip
       <select className="ml-2 max-w-full rounded border p-2" value={sample} onChange={e=>setSample(e.target.value)}>
         <option value="">Pilih</option>
         {keys.filter(k=>findNarration(rows,k,APP)).map(k=><option key={k} value={k}>{topics.find(t=>k.startsWith(t.mission+":"))?.name} · {k.split(":")[1]}</option>)}
       </select>
     </label>
     {findNarration(rows,sample,APP)&&<><p>{findNarration(rows,sample,APP).script}</p><audio key={sample} controls preload="none" aria-label="Sampel suara Leda" src={findNarration(rows,sample,APP).url}/></>}
   </details>}
   <ul className="grid gap-1 sm:grid-cols-2">{topics.map(t=>{
    const scoped=narrationKeys([t.mission]);
    return <li className="text-sm" key={t.mission}>{t.name} · {scoped.length?stored(scoped)+"/"+scoped.length:"Klip versi asal; semak padanan berasingan"}</li>
   })}</ul>
 </section>;
}
