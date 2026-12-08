import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
export default function LedaGatewaySamplePanel() {
 const [line,setLine] = useState("Semak draf dahulu.");
 const [queued,setQueued] = useState(null);
 const [busy,setBusy] = useState(false);
 const [cost,setCost] = useState(0);
 async function call(body) {
   const {data} = await base44.functions.invoke("completeZeroLedaCeria", body);
   if (data?.reason || typeof data?.saved !== "number") throw new Error(data?.reason || "Tiada keputusan.");
   return data;
 }
 async function check() {
   setBusy(true);setQueued(null);
   try { const x=await call({action:"inspect"});setQueued(x.missing);setLine("Versi 6 · "+x.saved+"/47 klip disahkan."); }
   catch(e){setLine(e?.response?.data?.reason||e.message);}
   finally{setBusy(false);}
 }
 async function complete() {
   if (busy || !queued?.length) return;
   setBusy(true);let credit=cost;
   try {
     let ids=[...queued];
     for(const clip of ids) {
       setLine("Menjana "+clip+"…");
       const x=await call({action:"generate",clip});
       setQueued(x.missing); credit+=Number(x.credits)||0;setCost(credit);
       setLine("Versi 6 · "+x.saved+"/47 klip disahkan.");
     }
   } catch(e){setLine(e?.response?.data?.reason||e.message);}
   finally{setBusy(false);}
 }
 return <section className="mx-auto max-w-5xl p-4" aria-label="Lengkapkan Kenali Sifar Leda Ceria">
  <h2>Kenali Sifar · Lengkapkan baki audio Leda Ceria</h2>
  <button type="button" className="p-2 border rounded" disabled={busy} onClick={check}>Semak versi dan klip tersimpan</button>
  <button type="button" className="p-2 border rounded" disabled={busy||!queued?.length} onClick={complete}>Lengkapkan baki klip Sifar Ceria</button>
  <p role="status">{line}</p>
  <p>Kredit dilaporkan: {cost.toFixed(4)}</p>
 </section>;
}
