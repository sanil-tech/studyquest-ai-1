import React,{useState} from "react";
import {base44} from "@/api/base44Client";
import {getPublishedKenaliSifarJourney} from "@/lib/kenaliSifarPublishedJourney";
const topicId="6b151e90e37d81c8912552ee", lessonId="6b151e9049bd8e176fb53bb2";
const u=new URL(location.href);
const safe=u.searchParams.get("base44_data_env")==="dev"&&u.searchParams.get("functions_version")==="branch:6b1a4a2f27fe31091bd57d77"&&/^preview(?:-sandbox)?--6a3f271e41dc4ee0d0d5abdf--b-[a-z0-9]+\.base44\.app$/.test(u.hostname);
const check=(x,m)=>{if(!x)throw Error(m);};
export default function ZeroResumeQa(){
 const [pin,P]=useState(""),[busy,B]=useState(false),[note,N]=useState(""),[lines,L]=useState([]);
 const log=(label,x)=>L(p=>[...p,label+": "+JSON.stringify(x)]);
 async function run(action){
  if(!safe||busy||pin.length!==4)return;
  B(true);N("Menjalankan QA…");L([]);
  try{
   const T=base44.entities;
   const topic=await T.Topic.get(topicId);
   check(topic?.id===topicId,"Data ujian tidak disahkan.");
   const lesson=await T.Lesson.get(lessonId);
   check(lesson?.topic_id===topicId&&lesson.content_status==="published"&&lesson.published_version_id,"Pelajaran Kenali Sifar QA tidak disahkan.");
   const version=lesson.published_version_id;
   const blocks=await T.LessonBlock.filter({lesson_version_id:version,status:"published"});
   const journey=getPublishedKenaliSifarJourney({lesson_version_id:version,blocks});
   check(journey?.coreQuestions?.length===5&&journey?.optionalQuestions?.length===5,"Bank soalan tidak lengkap.");
   const login=async()=>{const {data}=await base44.functions.invoke("childLogin",{username:"muridqat1_3903",pin});
    check(data?.success&&data.user?.nickname==="Murid QA T1"&&data.session_token,"Profil QA tidak disahkan.");return data;};
   let c=await login(),token=c.session_token,id=c.user.id;
   const call=async(mode,rest={})=>(await base44.functions.invoke("completeKenaliSifarPractice",{mode,lesson_version_id:version,child_session_token:token,...rest})).data;
   const verify=async()=>{
    const [r,p,w,x]=await Promise.all([call("read"),T.LessonProgress.filter({student_id:id,lesson_id:lessonId}),T.Wallet.filter({student_id:id}),T.Progress.filter({student_id:id})]);
    const tx=p[0]?.id?await T.CoinTransaction.filter({student_id:id,reference_id:"subtopic-bonus:"+p[0].id}):[];
    return {r,coins:w[0]?.balance??0,xp:x[0]?.total_xp??0,bonusTx:tx.length,bonusAmount:tx[0]?.amount??0};
   };
   const start=await verify();
   log("Sebelum",[start.coins,start.xp,start.r.completed,start.bonusTx]);
   if(action==="read"){
    log("Selepas log masuk",[start.coins,start.xp,start.r.completed,start.bonusTx,start.bonusAmount]);
    N("Bacaan profil QA selesai.");return;
   }
   check(start.r.completed&&!start.r.bonus_state,"Ganjaran teras belum selesai atau bonus sudah diuji.");
   const mk=(qs)=>qs.map(q=>({first:q.correct,solved:q.correct}));
   const core=mk(journey.coreQuestions),bonus=mk(journey.optionalQuestions);
   const points=[
    {stage:1,round:"core",core:[],bonus:[]},
    {stage:2,round:"core",core:[],bonus:[]},
    {stage:3,round:"core",core:[],bonus:[]},
    {stage:4,round:"core",core:core.slice(0,2),bonus:[]},
    {stage:4,round:"practice",core,bonus:bonus.slice(0,2)},
   ];
   for(const checkpoint of points){
    const x=await call("checkpoint",{checkpoint});check(x.success,"Titik sambung tidak dapat disimpan."); 
   }
   c=await login();check(c.user.id===id,"Profil berubah.");token=c.session_token;
   const reopened=await call("read");
   const last=reopened.checkpoint;
   log("Titik sambung selepas masuk semula",[last?.stage,last?.round,(last?.bonus?.length??0)+1]);
   check(last?.stage===4&&last?.round==="practice"&&last.bonus.length===2,"Sambungan sepatutnya pada bonus soalan ketiga.");
   if(action==="checkpoint"){
     N("LULUS: sedia sambung pada bonus soalan 3. Belum ada kredit bonus.");return;
   }
   const first=await call("bonus",{answers:bonus.map(v=>v.solved)});
   const again=await call("bonus",{answers:bonus.map(v=>v.solved)});
   log("Ganjaran dan ulangan",[first.reward,again.reward]);
   check(first.reward?.status==="awarded"&&first.reward.coins===5&&first.reward.xp===0&&again.reward?.status==="already_claimed"&&again.reward.coins===0,"Kredit bonus atau penolakan ulangan tidak betul.");
   c=await login();check(c.user.id===id,"Profil berubah.");token=c.session_token;
   const end=await verify();
   log("Selepas log masuk semula",[end.coins,end.xp,end.r.completed,end.bonusTx,end.bonusAmount]);
   check(end.coins===start.coins+5&&end.xp===start.xp&&end.r.completed&&end.bonusTx===1&&end.bonusAmount===5,"Baki, XP atau lejar tidak sepadan.");
   N("LULUS: satu kredit bonus; baki dan lejar kekal selepas masuk semula.");
  }catch(e){N("BELUM LULUS: "+(e?.response?.data?.error||e.message));}
  finally{B(false);P("");}
 }
 return <main className="p-8"><h1>QA Sambung dan Bonus</h1><p>{safe?"Test Data sah. Profil QA sahaja.":"Disekat di luar cabang Test Data."}</p>
 {safe&&<><label htmlFor="pin-qa">PIN profil QA</label><input id="pin-qa" type="password" value={pin} onChange={e=>P(e.target.value)} autoComplete="off" className="border p-2"/>
 <button type="button" disabled={busy||pin.length!==4} onClick={()=>run("checkpoint")} className="border p-2">Simpan titik sambung QA</button>
 <button type="button" disabled={busy||pin.length!==4} onClick={()=>run("read")} className="border p-2">Semak baki QA sahaja</button>
 <button type="button" disabled={busy||pin.length!==4} onClick={()=>run("full")} className="border p-2">Uji sambung dan bonus secara pelayan</button></>}
 <p role="status">{note}</p>{lines.map(l=><p key={l}>{l}</p>)}</main>;
}
