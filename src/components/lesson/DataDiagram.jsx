import React from "react";
import "./dataTeachingCue.css";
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
function Tally({n,teacher}){
 const groups=Math.ceil(n/5),w=Math.max(60,groups*60);
 if(n===0)return <span className="text-sm">Tiada tanda</span>;
 const label=teacher&&teacher.progress<2?(teacher.progress===0?"Belum ada tanda":"empat garis tegak"):Array.from({length:groups},(_,g)=>Math.min(5,n-g*5)===5?"empat garis tegak dan satu garis silang":Array(Math.min(4,n-g*5)).fill("garis tegak").join(", ")).join("; ");
 return <svg role="img" aria-label={label} viewBox={`0 0 ${w} 28`} className="h-7 max-w-full">
 {Array.from({length:groups},(_,g)=>{const c=Math.min(5,n-5*g),x=g*60;return <g key={g} data-data-teacher-focus={teacher?.focus==="five"?"five":undefined} stroke={teacher?.focus==="five"?"#1d4ed8":"#12304d"} strokeWidth={teacher?.focus==="five"?4:2.8} strokeLinecap="round">
 {(!teacher||teacher.progress>0)&&Array.from({length:Math.min(4,c)},(_,j)=><path key={j} data-data-teacher-focus={teacher?.focus==="four"?"four":undefined} stroke={teacher?.focus==="four"?"#1d4ed8":undefined} strokeWidth={teacher?.focus==="four"?4:undefined} d={`M${x+9+j*10} 4v20`}/>)}
 {c===5&&(!teacher||teacher.progress>=2)&&<path data-gundal-lima data-data-teacher-focus={teacher?.focus==="diagonal"?"diagonal":undefined} pathLength="1" stroke={teacher?.focus==="diagonal"?"#1d4ed8":undefined} strokeWidth={teacher?.focus==="diagonal"?4.2:undefined} d={`M${x+4} 23l40 -18`}/>}
 </g>;})}</svg>;
}
function Table({spec,override,done=false,teacher}){
 return <div className="overflow-x-auto"><table className="mx-auto w-full table-fixed border-collapse rounded-xl bg-white text-left text-sm">
 <caption className="mb-2 text-center font-extrabold">{spec.title}</caption>
 <thead><tr>{["Kumpulan","Gundal","Bilangan"].map(x=><th key={x} scope="col" className="border border-sky-100 px-1 py-2 text-center">{x}</th>)}</tr></thead>
 <tbody>{Object.entries(override||spec.groups).map(([label,n])=><tr key={label}><th scope="row" className="break-words border border-sky-100 p-2">{label}</th><td className="border border-sky-100 p-1"><Tally n={n} teacher={teacher}/></td><td className="border border-sky-100 p-1 text-center font-bold">{dataTallyCountVisible(spec,done)?String(n):<span aria-label="Belum diisi">—</span>}</td></tr>)}</tbody></table></div>;
}
function Pictograph({spec,onPick,task,selected=[],done,talking,teacher}){
 const assemble=spec.kind==="assemble-pictograph", unitControls=Boolean(onPick&&task&&!assemble);
 const same=(item,label)=>base(item)===label.toLowerCase();
 return <div className="space-y-2">
 <p data-data-teacher-focus={teacher?.focus==="title"?"title":undefined} className={"rounded-lg text-base font-extrabold "+(teacher?.focus==="title"?"outline outline-2 outline-offset-2 outline-blue-700":"")}>{spec.title}</p>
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
export default function DataDiagram({spec,task,onPick,selected=[],done=false,talking,groupCue,teacher}){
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
 else if(spec.kind==="tally-table")body=<>{progressive&&<Objects items={task.items} onPick={onPick} selected={selected} talking={talking}/>}<Table spec={spec} done={done} teacher={teacher?.target==="tally"?teacher:undefined} override={progressive?{[Object.keys(spec.groups)[0]]:selected.length}:null}/></>;
 else if(spec.kind==="pictograph"||spec.kind==="assemble-pictograph")body=<Pictograph {...{spec,onPick,task,selected,done,talking,teacher}}/>;
 else if(spec.kind==="one-to-one")body=<Pair spec={spec}/>;
 if(!body)return null;
 return <div className={panel+(teacher?" sq-data-guide":"")} data-data-teacher-manual={teacher?.manual?"true":undefined} data-suku-actions={onPick?groupCue:undefined}>{body}</div>;
}
const stories={
 "bab8-kumpul-data":{name:"Pondok Kebun",title:"Buah di pondok",fruitStory:true},
 "bab8-piktograf":{name:"Pondok Kebun",title:"Buah kegemaran",groups:{Epal:3,Pisang:2,Mangga:1},pictograph:true},
 "bab8-selesaikan":{name:"Hentian Sekolah",title:"Cara murid ke sekolah",groups:{"Bas sekolah":6,Basikal:2,"Jalan kaki":1}},
};
const baskets=[
 {id:"basket-mangga",category:"mangga",label:"Mangga",x:8},
 {id:"basket-pisang",category:"pisang",label:"Pisang",x:158},
];
const storyFruit=[
 ["m01","mangga"],["p01","pisang"],["m02","mangga"],["m03","mangga"],
 ["p02","pisang"],["m04","mangga"],["m05","mangga"],["m06","mangga"],
];
const storyGroups=Object.fromEntries(baskets.map(({label,category})=>
 [label,storyFruit.filter(([,fruitCategory])=>fruitCategory===category).length]));
function StoryFruit({fruit,category,x,y}) {
 return <g data-story-fruit={fruit} data-story-category={category} transform={`translate(${x} ${y}) scale(0.66)`}>
 {category==="mangga"?<><path d="M-9 3C-12-5-4-11 4-9S12 1 6 7s-13 5-15-4Z" fill="#ffac2a" stroke="#9d420d"/><path d="M1-9Q6-15 11-12Q8-8 1-9Z" fill="#247349"/></>:<path d="M-10-3Q-3 5 7-3L9-8 12-6Q13 4 4 8Q-6 11-11 1Z" fill="#ffe15c" stroke="#906219" strokeWidth="1.4"/>}
 </g>;
}
function FruitStory({ending}) {
 return <svg data-data-fruit-story width="100%" viewBox="0 0 300 140" role="img"
   aria-label={ending?"Buah telah diasingkan ke dalam bakul Mangga dan bakul Pisang":"Buah di atas meja; bakul Mangga dan bakul Pisang masih kosong"}>
  <rect width="300" height="140" rx="12" fill="#fcead0"/>
  <rect y="29" width="300" height="111" rx="8" fill="#e8ba86"/>
  {!ending&&<g data-story-loose>{storyFruit.map(([fruit,category],i)=><StoryFruit key={fruit} {...{fruit,category}} x={25+i*36} y={40+(i%2)*13}/>)}</g>}
  {baskets.map(({id,category,label,x})=><g key={id} data-story-basket={id} transform={`translate(${x} 69)`}>
   <path d="M0 0H134L124 62H10Z" stroke="#733e18" strokeWidth="2" fill="#f1cf9c"/>
   <path d="M3 15H131M8 48H126" stroke="#ba804b" strokeWidth="1"/>
   {ending&&storyFruit.filter(([,c])=>c===category).map(([fruit],i)=>
    <StoryFruit key={fruit} {...{fruit,category}} x={22+(category==="pisang"?24:18)*i} y={22}/>)}
   <rect x="29" y="38" width="76" height="21" rx="6" fill="#fff8e9" stroke="#733e18"/>
   <text x="67" y="53" textAnchor="middle" fontSize="14" fontWeight="700" fill="#502910">{label}</text>
  </g>)}
 </svg>;
}

export function DataStoryFrame({mission,ending=false,scene}){
 const [failed,setFailed]=React.useState(null);
 const d=stories[mission];if(!d)return null;
 const groups=d.fruitStory?storyGroups:d.groups;
 const rows=ending?groups:Object.fromEntries(Object.keys(groups).map(x=>[x,0]));
 const showArt=Boolean(scene?.url&&failed!==scene.url);
 return <div data-story-panel data-data-story-phase={ending?"akhir":"mula"} data-data-story-mode={showArt?"3d":"fallback"} className="mx-auto overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-b from-sky-100 via-white to-emerald-50 p-3">
 {showArt&&<img key={scene.url} data-data-story-illustration src={scene.url} alt={scene.alt} width={scene.width} height={scene.height}
   className="mb-3 block h-auto w-full rounded-lg" onError={()=>setFailed(scene.url)}/>}
 {scene?.url&&!showArt&&<small role="status" className="mb-2 block text-slate-700">Ilustrasi tidak dapat dimuat. Rajah masih boleh dibaca.</small>}
 <p className="rounded-t-lg bg-amber-200 py-2 text-center font-black text-amber-950">{d.name}</p>
 {d.fruitStory&&<FruitStory ending={ending}/>}
 {d.pictograph?<Pictograph spec={{title:d.title,key:"1 gambar murid = 1 orang",groups:rows}}/>:
 <Table spec={{title:d.title,groups:rows,revealCounts:ending}}/>}
 </div>;
}

