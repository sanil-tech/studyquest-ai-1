import SubtopicRewardNotice from "./SubtopicRewardNotice";
import React,{useCallback,useEffect,useMemo,useState} from "react";
import {PublishedAddSubJourney} from "@/pages/AdminAddSubPreview";
import {base44} from "@/api/base44Client";
import {getChildSessionToken} from "@/lib/childSessionToken";

export default function PublishedAddSubStudent({mission,lessonVersionId,nickname,onMap}){
  const [read,setRead]=useState(null),[error,setError]=useState(""),[tryAgain,setTryAgain]=useState(0);
  const call=useCallback(async (mode,args={})=>{
    const child_session_token=getChildSessionToken();
    if(!child_session_token)throw Error("Buka semula Mod Murid dengan PIN murid.");
    try {
      const {data}=await base44.functions.invoke("completeReviewedAddSubPractice",{mode,lesson_version_id:lessonVersionId,child_session_token,...args});
      if(!data?.success)throw Error(data?.error||"Kemajuan belum disahkan.");
      return data;
    }catch(e){throw Error(e.response?.data?.error||e.message||"Cuba lagi.");}
  },[lessonVersionId]);
  useEffect(()=>{
    let active=true;
    call("read").then(data=>{if(active){setRead(data);setError("");}}).catch(e=>{if(active)setError(e.message);});
    return ()=>{active=false;};
  },[call,tryAgain]);
  const student=useMemo(()=>read?{mission,lessonVersionId,nickname,onMap,checkpoint:read.checkpoint,
    completed:read.completed,bonusClaimed:read.bonusClaimed,
    renderReward:reward=><SubtopicRewardNotice audioEnabled={false} reward={reward}/>,
    saveCheckpoint:state=>call("checkpoint",{state}),
    finish:(bonus,answers)=>call(bonus?"bonus":"complete",{answers})}:null,[mission,lessonVersionId,nickname,onMap,read,call]);
  if(student)return <PublishedAddSubJourney student={student}/>;
  return <section className="mx-auto mt-5 max-w-xl rounded-2xl border border-[#D9E7D9] bg-white p-5">
    {error?<><p role="alert" className="font-bold">{error}</p><button type="button" onClick={()=>{setError("");setTryAgain(v=>v+1);}} className="mr-3 mt-3 min-h-11 rounded-xl bg-emerald-900 px-4 font-bold text-white">Cuba lagi</button></>:<p role="status">Memuatkan pengembaraan…</p>}
    <button type="button" onClick={onMap} className="mt-3 min-h-11 rounded-xl border px-4 font-bold">Kembali ke peta</button>
  </section>;
}
