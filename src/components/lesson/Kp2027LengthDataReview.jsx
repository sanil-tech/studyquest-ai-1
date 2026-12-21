import React,{useState} from "react";
import {Link,useParams} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import art from "@/assets/suku_penyu_mascot.jpg";
import {lessons} from "@/lib/kp2027LengthDataDraft.mjs";
import "./kp2027LengthDataReview.css";
const btn="min-h-12 rounded-xl border border-teal-800 px-3 py-2 text-teal-950 font-bold bg-white";
const act=btn+" !bg-teal-800 !text-white";
const list=n=>Array.from({length:n},(_,i)=>i);
function Figure({d,reveal=false}){
 const [mark,M]=useState({}),[count,C]=useState(0);
 if(d.type==="ruler"){
  const x=i=>20+i*32;
  return <svg className="w-full max-w-xl rounded-xl bg-amber-50" viewBox="0 0 360 96" role="img" aria-label={"Reben bermula pada tanda "+d.s+" dan berakhir pada "+d.e}>
  <rect x="20" y="49" width="320" height="34" fill="#f5d478"/>{list(11).map(i=><g key={i}><path d={"M"+x(i)+" 49v13"} stroke="#423417"/><text x={x(i)} y="77" textAnchor="middle" fontSize="10">{i}</text></g>)}
  <rect x={x(d.s)} y="18" width={32*(d.e-d.s)} height="14" rx="2" fill="#a24534"/>{[d.s,d.e].map(i=><path key={i} d={"M"+x(i)+" 32v16"} stroke="#62332c" strokeDasharray="2 2"/>)}
  {reveal&&list(d.e-d.s).map(i=><path className="ud-seg" style={{animationDelay:i*120+"ms"}} key={i} d={"M"+(x(d.s+i)+1)+" 42h30"} stroke="#175181" strokeWidth="4"/>)}<text x="332" y="92" fontSize="10">cm</text>
  </svg>;
 }
 if(d.type==="hands")return <div className="ud-box"><p>Reben yang sama</p><div className="ud-ribbon"/>{[2,3].map(n=><div className="ud-strip" key={n} aria-label={n+" jengkal"}>{list(n).map(i=><span key={i}>✋</span>)}</div>)}</div>;
 if(d.type==="units")return <div className="ud-box"><div className="ud-ribbon"/><div className="ud-strip">{list(d.n).map(i=><button key={i} className={count===i?"ud-focus":""} type="button" disabled={i!==count} aria-label={d.u+" "+(i+1)} onClick={()=>C(count+1)}>{count>i||reveal?i+1:"•"}</button>)}</div></div>;
 if(d.type==="bars")return <div className={"ud-bars "+(d.v?"ud-up":"")} aria-label="Objek pada skala yang sama">{d.nums.map((n,i)=><div key={i} className="ud-bar" style={{"--portion":100*n/Math.max(...d.nums)+"%"}}><div aria-hidden="true">{d.u!=="cm"&&list(n).map(j=><i key={j}/>)}</div><strong>{"ABC"[i]} · {n} {d.u}</strong></div>)}</div>;
 if(d.type==="tally")return <div className="ud-box"><p>{d.seq.join(" · ")}</p><button className={btn} type="button" disabled={count===d.seq.length} onClick={()=>C(count+1)}>Catat pesanan seterusnya</button><table><caption>Jadual gundal pesanan</caption><tbody>{[...new Set(d.seq)].map(k=><tr key={k}><th scope="row">{k}</th><td role="status">{d.seq.slice(0,reveal?d.seq.length:count).filter(x=>x===k).map((_,i)=><span className="ud-tally" key={i}>│</span>)}</td></tr>)}</tbody></table></div>;
 return <div className="ud-box"><p className="ud-legend"><strong>Petunjuk:</strong> ▲ mewakili {d.scale} {d.u||"biji"}</p><table aria-label="Carta bergambar"><tbody>{d.rows.map(([name,n])=><tr key={name}><th scope="row">{name}</th><td>{list(n).map(i=><button className={mark[name+i]?"ud-focus":""} type="button" key={i} aria-label={name+", simbol "+(i+1)} aria-pressed={!!mark[name+i]} onClick={()=>M({...mark,[name+i]:!mark[name+i]})}>▲</button>)}{reveal&&<strong> {n*d.scale}</strong>}</td></tr>)}</tbody></table></div>;
}
function Reveal({title,prompt,d,answer,next,kind}){
 const [v,V]=useState(false);
 return <Card kind={kind} title={title}><p>{prompt}</p>{d&&<Figure d={d} reveal={v}/>}
 {v&&<p role="status" className="rounded-xl bg-teal-50 p-3">{answer}</p>}<button className={act} type="button" onClick={()=>v?next():V(true)}>{v?"Seterusnya":kind==="ingat"?"Selak kad":"Semak bersama Suku"}</button></Card>;
}
function Q({q,hint,next,kind,index}){
 const [value,V]=useState("");const [prompt,d,options,answer]=q,ok=value===answer;
 return <Card kind={kind} title={kind==="cuba"?"Cuba sendiri":"Pengukuhan"} step={index}><p className="font-bold">{prompt}</p><Figure d={d} reveal={ok}/><div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pilihan jawapan">{options.map(x=><button className={btn+(ok&&x===value?" !bg-teal-100":"")} type="button" key={x} disabled={ok} onClick={()=>V(x)}>{x}</button>)}</div>
 {value&&<p role="status">{ok?"Wah, betul! Jawapannya "+answer+".":"Belum tepat. "+hint}</p>}{ok&&<button className={act} type="button" onClick={next}>Seterusnya</button>}</Card>;
}
function Journey({lesson:l}){
 const [stage,S]=useState(0),[i,I]=useState(0);const go=s=>{S(s);I(0);};
 const story=<img src={art} className="mx-auto block max-h-48 w-auto rounded-xl" alt="Suku si penyu, pembimbing misi."/>;
 return <><p className="rounded-xl bg-amber-50 p-3 text-sm">Draf KP2027 · SP {l.sp}. Audio belum dijana; tiada rekod murid disimpan.</p><h1 className="rounded-2xl bg-teal-950 p-4 text-2xl font-bold text-white">{l.t}</h1>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini">{story}<p>Hai, saya Suku! Hari ini kita belajar {l.t.toLowerCase()}.</p><button className={act} type="button" onClick={()=>go(1)}>Ke Misi</button></Card>}
 {stage===1&&<Card kind="misi" title="Bantu Suku">{story}<p>{l.mission}</p><p>{l.physical}</p><button className={act} type="button" onClick={()=>go(2)}>Ke Teroka</button></Card>}
 {stage===2&&<Reveal key={i} kind="teroka" title={l.learn[i][0]} prompt={l.learn[i][1]} d={l.learn[i][2]} answer={l.learn[i][3]} next={()=>i===l.learn.length-1?go(3):I(i+1)}/>}
 {stage===3&&<Q key="cuba" kind="cuba" q={l.practice} hint={l.hint} next={()=>go(4)}/>}
 {stage===4&&<Reveal key={i} kind="ingat" title="Kad Ingat" prompt={l.cards[i][0]} answer={l.cards[i][1]} next={()=>i===l.cards.length-1?go(5):I(i+1)}/>}
 {stage===5&&<Q key={i} kind="pengukuhan" q={l.quiz[i]} hint={l.hint} index={(i+1)+" / 5"} next={()=>i===l.quiz.length-1?go(6):I(i+1)}/>}
 {stage===6&&<Card kind="penutup" title="Misi Berjaya!">{story}<p>Syabas! Kamu sudah membantu Suku. {l.hint}</p><button className={act} type="button" onClick={()=>go(0)}>Ulang pengembaraan</button></Card>}</>;
}
export default function Kp2027LengthDataReview(){
 const {mission}=useParams(),l=Object.hasOwn(lessons,mission)?lessons[mission]:null;
 return <main className="ud mx-auto max-w-3xl space-y-3 p-3 sm:p-5"><Link to="/admin/content-studio" className="font-bold">Kembali ke Studio</Link><nav className="flex flex-wrap gap-2" aria-label="Pilihan draf">{Object.entries(lessons).map(([key,v])=><Link className={btn} key={key} aria-current={mission===key?"page":undefined} to={"/admin/content-studio/ukuran-data/"+key}>{v.t}</Link>)}</nav>{l?<Journey key={mission} lesson={l}/>:<p>Pilih draf.</p>}</main>;
}
