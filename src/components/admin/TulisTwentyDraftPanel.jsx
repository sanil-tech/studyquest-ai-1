import React, { useRef, useState } from "react";
import { createClient } from "@base44/sdk";
import { appParams } from "@/lib/app-params";
import { saveTulisDraft, reopenTulisDraft } from "@/lib/tulisTwentyDraftStorage";

import { prepareTulisDraftAudio } from "@/lib/tulisTwentyVoicePublisher";
import { tulisAudioPlan, tulisAsset } from "../../../base44/shared/tulisTwentyAudio.mjs";

const appId="6a3f271e41dc4ee0d0d5abdf";
const previewHost="preview-sandbox--6a3f271e41dc4ee0d0d5abdf--b-9effd84.base44.app";
const editorPreviewHost="preview--6a3f271e41dc4ee0d0d5abdf--b-9effd84.base44.app";
const canWrite = () => import.meta.env.DEV && window.location.hostname===previewHost;
export const canOpenTulisPreview = () => canWrite() || window.location.hostname===editorPreviewHost;
function testClient(write = false) {
  if (!canOpenTulisPreview() || (write && !canWrite()) || (appParams.appId && appParams.appId!==appId)) {
    throw new Error("Buka pratonton cabang Tulis 11 hingga 20 untuk menyimpan dalam Test Data.");
  }
  return createClient({appId,token:appParams.token,functionsVersion:appParams.functionsVersion,
    appBaseUrl:appParams.appBaseUrl,serverUrl:"",requiresAuth:false,headers:{"X-Data-Env":"dev"}});
}
export default function TulisTwentyDraftPanel({lesson, onOpen}) {
  const [pending, setPending]=useState(false);
  const [message,setMessage]=useState("");
  const lock=useRef(false);
  if(!canOpenTulisPreview()) return null;
  async function generate(sampleOnly) {
    if(lock.current) return;
    lock.current=true;setPending(true);
    try {
      const client=testClient(true);
      await reopenTulisDraft(client);
      await prepareTulisDraftAudio(client,(n,total)=>setMessage(n+" / "+total+" klip Leda tersimpan."),sampleOnly);
      onOpen(await reopenTulisDraft(client));
    } catch(error){setMessage(error?.message||"Janaan terganggu. Klip tersimpan boleh disambung.");}
    finally {lock.current=false;setPending(false);}
  }
  async function perform(shouldSave) {
    if(lock.current) return;
    lock.current=true; setPending(true); setMessage("");
    try {
      const client=testClient(shouldSave);
      const opened=shouldSave?await saveTulisDraft(client,lesson):await reopenTulisDraft(client);
      const plan=await tulisAudioPlan(opened.blocks);
      const found=Object.entries(plan||{}).filter(([k,h])=>tulisAsset(opened.sukuAudio?.[k],h)).length;
      const total=Object.keys(plan||{}).length;
      if (!total || (!canWrite() && found!==total)) {
        throw new Error(`Draf ini belum mempunyai semua klip Leda (${found}/${total}). Tiada perubahan dibuat.`);
      }
      onOpen(opened);
      setMessage((shouldSave?"Draf disimpan dan disahkan":"Draf dibuka semula")+" daripada Base44 Test Data. Versi "+opened.lesson_version_id+" · 8 blok · 4 kad imbas · 10 soalan. "+found+" / "+Object.keys(plan||{}).length+" klip Leda tersimpan.");
    } catch(error) {
      setMessage(error?.message || "Draf belum dapat disahkan.");
    } finally { lock.current=false; setPending(false); }
  }
  return <section className="space-y-2 rounded-xl border border-teal-200 bg-white p-3 text-sm" aria-label="Simpanan nota Tulis 11 hingga 20">
    <p>Tulis 11 hingga 20 · Base44 Test Data · Belum diterbitkan</p>
    <div className="flex flex-wrap gap-3">
      {canWrite() && <button type="button" className="min-h-10 rounded-lg bg-teal-800 px-3 text-white disabled:opacity-50" onClick={()=>perform(true)} disabled={pending||!lesson}>Simpan draf Tulis 11 hingga 20</button>}
      <button type="button" className="min-h-10 rounded-lg border border-teal-800 px-3 disabled:opacity-50" onClick={()=>perform(false)} disabled={pending}>{pending ? "Membuka draf…" : "Buka draf Tulis 11 hingga 20 dengan suara Leda"}</button>
      {canWrite() && <><button type="button" className="min-h-10 rounded-lg border px-3" onClick={()=>generate(true)} disabled={pending}>Uji satu klip Leda Tulis</button>
      <button type="button" className="min-h-10 rounded-lg border px-3" onClick={()=>generate(false)} disabled={pending}>Jana dan simpan suara Leda Tulis</button></>}
    </div>
    <p role="status">{message|| (pending?"Menyemak simpanan…":"")}</p>
  </section>;
}