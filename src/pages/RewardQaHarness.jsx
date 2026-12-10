import React,{useState} from "react";
import {base44} from "@/api/base44Client";
const safeHosts = new Set(["preview--6a3f271e41dc4ee0d0d5abdf--b-e35b8d1.base44.app", "preview-sandbox--6a3f271e41dc4ee0d0d5abdf--b-e35b8d1.base44.app"]);
const isolatedTopic = "6b151e90e37d81c8912552ee";
const name = "QA Ganjaran Syiling XP V2 (Ujian Sahaja)";
const username = "muridqat1_3903";
const checked = (value, message) => {if(!value) throw new Error(message);};
export default function RewardQaHarness(){
 const [pin,setPin]=useState("");
 const [report,setReport]=useState([]);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 const safe=safeHosts.has(location.hostname) && new URLSearchParams(location.search).get("base44_data_env")==="dev";
 const log=(label,value)=>setReport(old=>[...old,label+" "+JSON.stringify(value)]);
 async function run(){
  if(!safe||busy||!/^\d{4}$/.test(pin))return;
  setBusy(true);setStatus("Menjalankan ujian…");setReport([]);
  try{
   const T=base44.entities;
   const topic=await T.Topic.get(isolatedTopic);
   checked(topic?.id===isolatedTopic,"Data ujian tidak dapat disahkan. Tiada perubahan.");
   const login=async()=>{
    const {data}=await base44.functions.invoke("childLogin",{username,pin});
    checked(data?.success && data.user?.nickname==="Murid QA T1" && data.session_token,"Log masuk QA tidak disahkan.");
    return data;
   };
   const firstLogin=await login();
   const pupil=firstLogin.user.id;
   let token=firstLogin.session_token;
   const counts=async()=>{
    const [wallets,progress]=await Promise.all([T.Wallet.filter({student_id:pupil}),T.Progress.filter({student_id:pupil})]);
    return [wallets[0]?.balance??0,progress[0]?.total_xp??0];
   };
   const baseline=await counts();
   log("Sebelum (syiling, XP)",baseline);
   const prior=await T.Assessment.filter({title:name});
   checked(prior.length===0,"Set ini sudah pernah dijalankan. Semak rekod QA dahulu.");
   const assessment=await T.Assessment.create({title:name,assessment_type:"practice",status:"published",topic_id:isolatedTopic,passing_score:50,reward_coins:10,reward_xp:50});
   const rows=await Promise.all([["1 + 1 = ?","2","3"],["2 + 2 = ?","4","5"]].map(([question,correct_answer,wrong],i)=>T.QuestionBank.create({
    question_id:"qa-reward-"+assessment.id+"-"+i,assessment_id:assessment.id,question,correct_answer,difficulty:"easy",question_type:"mcq",status:"published",options_json:JSON.stringify([correct_answer,wrong]),
   })));
   const persisted=await T.QuestionBank.filter({assessment_id:assessment.id});
   log("Soalan yang dipautkan",persisted.length);
   checked(persisted.length===2,"Dua soalan tidak dipautkan ke kuiz di Test Data.");
   const inputs=rows.map((row,i)=>({question_id:row.id,selected_option_id:["2","4"][i]}));
   const submit=async(answers)=>{
    const {data}=await base44.functions.invoke("submitAssessment",{student_id:pupil,child_session_token:token,assessment_id:assessment.id,answers,duration_seconds:35});
    return {success:data?.success,score:data?.score,correct:data?.correct_count,total:data?.total_questions,coins:data?.coins_earned,xp:data?.xp_earned,duplicate:data?.is_duplicate===true,settled:data?.reward_settled,attempt:data?.attempt_id};
   };
   const one=await submit(inputs);
   log("Kuiz pertama",one);
   checked(one.success && one.score===100 && one.coins===10 && one.xp===50 && one.settled===true,"Ganjaran pertama tidak sepadan.");
   const repeat=await submit([...inputs].reverse());
   log("Jawapan sama dihantar semula",repeat);
   checked(repeat.success && repeat.duplicate && repeat.attempt===one.attempt && repeat.coins===0 && repeat.xp===0,"Perkhidmatan pratonton tidak menolak penghantaran pendua seperti dijangka.");
   const retake=await submit([inputs[0],{...inputs[1],selected_option_id:"5"}]);
   log("Percubaan baharu",retake);
   checked(retake.success && retake.score===50 && retake.coins===0 && retake.xp===5,"Ganjaran percubaan baharu tidak sepadan.");
   token=(await login()).session_token;
   const {data:dash}=await base44.functions.invoke("fetchChildDashboard",{student_id:pupil,child_session_token:token});
   const final=await counts();
   const ledger=await T.CoinTransaction.filter({student_id:pupil,reference_id:one.attempt});
   const attempts=await T.QuizAttempt.filter({student_id:pupil,assessment_id:assessment.id});
   log("Selepas log masuk semula (syiling, XP)",[dash?.wallet?.balance,dash?.progress?.total_xp]);
   log("Rekod (syiling, XP, transaksi 10 syiling, percubaan)",[...final,ledger.filter(row=>row.amount===10).length,attempts.length]);
   checked(final[0]===baseline[0]+10 && final[1]===baseline[1]+55 && dash?.wallet?.balance===final[0] && dash?.progress?.total_xp===final[1] && ledger.length===1 && ledger[0].amount===10 && attempts.length===2,"Baki, sejarah atau baca semula belum sepadan.");
   setStatus("LULUS: ganjaran profil QA kekal selepas log masuk semula.");
  }catch(error){setStatus("BELUM LULUS: "+(error?.message||"Permintaan ujian gagal."));}
  finally{setPin("");setBusy(false);}
 }
 return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-bold">Ujian Ganjaran QA</h1>
 <p>{safe?"Test Data aktif. Profil Murid QA T1 sahaja.":"Dihentikan: halaman ini hanya untuk Test Data di cabang QA."}</p>
 {safe&&<><label htmlFor="qa-pin">PIN Murid QA</label><input id="qa-pin" className="border mx-2 p-2" autoComplete="off" type="password" value={pin} onChange={e=>setPin(e.target.value)} />
 <button type="button" className="border rounded p-2" disabled={busy||pin.length!==4} onClick={run}>Jalankan ujian syiling dan XP</button></>}
 <p role="status">{status}</p>{report.map(item=><p key={item}>{item}</p>)}</main>;
}
