import React,{useState} from "react";
import {susunan,demo,core,bonus} from "@/data/susunanNombor.mjs";
const action="rounded-xl bg-teal-800 px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const tile="min-h-12 min-w-12 rounded-lg border-2 border-emerald-700 bg-white px-3 text-lg font-bold text-teal-950 disabled:opacity-50";
function Question({q,next,lastLabel}){
 const [chosen,C]=useState([]),[wrong,W]=useState(false);
 const sorted=q.kind==="sort",length=sorted?q.answer.length:1,done=chosen.length===length;
 const pick=n=>{if(done)return;const expected=sorted?q.answer[chosen.length]:q.answer;if(n===expected){C([...chosen,n]);W(false);}else W(true);};
 return <div className="space-y-4">
 <p className="text-xl font-bold">{q.prompt}</p>
 <ol className="flex flex-wrap gap-2" aria-label={sorted?"Susunan pilihan kamu":"Rangkaian nombor"}>
 {(sorted?Array.from({length},(_,i)=>chosen[i]):q.sequence.map((n,i)=>i===q.gapAt?chosen[0]:n)).map((n,i)=><li key={i} className="min-w-12 rounded-lg bg-teal-100 px-2 py-3 text-center font-bold" aria-label={n===undefined?"Tempat kosong":String(n)}>{n??"?"}</li>)}
 </ol>
 <div className="flex flex-wrap gap-2">{q.choices.map(n=><button type="button" className={tile} key={n} disabled={done||chosen.includes(n)} onClick={()=>pick(n)}>{n}</button>)}</div>
 <p role="status" className="min-h-6">{done?q.explanation:wrong?q.hint:""}</p>
 {done&&<button type="button" className={action} onClick={next}>{lastLabel||"Seterusnya"}</button>}
 </div>;
}
export default function SusunanNomborPreview(){
 const [step,S]=useState(0),[index,I]=useState(0);
 return <section aria-label="Pratonton Susunan Nombor" className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-teal-200 bg-emerald-50 p-4 text-teal-950 sm:p-8">
 <p className="text-sm font-bold">Kebun Suku Penyu · Susunan Nombor</p>
 <h2 className="text-2xl font-bold">{step===7?"Misi selesai!":susunan.title}</h2>
 {step===0&&<><p className="text-lg">{susunan.mission}</p><button type="button" className={action} onClick={()=>S(1)}>Mula pengembaraan</button></>}
 {step===1&&<><h3 className="text-lg font-bold">{susunan.stages[0].title}</h3><p>{susunan.stages[0].text}</p><p>{susunan.stages[0].example}</p><Question key="demo-1" q={demo[0]} next={()=>S(2)} lastLabel="Cari nombor jiran"/></>}
 {step===2&&<><h3 className="text-lg font-bold">{susunan.stages[1].title}</h3><p>{susunan.stages[1].text}</p><p>{susunan.stages[1].example}</p><button type="button" className={action} onClick={()=>S(3)}>Lompat pada laluan</button></>}
 {step===3&&<><h3 className="text-lg font-bold">{susunan.stages[2].title}</h3><p>{susunan.stages[2].text}</p><div className="grid gap-2 sm:grid-cols-2">{susunan.stages[2].models.slice(0,4).map(([n,up,down])=><p className="rounded-lg bg-white p-3" key={n}><b>Langkah {n}</b><br/>Menaik: {up.join(", ")}<br/>Menurun: {down.join(", ")}</p>)}</div><Question key="demo-2" q={demo[1]} next={()=>S(4)} lastLabel="Mula pengukuhan"/></>}
 {step===4&&<><p>Latihan {index+1} daripada 5</p><Question key={core[index].id} q={core[index]} next={()=>index===4?(I(0),S(5)):I(index+1)}/></>}
 {step===5&&<><p>Lima latihan selesai. Mahu cuba laluan pilihan?</p><div className="flex flex-wrap gap-2"><button type="button" className={action} onClick={()=>S(6)}>Cuba 5 soalan pilihan</button><button type="button" className={tile} onClick={()=>S(7)}>Tamat pengembaraan</button></div></>}
 {step===6&&<><p>Soalan pilihan {index+1} daripada 5</p>{index===2&&<p>Contoh langkah 4: 18, 22, 26. Lompat empat setiap kali.</p>}<Question key={bonus[index].id} q={bonus[index]} next={()=>index===4?S(7):I(index+1)}/></>}
 {step===7&&<p className="text-xl">{susunan.reflection}</p>}
 <p className="text-sm">Pratonton draf. Audio belum dijana. Tiada TP, XP atau syiling.</p>
 </section>;
}
