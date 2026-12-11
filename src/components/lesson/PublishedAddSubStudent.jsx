import SubtopicRewardNotice from "./SubtopicRewardNotice";
import React,{useCallback,useEffect,useMemo,useRef,useState} from "react";
import {PublishedAddSubJourney} from "@/pages/AdminAddSubPreview";
import {base44} from "@/api/base44Client";
import {Link} from "react-router-dom";
import {useAuth} from "@/lib/AuthContext";
import {useViewMode} from "@/lib/ViewModeContext";
import {requestPortalChildSession} from "@/lib/portalChildSession.mjs";
import {getChildSessionToken,setChildSessionToken} from "@/lib/childSessionToken";

export default function PublishedAddSubStudent({mission,lessonVersionId,nickname,onMap,mode="normal",onReview,onBonus,onNext}){
  const {user}=useAuth();
  const {isChildMode,selectedChildProfile}=useViewMode();
  const child=isChildMode&&user?.app_role==="parent"&&selectedChildProfile?.id?selectedChildProfile:null;
  const [read,setRead]=useState(null),[error,setError]=useState(null),[tryAgain,setTryAgain]=useState(0);
  const identity=useRef("");
  useEffect(()=>{
    identity.current=child&&user?.id?user.id+":"+child.id:"";
    return ()=>{identity.current="";};
  },[child?.id,user?.id]);
  const renew=async pin=>{
    const current=identity.current;
    if(!current||!child)throw Error("Sesi ibu bapa tidak dapat disahkan.");
    const token=await requestPortalChildSession((name,payload)=>base44.functions.invoke(name,payload),child,pin);
    if(identity.current!==current)return;
    setChildSessionToken(token);
    setError(null);setTryAgain(n=>n+1);
  };
  const call=useCallback(async (mode,args={})=>{
    const child_session_token=getChildSessionToken();
    if(!child_session_token)throw sessionRequired();
    try {
      const {data}=await base44.functions.invoke("completeReviewedAddSubPractice",{mode,lesson_version_id:lessonVersionId,child_session_token,...args});
      if(!data?.success)throw Error(data?.error||"Kemajuan belum disahkan.");
      return data;
    }catch(e){
      if((e.response?.status??e.status)===401)throw sessionRequired();
      throw Error(e.response?.data?.error||e.message||"Cuba lagi.");
    }
  },[lessonVersionId]);
  useEffect(()=>{
    let active=true;
    call("read").then(data=>{if(active){setRead(data);setError(null);}}).catch(e=>{if(active)setError(e);});
    return ()=>{active=false;};
  },[call,tryAgain]);
  const student=useMemo(()=>{
    if(!read)return null;
    const review=mode==="review"&&read.completed===true;
    const startBonus=mode==="bonus"&&read.completed===true&&!read.bonusClaimed;
    const checkpoint=review?null:startBonus&&!read.checkpoint?.bonus
      ?{stage:4,furthest:4,index:0,flipped:false,bonus:true,answers:[]}:read.checkpoint;
    return {mission,lessonVersionId,studentId:child?.id||user?.id,nickname:child?.name||nickname,onMap,onReview,onNext,
      onBonus:read.completed&&!read.bonusClaimed?onBonus:undefined,review,checkpoint,
      completed:read.completed,bonusClaimed:read.bonusClaimed,
      renderReward:review?undefined:(reward,sound)=><SubtopicRewardNotice audioEnabled={sound} pace="adventure" reward={reward}/>,
      saveCheckpoint:review?undefined:state=>call("checkpoint",{state}),
      finish:review?undefined:(bonus,answers)=>call(bonus?"bonus":"complete",{answers})};
  },[mission,lessonVersionId,nickname,child?.name,child?.id,user?.id,onMap,onReview,onBonus,onNext,mode,read,call]);
  if(student)return <PublishedAddSubJourney student={student}/>;
  return <section className="mx-auto mt-5 max-w-xl rounded-2xl border border-[#D9E7D9] bg-white p-5">
    {error?.code==="CHILD_SESSION_REQUIRED"?
      <><h2 className="text-lg font-bold">{child?.name?"Sambung belajar, "+child.name:"Sesi murid perlu disahkan"}</h2>
      <p className="mt-2 text-sm">Masukkan PIN Murid untuk menyambung nota ini. Kemajuan yang sudah disimpan tidak berubah.</p>
      {child?<RenewChildPin key={child.id} onSubmit={renew}/>:<Link to="/child-login" className={primary}>Log masuk sebagai murid</Link>}</>
      :error?<><p role="alert" className="font-bold">{error.message}</p><button type="button" onClick={()=>{setError(null);setTryAgain(v=>v+1);}} className={primary}>Cuba lagi</button></>
      :<p role="status">Memuatkan pengembaraan…</p>}
    <button type="button" onClick={onMap} className="mt-3 min-h-11 rounded-xl border px-4 font-bold">Kembali ke peta</button>
  </section>;
}

const primary="mr-3 mt-3 inline-flex min-h-11 items-center rounded-xl bg-emerald-900 px-4 font-bold text-white disabled:opacity-50";

function sessionRequired(){
  return Object.assign(Error("Sesi murid perlu disahkan semula."),{code:"CHILD_SESSION_REQUIRED"});
}

function RenewChildPin({onSubmit}){
  const [pin,setPin]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const pending=useRef(false);
  async function submit(event){
    event.preventDefault();
    if(pending.current||!/^\d{4,6}$/.test(pin))return;
    pending.current=true;
    setBusy(true);setMessage("");
    const candidate=pin;
    setPin("");
    try{await onSubmit(candidate);}
    catch(error){setMessage(error.message||"PIN belum dapat disahkan.");}
    finally{pending.current=false;setBusy(false);}
  }
  return <form className="mt-4" onSubmit={submit}>
    <label className="block"><span className="block text-sm font-bold">PIN Murid</span>
      <input type="password" inputMode="numeric" autoComplete="off" maxLength={6} required
        value={pin} disabled={busy} onChange={e=>{setPin(e.target.value.replace(/\D/g,"").slice(0,6));setMessage("");}}
        aria-invalid={!!message} placeholder="4 hingga 6 digit"
        className="mt-1 min-h-11 w-full max-w-xs rounded-xl border border-[#ABC7B4] px-3"/></label>
    {message&&<p role="alert" className="mt-2 text-sm font-bold text-rose-800">{message}</p>}
    <button type="submit" disabled={busy||pin.length<4} className={primary}>{busy?"Mengesahkan PIN…":"Sambung belajar"}</button>
  </form>;
}
