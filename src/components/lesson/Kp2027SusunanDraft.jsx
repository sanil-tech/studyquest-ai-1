import React,{useState} from "react";
import {Link} from "react-router-dom";
import SukuTrail from "./SukuTrail";
import MissionStoryFrame from "./MissionStoryFrame";
import NumberBoardTrack from "./NumberBoardTrack";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import {mission,explore,trial,review,SCOPE} from "@/data/kp2027SusunanDraft.mjs";

const storyArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/b413876d5be2fdff233a278f1d168695_pembukaan-susunan-nombor-29-31.webp";
const go="min-h-12 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const tile="min-h-12 min-w-12 rounded-xl border-2 border-emerald-700 bg-white px-3 text-xl font-bold text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const panel="space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5";
const words=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
function Choices({q,next,trial=false}){
 const [picked,P]=useState([]),[retry,R]=useState(false);
 const done=picked.length===q.answer.length;
 const cells=q.kind==="sort"?q.answer.map((_,i)=>picked[i]??null):q.values.map(n=>n??(done?picked[0]:null));
 function pick(n){
  if(n!==q.answer[picked.length]){R(true);return;}
  R(false);P([...picked,n]);
 }
 return <div className={panel}>
  <p className="text-lg font-bold">{q.title}</p>
  <NumberBoardTrack values={cells} caption={q.kind==="sort"?"Letak kad mengikut urutan.":"Cari nombor yang hilang."}/>
  <div role="group" aria-label="Pilihan nombor" className="flex flex-wrap justify-center gap-3">{q.choices.filter(n=>!picked.includes(n)).map(n=><button type="button" className={tile} key={n} disabled={done} onClick={()=>pick(n)}>{n}</button>)}</div>
  {retry&&<p className="rounded-lg bg-amber-50 p-3" role="status">Cuba lagi. {q.hint}</p>}
  {done&&<><p className="rounded-lg bg-emerald-50 p-3" role="status">{trial?"Wah, betul! Kamu undur satu langkah.":"Betul! Lihat susunan yang sudah lengkap."}</p><div className="text-center"><button className={go} onClick={next}>Seterusnya</button></div></>}
 </div>;
}
export default function Kp2027SusunanDraft(){
 const [stage,S]=useState(0),[slide,I]=useState(0),[shown,V]=useState(1),[revealed,R]=useState(false),[question,Q]=useState(0);
 const example=explore[slide], next=()=>S(stage+1);
 return <main className="sq-lesson-frame mx-auto w-full max-w-2xl space-y-4 rounded-2xl border border-teal-200 bg-emerald-50 p-3 text-teal-950 sm:p-6">
  <header className="space-y-1 rounded-xl bg-teal-950 p-4 text-white"><p>Draf KP2027 · SP {SCOPE.sp}</p><h1 className="text-2xl font-bold">Susunan Nombor</h1><p>{words[stage]}</p></header>
  <SukuTrail stage={[0,0,1,2,3,4,4][stage]} furthest={[0,0,1,2,3,4,4][stage]} complete={stage===6}/>
  {stage===0&&<div className={panel}><img src={suku} alt="Suku Penyu" className="mx-auto h-24 w-24 rounded-full object-cover"/><p>{mission.greeting}</p><div className="text-center"><button className={go} onClick={next}>Ke Misi</button></div></div>}
  {stage===1&&<div className={panel}><MissionStoryFrame src={storyArt} width={1200} height={800} alt="Papan 29 di kiri, 31 di kanan, dan Suku memegang papan kosong."/><p>{mission.story}</p><p className="font-bold">{mission.challenge}</p><div className="text-center"><button className={go} onClick={next}>Ke Teroka</button></div></div>}
  {stage===2&&<div className={panel}><h2 className="text-lg font-bold">{example.title}</h2><p>{example.spoken}</p>
   <NumberBoardTrack values={example.values.map((n,i)=>i<shown?n:null)} active={shown-1} caption={slide===1||slide===4?"Arah menurun":"Arah menaik"}/>
   <div className="text-center"><button className={go} onClick={()=>{if(shown<3){V(shown+1);return;}if(slide<explore.length-1){I(slide+1);V(1);return;}next();}}>{shown<3?"Lihat papan berikutnya":"Langkah seterusnya"}</button></div></div>}
  {stage===3&&<Choices q={trial} next={next} trial/>}
  {stage===4&&<div className={panel}><p className="font-bold">Untuk susunan menurun, mula dengan nombor kecil atau besar?</p>{revealed&&<><p>Mula dengan nombor paling besar. Selepas itu, pilih nombor yang lebih kecil.</p><NumberBoardTrack values={[39,36,32]} caption="Besar → kecil"/></>}
   <div className="text-center"><button className={go} onClick={revealed?next:()=>R(true)}>{revealed?"Ke Pengukuhan":"Lihat jawapan"}</button></div></div>}
  {stage===5&&<><p className="font-bold">Soalan {question+1} daripada {review.length}</p><Choices key={question} q={review[question]} next={()=>question===review.length-1?next():Q(question+1)}/></>}
  {stage===6&&<div className={panel}><h2 className="text-xl font-bold">Syabas, papan tanda sudah siap!</h2><NumberBoardTrack values={[29,30,31]} caption="Laluan menghantar benih"/><p>Kamu sudah susun nombor daripada kecil ke besar dan besar ke kecil. Papan yang hilang ialah 30!</p><div className="flex flex-wrap justify-center gap-3"><button className={go} onClick={()=>{S(0);Q(0);I(0);V(1);R(false);}}>Cuba lagi</button><Link className={go} to="/admin/content-studio/peta-pulau">Kembali ke Peta</Link></div></div>}
  <p className="text-sm text-teal-800">Pratonton draf · Audio Suku belum dijana · Tiada rekod murid disimpan</p>
 </main>;
}
