import React,{useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import MoneyPhotos from "./MoneyPhotos";
import {Board} from "./KenaliHundredJourney";
import kebun from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import kedai from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import {units,total} from "@/lib/kp2027OperasiWangDraft.mjs";
const button="min-h-12 rounded-xl border border-primary px-4 py-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const primary=button+" bg-primary text-primary-foreground", secondary=button+" bg-card text-card-foreground";
const panel="rounded-xl border border-border bg-muted/40 p-3";
const phases=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
function Next({go,children}){return <div className="flex justify-center"><button type="button" className={primary} onClick={go}>{children}</button></div>;}
function Art({money}){return <img src={money?kedai:kebun} alt={money?"Kaunter kedai buku sekolah.":"Suku membawa bekalan benih."} className="mx-auto h-auto w-full max-w-xl rounded-xl"/>;}
function Visual({groups,money,after=false,variant="plain"}){
 if(!groups.length)return null;
 return <div className={"grid gap-2 sm:grid-cols-2 "+(after?"rounded-xl outline outline-2 outline-offset-2 outline-sky-700":"")} aria-label={after?"Perubahan yang perlu dilihat":"Rajah pembelajaran"}>
 {groups.map((n,i)=><div className="min-w-0" key={i}><p className="text-center font-bold">{variant==="take"?(i===0?"Baki":"Diambil"):variant==="join"?"Jumlah":money?"Dulang "+(i===0?"A":"B"):"Kumpulan "+(i+1)}</p>
 {money?<MoneyPhotos visual={{items:n}}/>:n>=10?<Board trays={Math.floor(n/10)} loose={n%10}/>:<div aria-label={n+" biji benih"} className="flex min-h-12 flex-wrap items-center justify-center gap-1">{Array.from({length:n},(_,j)=><i key={j} aria-hidden="true" className="size-4 rounded-[60%_45%] border border-amber-900 bg-gradient-to-br from-amber-200 to-amber-700"/>)}</div>}</div>)}</div>;
}
function ModelAction({f,u,next,recall=false}){
 const [show,S]=useState(false);
 return <><p>{f.hear}</p><Visual money={u.money} groups={show?f.after:f.before} after={show} variant={show&&!u.money?(f.expanded.includes("−")?"take":"join"):"plain"}/>
 {show&&<p role="status" className={panel}><strong className="block text-lg">{f.expanded}</strong>{f.tell}</p>}
 <Next go={()=>show?next():S(true)}>{show?"Seterusnya":recall?"Selak kad":"Tunjukkan perubahan"}</Next></>;
}
function Choice({q,u,next}){
 const [pick,P]=useState(null),ok=q.answer===pick;
 const showTotal=arr=>{const v=total(arr);return v.unit==="RM"?"RM"+v.value:v.value+" sen";};
 const why=q.equation||(q.visual.length===2&&q.sp!=="3.1.1"?("Dulang A: "+showTotal(q.visual[0])+" · Dulang B: "+showTotal(q.visual[1])):String(q.answer)+".");
 return <><p className="text-lg font-bold">{q.prompt}</p><Visual groups={q.visual} money={u.money}/>
 <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pilihan jawapan">{q.choices.map(x=><button key={x} type="button" disabled={ok} className={ok&&x===pick?primary:secondary} onClick={()=>P(x)}>{x}</button>)}</div>
 {pick!==null&&<p role="status" className={panel}>{ok?"Wah, betul! "+why:u.money?"Cuba lagi. Lihat nombor dan unit pada setiap keping.":q.sp.startsWith("2.1")?"Cuba lagi. Satukan kedua-dua kumpulan.":"Cuba lagi. Asingkan yang dikeluarkan. Cari bakinya."}</p>}
 {ok&&<Next go={next}>Seterusnya</Next>}</>;
}
function Journey({u}){
 const [stage,T]=useState(0),[i,I]=useState(0),[bonus,B]=useState(false),[offered,O]=useState(false);
 const jump=(n)=>{T(n);I(0);B(false);O(false);};
 const bank=bonus?u.bonus:u.core, memory=[u.steps[0],u.steps.at(-1)];
 const title=stage===2?u.steps[i].label:phases[stage];
 return <><header className="rounded-xl bg-primary p-4 text-primary-foreground"><h1 className="text-2xl font-black">{u.title}</h1></header>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 <Card key={stage+":"+i+":"+bonus} kind={["sapaan","misi","teroka","cuba","ingat","pengukuhan","penutup"][stage]} title={title} step={stage===2?(i+1)+" / "+u.steps.length:stage===5&&!offered?(i+1)+" / "+bank.length:undefined}>
 {(stage===0||stage===1||stage===6)&&<Art money={u.money}/>}
 {stage===0&&<><p>Hai, saya Suku! Hari ini kita belajar: {u.title.toLowerCase()}.</p><Next go={()=>jump(1)}>Ke Misi</Next></>}
 {stage===1&&<><p>{u.misi}</p><p className={panel}>{u.real}</p><Next go={()=>jump(2)}>Ke Teroka</Next></>}
 {stage===2&&<ModelAction f={u.steps[i]} u={u} next={()=>i===u.steps.length-1?jump(3):I(i+1)}/>}
 {stage===3&&<Choice q={u.practice} u={u} next={()=>jump(4)}/>}
 {stage===4&&<ModelAction f={memory[i]} u={u} recall next={()=>i===1?jump(5):I(1)}/>}
 {stage===5&&(offered?<><p>Syabas! Lima latihan utama selesai.</p><div className="flex flex-wrap justify-center gap-3"><button type="button" className={primary} onClick={()=>{O(false);B(true);I(0);}}>Cuba bonus</button><button type="button" className={secondary} onClick={()=>jump(6)}>Ke Misi Berjaya</button></div></>:<Choice q={bank[i]} u={u} next={()=>i<bank.length-1?I(i+1):bonus?jump(6):O(true)}/>)}
 {stage===6&&<><p>{u.end}</p><Next go={()=>jump(0)}>Ulang pengembaraan</Next></>}
 </Card></>;
}
export default function Kp2027OperasiWangReview(){
 const [params]=useSearchParams(),id=params.get("misi");
 const current=Object.hasOwn(units,id)?units[id]:null;
 return <main className="mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 <Link to="/admin/content-studio" className="font-bold text-primary">Kembali ke Studio</Link>
 <nav aria-label="Draf subtopik" className="flex flex-wrap gap-2">{Object.entries(units).map(([key,u])=><Link key={key} className={key===id?primary:secondary} aria-current={key===id?"page":undefined} to={"?misi="+key}>{u.title}</Link>)}</nav>
 <p className={panel}>Draf semakan · KP2027 {current?.sp} · Skrip teks sahaja; audio, rekod murid dan ganjaran belum diaktifkan.</p>
 {current?<Journey key={id} u={current}/>:<p>Pilih salah satu daripada empat subtopik.</p>}
 </main>;
}
