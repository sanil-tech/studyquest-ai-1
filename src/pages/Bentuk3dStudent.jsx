import React,{useEffect,useState} from "react";
import {Link,useNavigate,useSearchParams} from "react-router-dom";
import {base44} from "@/api/base44Client";
import {getChildSessionToken} from "@/lib/childSessionToken";
import {missionMapPath} from "@/lib/missionMapNavigation.mjs";
import BentukReleaseJourney from "@/components/lesson/BentukReleaseJourney";

const reviewReward=Object.freeze({status:"preview",xp:0,coins:0});
const subject="6a3f275441dc4ee0d0d5abe9";
const idValid=id=>typeof id==="string"&&/^[a-z0-9_-]{1,80}$/i.test(id);

export default function Bentuk3dStudent(){
 const nav=useNavigate();const [params]=useSearchParams(),topic=params.get("topicId"),lesson=params.get("lessonId");
 const token=getChildSessionToken();
 const requestedSubject=params.get("subjectId");
 const mapSubject=idValid(requestedSubject)?requestedSubject:subject;
 const back=idValid(topic)?missionMapPath(mapSubject,topic):"/study/"+mapSubject;
 const [state,setState]=useState({status:"loading"});
 useEffect(()=>{
  let active=true;setState({status:"loading"});
  if(!token||!idValid(topic)||!idValid(lesson)){setState({status:"unavailable"});return;}
  void base44.functions.invoke("bentuk3dRelease",{mode:"lesson",topic_id:topic,lesson_id:lesson,child_session_token:token})
   .then(({data})=>{
    if(!active)return;
    const ok=data?.success===true&&idValid(data.lesson_version_id)&&data.media?.kind==="kenali-bentuk-3d"&&Array.isArray(data.questions)&&data.questions.length===10;
    setState(ok?{status:"ready",key:topic+":"+lesson,pack:data}:{status:"unavailable"});
   }).catch(()=>{if(active)setState({status:"unavailable"});});
  return ()=>{active=false;};
 },[topic,lesson,token]);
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
   <p role="status">{state.status==="loading"?"Memuatkan misi Bentuk 3D…":token?"Misi Bentuk 3D belum tersedia.":"Masuk semula melalui Portal Murid untuk memulakan misi."}</p>}
 </main>;
}
