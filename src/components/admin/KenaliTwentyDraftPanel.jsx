import React, { useRef, useState } from "react";
import { createClient } from "@base44/sdk";
import { appParams } from "@/lib/app-params";
import { saveTwentyDraft, reopenTwentyDraft } from "@/lib/kenaliTwentyDraftStorage";
import { prepareTwentyDraftAudio } from "@/lib/kenaliTwentyVoicePublisher";

const appId="6a3f271e41dc4ee0d0d5abdf";
const previewHosts=new Set(["preview-sandbox--6a3f271e41dc4ee0d0d5abdf--b-3bcec5b.base44.app","preview--6a3f271e41dc4ee0d0d5abdf--b-3bcec5b.base44.app"]);
function testClient() {
  if (!previewHosts.has(window.location.hostname) || appParams.appId&&appParams.appId!==appId) {
    throw new Error("Buka pratonton cabang Kenali 11 hingga 20 untuk menyimpan dalam Test Data.");
  }
  return createClient({appId,token:appParams.token,functionsVersion:appParams.functionsVersion,
    appBaseUrl:appParams.appBaseUrl,serverUrl:"",requiresAuth:false,headers:{"X-Data-Env":"dev"}});
}
export default function KenaliTwentyDraftPanel({lesson, onOpen}) {
  const [pending, setPending]=useState(false);
  const [message,setMessage]=useState("");
  const lock=useRef(false);
  if(!previewHosts.has(window.location.hostname)) return null;
  async function perform(shouldSave) {
    if(lock.current) return;
    lock.current=true; setPending(true); setMessage("");
    try {
      const client=testClient();
      const opened=shouldSave?await saveTwentyDraft(client,lesson):await reopenTwentyDraft(client);
      onOpen(opened);
      setMessage((shouldSave?"Draf disimpan dan disahkan":"Draf dibuka semula")+" daripada Base44 Test Data. Versi "+opened.lesson_version_id+" · 8 blok · 4 kad imbas · 10 soalan.");
    } catch(error) {
      setMessage(error?.message || "Draf belum dapat disahkan.");
    } finally { lock.current=false; setPending(false); }
  }
  async function makeVoice(sampleOnly) {
    if(lock.current)return;
    lock.current=true;setPending(true);setMessage("Menyemak pelan Leda…");
    try{
      const client=testClient();
      const [saved,total]=await prepareTwentyDraftAudio(client,(n,t)=>setMessage(n+" / "+t+" klip Leda tersimpan."),sampleOnly);
      onOpen(await reopenTwentyDraft(client));
      setMessage(saved+" / "+total+" klip Leda tersimpan."+ (sampleOnly?" Sampel Misi sedia diuji.":""));
    }catch(error){
      setMessage(error?.message||"Janaan belum lengkap.");
      try{onOpen(await reopenTwentyDraft(testClient()))}catch{}
    }finally{lock.current=false;setPending(false)}
  }
  return <section className="space-y-2 rounded-xl border border-teal-200 bg-white p-3 text-sm" aria-label="Simpanan nota Kenali 11 hingga 20">
    <p>Kenali 11 hingga 20 · Base44 Test Data · Belum diterbitkan</p>
    <div className="flex flex-wrap gap-3">
      <button type="button" className="min-h-10 rounded-lg bg-teal-800 px-3 text-white disabled:opacity-50" onClick={()=>perform(true)} disabled={pending||!lesson}>Simpan draf Kenali 11 hingga 20</button>
      <button type="button" className="min-h-10 rounded-lg border border-teal-800 px-3 disabled:opacity-50" onClick={()=>perform(false)} disabled={pending}>Buka semula draf Kenali 11 hingga 20</button>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-10 rounded-lg border border-teal-800 px-3 font-semibold disabled:opacity-50" disabled={pending} onClick={()=>makeVoice(true)}>Uji satu klip Leda</button>
      <button type="button" className="min-h-10 rounded-lg bg-teal-800 px-3 text-white disabled:opacity-50" disabled={pending} onClick={()=>makeVoice(false)}>Jana dan simpan suara Leda</button>
    </div>
    <p role="status">{message || (pending?"Menyemak simpanan…":"")}</p>
  </section>;
}
