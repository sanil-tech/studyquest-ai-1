import React,{useState} from "react";
import {Link, useParams} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import art from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import {lessons,arrangements,orderDemos,orderPractice,names,friends,ordinalPractice,ordinalOptions,pairs,bondPractice,sequence} from "@/data/kp2027NomborReview.mjs";
import "./kp2027NumberAuditDraft.css";

const base="/admin/content-studio/kp2027-nombor";
const button="min-h-12 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white";
const option="min-h-12 min-w-12 rounded-xl border border-emerald-800 bg-white px-3 py-2 text-lg font-bold text-emerald-950";
function Action({children,onClick}){return <div className="flex flex-wrap justify-center gap-2"><button type="button" className={button} onClick={onClick}>{children}</button></div>}
function Art(){return <img className="mx-auto h-auto w-full max-w-md rounded-xl" src={art} alt="Suku membawa bekalan benih di kebunnya."/>}
function Seeds({n,label}){return <div className="nqa-seeds" role="img" aria-label={label+": "+n+" benih"}>{n===0?<span>Tiada benih</span>:Array.from({length:n},(_,i)=><i key={i} aria-hidden="true"/>)}</div>}
function SortDemo({demo,next}){
 const [set,S]=useState([]),[wrong,W]=useState(false);
 const done=set.length===demo.answer.length;
 const tap=n=>{const good=n===demo.answer[set.length];W(!good);if(good)S([...set,n]);};
 return <><p>Ketik papan satu demi satu, daripada {demo.direction==="menaik"?"nombor kecil ke nombor besar":"nombor besar ke nombor kecil"}.</p>
 <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Papan nombor">{demo.list.map(n=><button key={n} className={option} type="button" onClick={()=>tap(n)} disabled={set.includes(n)}>{n}</button>)}</div>
 <div className="nqa-row" aria-label={"Laluan "+demo.direction}>{demo.answer.map((_,i)=><span key={i} data-focus={i===set.length||undefined}>{set[i]??"□"}</span>)}</div>
 <p role="status">{wrong?"Belum tepat. Lihat papan nombor yang belum dipilih.":done?"Betul! Ini tertib "+demo.direction+".":"Ketik nombor untuk mengisi ruang seterusnya."}</p>
 {done&&<Action onClick={next}>Seterusnya</Action>}</>;
}
function OrderLine({q,reveal}){
 return <figure className="nqa-panel">
 <figcaption className="font-bold">Tertib {q.direction} · {q.step}</figcaption>
 <div className="nqa-row" aria-label={"Garis nombor tertib "+q.direction}>{q.values.map((n,i)=><span key={i} data-focus={reveal&&i===q.index||undefined}>{i===q.index&&!reveal?"□":n}</span>)}</div>
 </figure>;
}
function OrdinalLine({target,focus,onPick,described=false}){
 return <figure className="nqa-panel">
  <figcaption className="font-bold">🚪 Mula di pintu. Ikut anak panah →</figcaption>
  <div className="nqa-friends" aria-label="Barisan rakan mengikut laluan">
  {friends.map(([name,icon],i)=>onPick?<button key={name} className={option} type="button" onClick={()=>onPick(i+1)} aria-label={name} data-focus={focus===i+1||undefined}><b aria-hidden="true">{icon}</b><span>{name}</span></button>
  :<React.Fragment key={name}>{i===5&&<p className="col-span-5 font-bold">Sambung di sini →</p>}<div className="nqa-friend" data-focus={focus===i+1||undefined}><b aria-hidden="true">{icon}</b><span>{name}</span>{described&&focus===i+1&&<strong>{names[i]}</strong>}</div></React.Fragment>)}</div>
 </figure>;
}
function BondDemo({total,next}){
 const ways=pairs(total);
 const [index,I]=useState(total===6?5:0),[seen,Z]=useState(0);const [left,right]=ways[index];
 return <><p>{ways.length>1?"Ketik Cara lain. Lihat apa yang berubah dan apa yang kekal.":"Lihat dua bahagian. Setiap bahagian ada sembilan benih. Ketik Semak jumlah."}</p>
 <div className="nqa-panel text-center"><strong>Keseluruhan: {total}</strong><Seeds n={total} label="Keseluruhan"/></div>
 <div className="nqa-parts"><section className="nqa-panel" data-focus={true}><h4>Bahagian kiri: {left}</h4><Seeds n={left} label="Bahagian kiri"/></section><section className="nqa-panel" data-focus={true}><h4>Bahagian kanan: {right}</h4><Seeds n={right} label="Bahagian kanan"/></section></div>
 <p role="status">{left} dan {right} membentuk {total}. Jumlah tidak berubah.</p>
 <div className="flex flex-wrap justify-center gap-2"><button className={option} type="button" onClick={()=>{I((index+1)%ways.length);Z(seen+1);}}>{ways.length>1?"Cara lain":"Semak jumlah"}</button>{seen>0&&<button className={button} type="button" onClick={next}>Seterusnya</button>}</div></>;
}
function Question({kind,index,next,guided=false}){
 const [pick,P]=useState(null);
 const q=kind==="susunan"?(guided?sequence(40,10,2,[50,80]):orderPractice[index]):kind==="ikatan"?(guided?{total:8,left:5,wrong:[2,4]}:bondPractice[index]):null;
 const n=kind==="kedudukan"?ordinalPractice[index]:null;
 const correct=kind==="susunan"?q.answer:kind==="kedudukan"?names[n-1]:q.total-q.left;
 const options=kind==="kedudukan"?ordinalOptions(n):[...q.wrong.slice(0,index%3),correct,...q.wrong.slice(index%3)];
 const solved=pick===correct;
 return <><p className="text-lg font-bold">{kind==="susunan"?"Apakah nombor yang hilang?":kind==="kedudukan"?`Apakah kedudukan ${friends[n-1][0]} dalam barisan?`:`Keseluruhan ${q.total}. Bahagian kiri ${q.left}. Berapa di bahagian kanan?`}</p>
 {kind==="susunan"?<OrderLine q={q} reveal={solved}/>:kind==="kedudukan"?<OrdinalLine target={n} focus={n}/>:guided?<div className="nqa-parts"><div className="nqa-panel">Bahagian kiri <Seeds n={q.left} label="Bahagian kiri"/></div><div className="nqa-panel">Bahagian kanan <strong>{solved?correct:"□"}</strong></div></div>:null}
 {kind==="ikatan"&&!guided&&<p>Fikir dalam hati dahulu. Kamu boleh guna jari jika perlu.</p>}
 <div role="group" aria-label="Pilihan jawapan" className="flex flex-wrap justify-center gap-2">{options.map(x=><button type="button" className={option} key={x} disabled={solved} data-correct={solved&&x===pick||undefined} onClick={()=>P(x)}>{x}</button>)}</div>
 {pick!==null&&<p role="status" className="nqa-panel">{solved?(kind==="ikatan"?`Betul! ${q.left} dan ${correct} membentuk ${q.total}.`:"Bagus! Jawapannya "+correct+"."):(kind==="susunan"?"Cuba lagi. Ikut arah dan jarak yang diberi.":kind==="kedudukan"?"Cuba lagi. Mula dari pintu dan kira seorang demi seorang.":"Cuba lagi. Kira daripada bahagian kiri sehingga cukup jumlah.")}</p>}
 {solved&&<Action onClick={next}>Seterusnya</Action>}</>;
}
function Recall({row,next}){
 const [flipped,F]=useState(false);
 return <><p className="nqa-panel font-bold">{row[0]}</p>{flipped?<><p role="status">{row[1]}</p><Action onClick={next}>Seterusnya</Action></>:<Action onClick={()=>F(true)}>Selak kad</Action>}</>;
}
function Walkthrough({kind,step,next}){
 const [revealed,R]=useState(false);
 if(kind==="susunan"&&step<2)return <SortDemo demo={arrangements[step]} next={next}/>;
 if(kind==="susunan"){
  const q=orderDemos[step-2];
  return <><p>Ikut susunan {q.direction}. Kira {q.step}. Apa yang patut diisi?</p><OrderLine q={q} reveal={revealed}/>{revealed?<><p role="status">Nombor yang hilang ialah {q.answer}.</p><Action onClick={next}>Seterusnya</Action></>:<Action onClick={()=>R(true)}>Lihat bersama Suku</Action>}</>;
 }
 if(kind==="kedudukan"){
  const n=[1,3,7,10][step];
  return <><p>Kita mula dari pintu. Cari {friends[n-1][0]} dalam barisan.</p><OrdinalLine target={n} focus={revealed?n:undefined} described={revealed}/>{revealed?<><p role="status">{friends[n-1][0]} berada di tempat {names[n-1]}.</p><Action onClick={next}>Seterusnya</Action></>:<Action onClick={()=>R(true)}>Tunjukkan kedudukan</Action>}</>;
 }
 return <BondDemo total={[6,10,13,18][step]} next={next}/>;
}
function Journey({lesson:L}){
 const [stage,S]=useState(0),[idx,I]=useState(0);const go=s=>{S(s);I(0)};
 return <>
 <header className="nqa-header"><p>Kebun Suku Penyu · SP {L.sp}</p><h1>{L.title}</h1></header>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 {stage===0&&<Card kind="sapaan" title={L.title}><Art/><p>{L.greeting}</p><Action onClick={()=>go(1)}>Ke Misi</Action></Card>}
 {stage===1&&<Card kind="misi" title={L.subtitle}><Art/><p>{L.mission}</p><p className="nqa-panel">{L.transfer}</p><Action onClick={()=>go(2)}>Ke Teroka</Action></Card>}
 {stage===2&&<Card kind="teroka" title="Teroka bersama Suku" step={idx+1+" / 4"}><Walkthrough key={idx} kind={L.key} step={idx} next={()=>idx===3?go(3):I(idx+1)}/></Card>}
 {stage===3&&<Card kind="cuba" title="Cuba sendiri"><Question guided kind={L.key} index={5} next={()=>go(4)}/></Card>}
 {stage===4&&<Card kind="ingat" title="Kad Ingat" step={idx+1+" / 3"}><Recall key={idx} row={L.recall[idx]} next={()=>idx===2?go(5):I(idx+1)}/></Card>}
 {stage===5&&<Card kind="pengukuhan" title={idx<5?"Pengukuhan":idx===5?"Syabas!":"Bonus"} step={idx===5?null:((idx<5?idx:idx-6)+1)+" / 5"}>
 {idx===5?<><p>Lima latihan utama selesai. Mahu cuba cabaran bonus?</p><div className="flex flex-wrap gap-2 justify-center"><button className={button} type="button" onClick={()=>I(6)}>Cuba bonus</button><button className={option} type="button" onClick={()=>go(6)}>Ke Misi Berjaya</button></div></>:<Question key={idx} kind={L.key} index={idx<5?idx:idx-1} next={()=>idx===10?go(6):I(idx+1)}/>}</Card>}
 {stage===6&&<Card kind="penutup" title="Misi Berjaya!"><Art/><p>{L.close}</p><Action onClick={()=>go(0)}>Ulang pengembaraan</Action></Card>}
 </>;
}
export default function Kp2027NumberAuditDraft(){
 const {unit}=useParams();const lesson=lessons.find(x=>x.key===unit);
 return <main className="nqa mx-auto w-full max-w-3xl space-y-3 p-3 sm:p-5">
 <p className="rounded-xl bg-amber-50 p-2 text-sm">Draf semakan guru · Audio Suku belum dijana · Tiada rekod murid berubah</p>
 <nav className="flex flex-wrap gap-3" aria-label="Draf subtopik">
  <Link to="/admin/content-studio" className="font-bold text-emerald-950">Studio</Link>
  {lessons.map(x=><Link key={x.key} to={base+"/"+x.key} aria-current={unit===x.key?"page":undefined} className="font-bold text-emerald-950">{x.title}</Link>)}
 </nav>
 {lesson?<Journey key={lesson.key} lesson={lesson}/>:<p>Pilih draf untuk semakan.</p>}
 </main>;
}
