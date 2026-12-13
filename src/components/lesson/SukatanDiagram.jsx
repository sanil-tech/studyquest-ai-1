import React from "react";

const COLORS={biru:"#2563eb",kuning:"#cb8100",jingga:"#ea580c",ungu:"#7e22ce",hijau:"#15803d",merah:"#dc2626"};
const color=(label,i)=>Object.keys(COLORS).find(c=>label?.toLowerCase().includes(c)) ? COLORS[Object.keys(COLORS).find(c=>label.toLowerCase().includes(c))] : ["#0369a1","#a16207","#15803d","#7e22ce"][i%4];
const chart="mx-auto mb-2 max-w-lg rounded-2xl border bg-slate-50 p-3 sm:p-5";
const labelClass="text-sm font-bold text-slate-800";
export const sukatanIcon=(obj="")=>{const name=obj.toLowerCase();
 if(/pokok kelapa|kelapa/.test(name))return "🌴";
 if(/pisang/.test(name))return "🌿";
 if(/betik/.test(name))return "🟠";
 if(/mangga/.test(name))return "🥭";
 if(/kotak|paket/.test(name))return "📦";
 if(/buku/.test(name))return "📚";
 if(/jarak|pintu/.test(name))return "🚪";
 if(/bakul/.test(name))return "🧺";
 if(/beg|kantung/.test(name))return "🎒";
 if(/guli/.test(name))return "🔵";
 if(/penimbang/.test(name))return "⚖️";
 if(/pembaris/.test(name))return "📏";
 if(/cawan|susu|air|gelas/.test(name))return "🥛";
 if(/kiub|blok/.test(name))return "🟦";
 if(/klip/.test(name))return "📎";
 if(/jengkal/.test(name))return "🖐️";
 if(/langkah/.test(name))return "👣";
 if(/depa/.test(name))return "🤸";
 if(/tali|reben/.test(name))return "🎗️";
 if(/pir/.test(name))return "🍐";
 if(/jambu/.test(name))return "🍏";
 if(/patung/.test(name))return "🧸";
 if(/batu/.test(name))return "🪨";
 if(/span/.test(name))return "🧽";
 return "";
};
const stroke="#155e75";
const textProps={fontSize:13,fontWeight:700,fill:"#0f172a",textAnchor:"middle"};
const boundary=show=>show?"ring-2 ring-sky-500 ring-offset-2":"";
function units(n,unit,_max=8,size=1,x=0,y=0){
 const w=32*size;
 return Array.from({length:n},(_,i)=>{
  const start=x+i*w;
  return <g key={i} aria-hidden="true">
  {/klip/.test(unit)?<><rect x={start+0.8} y={y+2} rx={6} width={w-1.6} height={14*size} stroke={stroke} fill="#fff" strokeWidth="1.6"/><path d={`M${start+w*.72} ${y+6*size} h-${w*.48} q-${w*.26} 0 -${w*.13} ${3*size} H${start+w*.72}`} fill="none" stroke={stroke} strokeWidth="1.1"/></>:
  /cawan|gelas/.test(unit)?<><path d={`M${start+4} ${y+2} H${start+w-4} L${start+w-8} ${y+25} H${start+8} Z`} fill="#bae6fd" stroke={stroke}/><path d={`M${start+6} ${y+9} H${start+w-6}`} stroke="#0ea5e9" strokeWidth="2"/></>:
  /guli/.test(unit)?<circle cx={start+w/2} cy={y+11} r={size*9} fill="#0ea5e9" stroke={stroke}/>:
  <rect x={start+2} y={y+2} rx={2} width={Math.max(2,w-4)} height={/batang/.test(unit)?7:16} fill="#7dd3fc" stroke={stroke}/>}
  </g>;
 });
}
function Bars({spec,phase=-1,task,onPick,options=[],done=false}){
 const rows=spec.rows||[];
 const max=Math.max(8,...rows.map(r=>r.amount+(spec.offsets?.[rows.indexOf(r)]||0)));
 const showUnits=Boolean(spec.unit);
 const placements=task?.interaction==="place";
 const measures=task?.interaction==="measure-compare"&&spec.initialCount===0;
 return <div className="space-y-3">{rows.map((r,i)=>{
  const offset=(task?.interaction==="align"?(phase>i?0:spec.offsets?.[i]):spec.offsets?.[i])||0;
  const show=placements?Math.min(phase,r.amount):measures?(done||phase>i?r.amount:0):r.amount;
  const visualChoice=options.includes(r.label)?r.label:options.find(v=>v.toLowerCase()===("ukur "+r.label).toLowerCase()||v.toLowerCase()===("sukat "+r.label).toLowerCase()||v.toLowerCase()===("timbang "+r.label).toLowerCase());
  const measureSize=spec.mode==="body-compare"?r.unitSize/20:spec.mode==="different-units"?r.unitSize/16:1;
  const left=15+(spec.mode==="distance"?0:offset*32);
  const total=spec.mode==="body-compare"?160:r.amount*measureSize*32;
  const displayed=spec.mode==="body-compare"||spec.mode==="different-units"?true:showUnits;
  const focus=(task?.steps?.[phase]?.focus||spec.focus||"").toLowerCase();
 const focusStart=(focus==="mula"||focus.startsWith("pangkal")&&r.label.toLowerCase().includes(focus.replace("pangkal ","")));
  return <div key={r.label} className={`rounded-xl border bg-white p-2 ${boundary(focus&&focus===r.label.toLowerCase())}`}>
   {visualChoice&&onPick?<button className="min-h-11 w-full rounded border p-1 font-bold focus-visible:ring-2" onClick={()=>onPick(visualChoice)}>{visualChoice}</button>:<p className={labelClass}>{spec.mode==="distance"&&spec.origin?spec.origin+" → ":""}{r.label}</p>}
   <svg viewBox={`0 0 ${max*32+35} 58`} className="mx-auto block max-h-20 w-full" aria-hidden="true">
    <path d="M15 0 V56" stroke={focusStart?"#f59e0b":"#64748b"} strokeWidth="2" strokeDasharray="4 3"/>
    {spec.mode==="distance"?<><path d={`M15 29 H${15+total}`} stroke={color(r.label,i)} strokeWidth="5" strokeDasharray="6 5"/><circle cx={15+total} cy="29" r="8" fill={color(r.label,i)}/><text x={15+total} y="25" textAnchor="middle" fontSize="22">{sukatanIcon(r.label)||"●"}</text></>:
     <><rect x={left} y="12" rx="4" width={total} height={showUnits?"13":"24"} fill={color(r.label,i)} />
       {focusStart&&<circle cx={left} cy="23" r="8" fill="#fde68a" stroke="#92400e" strokeWidth="2"/>}
       {(focus==="hujung"||focus==="hujung kanan")&&<path d={`M${left+total} 6 V42`} stroke="#0f172a" strokeWidth="2" strokeDasharray="4 2"/>}
       {displayed&&units(show,spec.unit||"blok",8,measureSize,left,28)}
       {placements&&Array.from({length:r.amount},(_,j)=><rect key={j} x={left+j*32} y="27" width="32" height="20" fill="none" stroke="#64748b" strokeDasharray="3 2"/>)}</>}
   </svg>
   {showUnits&&show>0&&(spec.mode==="record"||spec.mode==="match"||spec.mode==="add")&&<span className={labelClass}>{show} {spec.unit}</span>}
  </div>;
 })}</div>;
}
function Heights({spec}){
 return <svg viewBox="0 0 340 130" className="mx-auto block max-h-44 w-full" aria-hidden="true">
 <path d="M15 105 H325" stroke="#334155" strokeWidth="3"/>{spec.rows.map(({label,amount},i)=>{const x=(i+1)*340/(spec.rows.length+1),y=105-amount*11;return <g key={label}>
 <path d={`M${x} 105 V${y}`} stroke={color(label,i)} strokeWidth="11" strokeLinecap="round"/>
 <path d={`M${x-15} ${y} H${x+15}`} stroke="#334155" strokeWidth="2" strokeDasharray="2 1"/>
 {sukatanIcon(label)&&<text x={x} y={y+5} textAnchor="middle" fontSize="27">{sukatanIcon(label)}</text>}
 <text x={x} y="124" {...textProps}>{label}</text>
 </g>})}</svg>;
}
function FruitShape({x,y,label}) {
 const name=label.toLowerCase();
 if(name==="betik")return <g transform={`translate(${x} ${y})`}><ellipse rx="23" ry="12" transform="rotate(12)" fill="#f97316" stroke="#166534" strokeWidth="2"/><ellipse rx="13" ry="6" transform="rotate(12)" fill="#ffedd5"/>{[-8,-3,2,7].map((p,i)=><circle key={p} cx={p} cy={i%2?2:-1} r="1.7" fill="#431407"/>)}</g>;
 if(name==="mangga")return <g transform={`translate(${x} ${y})`}><path d="M-14 4 Q-19 -9 -8 -12 Q3 -17 11 -9 Q17 -2 8 5 Q2 10 -9 10 Z" fill="#fbbf24" stroke="#a16207" strokeWidth="2"/><path d="M3 -11 Q9 -20 16 -16 Q11 -12 3 -11" fill="#15803d"/></g>;
 return <text x={x} y={y+8} fontSize="25" textAnchor="middle">{sukatanIcon(label)||"◉"}</text>
}
function Pan({spec,phase=-1,task}){
 const unitsMode=spec.mode==="units";
 const count=task?.interaction==="add-weight"?Math.min(phase,spec.total):spec.placed;
 const live=task?.interaction==="weigh"&&phase>=0;
 const xL=85,xR=255;
 const both=live?phase>=2:spec.showObjects;
 const tilt=unitsMode?(count===spec.total?0:-1):live?(both?spec.tilt:phase===1?-1:0):both?spec.tilt:0;
 const yL=68-tilt*15,yR=68+tilt*15;
 const left=unitsMode?spec.object:spec.left;
 return <svg viewBox="0 0 340 158" className="mx-auto block max-h-48 w-full" aria-hidden="true">
 <path d="M170 67 L148 139 H192 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2"/>
 <path d={`M${xL} ${yL} L${xR} ${yR}`} stroke="#0f766e" strokeWidth="8" strokeLinecap="round"/>
 {[{x:xL,y:yL,label:left,present:unitsMode||both||(live&&phase>=1)},{x:xR,y:yR,label:unitsMode?spec.unit:spec.right,present:both&& !unitsMode}].map(({x,y,label,present},i)=><g key={x}>
 <path d={`M${x-60} ${y+25} Q${x} ${y+39} ${x+60} ${y+25}`} fill="#cbd5e1" stroke="#334155" strokeWidth="3"/>
 <text x={x} y={146} {...textProps}>{label}</text>
 {present&&<FruitShape {...{x,y:y+13,label}}/>}
 {unitsMode&&i===1&&units(count||0,spec.unit,8,.53,x-54,y+6)}
 </g>)}
 </svg>;
}
function Liquids({spec,task,phase=-1,done,onPick,options}){
 const pouring=spec.mode==="pour";
 const n=pouring?(task?.interaction==="pour"?Math.min(phase,spec.total):spec.placed):0;
 const rows=pouring?[{label:spec.source,amount:spec.total-n},{label:"Jag kosong",amount:n}]:spec.mode==="different-shapes"?[{label:"Gelas tinggi",amount:3},{label:"Mangkuk lebar",amount:2}]:spec.rows.map((r,i)=>({...r,amount:task?.interaction==="fill"&&i===0&&done?2:r.amount}));
 const max=pouring?spec.total:spec.quarters||4;
 return <div className="flex flex-wrap justify-center gap-2">{rows.map((r,i)=>{
  const focus=spec.focus===r.label;
  const isDifferent=spec.mode==="different-shapes";
  const x=isDifferent?(i===0?26:9):22, width=isDifferent?(i===0?30:64):40;
  const bottom=95;
  const h=isDifferent&&i===1?43:66;
  const rise=(r.amount/max)*h;
  const svg=<svg viewBox="0 0 84 106" className="mx-auto block h-28 w-20" aria-hidden="true">
   <rect x={x} y={bottom-h} width={width} height={h} rx="3" fill="#fff" stroke={stroke} strokeWidth="2"/>
   <rect x={x+2} y={bottom-rise} width={width-4} height={Math.max(0,rise-1)} fill="#38bdf8"/>
   {[1,2,3].map(k=><path key={k} d={`M${x} ${bottom-k*h/4} h${width}`} stroke="#64748b" strokeDasharray="4 3"/>)}
   </svg>;
  return options?.includes(r.label)&&onPick?<button key={r.label} type="button" onClick={()=>onPick(r.label)} className="rounded-xl border bg-white px-2 font-bold focus-visible:ring-2">{svg}{r.label}</button>:<div key={r.label} className={`min-w-20 rounded-xl border bg-white px-2 pb-1 ${boundary(focus)}`}>{svg}<p className={labelClass}>{pouring&&i===1&&n>0?"Jag sukatan":r.label}</p>{pouring&&i===1&&<p>{n} cawan</p>}</div>;
 })}</div>;
}
export default function SukatanDiagram({spec,phase=-1,task,done=false,onPick,options=[]}){
 if(!spec)return null;
 const {mode}=spec;
 const interactive=Boolean(onPick)&&(["align","units","record","match","levels","pour","distance"].includes(mode));
 let body;
 if(mode==="height")body=<Heights spec={spec}/>;
 else if(mode==="levels"||mode==="different-shapes"||mode==="pour")body=<Liquids {...{spec,phase,task,done,options,onPick:interactive?onPick:null}}/>;
 else if(mode==="two-pans"||(mode==="units"&&spec.kind==="balance"))body=<Pan {...{spec,phase,task,done}}/>;
 else if(mode==="pan-choices")body=<div className="grid gap-1 sm:grid-cols-3">{spec.tilts.map((tilt,i)=><div key={tilt}><span className={labelClass}>Gambar {["A","B","C"][i]}</span><Pan spec={{mode:"two-pans",left:"Piring kiri",right:"Piring kanan",tilt,showObjects:true}}/></div>)}</div>;
 else if(mode==="choices")body=<div className="grid gap-2 sm:grid-cols-3">{spec.variants.map((s,i)=><div key={s}><span className={labelClass}>Gambar {["A","B","C"][i]}</span><svg viewBox="0 0 135 26" className="h-8 w-full" aria-hidden="true">{units(1,"klip",8,1,15,3)}{units(1,"klip",8,1,s==="rapat"?47:s==="ruang"?65:38,3)}</svg></div>)}</div>;
 else if(mode==="body")body=<div className="flex flex-wrap justify-center gap-2">{spec.symbols.map((s,i)=><div key={s} className="max-w-32 rounded-lg border bg-white p-2"><span aria-hidden="true" className="block text-4xl">{sukatanIcon(s)}</span><span className={labelClass}>{s}</span><p className="text-xs">{spec.spoken[i]}</p></div>)}</div>;
 else if(mode==="lift"||mode==="equipment"||mode==="object")body=<div className="flex flex-wrap justify-center gap-2">{(spec.objects||spec.labels||[spec.name]).map(s=><div key={s} className="max-w-36 rounded-lg border bg-white p-2"><span aria-hidden="true" className="block text-4xl">{sukatanIcon(s)}</span><span className={labelClass}>{s}</span></div>)}</div>;
 else if(mode==="compare-difference")body=<svg viewBox={`0 0 ${spec.total*32+15} 38`} className="mx-auto h-14 w-full" aria-hidden="true">{units(spec.total,spec.unit,8,1,5,1)}{Array.from({length:spec.removed},(_,i)=>{const x=(spec.total-i-1)*32+10;return <path key={i} d={`M${x} 6 l20 21 M${x+20} 6 l-20 21`} stroke="#b91c1c" strokeWidth="3"/>})}</svg>;
 else if(spec.rows)body=<Bars {...{spec,phase,task,done,options,onPick:interactive?onPick:null}}/>;
 if(!body)return null;
 return <figure className={chart} aria-label="Rajah sukatan">{body}</figure>;
}
