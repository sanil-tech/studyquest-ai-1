import {useState} from "react";
import {base44} from "@/api/base44Client";
export default function ReviewedNumberPublishPanel({versionId,title,reviewComplete}){
 const [pending,setPending]=useState(false),[error,setError]=useState(""),[done,setDone]=useState(false);
 async function publish(){
  if(!reviewComplete||pending||done)return;
  setPending(true);setError("");
  try{
   const actor=await base44.auth.me();
   if(!actor?.id||!(actor.role==="admin"||actor.app_role==="admin"))throw Error("Sesi pentadbir diperlukan.");
   await base44.entities.LessonVersion.update(versionId,{
     preview_status:"APPROVED",preview_checklist_completed:true,review_status:"approved",
     previewed_by:actor.id,previewed_at:new Date().toISOString(),
   });
   const {data}=await base44.functions.invoke("publishLessonVersion",{lesson_version_id:versionId});
   if(!data?.success)throw Error(data?.error||"Versi belum diterbitkan.");
   setDone(true);
  }catch(e){const d=e?.response?.data;setError([d?.error||e?.message,...(d?.missing??[])].filter(Boolean).join(" "));}
  finally{setPending(false);}
 }
 return <aside className="m-4 rounded-xl border border-amber-200 bg-amber-50 p-4" aria-label="Semakan penerbitan pentadbir">
   <p className="font-semibold">Pratonton draf {title}</p>
   <p className="text-sm">Semak gambar dan audio. Lengkapkan lima soalan teras serta lima bonus sebelum meluluskan versi ini.</p>
   {reviewComplete&&<button type="button" className="mt-2 rounded-lg bg-emerald-900 px-3 py-2 text-white" disabled={pending||done} onClick={publish}>Luluskan dan terbitkan versi ini</button>}
   {error&&<p role="alert">{error}</p>}
   {done&&<p role="status">Versi ini diterbitkan kepada murid.</p>}
 </aside>;
}
