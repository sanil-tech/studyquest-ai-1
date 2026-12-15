import React from "react";
import { dataTallyCountVisible } from "../../data/kssr/dataTallyVisibility.mjs";
const panel="mx-auto max-w-xl space-y-3 rounded-2xl border border-sky-200 bg-sky-50 p-3";
const touch="min-h-11 min-w-11 rounded-lg border border-sky-300 bg-white p-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-700";
const icons={"mangga":"🥭","pisang":"🍌","epal":"🍎","bola":"⚽","gasing":"🪀","layang-layang":"🪁","bas sekolah":"🚌","basikal":"🚲","jalan kaki":"👣","murid":"👤","botol":"🧴","tin":"🥫","pensel":"✏️","pemadam":"▰","cawan":"🥛","daun hijau":"🍃","daun kuning":"🍂","kucing":"🐈","ikan":"🐟"};
const base=x=>String(x).toLowerCase().replace(/^[a-z]:\s*/i,"").replace(/ [a-z0-9]$/i,"");
export const dataIcon=x=>icons[base(x)]||"";
function Pupil(){return <svg aria-hidden="true" viewBox="0 0 24 24" className="inline-block size-5 text-sky-800 sm:size-6"><circle cx="12" cy="6.5" r="4" fill="currentColor"/><path d="M4 22v-3a8 8 0 0 1 16 0v3z" fill="currentColor"/></svg>;}
function Objects({items,onPick,selected=[],talking}){
 return <ul className="flex flex-wrap justify-center gap-2" aria-label="Gambar dalam rajah">{items.map((item,i)=>{const icon=dataIcon(item);
 const render=<><span className="block text-2xl" aria-hidden="true">{icon||"●"}</span><span className="block text-xs font-semibold">{onPick?base(item):item}</span></>;
 return <li key={item+"-"+i}>{onPick?<button type="button" aria-label={item} data-suku-option-speaking={talking===item?"true":undefined} aria-pressed={selected.includes(item)} disabled={selected.includes(item)} className={touch+" disabled:bg-emerald-100"} onClick={()=>onPick(item)}>{render}{selected.includes(item)&&<span aria-hidden="true"> ✓</span>}</button>:<span className="block rounded-lg border border-sky-100 bg-white p-2">{render}</span>}</li>;})}</ul>;
}
function Tally({n}){
 const groups=Math.ceil(n/5),w=Math.max(60,groups*60);
 if(n===0)return <span className="text-sm">Tiada tanda</span>;
 return <svg role="img" aria-label={Array.from({length:groups},(_,g)=>Math.min(5,n-g*5)===5?"empat garis tegak dan satu garis silang":Array(Math.min(4,n-g*5)).fill("garis tegak").join(", ")).join("; ")} viewBox={`0 0 ${w} 28`} className="h-7 max-w-full">
 {Array.from({length:groups},(_,g)=>{const c=Math.min(5,n-5*g),x=g*60;return <g key={g} stroke="#12304d" strokeWidth="2.8" strokeLinecap="round">
 {Array.from({length:Math.min(4,c)},(_,j)=><path key={j} d={`M${x+9+j*10} 4v20`}/>)}
 {c===5&&<path data-gundal-lima d={`M${x+4} 23l40 -18`}/>}
 </g>;})}</svg>;
}
function Table({spec,override,done=false}){
 return <div className="overflow-x-auto"><table className="mx-auto w-full table-fixed border-collapse rounded-xl bg-white text-left text-sm">
 <caption className="mb-2 text-center font-extrabold">{spec.title}</caption>
 <thead><tr>{["Kumpulan","Gundal","Bilangan"].map(x=><th key={x} scope="col" className="border border-sky-100 px-1 py-2 text-center">{x}</th>)}</tr></thead>
 <tbody>{Object.entries(override||spec.groups).map(([label,n])=><tr key={label}><th scope="row" className="break-words border border-sky-100 p-2">{label}</th><td className="border border-sky-100 p-1"><Tally n={n}/></td><td className="border border-sky-100 p-1 text-center font-bold">{dataTallyCountVisible(spec,done)?String(n):<span aria-label="Belum diisi">—</span>}</td></tr>)}</tbody></table></div>;
}
function Pictograph({spec,onPick,task,selected=[],done,talking}){
 const assemble=spec.kind==="assemble-pictograph", unitControls=Boolean(onPick&&task&&!assemble);
 const same=(item,label)=>base(item)===label.toLowerCase();
 return <div className="space-y-2">
 <p className="text-base font-extrabold">{spec.title}</p>
 <p className="flex items-center justify-center gap-2 text-sm font-semibold"><Pupil/>{spec.key}</p>
 <div className="space-y-1" role="group" aria-label={spec.title}>
 {Object.entries(spec.groups).map(([label,n])=>{
 const rowControl=unitControls&&task.items.includes(label);
 const units=assemble?(task?.items||Array.from({length:spec.total},(_,j)=>"petak "+(j+1))):Array.from({length:n},(_,i)=>task?.items.filter(x=>!task.items.includes(label)&&same(x,label))[i]||"");
 const row=<><span className="w-20 shrink-0 break-words text-left text-sm font-bold sm:w-28">{label}</span><span className="flex min-h-9 flex-wrap items-center gap-1" aria-label={n===0&&!assemble?"Tiada gambar":undefined}>
 {units.map((id,i)=>{const fill=!assemble||selected.includes(id)||done&&task?.tapOrder.includes(id),active=onPick&&!rowControl&&id;
 return active?<button key={i} type="button" aria-label={id} data-suku-option-speaking={talking===id?"true":undefined} aria-pressed={selected.includes(id)} disabled={selected.includes(id)} onClick={()=>onPick(id)} className={touch+" !p-1 disabled:bg-emerald-100"}>{fill?<Pupil/>:<span aria-hidden="true">□</span>}</button>:
 <span key={i} role="img" aria-label={fill?"Gambar murid":"Petak kosong"} className={selected.includes(id)?"rounded-md bg-emerald-100":undefined}>{fill?<Pupil/>:<span aria-hidden="true">□</span>}</span>;
 })}{n===0&&!assemble&&<span className="text-slate-500">—</span>}</span></>;
 const cls="flex min-h-11 w-full items-center gap-1 rounded-lg border bg-white p-1 sm:gap-3 sm:p-2";
 return rowControl?<button key={label} type="button" className={cls+" "+touch} data-suku-option-speaking={talking===label?"true":undefined} aria-pressed={selected.includes(label)} disabled={selected.includes(label)} onClick={()=>onPick(label)}>{row}</button>:<div key={label} className={cls}>{row}</div>;
 })}
 </div></div>;
}
function Pair({spec}){
 const left=spec.left,right=spec.right,n=Math.max(left.count,right.count);
 return <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] gap-1 text-sm"><b>{left.label}</b><span/><b>{right.label}</b>
 {Array.from({length:n},(_,i)=><React.Fragment key={i}><span aria-label={i<left.count?left.label:"Tiada gambar"}>{i<left.count?<span aria-hidden="true">{dataIcon(left.label)||"●"}</span>:"—"}</span><span aria-label={i<left.count&&i<right.count?"Ada pasangan":"Tiada pasangan"}>{i<left.count&&i<right.count?"↔":"—"}</span><span aria-label={i<right.count?right.label:"Tiada gambar"}>{i<right.count?<span aria-hidden="true">{dataIcon(right.label)||"●"}</span>:"—"}</span></React.Fragment>)}</div>;
}
export default function DataDiagram({spec,task,onPick,selected=[],done=false,talking,groupCue}){
 if(!spec)return null;
 const progressive=task&&spec.kind==="tally-table"&&task.tapOrder.length>1;
 let body;
 if(spec.kind==="objects")body=<Objects items={spec.objects}/>;
 else if(spec.kind==="sort"){
  const remaining=(task?task.items:spec.objects).filter(x=>!selected.includes(x));
  body=<><Objects items={remaining} onPick={onPick} talking={talking}/><div className="flex flex-wrap justify-center gap-2">{spec.categories.map(k=>{
   const inside=selected.filter(x=>base(x)===k.toLowerCase());
   return <div key={k} className="rounded-lg bg-amber-100 p-2 font-bold"><p><span aria-hidden="true">🧺 {dataIcon(k)} </span>{k}</p>{inside.length>0&&<Objects items={inside.map(base)}/>}</div>;
  })}</div></>;
 }
 else if(spec.kind==="tally")body=<Table spec={{title:spec.category,groups:{[spec.category]:spec.total},revealCounts:false}}/>;
 else if(spec.kind==="tally-table")body=<>{progressive&&<Objects items={task.items} onPick={onPick} selected={selected} talking={talking}/>}<Table spec={spec} done={done} override={progressive?{[Object.keys(spec.groups)[0]]:selected.length}:null}/></>;
 else if(spec.kind==="pictograph"||spec.kind==="assemble-pictograph")body=<Pictograph {...{spec,onPick,task,selected,done,talking}}/>;
 else if(spec.kind==="one-to-one")body=<Pair spec={spec}/>;
 if(!body)return null;
 return <div className={panel} data-suku-actions={onPick?groupCue:undefined}>{body}</div>;
}
const stories={
 "bab8-kumpul-data":{name:"Pondok Kebun",title:"Buah di pondok",groups:{Mangga:6,Pisang:2},loose:["mangga","pisang","mangga","mangga","pisang","mangga","mangga","mangga"]},
 "bab8-piktograf":{name:"Pondok Kebun",title:"Buah kegemaran",groups:{Epal:3,Pisang:2,Mangga:1},pictograph:true},
 "bab8-selesaikan":{name:"Hentian Sekolah",title:"Cara murid ke sekolah",groups:{"Bas sekolah":6,Basikal:2,"Jalan kaki":1}},
};
export function DataStoryFrame({mission,ending=false}){
 const d=stories[mission];if(!d)return null;
 const rows=ending?d.groups:Object.fromEntries(Object.keys(d.groups).map(x=>[x,0]));
 return <div data-story-panel className="mx-auto overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-b from-sky-100 via-white to-emerald-50 p-3">
 <p className="rounded-t-lg bg-amber-200 py-2 text-center font-black text-amber-950">{d.name}</p>
 {d.loose&&!ending&&<Objects items={d.loose}/>}
 {d.pictograph?<Pictograph spec={{title:d.title,key:"1 gambar murid = 1 orang",groups:rows}}/>:
 <Table spec={{title:d.title,groups:rows,revealCounts:ending}}/>}
 </div>;
}

