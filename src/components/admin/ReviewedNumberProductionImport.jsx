import {useState} from "react";
import {Link} from "react-router-dom";
import {base44} from "@/api/base44Client";
import {useAuth} from "@/lib/AuthContext";
const path="/study/6a3f275441dc4ee0d0d5abe9/6a67751abb108f8219842e83";
export default function ReviewedNumberProductionImport(){
 const {user}=useAuth();
 const [source,setSource]=useState(""),[busy,setBusy]=useState(false),[rows,setRows]=useState([]),[error,setError]=useState("");
 if(user?.role!=="admin"&&user?.app_role!=="admin")return null;
 async function stage(e){
   e.preventDefault();if(busy)return;
   setBusy(true);setError("");
   try{
     const candidate=JSON.parse(source), keys=["write","combine","hundred","place","more","order","pattern","estimate","round"];
     const saved=[];
     for(const mission of keys){
       const result=await base44.functions.invoke("stageReviewedNumberProduction",{mission,candidate});
       const row=result.data?.drafts?.[0];
       if(!result.data?.success||row?.mission!==mission||!row.versionId)throw Error(result.data?.error??"Tiada pengesahan draf "+mission+".");
       saved.push(row);setRows([...saved]);
     }
     setSource("");
   }catch(err){setError(err?.response?.data?.error??err?.message??"Pemindahan gagal.");}
   finally{setBusy(false);}
 }
 return <details className="rounded-xl border border-emerald-200 bg-white p-4">
  <summary className="font-bold">Pindahkan sembilan draf Nombor hingga 100</summary>
  <p className="my-2 text-sm">Simpan pakej yang telah disemak sebagai draf produksi. Tiada audio dijana dan tiada nota diterbitkan dengan tindakan ini.</p>
  <form className="space-y-2" onSubmit={stage}>
   <label className="block">JSON senarai pautan calon<textarea required value={source} onChange={e=>setSource(e.target.value)} maxLength={410000} rows={4} className="mt-1 block w-full rounded-lg border p-2"/></label>
   <button type="submit" disabled={busy||!source.trim()} className="rounded-lg bg-emerald-900 px-3 py-2 font-semibold text-white disabled:opacity-60">{busy?"Menyimpan draf…":"Simpan sembilan draf produksi"}</button>
  </form>
  {error&&<p role="alert">{error}</p>}
  {rows.length>0&&<div role="status"><p>{rows.length} draf disimpan dan dibaca semula.</p><ul>{rows.map(row=><li key={row.versionId}><Link className="underline" to={path+"?"+new URLSearchParams({lessonId:row.lessonId,lesson_version_id:row.versionId,preview:"true"})}>{row.name} · {row.slots} klip · Pratonton</Link></li>)}</ul></div>}
 </details>;
}
