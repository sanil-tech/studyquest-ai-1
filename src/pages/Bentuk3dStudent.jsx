import React,{useEffect,useRef,useState} from "react";
import {Link,useNavigate,useSearchParams} from "react-router-dom";
import {base44} from "@/api/base44Client";
import {getChildSessionToken,setChildSessionToken} from "@/lib/childSessionToken";
import {useAuth} from "@/lib/AuthContext";
import {useViewMode} from "@/lib/ViewModeContext";
import {requestPortalChildSession} from "@/lib/portalChildSession.mjs";
import {missionMapPath} from "@/lib/missionMapNavigation.mjs";
import BentukReleaseJourney from "@/components/lesson/BentukReleaseJourney";

const reviewReward=Object.freeze({status:"preview",xp:0,coins:0});
const subject="6a3f275441dc4ee0d0d5abe9";
const idValid=id=>typeof id==="string"&&/^[a-z0-9_-]{1,80}$/i.test(id);

function BentukSessionGate({child,onRenew}){
 const [pin,setPin]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const live=useRef(false),sending=useRef(false);
 useEffect(()=>{live.current=true;return()=>{live.current=false;}},[]);
 async function submit(event){
  event.preventDefault();
  if(!child?.id||sending.current||!/^\d{4,6}$/.test(pin))return;
  sending.current=true;setBusy(true);setError("");setPin("");
  try{
   const fresh=await requestPortalChildSession((name,data)=>base44.functions.invoke(name,data),child,pin);
   if(live.current){setChildSessionToken(fresh);onRenew();}
  }catch(error){if(live.current)setError(error.message);}
  finally{sending.current=false;if(live.current)setBusy(false);}
 }
 return <section className="space-y-3 rounded-xl border bg-white p-4" aria-label="Sambung belajar">
  <h1 className="font-bold">Sahkan sesi murid untuk Bentuk 3D</h1>
  {child?<form onSubmit={submit} className="space-y-3">
   <label className="block">PIN Murid <input className="rounded-lg border p-2" type="password" inputMode="numeric" autoComplete="off"
    maxLength={6} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))}/></label>
   {error&&<p role="alert">{error}</p>}
   <button type="submit" className="min-h-11 rounded-xl bg-emerald-700 px-4 font-bold text-white disabled:opacity-50"
    disabled={busy||pin.length<4}>{busy?"Mengesahkan…":"Sahkan PIN Murid"}</button>
  </form>:<Link className="inline-flex min-h-11 items-center font-bold text-emerald-900" to="/child-login">Log masuk sebagai murid</Link>}
 </section>;
}

export default function Bentuk3dStudent(){
 const nav=useNavigate();const [params]=useSearchParams(),topic=params.get("topicId"),lesson=params.get("lessonId");
 const {user}=useAuth(),{isChildMode,selectedChildProfile}=useViewMode();
 const portalChild=user?.app_role==="parent"&&isChildMode&&selectedChildProfile?.id?selectedChildProfile:null;
 const [attempt,setAttempt]=useState(0);
 const renew=()=>setAttempt(x=>x+1);
 const token=getChildSessionToken();
 const requestedSubject=params.get("subjectId");
 const mapSubject=idValid(requestedSubject)?requestedSubject:subject;
 const back=idValid(topic)?missionMapPath(mapSubject,topic):"/study/"+mapSubject;
 const [state,setState]=useState({status:"loading"});
 useEffect(()=>{
  let active=true;setState({status:"loading"});
  if(!idValid(topic)||!idValid(lesson)){setState({status:"unavailable"});return;}
  if(!token){setState({status:"session"});return;}
  void base44.functions.invoke("bentuk3dRelease",{mode:"lesson",topic_id:topic,lesson_id:lesson,child_session_token:token})
   .then(({data})=>{
    if(!active)return;
    const ok=data?.success===true&&idValid(data.lesson_version_id)&&data.media?.kind==="kenali-bentuk-3d"&&Array.isArray(data.questions)&&data.questions.length===10;
    setState(ok?{status:"ready",key:topic+":"+lesson,pack:data}:{status:"unavailable"});
   }).catch(error=>{if(active){const status=error?.response?.status??error?.status;setState({status:status===401?"session":status===409?"preparing":"unavailable"});}});
  return ()=>{active=false;};
 },[topic,lesson,token,attempt]);
 const invoke=async(mode,body)=>{
  const {data}=await base44.functions.invoke("bentuk3dRelease",{mode,...body,topic_id:topic,lesson_id:lesson,
   lesson_version_id:state.pack.lesson_version_id,child_session_token:getChildSessionToken()});
  if(data?.success!==true||mode==="complete"&&data.completed!==true)throw Error("Kemajuan belum disahkan.");
  return mode==="check"?data:data.reward?{...data.reward,celebration:data.celebration}:null;
 };
 return <main className="mx-auto max-w-2xl space-y-3 px-4 py-3">
  <Link to={back} className="inline-flex min-h-11 items-center font-bold text-emerald-900">Kembali ke Pulau Bentuk</Link>
  {state.status==="ready"&&state.key===topic+":"+lesson&&state.pack.qa_read_only?
   <section aria-label="Semakan murid QA">
    <h1 className="font-bold">Bentuk 3D</h1>
    <p role="status">Rekod kemajuan ujian disahkan. Semakan ini tidak memberi ganjaran.</p>
   </section>:
   state.status==="ready"&&state.key===topic+":"+lesson?
   <>
   {state.pack.qa_preview&&<p role="status" className="rounded-xl bg-amber-50 p-3 text-center text-sm">
    Mod semakan Morry. Jawapan boleh dicuba, tetapi kemajuan, XP dan syiling tidak disimpan.
   </p>}
   <BentukReleaseJourney key={state.pack.lesson_version_id} media={state.pack.media} questions={state.pack.questions}
    onMap={()=>nav(back)}
    rewardActions={{onCheck:(index,choice)=>invoke("check",{index,choice}),onCoreComplete:answers=>state.pack.qa_preview?Promise.resolve(reviewReward):invoke("complete",{answers}),
     onBonusComplete:answers=>state.pack.qa_preview?Promise.resolve(reviewReward):invoke("bonus",{answers})}}/>
   </>:
   state.status==="session"?<BentukSessionGate key={portalChild?.id||"direct"} child={portalChild} onRenew={renew}/>:
   <div><p role="status">{state.status==="loading"?"Memuatkan misi Bentuk 3D…":state.status==="preparing"?"Rekod pembelajaran Bentuk 3D sedang disediakan.":"Misi Bentuk 3D belum dapat dibuka."}</p>
   {state.status!=="loading"&&<button type="button" className="min-h-11 font-bold text-emerald-900" onClick={renew}>Cuba lagi</button>}</div>}
 </main>;
}
