import React,{useState} from "react";
import {base44} from "@/api/base44Client";
import {getPublishedKenaliSifarJourney} from "@/lib/kenaliSifarPublishedJourney";
const TEST_TOPIC="6b151e90e37d81c8912552ee";
const TEST_LESSON="6b151e9049bd8e176fb53bb2";
const address=new URL(location.href);
const guarded=address.searchParams.get("base44_data_env")==="dev"
 && address.searchParams.get("functions_version")==="branch:6b1a4a2f27fe31091bd57d77"
 && /^preview(?:-sandbox)?--6a3f271e41dc4ee0d0d5abdf--b-[a-z0-9]+\.base44\.app$/.test(address.hostname);
const must=(cond,message)=>{if(!cond)throw new Error(message);};
export default function SubtopicRewardQa(){
 const [pin,P]=useState(""),[busy,B]=useState(false),[result,R]=useState(""),[report,L]=useState([]);
 const log=(tag,value)=>L(items=>[...items,tag+": "+JSON.stringify(value)]);
 async function run(){
  if(!guarded||busy||pin.length!==4)return;
  B(true);R("Menjalankan ujian…");L([]);
  try {
   const T=base44.entities;
   const topic=await T.Topic.get(TEST_TOPIC);
   must(topic?.id===TEST_TOPIC,"Persekitaran Test Data tidak dapat disahkan.");
   const lesson=await T.Lesson.get(TEST_LESSON);
   log("Sumber pelajaran",[lesson?.content_status,lesson?.topic_name,Boolean(lesson?.published_version_id)]);
   must(lesson?.topic_id===TEST_TOPIC&&lesson.content_status==="published"&&lesson.published_version_id,"Kenali Sifar Test Data tiada versi diterbitkan.");
   const version=lesson.published_version_id;
   const blocks=await T.LessonBlock.filter({lesson_version_id:version,status:"published"});
   const journey=getPublishedKenaliSifarJourney({lesson_version_id:version,blocks});
   must(journey?.coreQuestions?.length===5,"Bank teras Test Data tidak sepadan.");
   const login=async()=>{
    const {data}=await base44.functions.invoke("childLogin",{username:"muridqat1_3903",pin});
    must(data?.success&&data.user?.nickname==="Murid QA T1"&&data.session_token,"Profil QA tidak disahkan.");
    return data;
   };
   let c=await login(), token=c.session_token, id=c.user.id;
   const dash=async()=> (await base44.functions.invoke("fetchChildDashboard",{student_id:id,child_session_token:token})).data;
   const invoke=(mode,answers)=>base44.functions.invoke("completeKenaliSifarPractice",{lesson_version_id:version,child_session_token:token,mode,...(answers?{answers}:{})});
   const before=await dash();
   const progress=await invoke("read");
   log("Sebelum",[before.wallet?.balance,before.progress?.total_xp,progress.data?.completed]);
   must(before.success&&progress.data?.success&&progress.data.completed===false,"Pelajaran telah disiapkan atau rekod ujian tidak tersedia.");
   const sys=journey.coreQuestions.map(x=>x.correct);
   const result=(await invoke("complete",sys)).data;
   log("Tamat teras",result.reward);
   must(result.completed&&result.reward?.status==="awarded"&&result.reward.xp===15&&result.reward.coins===5,"Ganjaran pertama tidak sepadan.");
   const repeat=(await invoke("complete",sys)).data;
   log("Buka semula dan ulang",repeat.reward);
   must(repeat.completed&&repeat.reward?.status==="already_completed"&&repeat.reward.xp===0&&repeat.reward.coins===0,"Ganjaran pendua tidak disekat.");
   c=await login();must(c.user.id===id,"Identiti murid bertukar.");token=c.session_token;
   const after=await dash(), saved=(await invoke("read")).data;
   const p=await T.LessonProgress.filter({student_id:id,lesson_id:lesson.id});
   const tx=p.length===1?await T.CoinTransaction.filter({student_id:id,reference_id:"subtopic-core:"+p[0].id}):[];
   log("Selepas log masuk semula",[after.wallet?.balance,after.progress?.total_xp,saved.completed,tx.length]);
   must(saved.completed&&after.wallet?.balance===before.wallet?.balance+5&&after.progress?.total_xp===before.progress?.total_xp+15&&tx.length===1&&tx[0].amount===5,"Baki atau transaksi tidak sepadan.");
   R("LULUS: Kenali Sifar beri 15 XP dan 5 syiling sekali sahaja.");
  } catch (e) { R("BELUM LULUS: "+(e?.response?.data?.error||e?.message||"Ujian gagal")); }
  finally {P("");B(false);}
 }
 return <main className="mx-auto max-w-3xl p-8"><h1>QA Tamat Subtopik</h1><p>{guarded?"Test Data sah. Profil QA sahaja.":"Disekat: hanya cabang dan Test Data yang sah."}</p>
 {guarded&&<><label htmlFor="test-pin">PIN profil QA</label><input id="test-pin" type="password" autoComplete="off" value={pin} onChange={e=>P(e.target.value)} className="border p-2"/><button type="button" disabled={busy||pin.length!==4} onClick={run} className="border p-2">Uji tamat Kenali Sifar</button></>}
 <p role="status">{result}</p>{report.map(line=><p key={line}>{line}</p>)}</main>;
}
