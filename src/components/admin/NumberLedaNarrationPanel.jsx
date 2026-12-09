import React,{useEffect,useState} from "react";
import {base44} from "@/api/base44Client";
import {narrationKeys,findNarration,prepareNumberNarration,readNumberNarration} from "@/lib/reviewedNumberNarration";
const APP="6a3f271e41dc4ee0d0d5abdf";
export default function NumberLedaNarrationPanel({topics,selected}){
 const [rows,R]=useState([]),[ready,Y]=useState(false),[state,S]=useState(null),[error,E]=useState(""),[running,B]=useState(false);
 const missions=selected.map(t=>t.mission);
 const keys=narrationKeys(missions), opening=narrationKeys(missions,true);
 const stored=list=>list.filter(k=>findNarration(rows,k,APP)).length;
 useEffect(()=>{let active=true;readNumberNarration(base44).then(r=>{if(active){R(r);Y(true)}}).catch(()=>{if(active)E("Inventori klip belum tersedia.")});return()=>{active=false};},[]);
 async function run(list){
   if(!ready||running)return;
   const batch=list.filter(k=>!findNarration(rows,k,APP)).slice(0,30);
   if(!batch.length)return;
   B(true);E("");S(null);
   try{await prepareNumberNarration({base44,keys:batch,appId:APP,onProgress:p=>{R(p.rows);S(p);}})}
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
   </div>
   {state&&<p aria-live="polite">{state.done}/{state.total} · {state.generated} dijana · {state.reused} guna semula</p>}
   {error&&<p role="alert">{error}</p>}
   <ul className="grid gap-1 sm:grid-cols-2">{topics.map(t=>{
    const scoped=narrationKeys([t.mission]);
    return <li className="text-sm" key={t.mission}>{t.name} · {scoped.length?stored(scoped)+"/"+scoped.length:"Klip versi asal; semak padanan berasingan"}</li>
   })}</ul>
 </section>;
}
