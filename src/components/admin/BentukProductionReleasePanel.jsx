import React,{useState,useRef,lazy,Suspense} from "react";
import {base44} from "@/api/base44Client";
import {Button} from "@/components/ui/button";

const Preview=lazy(()=>import("@/components/lesson/BentukReleaseJourney"));
const pin=Object.freeze({topic_id:"6b247a609910db88c1859e9b",lesson_id:"6b247a60983709287385f368",lesson_version_id:"6b247a6018fdf02ccf112ddf",
 confirm_environment:"production",source:"8f79f66b3f16aa4b9f3083f71d5b621e32f892e8",
 package_hash:"2b3e0ce1c2a318638ed544047f532ada824a95bfc7c61a6699573c84a1c9f404"});
async function invoke(mode,params={}){
 const {data}=await base44.functions.invoke("bentuk3dRelease",{...pin,...params,mode});
 if(data?.success!==true)throw Error(data?.error||"Semakan Bentuk 3D gagal.");
 return data;
}
const noRewards=Object.freeze({status:"preview",xp:0,coins:0});
export default function BentukProductionReleasePanel(){
 const [status,setStatus]=useState(null),[draft,setDraft]=useState(null),[ran,setRan]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[operator,setOperator]=useState(false);
 const running=useRef(false);
 const run=async work=>{
  if(running.current)return;
  running.current=true;setBusy(true);setError("");
  try{await work();}
  catch(e){setError(e?.response?.data?.error||e.message||"Semakan gagal.");}
  finally{running.current=false;setBusy(false);}
 };
 const inspect=async()=>setStatus(await invoke("inspect-production-cohort"));
 const prepare=async()=>{
  if(!operator)return;
  try{setStatus(await invoke("prepare-production-cohort",{confirm_single_operator:true}));}
  catch(e){await inspect().catch(()=>setStatus(null));throw e;}
 };
 const preview=async()=>{setRan(false);setDraft(await invoke("preview-production-draft"));};
 const publish=async()=>{
  const verified=await invoke("inspect-production-cohort");
  setStatus(verified);
  if(!ran||!draft||verified.stage!=="draft"||!verified.eligible||verified.ready!==verified.eligible)
   throw Error("Selesaikan pratonton dan penyediaan semua murid dahulu.");
  const approval=await base44.functions.invoke("approveLessonPreview",{
   lesson_version_id:pin.lesson_version_id,preview_status:"APPROVED",preview_checklist_completed:true,
  });
  if(approval.data?.success!==true)throw Error("Kelulusan pratonton belum disimpan.");
  const published=await base44.functions.invoke("publishLessonVersion",{
   lesson_version_id:pin.lesson_version_id,confirm_environment:"production",
  });
  if(published.data?.success!==true||published.data.lesson_version_id!==pin.lesson_version_id)
   throw Error("Versi belum disahkan terbit.");
  await inspect();setDraft(null);setRan(false);
 };
 return <details className="border-b border-emerald-100 bg-white px-5 py-3 text-sm">
  <summary className="cursor-pointer font-semibold">Bentuk 3D · Urus penerbitan dan rekod murid</summary>
  <div className="mt-3 flex flex-wrap items-center gap-2">
   <Button variant="outline" disabled={busy} onClick={()=>run(inspect)}>Semak kesediaan</Button>
   {status?.missing>0&&status.needs_review===0&&<><label className="flex items-center gap-2"><input type="checkbox" checked={operator} onChange={e=>setOperator(e.target.checked)}/> Saya satu-satunya operator penyediaan</label>
   <Button variant="outline" disabled={busy||!operator} onClick={()=>run(prepare)}>Sediakan rekod awal</Button></>}
   {status?.stage==="draft"&&<Button variant="outline" disabled={busy} onClick={()=>run(preview)}>Buka pratonton draf</Button>}
   {status?.stage==="draft"&&status.eligible>0&&status.ready===status.eligible&&ran&&
    <Button disabled={busy} onClick={()=>run(publish)}>Sahkan dan terbitkan Bentuk 3D</Button>}
  </div>
  {status&&<p role="status" className="my-2">{status.stage==="draft"?"Draf belum live.":"Versi diterbitkan."} {status.ready}/{status.eligible} rekod sedia.
   {status.needs_review>0?" Semak rekod belum pasti sebelum menyambung.":""}</p>}
  {error&&<p role="alert" className="my-2 text-red-800">{error}</p>}
  {draft&&<div className="mt-4 rounded-2xl border border-emerald-200 p-3">
   <p className="mb-4 text-center font-semibold">Pratonton rasmi versi Production. Tiada rekod atau ganjaran murid diubah.</p>
   <Suspense fallback={<p>Memuatkan misi…</p>}><Preview media={draft.media} questions={draft.questions} rewardActions={{
    onCheck:(index,choice)=>invoke("preview-production-answer",{index,choice}),
    onCoreComplete:async()=>noRewards,onBonusComplete:async()=>{setRan(true);return noRewards;},
   }}/></Suspense>
  </div>}
 </details>;
}
