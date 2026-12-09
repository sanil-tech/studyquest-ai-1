import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import React,{useState} from "react";
import {susunan,demo,core,bonus} from "@/data/susunanNombor.mjs";

const action="min-h-12 rounded-xl bg-teal-900 px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const tile="min-h-12 min-w-12 rounded-xl border-2 border-emerald-700 bg-white px-3 text-xl font-bold text-teal-950 disabled:opacity-50";
const panel="space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5";
const stages=["Misi","Susun papan","Cari jiran","Lompat sama jauh","Pengukuhan","Pilihan","Pilihan","Refleksi"];
function GardenScene(){
 return <svg viewBox="0 0 540 236" role="img" aria-label="Suku Penyu memegang papan tanda kosong di tepi laluan Kebun Suku. Di belakangnya, papan tanda dibawa dengan troli. Suku menuju ke ruang kosong di tepi batas." className="w-full rounded-2xl border border-teal-100">
 <rect width="540" height="236" rx="16" fill="#dbf6e6"/>
 <circle cx="454" cy="43" r="25" fill="#ffdc86"/>
 <path d="M0 114Q100 68 207 113T393 104Q470 76 540 108V236H0Z" fill="#9bd57c"/>
 <path d="M0 151Q170 114 273 151T540 137V236H0Z" fill="#68ae6d"/>
 <path d="M270 236C356 181 337 147 366 104C363 143 426 159 540 183V236Z" fill="#f9dfac"/>
 <ellipse cx="351" cy="174" rx="12" ry="4" fill="#855b42"/><path d="M387 175Q423 194 489 204" fill="none" stroke="#be915f" strokeWidth="3" strokeDasharray="6 12"/>
 {[12,70,120,403,450,500].map((x,i)=><g key={x} transform={`translate(${x} ${i<3?180+i*10:112+(i-3)*8})`}><ellipse cx="16" cy="16" rx="27" ry="10" fill="#7d4c39"/><path d="M16 15V-4M16 3Q7-15 1-8Q3 2 16 3M16 6Q20-8 31-7Q28 3 16 6" fill="#286850" stroke="#286850" strokeWidth="2"/></g>)}
 {[{x:366,y:101,s:.62},{x:464,y:169,s:.9}].map(({x,y,s})=><g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 4v60" stroke="#73452c" strokeWidth="6" strokeLinecap="round"/><rect x="-27" width="54" height="29" rx="6" fill="#ffe8bf" stroke="#73452c" strokeWidth="4"/></g>)}
 <g transform="translate(105 142)" stroke="#534630" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
 <ellipse cx="28" cy="45" rx="39" ry="8" fill="#37664b" opacity=".45" stroke="none"/>
 <path d="M12 21l9-33 9 3-8 31m9-1 3-33 10 1-3 32" fill="#ffe8bf"/>
 <path d="M0 11h55l-6 21H7zm55 12h12l10-11" fill="#d88d53"/>
 <circle cx="14" cy="39" r="7" fill="#604438"/><circle cx="44" cy="39" r="7" fill="#604438"/>
 </g>
 <g transform="translate(180 62)" stroke="#195845" strokeWidth="3" strokeLinejoin="round">
 <ellipse cx="48" cy="143" rx="66" ry="11" fill="#407958" opacity=".52" stroke="none"/>
 <path d="M-4 108l-13 5 12 6M28 112l-4 21q6 9 22 2l4-10M64 115l3 22q12 8 22-1l-2-17" fill="#74c476"/>
 <path d="M8 112q-12-47 29-58 38-9 53 24l-4 40q-36 25-78-6Z" fill="#358b68"/>
 <path d="M38 64l-12 22 21 21 29-11 2-24-20-12ZM26 86L9 91m38 17-5 18m34-30 12 8" stroke="#a7df86" fill="none"/>
 <path d="M69 82q-2-29 15-37l26 11-14 46Z" fill="#74c476"/>
 <path d="M57 43q-3-32 40-36 34 2 39 23l10 10q-8 8-21 7-7 18-30 17-24-1-38-21Z" fill="#9bdb83"/>
 <path d="M123 38q8 4 15 1" fill="none" strokeLinecap="round"/>
 <ellipse cx="113" cy="28" rx="4" ry="6" fill="#183f33" stroke="none"/><circle cx="114" cy="26" r="1.3" fill="white" stroke="none"/>
 <path d="M83 83q11 4 28-7l13 10q-13 18-34 17" fill="#9bdb83"/>
 <path d="M121 75v58" stroke="#73452c" strokeWidth="7" strokeLinecap="round"/>
 <path d="M91 62q0-4 5-4h51l13 14-13 14H96q-5 0-5-4Z" fill="#ffe8bf" stroke="#73452c" strokeWidth="4"/>
 <path d="M106 68h21m-26 9h34" stroke="#c58c58" strokeWidth="2" strokeLinecap="round"/>
 <path d="M114 88q7-9 15-5 5 5-3 11" fill="#9bdb83"/>
 </g>
 </svg>;
}
function Signs({values,caption,tone="teal",pointer,labels}){
 const tint=tone==="gold"?"bg-amber-50 text-amber-950":"bg-teal-50 text-teal-950";
 return <figure className={`rounded-xl p-3 ${tint}`}>
 {caption&&<figcaption className="mb-2 font-bold">{caption}</figcaption>}
 <ol className="m-0 flex list-none items-start gap-1 p-0 sm:gap-2" aria-label={caption||"Rangkaian papan tanda"}>
 {values.map((n,i)=><li key={i} className="flex min-w-0 flex-1 items-start gap-1">
 <div className="min-w-0 flex-1 text-center"><div className={`flex min-h-11 items-center justify-center rounded-lg border-2 px-0.5 text-base font-extrabold leading-none sm:text-xl ${n==null?"border-dashed border-amber-700 bg-white":"border-[#9e7144] bg-[#ffedca]"} ${pointer===i?"outline outline-2 outline-teal-700 outline-offset-2":""}`} aria-label={n==null?"Tempat kosong":String(n)}>{n??"?"}</div>{labels?.[i]&&<div className="mt-1 text-xs font-bold sm:text-sm">{labels[i]}</div>}</div>
 {i<values.length-1&&<span className="pt-2 font-bold" aria-hidden="true">→</span>}
 </li>)}
 </ol>
 </figure>;
}
function JumpDiagram({n,up,down}){
 const marks=Array.from({length:2*n+1},(_,i)=>i);
 return <figure className="space-y-2 rounded-xl border border-emerald-200 bg-teal-50 p-2 sm:p-4">
 <figcaption className="font-bold">Setiap lengkung melompat {n} petak.</figcaption>
 <svg viewBox="0 0 324 130" role="img" aria-label={`Menaik: ${up.join(", ")}. Menurun: ${down.join(", ")}. Setiap lompatan meliputi ${n} petak pada garis.`} className="w-full">
 {[up,down].map((row,i)=><g key={i} transform={`translate(0 ${i*62})`}>
 <line x1="28" y1="38" x2="296" y2="38" stroke="#326e5c" strokeWidth="2"/>
 {marks.map(j=><line key={j} x1={28+268*j/(2*n)} y1={j%n===0?33:36} x2={28+268*j/(2*n)} y2={j%n===0?44:41} stroke="#326e5c" strokeWidth="2"/>)}
 {[28,162].map(x=><g key={x} transform={`translate(${x} 0)`}>
 <path d={i?"M134 34Q67-10 3 34":"M0 34Q67-10 131 34"} fill="none" stroke={i?"#944400":"#09624d"} strokeWidth="2.5"/>
 <path d={i?"M10 25L2 34l11 1":"M121 25l11 9-11 1"} fill="none" stroke={i?"#944400":"#09624d"} strokeWidth="2.5" strokeLinecap="round"/>
 </g>)}
 {(i?[...row].reverse():row).map((val,j)=><text key={val} x={28+j*134} y="58" textAnchor="middle" fill="#183d32" fontWeight="700" fontSize="16">{val}</text>)}
 </g>)}
 </svg>
 <p className="text-sm">Atas: menaik ke kanan. Bawah: menurun ke kiri.</p>
 </figure>;
}
function Question({q,next,lastLabel,onCorrect}){
 const [chosen,C]=useState([]),[wrong,W]=useState(false);
 const sorted=q.kind==="sort",length=sorted?q.answer.length:1,done=chosen.length===length;
 const pick=n=>{if(done)return;const expected=sorted?q.answer[chosen.length]:q.answer;if(n===expected){C([...chosen,n]);W(false);if(chosen.length+1===length)onCorrect?.();}else W(true);};
 const values=sorted?Array.from({length},(_,i)=>chosen[i]):q.sequence.map((n,i)=>i===q.gapAt?chosen[0]:n);
 return <div className={panel}>
 <p className="text-xl font-bold leading-snug">{q.prompt}</p>
 <Signs values={values} caption={sorted?"Tanda yang kamu susun":"Cari papan yang hilang"} pointer={done?undefined:sorted?chosen.length:q.gapAt}/>
 <div className="flex flex-wrap gap-2" aria-label="Pilihan nombor">{q.choices.map(n=><button type="button" className={tile} key={n} disabled={done||chosen.includes(n)} onClick={()=>pick(n)}>{n}</button>)}</div>
 <p role="status" className={`rounded-lg text-base ${done?"bg-emerald-100 p-2":wrong?"bg-amber-100 p-2":""}`}>{done?q.explanation:wrong?q.hint:sorted&&chosen.length?`${chosen.length} daripada ${length} papan sudah disusun.`:""}</p>
 {done&&<button type="button" className={action} onClick={next}>{lastLabel||"Seterusnya"}</button>}
 </div>;
}
export default function SusunanNomborPreview(){
 const [step,S]=useState(0),[index,I]=useState(0),[model,M]=useState(0),[practice,R]=useState(false),[hint,H]=useState(false);
 const celebration=useDraftPracticeCelebration(step===4||step===6?step+":"+index:null);
 const [n,up,down]=susunan.stages[2].models[model];
 const phase=step===0?0:step<3||step===3&&!practice?1:step===3?2:step===8?3:4;
 return <section aria-label="Pratonton Susunan Nombor" className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-teal-200 bg-emerald-50 p-3 text-teal-950 sm:p-7">
 <header className="space-y-2 rounded-xl bg-teal-950 p-4 text-white sm:p-5">
 <p className="text-sm font-bold text-emerald-100">Kebun Suku Penyu · Susunan Nombor</p>
 <h2 className="text-xl font-bold leading-tight sm:text-3xl">{step===7?"Misi selesai!":step===0?susunan.title:step===8?"Ingat":stages[step]}</h2>
 </header>
 <SukuTrail stage={phase} furthest={phase} complete={step===7}/>
 {step===0&&<><MissionStoryFrame><GardenScene/></MissionStoryFrame><div className={panel}><div><h3 className="font-bold">Cerita permulaan</h3><p>{susunan.story}</p></div><div><h3 className="font-bold">Misi kamu</h3><p className="text-lg font-semibold">“{susunan.mission}”</p></div><button type="button" className={action} onClick={()=>S(1)}>Mula pengembaraan</button></div></>}
 {step===1&&<><div className="grid gap-2 sm:grid-cols-2"><Signs values={[14,15,16]} caption="Menaik: kecil ke besar"/><Signs values={[16,15,14]} tone="gold" caption="Menurun: besar ke kecil"/></div><Question key="demo-1" q={demo[0]} next={()=>S(2)} lastLabel="Cari nombor jiran"/></>}
 {step===2&&<div className={panel}><p className="text-lg">Lihat papan 30 dan dua jirannya.</p><Signs values={[29,30,31]} caption="Nombor jiran bagi 30" pointer={1} labels={["Sebelum","Di antara","Selepas"]}/><p>29 sebelum 30. 31 selepas 30. 30 di antara 29 dengan 31.</p><button type="button" className={action} onClick={()=>S(3)}>Lompat pada laluan</button></div>}
 {step===3&&!practice&&<div className={panel}><p>Lihat satu jenis lompatan pada satu masa.</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Pilih saiz lompatan">{susunan.stages[2].models.slice(0,4).map(([size],i)=><button type="button" key={size} className={tile} aria-pressed={i===model} style={i===model?{backgroundColor:"#a7f3d0"}:undefined} onClick={()=>M(i)}>{size} petak</button>)}</div><JumpDiagram n={n} up={up} down={down}/><button type="button" className={action} onClick={()=>R(true)}>Cuba satu lompatan</button></div>}
 {step===3&&practice&&<Question key="demo-2" q={demo[1]} next={()=>S(8)} lastLabel="Buka kad imbas"/>}
 {step===8&&<RecallReveal prompt="Nombor manakah yang betul-betul sebelum 30?" answer="29 ialah nombor betul-betul sebelum 30." revealed={hint} onReveal={()=>H(v=>!v)} onNext={()=>S(4)}/>}
 {step===4&&<><p className="font-bold">Latihan {index+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Question key={core[index].id} q={core[index]} onCorrect={celebration.reward} next={()=>index===4?(I(0),S(5)):I(index+1)}/></>}
 {step===5&&<div className={panel}><p>Lima latihan selesai. Mahu cuba laluan pilihan?</p><div className="flex flex-wrap gap-2"><button type="button" className={action} onClick={()=>S(6)}>Cuba 5 soalan pilihan</button><button type="button" className={tile} onClick={()=>S(7)}>Tamat pengembaraan</button></div></div>}
 {step===6&&<><p className="font-bold">Soalan pilihan {index+1} daripada 5</p>{index===2&&<JumpDiagram n={4} up={susunan.stages[2].models[4][1]} down={susunan.stages[2].models[4][2]}/>}<PracticeSoundSwitch celebration={celebration}/><Question key={bonus[index].id} q={bonus[index]} onCorrect={celebration.reward} next={()=>index===4?S(7):I(index+1)}/></>}
 {step===7&&<p className={`${panel} text-xl font-bold`}>{susunan.reflection}</p>}
 <p className="text-sm">Pratonton draf · Narasi Suku belum dijana · Tiada TP, XP atau syiling</p>
 </section>;
}
