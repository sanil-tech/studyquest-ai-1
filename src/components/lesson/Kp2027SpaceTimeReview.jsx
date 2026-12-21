import React,{useEffect,useRef,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import ShapeMark from "./BentukShapeMark";
import {BentukStory} from "./BentukDiagram";
import {KenaliWaktuScene} from "./KenaliWaktuDial";
import {DAYS,MONTHS,WORDS,SHAPES,ROUTINE,LESSONS,calendarMonth,weekday,clockAngles} from "@/lib/kp2027SpaceTimeReview.mjs";
import "./kp2027SpaceTimeReview.css";
const button="min-h-12 rounded-xl border-2 border-emerald-700 bg-white px-3 py-2 text-center font-bold text-emerald-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const action=button+" bg-emerald-100";
const shapeLabel=x=>SHAPES.find(v=>v[0]===x?.split("@")[0])?.[1]??"Ruang kosong";
function Advance({children,onClick}){return <div className="flex justify-center"><button type="button" className={action} onClick={onClick}>{children}</button></div>;}
function Clock({hour=7,mark="",animate=false,hiddenHour=false}){
 const angles=clockAngles(hour), point=(i,r)=>[80+Math.sin(i*Math.PI/30)*r,80-Math.cos(i*Math.PI/30)*r];
 return <svg className="ks-clock" viewBox="0 0 160 160" role="img" aria-label={hiddenHour?"Muka jam: jarum minit di atas, jarum jam ditunjukkan pada rajah":"Jam analog pukul "+hour} data-clock-hour={hour}>
 <circle cx="80" cy="80" r="75" fill="#fbfffd" stroke="#176657" strokeWidth="4"/>
 {Array.from({length:60},(_,i)=>{const [x1,y1]=point(i,i%5===0?65:68),[x2,y2]=point(i,72);return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={mark==="senggatan"?"#b04407":"#34675d"} strokeWidth={i%5===0?2:1}/>;})}
 {Array.from({length:12},(_,i)=>{const [x,y]=point(i*5,53);return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#163e36" fontWeight="800" fontSize="14">{i||12}</text>;})}
 <g transform={"rotate("+angles.short+" 80 80)"} className={animate?"ks-clock-hour-turn":undefined} style={animate?{"--start":(angles.short-30)+"deg","--finish":angles.short+"deg"}:undefined}><line x1="80" y1="80" x2="80" y2="50" stroke="#914216" strokeWidth={mark==="jam"?10:7} strokeLinecap="round"/></g>
 <g className={animate?"ks-clock-turn":undefined} transform={"rotate("+angles.long+" 80 80)"}><line x1="80" y1="80" x2="80" y2="38" stroke="#15534b" strokeWidth={mark==="minit"?7:4} strokeLinecap="round"/></g>
 {mark==="saat"&&<g transform="rotate(130 80 80)"><line x1="80" y1="85" x2="80" y2="32" stroke="#99264e" strokeWidth="2.5" strokeLinecap="round"/></g>}
 <circle cx="80" cy="80" r="5" fill="#176657"/>
 </svg>;
}
function Calendar({year,month,date,guide=false}){
 const {cells}=calendarMonth(year,month);const col=guide&&date?DAYS.indexOf(weekday(year,month,date)):-1;
 return <figure className="ks-cal rounded-xl border border-emerald-200 bg-white p-2">
 <figcaption className="mb-2 text-center font-extrabold">{MONTHS[month]} {year}</figcaption>
 <table className="w-full table-fixed text-center" aria-label={"Kalendar "+MONTHS[month]+" "+year}>
 <thead><tr>{DAYS.map((d,i)=><th scope="col" key={d} data-cal-focus={col===i||undefined}><abbr title={d}>{d.slice(0,3)}</abbr></th>)}</tr></thead>
 <tbody>{Array.from({length:Math.ceil(cells.length/7)},(_,w)=><tr key={w}>{Array.from({length:7},(_,i)=>{const n=cells[7*w+i];return <td key={i} data-cal-focus={(col===i||n===date)&&n?true:undefined} className="tabular-nums">{n??""}</td>;})}</tr>)}</tbody></table>
 </figure>;
}
function Boat({guide=false}){
 return <svg viewBox="0 0 220 150" className="mx-auto w-full max-w-xs" role="img" aria-label={guide?"Layar segi tiga, badan segi empat tepat, tiga tingkap bulatan.":"Poster kapal dengan layar, badan dan tiga tingkap."}>
 <path d="M108 14L151 83H65Z" fill="#f9aa66" stroke="#17384c" strokeWidth="3"/>
 <rect x="29" y="86" width="162" height="41" fill="#69d5c3" stroke="#17384c" strokeWidth="3"/>
 {[69,110,151].map(x=><circle key={x} cx={x} cy="106" r="10" fill="#fff6d7" stroke="#17384c" strokeWidth="3"/>)}
 </svg>;
}
function ShapeGallery(){
 return <div className="flex flex-wrap justify-center gap-2" aria-label="Contoh tiga segi tiga yang berlainan">
 {["37,8 8,63 66,63","10,10 10,64 64,64","20,10 9,65 69,48"].map((points,i)=><svg key={points} width="68" height="68" viewBox="0 0 74 74" role="img" aria-label={"Segi tiga "+(i+1)+", tiga sisi dan tiga bucu"}><polygon points={points} fill="#f9aa66" stroke="#17384c" strokeWidth="3" strokeLinejoin="round"/></svg>)}
 </div>;
}
function House({guide=false}){
 return <svg viewBox="0 0 230 155" className="mx-auto w-full max-w-xs" role="img" aria-label={guide?"Bumbung segi tiga, badan segi empat tepat, dua tingkap segi empat sama, satu lubang bulat.":"Rajah rumah dengan bumbung, badan, dua tingkap dan satu lubang di bumbung."}>
 <path d="M114 14L212 78H16Z" fill="#f9aa66" stroke="#17384c" strokeWidth="3"/>
 <rect x="28" y="79" width="172" height="60" fill="#69d5c3" stroke="#17384c" strokeWidth="3"/>
 <circle cx="115" cy="56" r="11" fill="#fff6d7" stroke="#17384c" strokeWidth="3"/>
 {[52,146].map(x=><rect key={x} x={x} y="93" width="26" height="26" fill="#fff6d7" stroke="#17384c" strokeWidth="3"/>)}
 </svg>;
}
function ShapeRule({shape,i,cue}){
 const [token,name,sides,corners,example]=shape;
 return <><div className="mx-auto w-fit"><ShapeMark token={token+(cue==="rotate"?"@pusing":"")} tone={i} label={name} width={126}/></div>
 <p><strong>{name}:</strong> {corners===0?"Satu sisi melengkung. Tiada bucu.":sides+" sisi lurus dan "+corners+" bucu."} {i===0?"Keempat-empat sisinya sama panjang. ":i===1?"Pada kad ini, dua sisi panjang dan dua sisi pendek. ":""}Contoh: {example.toLowerCase()}.</p></>;
}
function Pattern({tokens,study=false}){
 return <div className="flex flex-wrap justify-center gap-1" aria-label="Susunan bentuk dari kiri ke kanan">{tokens.map((s,i)=><div key={i} data-unit={study&&i<2||undefined} className="ks-pattern-cell"><ShapeMark token={s} label={shapeLabel(s)} width={55}/></div>)}</div>;
}
function Colour(){return <div className="flex flex-wrap justify-center gap-2">{[["segi-tiga",0,"Kad rujukan"],["bulatan",1,"Kad A"],["segi-tiga",2,"Kad B"],["segi-empat-sama",0,"Kad C"]].map(([token,tone,label])=><figure className="rounded-xl border p-1 text-center" key={label}><ShapeMark token={token} tone={tone} label={label} width={57}/><figcaption>{label}</figcaption></figure>)}</div>;}
function Visual({spec}){if(!spec)return null;const [kind,...args]=spec;
 if(kind==="shape")return <div className="mx-auto w-fit"><ShapeMark token={args[0]} label="Kad soalan" width={118}/></div>;
 if(kind==="pattern")return <Pattern tokens={args[0]}/>;
 if(kind==="boat")return <Boat/>;
 if(kind==="house")return <House/>;
 if(kind==="clock")return <Clock hour={args[0]} hiddenHour/>;
 if(kind==="clockset")return <div className="grid grid-cols-3 gap-2">{args.map((h,i)=><figure key={h}><Clock hour={h} hiddenHour/><figcaption className="text-center">Jam {["A","B","C"][i]}</figcaption></figure>)}</div>;
 if(kind==="routine"){const x=ROUTINE[args[0]];return <><KenaliWaktuScene index={args[0]}/><p className="text-center">{x.icon} {x.activity}</p><Clock hour={x.hour} hiddenHour/></>;}
 if(kind==="calendar")return <Calendar year={args[0]} month={args[1]} date={args[2]}/>;
 if(kind==="week")return <div className="flex flex-wrap justify-center gap-2">{DAYS.map(d=><span className="rounded-full bg-amber-100 px-3 py-1" key={d}>{d}</span>)}</div>;
 return <Colour/>;
}
function Art({kind,completed=false}){
 if(kind==="ruang")return <BentukStory missionId="corak-bentuk-2d" flat completed={completed}/>;
 return <KenaliWaktuScene index={3} description="Pantai Suku Penyu menjelang malam"/>;
}
function Learn({kind,part,next}){
 const [step,S]=useState(0),[placed,P]=useState(0),[group,G]=useState("");
 const done=<Advance onClick={next}>{part===LESSONS[kind].guide.length-1?"Ke Cuba":"Contoh seterusnya"}</Advance>;
 if(kind==="ruang"&&part===0){const s=SHAPES[step];return <><ShapeRule shape={s} i={step} cue={placed?"rotate":""}/>{s[0]==="segi-tiga"&&<><ShapeGallery/><p>Walaupun rupanya berbeza, setiap segi tiga ada tiga sisi dan tiga bucu.</p><Advance onClick={()=>P(!placed)}>{placed?"Kembalikan kad":"Pusing kad"}</Advance></>}{step<3?<Advance onClick={()=>{P(0);S(step+1);}}>Kenali bentuk seterusnya</Advance>:done}</>;}
 if(kind==="ruang"&&part===1){
  const opts=[
   [["segi-tiga@pusing",0,"Segi tiga dipusing"],["bulatan",0,"Bulatan"],["segi-empat-sama",0,"Segi empat sama"]],
   [["segi-tiga",0,"Segi tiga besar"],["segi-tiga@kecil",0,"Segi tiga kecil"]],
   [["bulatan",1,"Bulatan hijau"],["segi-empat-sama",0,"Segi empat sama jingga"],["segi-tiga",2,"Segi tiga ungu"]]
  ][step],correct=opts[[0,0,1][step]][2],isRight=group===correct;
  return <><p>{["Ketik kad yang sama bentuk dengan kad rujukan.","Ketik kad yang sama saiz dengan kad rujukan.","Ketik kad yang sama warna dengan kad rujukan."][step]}</p>
   <figure className="mx-auto w-fit rounded-xl border p-2 text-center"><ShapeMark token="segi-tiga" label="Kad rujukan: segi tiga besar berwarna jingga" width={78}/><figcaption>Kad rujukan</figcaption></figure>
   <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Kad untuk dipadankan">{opts.map(([token,tone,name])=><button key={name} type="button" className={button} aria-label={name} onClick={()=>G(name)} disabled={isRight}><ShapeMark token={token} tone={tone} width={78}/></button>)}</div>
   {group&&<p role="status">{isRight?["Ya! Kad yang dipusing masih segi tiga.","Ya! Kedua-dua kad segi tiga sama saiz.","Ya! Warna sama walaupun bentuk berbeza."][step]:"Cuba kad lain. Lihat ciri yang diminta sahaja."}</p>}
   {isRight&&(step<2?<Advance onClick={()=>{G("");S(step+1);}}>Cuba kaedah lain</Advance>:done)}
  </>;
 }
 if(kind==="ruang"&&part===2)return <><Pattern study tokens={["segi-tiga","bulatan","segi-tiga","bulatan","segi-tiga",step?"bulatan":null]}/><p>{step?"Betul, selepas segi tiga ialah bulatan.":"Lihat dua keping pertama. Segi tiga, bulatan. Apakah yang patut mengisi ruang kosong?"}</p>{step?done:<Advance onClick={()=>S(1)}>Semak dengan Suku</Advance>}</>;
 if(kind==="ruang")return <>{step<2?<Boat guide={step===1}/>:<House guide={step===3}/>}
 <p>{["Cari bentuk pada layar, badan dan tingkap kapal.","Layar: satu segi tiga. Badan: satu segi empat tepat. Tingkap: tiga bulatan.","Sekarang lihat rumah. Bentuk yang mana muncul dua kali?","Tingkap persegi muncul dua kali. Ada juga satu segi tiga, satu segi empat tepat dan satu bulatan."][step]}</p>
 {step===3?done:<Advance onClick={()=>S(step+1)}>{step===1?"Lihat gambar rumah":"Semak bentuk asas"}</Advance>}</>;
 if(kind==="masa"&&part===0){const parts=["senggatan","jam","minit","saat"];return <><Clock hour={7} mark={parts[step]}/><p>{["Lihat nombor dan senggatan kecil di tepi muka jam. Jarak antara nombor mempunyai senggatan yang sama banyak.","Jarum pendek ialah jarum jam.","Jarum panjang ialah jarum minit. Pada pukul tepat, ia menunjuk 12.","Pada sesetengah jam, jarum paling halus ialah jarum saat. Hari ini kita baca pukul tepat sahaja."][step]}</p>{step<3?<Advance onClick={()=>S(step+1)}>Lihat bahagian seterusnya</Advance>:done}</>;}
 if(kind==="masa"&&part===1)return <><Clock hour={step?2:1} animate={step>0}/><p>{step?"Pukul dua · Pukul 2. Jarum minit membuat satu pusingan dan kembali ke 12. Jarum jam bergerak dari 1 ke 2.":"Pukul satu · Pukul 1. Perhatikan kedua-dua jarum sebelum ia bergerak."}</p>{step?done:<Advance onClick={()=>S(1)}>Gerak satu jam</Advance>}</>;
 if(kind==="masa"){const x=ROUTINE[step];return <><KenaliWaktuScene index={step}/><Clock hour={x.hour}/><p>{x.icon} <strong>Pukul {x.hour} {x.period.toLowerCase()}</strong> · {x.activity}</p>{step<3?<Advance onClick={()=>S(step+1)}>Lihat waktu seterusnya</Advance>:done}</>;}
 if(kind==="kalendar"&&part===0)return <><Visual spec={step?null:["week"]}/>{step>0&&<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{MONTHS.map((m,i)=><span className="rounded-lg bg-emerald-50 p-2" key={m}>{i+1}. {m}</span>)}</div>}<p>{step?"Ada dua belas bulan, dari Januari hingga Disember.":"Ada tujuh hari dalam satu minggu. Kalendar ini bermula pada Isnin."}</p>{step?done:<Advance onClick={()=>S(1)}>Lihat nama bulan</Advance>}</>;
 if(kind==="kalendar"&&part===1)return <><Calendar year={2027} month={0} date={step?12:undefined} guide/><p>{step?"Tarikh 12 Januari 2027 jatuh pada Selasa. Ikut lajur dari 12 ke nama hari di atas.":"Ini kalendar Januari 2027. Cari tarikh 12."}</p>{step?done:<Advance onClick={()=>S(1)}>Tunjukkan lajur tarikh 12</Advance>}</>;
 return <><Calendar year={2027} month={0} date={[12,11,13][step]} guide/><p>{["Hari Kebun jatuh pada 12 Januari. Hari Selasa.","Sebelum Hari Kebun ialah Isnin, 11 Januari.","Selepas Hari Kebun ialah Rabu, 13 Januari."][step]}</p>{step<2?<Advance onClick={()=>S(step+1)}>{step?"Lihat hari selepas":"Lihat hari sebelum"}</Advance>:done}</>;
}
function TryClock({next}){
 const [hour,H]=useState(null),[minute,M]=useState(null),[result,R]=useState(null);
 return <><p>Bina jarum bagi <strong>pukul lima</strong>. Pilih nombor bagi setiap jarum. Lukis pada kertas jika ada.</p><div className="flex flex-wrap justify-center gap-3">{[[hour,H,"Jarum pendek"],[minute,M,"Jarum panjang"]].map(([v,set,name])=><fieldset className="rounded-lg border p-2" key={name}><legend>{name}</legend>{[5,12,6].map(n=><button type="button" className={button} aria-pressed={v===n} key={n} onClick={()=>{set(n);R(null);}}>{n}</button>)}</fieldset>)}</div>
 {hour!==null&&minute!==null&&result!==true&&<Advance onClick={()=>R(hour===5&&minute===12)}>Semak jarum</Advance>}
 {result!==null&&<p role="status">{result?"Wah, tepat! Jarum jam di 5 dan jarum minit di 12.":"Cuba lagi. Pada pukul tepat, lihat semula tempat jarum minit."}</p>}
 {result&&<><Clock hour={5}/><p>Pukul 5 · Pukul {WORDS[5]}</p><Advance onClick={next}>Ke Kad Ingat</Advance></>}</>;
}
function Question({q,next,last=false}){
 const [picked,P]=useState(null),ok=picked===q.answer;
 return <><p className="font-bold">{q.prompt}</p><Visual spec={q.visual}/>
 <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pilihan jawapan">{q.options.map(x=><button key={x} type="button" className={button+(ok&&picked===x?" bg-emerald-200":"")} disabled={ok} onClick={()=>P(x)}>{x.startsWith("segi-")||x==="bulatan"?<><ShapeMark token={x} width={47}/><span>{shapeLabel(x)}</span></>:x}</button>)}</div>
 {picked!==null&&<p role="status">{ok?"Wah, betul! "+q.reason:"Belum tepat. Lihat semula rajah atau soalan, kemudian cuba lagi."}</p>}
 {ok&&<Advance onClick={next}>{last?"Selesai":"Seterusnya"}</Advance>}</>;
}
function Recall({row,next}){
 const [open,O]=useState(false);
 return <><p className="text-xl font-extrabold">{row[0]}</p>{open?<><p role="status">{row[1]}</p><Advance onClick={next}>Seterusnya</Advance></>:<Advance onClick={()=>O(true)}>Selak kad</Advance>}</>;
}
function Journey({kind}){
 const L=LESSONS[kind],[stage,S]=useState(0),[step,I]=useState(0),title=useRef(null);
 const go=(s,i=0)=>{S(s);I(i);};
 useEffect(()=>title.current?.focus(),[stage,step]);
 return <section className="space-y-4" aria-label={L.title}>
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>KP2027 · SP {L.code}</p><h1 className="text-2xl font-black outline-none" tabIndex={-1} ref={title}>{L.title}</h1></header>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 {stage===0&&<Card kind="sapaan" title="Hai, saya Suku!"><p>Hari ini kita belajar {L.title.toLowerCase()}.</p><Advance onClick={()=>go(1)}>Ke Misi</Advance></Card>}
 {stage===1&&<Card kind="misi" title="Bantu Suku"><Art kind={kind}/><p>{L.mission}</p><p>{kind==="ruang"?"Jika ada, ambil kad atau objek rata untuk dibandingkan.":kind==="masa"?"Jika ada, lihat jam analog di rumah atau bilik darjah.":"Jika ada, cari tarikh hari ini pada kalendar sebenar."}</p><Advance onClick={()=>go(2)}>Ke Teroka</Advance></Card>}
 {stage===2&&<Card key={step} kind="teroka" title={L.guide[step]} step={(step+1)+" / "+L.guide.length}><Learn kind={kind} part={step} next={()=>step===L.guide.length-1?go(3):I(step+1)}/></Card>}
 {stage===3&&<Card kind="cuba" title="Cuba sendiri">{kind==="masa"?<TryClock next={()=>go(4)}/>:<Question q={kind==="ruang"?{prompt:"Bentuk ini patut dipadankan dengan kad yang mana?",visual:["shape","segi-empat-tepat@tegak"],options:["segi-empat-sama","bulatan","segi-empat-tepat"],answer:"segi-empat-tepat",reason:"Kad masih segi empat tepat apabila dipusing."}:{prompt:"Cari hari bagi tarikh 9 Januari 2027.",visual:["calendar",2027,0,9],options:["Khamis","Sabtu","Ahad"],answer:"Sabtu",reason:"Petak 9 berada dalam lajur Sabtu."}} next={()=>go(4)}/>}</Card>}
 {stage===4&&<Card key={step} kind="ingat" title="Kad Ingat" step={(step+1)+" / 3"}><Recall row={L.recall[step]} next={()=>step===2?go(5):I(step+1)}/></Card>}
 {stage===5&&<Card key={step} kind="pengukuhan" title={step<5?"Pengukuhan":step===5?"Syabas!":"Cabaran bonus"} step={step===5?null:(step<5?step+1:step-5)+" / 5"}>
 {step===5?<><p>Lima latihan utama siap. Kamu boleh tamat atau pilih lima cabaran bonus.</p><div className="flex flex-wrap justify-center gap-2"><button className={action} onClick={()=>go(6)}>Ke Misi Berjaya</button><button className={button} onClick={()=>I(6)}>Cuba bonus</button></div></>:<Question q={step<5?L.core[step]:L.bonus[step-6]} last={step===4||step===10} next={()=>step===10?go(6):I(step+1)}/>}</Card>}
 {stage===6&&<Card kind="penutup" title="Misi Berjaya!"><Art kind={kind} completed/><p>Syabas! Kamu sudah membantu Suku. Ceritakan satu perkara yang kamu pelajari kepada rakan.</p><Advance onClick={()=>go(0)}>Ulang pengembaraan</Advance></Card>}
 </section>;
}
export default function Kp2027SpaceTimeReview(){
 const [params,set]=useSearchParams(),type=params.get("nota"),kind=Object.hasOwn(LESSONS,type)?type:"ruang";
 return <main className="ks mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 <Link to="/admin/content-studio" className="font-bold text-emerald-900">Kembali ke Studio</Link>
 <p className="rounded-xl bg-amber-50 p-3 text-sm">Draf semakan. Teks panduan belum dirakam sebagai audio. Tiada rekod murid disimpan.</p>
 <nav aria-label="Pilih nota draf" className="flex flex-wrap justify-center gap-2">{Object.entries(LESSONS).map(([key,L])=><button key={key} type="button" className={button} aria-current={kind===key?"page":undefined} onClick={()=>set({nota:key})}>{L.title}</button>)}</nav>
 <Journey key={kind} kind={kind}/>
 </main>;
}
