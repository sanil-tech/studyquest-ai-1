import React from "react";
import "./sukatanVisualCue.css";
import { BodyCompare, BodyMeasurePhoto } from "./SukatanBodyVisual";
import { PanjangBar3D, PanjangScene3D } from "./Panjang3DProps";
import { Jisim3DProp, hasJisim3DProp } from "./Jisim3DProps";

const COLORS={biru:"#2563eb",kuning:"#cb8100",jingga:"#ea580c",ungu:"#7e22ce",hijau:"#15803d",merah:"#dc2626"};
const color=(label,i)=>Object.keys(COLORS).find(c=>label?.toLowerCase().includes(c)) ? COLORS[Object.keys(COLORS).find(c=>label.toLowerCase().includes(c))] : ["#0369a1","#a16207","#15803d","#7e22ce"][i%4];
const chart="mx-auto mb-2 max-w-lg sq-sukatan rounded-2xl border border-[#CFE3D9] bg-[#F6FAF7] p-2.5 sm:p-4";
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
// Orthographic art: the wire touches both ends of its 32-unit cell.
const CLIP_WIRE = "M23 10.2 H6.8 C3.2 10.2 1.12 8.3 1.12 5.9 S3.4 1.55 6.8 1.55 H24.45 C28.52 1.55 30.88 4.15 30.88 7 S28.45 12.65 24.45 12.65 H7.1 C5.4 12.65 4.25 11.85 4.25 10.5 S5.4 7.98 7.1 7.98 H21.8";
function PaperClip({x,y,size}) {
 return <g transform={`translate(${x} ${y+2}) scale(${size})`} data-measure-art="paper-clip">
  <path d={CLIP_WIRE} transform="translate(0 .75)" fill="none" stroke="#203744" strokeOpacity=".14" strokeWidth="2.24" strokeLinecap="round"/>
  <path d={CLIP_WIRE} fill="none" stroke="#335362" strokeWidth="2.24" strokeLinecap="round" strokeLinejoin="round"/>
  <path d={CLIP_WIRE} transform="translate(0 -.32)" fill="none" stroke="#D5EDF0" strokeWidth=".72" strokeLinecap="round" strokeLinejoin="round"/>
 </g>;
}
function units(n,unit,_max=8,size=1,x=0,y=0){
 const w=32*size;
 return Array.from({length:n},(_,i)=>{
  const start=x+i*w;
  return <g key={i} className="sq-sukatan-unit" aria-hidden="true">
  {/klip/.test(unit)?<PaperClip x={start} y={y} size={size}/>:
  /cawan|gelas/.test(unit)?<><path d={`M${start+4} ${y+2} H${start+w-4} L${start+w-8} ${y+25} H${start+8} Z`} fill="#bae6fd" stroke={stroke}/><path d={`M${start+6} ${y+9} H${start+w-6}`} stroke="#0ea5e9" strokeWidth="2"/></>:
  /guli/.test(unit)?<circle cx={start+w/2} cy={y+11} r={size*9} fill="#0ea5e9" stroke={stroke}/>:
  /kiub|blok/.test(unit)?<g transform={`translate(${start+3*size} ${y+2}) scale(${size})`} data-measure-art="cube">
   <path d="M0 5l5-5h20l-4 5z" fill="#a7dee9" stroke="#2b6076"/>
   <path d="M21 5l4-5v12l-4 5z" fill="#4a97ab" stroke="#2b6076"/>
   <path d="M0 5h21v12H0z" fill="#72c1d5" stroke="#2b6076"/>
  </g>:
  <rect x={start+2} y={y+2} rx={2} width={Math.max(2,w-4)} height={/batang/.test(unit)?7:16} fill="#7dd3fc" stroke={stroke}/>}
  </g>;
 });
}
function WeightUnits({count,unit="kiub",x=0,y=0,pitch=17,size=1,material="aqua"}){
 const marble=unit==="guli";
 const color=material==="wood"?["#F6E0AC","#D6AC68","#A4743D","#5D462D"]:material==="metal"?["#D3E3EA","#859DAE","#506678","#324959"]:["#C3F0ED","#71C0C7","#408995","#275A64"];
 return <g data-weight-count={count} aria-hidden="true">{Array.from({length:count},(_,i)=>{
  const a=x+i*pitch; return <g key={i} transform={`translate(${a} ${y}) scale(${size})`} data-weight-unit="">
   <ellipse cx="8" cy="17" rx="7" ry="2.05" fill="#254D51" opacity=".15"/>
   {marble?<><circle cx="8" cy="9" r="7" fill={color[1]} stroke={color[3]} strokeWidth=".9"/><path d="M3 11Q7 16 12 9" stroke={color[2]} strokeWidth="2" fill="none" strokeLinecap="round"/><ellipse cx="6" cy="6" rx="2.5" ry="1.6" fill={color[0]}/></>:
   <g stroke={color[3]} strokeLinejoin="round" strokeWidth=".75"><path d="M1 6 5 2H16L12 6Z" fill={color[0]}/><path d="M1 6H12V16H1Z" fill={color[1]}/><path d="M12 6 16 2V12L12 16Z" fill={color[2]}/><path d="M2 7H11" stroke={color[0]} strokeWidth=".95"/></g>}
  </g>;
 })}</g>;
}
function WeightEquipment({label,wide=false}) {
 const bottles=label.startsWith("Botol"),different=label.includes("berlainan");
 const xs=[29,103],ys=different?[47,65]:[56,56];
 return <svg viewBox="0 0 132 112" className={wide?"mx-auto h-24 w-full max-w-40":"mx-auto h-20 w-full max-w-28"} aria-hidden="true" data-mass-evidence={different?"different-pans":"level-pans"}>
  <ellipse cx="66" cy="104" rx="26" ry="3" fill="#284A4C" opacity=".12"/>
  <path d="M66 55 55 99H77Z" fill="#8AC7B4" stroke="#266D64" strokeWidth="2"/>
  <path d="M50 99H82" fill="none" stroke="#217A6F" strokeWidth="5" strokeLinecap="round"/>
  <path d={`M29 ${ys[0]} L103 ${ys[1]}`} fill="none" stroke="#23866F" strokeWidth="6" strokeLinecap="round"/>
  <circle cx="66" cy="56" r="5.5" fill="#FFD78C" stroke="#775323" strokeWidth="1.4"/>
  {xs.map((x,i)=><g key={x} transform={`translate(${x} ${ys[i]})`}>
   <path d="M0 2 -24 26M0 2 24 26" stroke="#73949B" strokeWidth="1.4"/>
   <path d="M-24 26H24Q17 35 0 35Q-17 35-24 26Z" fill="#CFE2EA" stroke="#3D6071" strokeWidth="1.6"/>
   <path d="M-17 28H17" stroke="#F7FDFF" strokeWidth="1.25"/>
   {bottles?<g transform="translate(0 25)"><path d="M-3-25H3V-18Q9-15 9-10V0H-9V-10Q-9-15-3-18Z" fill="#E4F5F7" stroke="#416B73" strokeWidth="1.2"/><path d={i?"M-8-13H8V-1H-8Z":"M-8-5H8V-1H-8Z"} fill="#579FBD"/><path d="M-4-25H4" stroke="#356478" strokeWidth="3" strokeLinecap="round"/></g>:
    <WeightUnits count={1} x={-10} y={6} size={1.2} material={different?(i?"metal":"wood"):"aqua"}/>}
  </g>)}
 </svg>;
}
export function SameSizeWeightEvidence(){
 return <aside className="mx-auto max-w-md rounded-xl border border-teal-200 bg-emerald-50 p-3">
  <p className="font-bold">Sama saiz tak semestinya sama jisim.</p>
  <WeightEquipment label="Kiub berlainan jisim" wide/>
  <p>Kiub kayu dan kiub logam ini sama saiz. Piring kiub logam turun. Jadi kiub logam ini lebih berat.</p>
 </aside>;
}
const showARealLength=spec=>spec.mode!=="distance"&&spec.mode!=="align"&&!spec.offsets?.some(Boolean);
function Bars({spec,phase=-1,task,onPick,options=[],done=false,spokenChoice,cueInProgress,demoMoved,demoUnits,hideFocus,measureCounts,hideRecordedCount=false,visualTheme}){
 const depth=visualTheme==="kenali-panjang";
 const def=React.useId().replaceAll(":","");
 const rows=spec.rows||[];
 const unitScale=r=>spec.mode==="body-compare"?r.unitSize/20:spec.mode==="different-units"?r.unitSize/16:1;
 const extent=Math.max(0,...rows.map((r,i)=>(spec.mode==="body-compare"?5:r.amount*unitScale(r))+(spec.offsets?.[i]||0)));
 const width=Math.max(210,extent*32+66);
 // Both rows share the scale and origin. Only a single demonstration is centred.
 const left=rows.length===1&&showARealLength(spec)?(width-extent*32)/2:30;
 const showUnits=Boolean(spec.unit);
 const placements=task?.interaction==="place";
 const measures=task?.interaction==="measure-compare"&&spec.initialCount===0;
 return <div className="space-y-3">{rows.map((r,i)=>{
  const offset=(task?.interaction==="align"?(phase>i?0:spec.offsets?.[i]):spec.offsets?.[i])||0;
  const show=measureCounts?.[i]??(placements?Math.min(phase,r.amount):measures?(done||phase>i?r.amount:0):demoUnits==null?r.amount:Math.min(demoUnits,r.amount));
  const visualChoice=options.includes(r.label)?r.label:options.find(v=>v.toLowerCase()===("ukur "+r.label).toLowerCase()||v.toLowerCase()===("sukat "+r.label).toLowerCase()||v.toLowerCase()===("timbang "+r.label).toLowerCase());
  const measureSize=unitScale(r);
  const shift=spec.mode==="distance"||demoMoved?0:offset*32;
  const total=spec.mode==="body-compare"?160:r.amount*measureSize*32;
  const displayed=spec.mode==="body-compare"||spec.mode==="different-units"?true:showUnits;
  const focus=(hideFocus?"":task?.steps?.[phase]?.focus||spec.focus||"").toLowerCase();
 const focusStart=(focus===spec.origin?.toLowerCase()||focus==="mula"||focus.startsWith("pangkal")&&r.label.toLowerCase().includes(focus.replace("pangkal ","")));
  const tapChoice=options.find(v=>v.toLowerCase()==="hujung kiri "+r.label.toLowerCase())||visualChoice;
  const named=Boolean(spokenChoice&&(tapChoice===spokenChoice||r.label===spokenChoice));
  const ownHit=Boolean(tapChoice&&onPick);
  const slotHits=placements&&Boolean(onPick)&&options.length>0;
  const hit=ownHit?{role:"button",tabIndex:0,"aria-label":"Pada rajah: "+tapChoice,onClick:()=>onPick(tapChoice),onKeyDown:e=>{if([" ","Enter"].includes(e.key)){e.preventDefault();onPick(tapChoice);}}}:{};
  const end=left+total, h=showUnits?13:24, rcol=color(r.label,i);
  const movingBody=/(reben|tali|jalur)/i.test(r.label);
  const endFocus=["hujung","hujung kanan"].includes(focus);
  return <div key={r.label} className={`sq-sukatan-measure rounded-xl border border-[#D8E5DF] bg-white p-2 ${boundary(focus&&focus===r.label.toLowerCase())}`} data-suku-diagram-spoken={named||undefined}>
   <p className={labelClass}>{spec.mode==="distance"&&spec.origin?spec.origin+" → ":""}{r.label}</p>
   <svg viewBox={`0 0 ${width} 68`} className="mx-auto block w-full" role={ownHit||slotHits?"group":"img"} aria-label={r.label}>
    <defs><linearGradient id={def+"-r"+i} x1="0%" x2="0%" y1="0%" y2="100%"><stop stopColor="#fff"/><stop offset=".48" stopColor={rcol}/><stop offset="1" stopColor={rcol} stopOpacity=".78"/></linearGradient><linearGradient id={def+"-trail"+i} x2="0%" y2="100%"><stop stopColor="#fff0ce"/><stop offset="1" stopColor="#c99452"/></linearGradient></defs>
    <path d={`M${left} 51 H${Math.min(width-12,left+total+shift)}`} stroke="#EDF3F0" strokeWidth="3" strokeLinecap="round" />
    <path d={`M${left} 5 V60`} stroke={focusStart?"#a16207":"#64748b"} strokeWidth={focusStart?3:2} strokeDasharray="4 3" data-suku-focus={focusStart&&cueInProgress||undefined}/>
    {measureCounts&&phase===i&&show<r.amount&&<path d={`M${left+show*32+2} 36 h28 v17 h-28z`} fill="none" stroke="#879D91" strokeWidth="1.5" strokeDasharray="3 3"/>}
    {spec.mode==="distance"?<g {...hit} className={ownHit?"sq-sukatan-hit":undefined}>
      <path d={`M${left} 37 H${end}`} stroke={depth?`url(#${def}-trail${i})`:"#e7d8ac"} strokeWidth="15" strokeLinecap="round"/>
      <path d={`M${left} 37 H${end}`} stroke={rcol} strokeWidth="3" strokeDasharray="5 5"/>
      {cueInProgress&&!hideFocus&&!task&&<path className="sq-sukatan-distance-guide" pathLength="100" d={`M${left} 37 H${end}`} stroke={rcol} strokeWidth="4" strokeLinecap="round" fill="none"/>}
      {depth?<g data-suku-focus={cueInProgress&&focusStart||undefined}><PanjangScene3D kind={/bangku/i.test(spec.origin||"")?"bangku":"pondok"} x={left} bottom={44} height={35} maxWidth={43}/></g>:<g transform={`translate(${left} 35)`} data-suku-focus={cueInProgress&&focusStart||undefined}><path d="M-16 -3 L0 -18 L16 -3 Z" fill="#a43b19" stroke="#7c2d12" strokeWidth="2"/><path d="M-12 -3 H12 V11 H-12 Z" fill="#fde68a" stroke="#92400e" strokeWidth="2"/><path d="M-3 11 V2 H3 V11" fill="#78350f"/></g>}
      {depth?<PanjangScene3D kind={/pintu/i.test(r.label)?"pintu":"bakul"} x={end} bottom={44} height={34} maxWidth={41}/>: /bakul/i.test(r.label)?<g transform={`translate(${end} 35)`}><path d="M-9 0 Q0 -16 9 0" fill="none" stroke="#92400e" strokeWidth="3"/><path d="M-15 0 H15 L11 13 H-11 Z" fill="#eab96d" stroke="#78350f" strokeWidth="2"/><path d="M-9 3 l2 8 M0 2 v10 M9 3 l-2 8" stroke="#a16207" strokeWidth="1.5"/></g>:<text x={end} y="37" fontSize="23" textAnchor="middle">{sukatanIcon(r.label)||"●"}</text>}
      {ownHit&&<rect className="sq-sukatan-hit-area" x={end-28} y="4" width="56" height="58" rx="9"/>}
    </g>:<g className={ownHit?"sq-sukatan-shift sq-sukatan-hit":"sq-sukatan-shift"} style={{transform:`translateX(${shift}px)`}} {...hit}>
       {depth&&!displayed?<PanjangBar3D x={left} y={13} length={total} height={h} label={r.label} tint={rcol}/>:movingBody?<><path d={`M${left} 13 H${end} l-6 ${h/2} 6 ${h/2} H${left} Z`} fill={`url(#${def}-r${i})`} stroke={rcol} strokeWidth="1.5"/><path d={`M${left+4} 17 H${end-8}`} stroke="#fff" strokeOpacity=".72" strokeDasharray="2 3"/></>:
       /pensel/i.test(r.label)?<><path d={`M${left} 13 H${end-15} L${end} ${13+h/2} L${end-15} ${13+h} H${left} Z`} fill="#efbd4c" stroke="#6b4a20" strokeWidth="1.3"/><path d={`M${end-15} 13 L${end} ${13+h/2} L${end-15} ${13+h} Z`} fill="#f4d7a8"/><path d={`M${end-5} ${13+h*.33} L${end} ${13+h/2} L${end-5} ${13+h*.67} Z`} fill="#26323b"/><rect x={left} y="13" width="14" height={h} fill="#e68a96"/></>:
       /penyepit/i.test(r.label)?<><rect x={left} y="13" rx="3" width={total} height={h} fill="#dfb077" stroke="#734323" strokeWidth="1.5"/><path d={`M${left+3} ${13+h/2} H${end-5} M${left+total*.45} 13 V${13+h}`} stroke="#734323" strokeWidth="1.4"/></>:
       /kayu/i.test(r.label)?<><rect x={left} y="13" rx="3" width={total} height={h} fill="#ce9a62" stroke="#734323" strokeWidth="1.5"/><path d={`M${left+6} 17 H${end-6} M${left+16} ${13+h-4} H${end-12}`} stroke="#93603a" strokeWidth="1" strokeLinecap="round"/></>:
       <rect x={left} y="13" rx="4" width={total} height={h} fill={`url(#${def}-r${i})`} stroke={rcol} strokeWidth="1.5"/>}
       {focusStart&&<g data-suku-focus={cueInProgress||undefined}>
        <circle cx={left} cy="13" r="4.7" fill="#FFE3A1" stroke="#92400E" strokeWidth="1.6"/>
        <path d={`M${left-5} 58h10`} stroke="#92400E" strokeWidth="2" strokeLinecap="round"/>
       </g>}
       {endFocus&&<path d={`M${end} 7 V48`} stroke="#a16207" strokeWidth="3" strokeDasharray="4 2" data-suku-focus={cueInProgress||undefined}/>}
       {displayed&&units(show,spec.unit||"blok",8,measureSize,left,33)}
       {placements&&Array.from({length:r.amount},(_,j)=>{
         const option=options.find(v=>v.toLowerCase()===("Tempat "+(j+1)).toLowerCase());
         const spoken=Boolean(option&&option===spokenChoice);
         const active=slotHits&&option;
         return <g key={j} {...(active?{role:"button",tabIndex:0,"aria-label":"Pada rajah: "+option,onClick:()=>onPick(option),onKeyDown:e=>{if([" ","Enter"].includes(e.key)){e.preventDefault();onPick(option);}}}:{})} className={active?"sq-sukatan-hit":undefined}>
           <rect x={left+j*32} y="31" width="32" height="23" rx="3" fill="none" stroke={spoken?"#a16207":"#64748b"} strokeWidth={spoken?3:1.5} strokeDasharray="3 2"/>
           {j>=show&&<text x={left+j*32+16} y="47" {...textProps}>{j+1}</text>}
           {active&&<rect className="sq-sukatan-hit-area" x={left+j*32} y="25" width="32" height="39" rx="3"/>}
         </g>;
       })}
       {ownHit&&<rect className="sq-sukatan-hit-area" x={left-(tapChoice===visualChoice?0:28)} y="1" width={tapChoice===visualChoice?Math.max(56,total):56} height="60" rx="9"/>}
    </g>}
   </svg>
   {!hideRecordedCount&&showUnits&&show>0&&(spec.mode==="record"||spec.mode==="match"||spec.mode==="add")&&<span className={labelClass}>{show} {spec.unit}</span>}
  </div>;
 })}</div>;
}
function RibbonTeacherPointer({x,y,mark,side=false}){
 return <g data-ribbon-pointer={mark} className="sq-ribbon-teacher-point" pointerEvents="none">
  {side?<path d={`M${x-16} ${y-14} h12 m-5 -4 5 4 -5 4`} fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>:
   <>
    <circle cx={x} cy={y} r="10" fill="#f0fdf4" fillOpacity=".35" stroke="#14532d" strokeWidth="2.6"/>
    <path d={`M${x} ${y-23} v11 m-4 -5 4 5 4-5`} fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
   </>}
 </g>;
}
export function RibbonTeachingDiagram({spec,aligned,teacherFocus=null}){
 const compare=spec.ribbonStage==="compare";
 const start=49, scale=38, lanes=[54,116];
 return <figure className={chart} aria-label={compare?"Kedua-dua reben bermula pada garisan yang sama. Banding hujung kanan.":aligned?"Kedua-dua reben kini bermula pada satu garisan.":"Reben belum bermula pada garisan yang sama."}>
  <svg viewBox="0 0 358 162" className="mx-auto block w-full" aria-hidden="true" data-ribbon-focus={compare?teacherFocus??"none":undefined} data-ribbon-aligned={aligned||compare?"yes":"no"}>
   <rect x="8" y="8" width="342" height="146" rx="13" fill="#fff" stroke="#d8e5df"/>
   <text x={start+2} y="23" textAnchor="start" fontSize="12" fontWeight="700" fill="#14532d">Garisan mula</text>
   <line data-ribbon-origin="shared" x1={start} x2={start} y1="28" y2="145" stroke={compare?"#607369":"#166534"} strokeWidth={compare?2.2:3.5} strokeDasharray="5 3" />
   {compare&&teacherFocus==="start"&&<>
    <line data-ribbon-origin-outline x1={start} x2={start} y1="30" y2="142" stroke="#166534" strokeWidth="4" strokeDasharray="5 3"/>
    <RibbonTeacherPointer x={start} y={53} mark="start" side/>
   </>}
   {spec.rows.map((r,i)=>{
    const y=lanes[i],len=r.amount*scale;
    const shift=compare||aligned?0:(spec.offsets?.[i]||0)*scale;
    const end=start+len;
    const ink=i===0?"#1d4ed8":"#a16207";
    return <g key={r.label}>
     <text x={start+10} y={y-7} fontSize="13" fontWeight="700" fill={ink}>{r.label}</text>
     <g className="sq-sukatan-shift" data-ribbon-piece={i+1} data-ribbon-length={len} data-ribbon-shift={shift} style={{transform:"translateX("+shift+"px)"}}>
      <PanjangBar3D x={start} y={y} length={len} height={20} label={r.label} tint={i===0?"#2563eb":"#d18d10"}/>
      {aligned&&!compare&&<circle cx={start} cy={y+10} r="4" fill="#fff" stroke="#166534" strokeWidth="2"/>}
      {compare&&<g data-ribbon-end={i+1}>
       <path d={`M${end} ${y-3} v28`} stroke={ink} strokeWidth="2.8"/><circle cx={end} cy={y+25} r="4.2" fill={ink}/>
       {(teacherFocus==="ends"||teacherFocus==="blue"&&/biru/i.test(r.label))&&
        <RibbonTeacherPointer x={end} y={y+25} mark={r.label}/>}
      </g>}
     </g>
    </g>;
   })}
  </svg>
 </figure>;
}
function Heights({spec,spokenChoice,cueInProgress,hideFocus,visualTheme}){
 const depth=visualTheme==="kenali-panjang";
 const named=label=>spokenChoice&&label.toLowerCase().split(" ").at(-1)===spokenChoice.toLowerCase().split(" ").at(-1);
 const focus=hideFocus?"":spec.focus;
 return <svg viewBox="0 0 340 156" className="mx-auto block max-h-48 w-full" role="img" aria-label="Kedua-dua objek bermula pada tanah yang sama">
 <path d="M15 111 H325 V136 H15 Z" fill={depth?"#f4e9cb":"#ebddb4"}/>
 {depth&&<path d="M15 115H325v8H15z" fill="#c19456" opacity=".12"/>}
 <path d="M15 111 H325" stroke="#5b3a19" strokeWidth="3" data-suku-focus={cueInProgress&&!hideFocus||undefined}/>
 {spec.rows.map(({label,amount},i)=>{const x=(i+1)*340/(spec.rows.length+1),y=111-amount*11,tropical=/kelapa|pisang/i.test(label),pisang=/pisang/i.test(label);return <g key={label} data-suku-focus={named(label)||undefined} className={named(label)?"sq-sukatan-named":undefined}>
 {depth?(tropical?<PanjangScene3D kind={pisang?"pisang":"kelapa"} x={x} bottom={111} height={111-y} maxWidth={78}/>:<g transform={`translate(${x+12} ${y}) rotate(90)`}><PanjangBar3D x={0} y={0} length={111-y} height={24} label={label} tint={color(label,i)}/></g>):tropical?<><path d={`M${x-6} 111 Q${x+2} ${(y+111)/2} ${x-2} ${y+7} H${x+4} Q${x+6} ${(y+111)/2} ${x+7} 111 Z`} fill={pisang?"#88a33c":"#b8854e"} stroke="#6b512b" strokeWidth="1.5"/>
 <path d={pisang?`M${x} ${y+16} q-23 -1 -34 -15 q24 -3 34 12 q9 -17 35 -11 q-10 15 -35 14 Z`:`M${x} ${y+9} Q${x-20} ${y-1} ${x-35} ${y+16} Q${x-15} ${y+7} ${x} ${y+13} Q${x+16} ${y+4} ${x+33} ${y+18} Q${x+23} ${y-1} ${x} ${y+9} Z`} fill={pisang?"#4c8e2e":"#287351"} stroke="#20543a" strokeWidth="1.5"/>
 <path d={`M${x} 111 H${x+42} M${x+42} 109 V${y+1} H${x+16}`} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3"/></>:
 <path d={`M${x} 111 V${y}`} stroke={color(label,i)} strokeWidth="12" strokeLinecap="round"/>}
 <path d={`M${x-16} ${y} H${x+16}`} stroke={focus==="puncak"?"#a16207":"#334155"} strokeWidth="2" strokeDasharray="3 2" data-suku-focus={focus==="puncak"&&cueInProgress||undefined}/>
 <text x={x} y="150" {...textProps}>{label}</text>
 </g>})}</svg>;
}
function FruitShape({x,y,label}) {
 const name=label.toLowerCase();
 if(name==="betik")return <g transform={`translate(${x} ${y})`}><ellipse rx="23" ry="12" transform="rotate(12)" fill="#f97316" stroke="#166534" strokeWidth="2"/><ellipse rx="13" ry="6" transform="rotate(12)" fill="#ffedd5"/>{[-8,-3,2,7].map((p,i)=><circle key={p} cx={p} cy={i%2?2:-1} r="1.7" fill="#431407"/>)}</g>;
 if(name==="mangga")return <g transform={`translate(${x} ${y})`}><path d="M-14 4 Q-19 -9 -8 -12 Q3 -17 11 -9 Q17 -2 8 5 Q2 10 -9 10 Z" fill="#fbbf24" stroke="#a16207" strokeWidth="2"/><path d="M3 -11 Q9 -20 16 -16 Q11 -12 3 -11" fill="#15803d"/></g>;
 if(/kotak|beg|batu|span|pir|jambu|buku|patung|kantung|paket|epal|oren/.test(name)){
  const fill=/merah/.test(name)?"#ce4a45":/hijau/.test(name)?"#41865c":/biru/.test(name)?"#347ab9":"#bd8549";
  return <g transform={`translate(${x} ${y})`}>
   {/kotak|paket/.test(name)?<><path d="M-20 -9 L-11 -17 H14 L21 -9 V11 H-20 Z" fill={fill} stroke="#754622" strokeWidth="2"/><path d="M-20 -9 H21 M2 -9 V11" stroke="#fff4d2" strokeWidth="1.4"/>{/berisi/.test(name)&&<path d="M-10 -15v-11h20v11m-17-9h13m-13 3h10" fill="#5aa5bf" stroke="#1d5066" strokeWidth="2"/>}</>:
   /beg|kantung/.test(name)?<g transform={/kecil/.test(name)?"scale(.7)":"scale(1)"}><path d="M-9 -12c0-9 18-9 18 0m-23 2h28l5 22h-38Z" fill={fill} stroke="#553824" strokeWidth="2"/><path d="M-12 0h24l2 8h-28Z" fill="#fff" fillOpacity=".5"/></g>:
   /batu/.test(name)?<path d="M-10 8l-5-10 7-9 11-2 9 7v13l-10 4Z" fill="#8d95a0" stroke="#475569" strokeWidth="2"/>:
   /span/.test(name)?<><rect x="-24" y="-11" width="48" height="22" rx="6" fill="#f0c44f" stroke="#825711" strokeWidth="2"/>{[-15,-5,6,15].map(p=><circle key={p} cx={p} cy={p%2?3:-4} r="2" fill="#bc831a"/>)}</>:
   /pir/.test(name)?<><path d="M-5-10C-4-17 7-17 8-8S20 2 12 10c-6 6-22 4-26-2S-7-4-5-10Z" fill="#b5cc57" stroke="#53743b" strokeWidth="2"/><path d="M1-13l2-8" stroke="#73592d" strokeWidth="2"/></>:
   /jambu|epal|oren/.test(name)?<><ellipse rx="15" ry="12" fill={/oren/.test(name)?"#f4a323":/epal/.test(name)?"#db554b":"#82b750"} stroke="#4d7b35" strokeWidth="2"/><path d="M-1-11q9-13 19-8-4 9-19 8Z" fill="#397441"/></>:
   /buku/.test(name)?<><rect x="-18" y="-12" width="36" height="23" rx="3" fill="#3886ab" stroke="#1d5066" strokeWidth="2"/><path d="M-13-8v15h27" fill="none" stroke="#f1f5f9" strokeWidth="2"/></>:
   <><circle cy="-5" r="10" fill="#e3ad73" stroke="#7a4a2b" strokeWidth="2"/><circle cy="9" r="9" fill="#e3ad73" stroke="#7a4a2b" strokeWidth="2"/></>}
  </g>;
 }
 return <text x={x} y={y+8} fontSize="25" textAnchor="middle">{sukatanIcon(label)||"◉"}</text>
}
function Pan({spec,phase=-1,task,done,onPick,options=[],spokenChoice,cueInProgress,hideFocus,demoWeigh,demoWeight,visualTheme,showEmptyBaseline=false,showEqualPanLine=false}){
 const rich=visualTheme==="kenali-jisim"||visualTheme==="ukur-jisim";
 const weighing=visualTheme==="ukur-jisim";
 const massProp=(x,y,label,illustration)=>spec.neutralMass?<g transform={`translate(${x} ${y})`}>
  <rect x="-16" y="-23" width="32" height="30" rx="5" fill="#e2e8f0" stroke="#334155" strokeWidth="2"/>
  <text x="0" y="-3" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">{label.endsWith("A")?"A":"B"}</text>
 </g>:illustration!==undefined?(illustration&&hasJisim3DProp(illustration)?<Jisim3DProp x={x} y={y} label={illustration}/>:null):rich&&hasJisim3DProp(label)?<Jisim3DProp x={x} y={y} label={label}/>:<FruitShape x={x} y={y} label={label}/>;
 const defs=React.useId().replaceAll(":","")+"-scale";
 const unitsMode=spec.mode==="units";
 const count=task?.interaction==="add-weight"?Math.min(phase,spec.total):demoWeight?.count??spec.placed;
 const placed=demoWeight?.object??true;
 const practice=task?.interaction==="weigh"&&phase>=0;
 const place=practice?Math.min(phase,2):demoWeigh??(spec.showObjects?2:0);
 const left=unitsMode?spec.object:spec.left,right=unitsMode?spec.unit:spec.right;
 const tilt=unitsMode?(placed?Math.min(0,(count||0)/Math.max(1,spec.total)-1):0):place>=2?(demoWeigh!=null?-1:spec.tilt||0):place===1?-1:0;
 const xL=85,xR=255, yL=68-tilt*15,yR=68+tilt*15;
 const choiceCubes=weighing?spec.choiceCubes??0:0;
 const floorCount=unitsMode?count||0:choiceCubes;
 const pitch=floorCount>5?Math.min(16,96/floorCount):17;
 const teachingWeight=weighing&&unitsMode&&Boolean(demoWeight||task?.interaction==="add-weight");
 const focus=!hideFocus?task?.steps?.[phase]?.focus:"";
 const choose=label=>practice&&!done&&options.includes(label)&&onPick;
 const keyAction=(e,label)=>{if([" ","Enter"].includes(e.key)){e.preventDefault();onPick?.(label);}};
 const choices=[left,right];
 const named=(word,label)=>Boolean(word&&(word.toLowerCase()===label.toLowerCase()||word.toLowerCase().startsWith(label.toLowerCase()+" ")));
 return <div className="space-y-2" data-mass-scale={weighing||undefined}>
 <svg viewBox="0 0 340 160" className="mx-auto block max-h-52 w-full" role={choices.some(choose)&&place>=2?"group":"img"} aria-label={showEmptyBaseline?(place===0?"Penimbang kosong. Kedua-dua piring sama tinggi.":"Dua buah di atas penimbang. Perhatikan kedudukan kedua-dua piring."):(teachingWeight?(placed?`${spec.object} dan ${floorCount} ${spec.unit}. ${tilt===0?"Kedua-dua piring sama tinggi.":"Piring kantung lebih rendah."}`:"Dua piring kosong sama tinggi."):"Penimbang dua piring")}>
 <defs>
  <linearGradient id={defs+"-body"}><stop stopColor="#40877F"/><stop offset=".52" stopColor="#A1D1C0"/><stop offset="1" stopColor="#2D635E"/></linearGradient>
  {rich&&<linearGradient id={defs+"-arm"} gradientUnits="userSpaceOnUse" x1="0" y1="63" x2="0" y2="73"><stop stopColor="#6fc8ac"/><stop offset=".45" stopColor="#258f79"/><stop offset="1" stopColor="#125e56"/></linearGradient>}
  <linearGradient id={defs+"-dish"} x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#EFF7F8"/><stop offset=".42" stopColor="#C6DAE2"/><stop offset="1" stopColor="#8DAAB7"/></linearGradient>
 </defs>
 <ellipse cx="170" cy="138" rx="51" ry="5" fill="#203A40" opacity=".09"/>
 <path d="M170 67 L147 131 H193 Z" fill={`url(#${defs}-body)`} stroke="#164e63" strokeWidth="2.5"/>
 <rect x="133" y="130" width="74" height="8" rx="4" fill="#25776e"/>
 <path className="sq-sukatan-pivot" d="M85 68 H255" style={{transform:`rotate(${tilt*10}deg)`}} stroke={rich?`url(#${defs}-arm) #0f766e`:"#0f766e"} strokeWidth={rich?10:8} strokeLinecap="round"/>
 {(teachingWeight||showEqualPanLine)&&tilt===0&&<path d="M31 101H309" stroke="#267264" strokeWidth="1.5" strokeDasharray="4 4" opacity=".7" data-balance-line/>}
 <circle cx="170" cy="68" r="9" fill="#fbc779" stroke="#634526" strokeWidth="2"/>
 {[{x:xL,y:yL,label:left,present:unitsMode?placed:place>=1},{x:xR,y:yR,label:right,present:place>=2&&!unitsMode}].map(({x,y,label,present},i)=>{
  const whole=Boolean(choose(label)&&place>=2);
  const direct=whole?{role:"button",tabIndex:0,"aria-label":"Pada rajah: "+label,onClick:()=>onPick(label),onKeyDown:e=>keyAction(e,label)}:{};
  const lit=named(spokenChoice,label)||cueInProgress&&!hideFocus&&((demoWeight&&(!demoWeight.object||i===1))||focus==="kedua-dua piring"||focus==="piring kiub"&&i===1||focus===label||!practice&&!unitsMode);
  return <g key={x}>
   <g className="sq-sukatan-shift" style={{transform:`translateY(${y-68}px)`}} data-piring={i===0?"kiri":"kanan"}>
    <path d={`M${x} 71 L${x-51} 101 M${x} 71 L${x+51} 101`} fill="none" stroke="#758b91" strokeWidth="2"/>
    <g {...direct} className={whole?"sq-sukatan-hit":undefined} data-suku-focus={lit||undefined}>
     <path d={`M${x-52} 101 H${x+52} Q${x+38} 114 ${x} 114 Q${x-38} 114 ${x-52} 101 Z`} fill={`url(#${defs}-dish)`} stroke={lit?"#a16207":"#334155"} strokeWidth={lit?3:2}/>
     <path d={`M${x-43} 105 H${x+43}`} fill="none" stroke="#F9FEFF" strokeWidth="1.3" opacity=".9"/>
     {present&&!(i===1&&choiceCubes)&&<g className={practice||demoWeigh!=null?"sq-sukatan-unit":undefined}>{massProp(x,88,label,unitsMode?spec.illustration:i===0?spec.leftIllustration:spec.rightIllustration)}</g>}
     {whole&&<rect className="sq-sukatan-hit-area" x={x-42} y="68" width="84" height="48" rx="9"/>}
    </g>
    {(unitsMode||choiceCubes>0)&&i===1&&(weighing?<WeightUnits count={floorCount} unit={spec.unit} x={x-(floorCount*pitch)/2} y={85} size={Math.min(1,pitch/17)} pitch={pitch}/>:units(count||0,spec.unit,8,.53,x-54,86))}
   </g>
   <text x={x} y="153" {...textProps}>{(showEmptyBaseline&&!present||teachingWeight&&!placed)?"Piring "+(i===0?"kiri":"kanan"):label}</text>
  </g>;
 })}
 </svg>
 {unitsMode&&!done&&onPick&&options.includes("Tambah satu kiub")&&(!weighing||floorCount<spec.total)&&<button type="button" aria-label="Pada rajah: Tambah satu kiub"
  className="mx-auto flex min-h-12 items-center gap-2 rounded-xl border border-teal-200 bg-white px-3 font-bold focus-visible:ring-2"
  data-suku-diagram-spoken={spokenChoice==="Tambah satu kiub"||cueInProgress&&focus==="piring kiub"||undefined}
  onClick={()=>onPick("Tambah satu kiub")}><svg viewBox="0 0 28 27" className="size-8" aria-hidden="true">{units(1,"kiub",1,.72,2,3)}</svg>Tambah kiub</button>}
 {practice&&place<2&&choices.some(choose)&&<div className="flex flex-wrap justify-center gap-2" aria-label="Objek di meja">
 {choices.filter((label,i)=>i>=place&&choose(label)).map(label=>{
  const lit=named(spokenChoice,label)||cueInProgress&&focus===label;
  return <button type="button" key={label} className="min-h-12 min-w-20 rounded-xl border border-teal-200 bg-white px-2 font-bold focus-visible:ring-2" data-suku-diagram-spoken={lit||undefined} aria-label={"Pada rajah: "+label} onClick={()=>onPick(label)}>
   <svg viewBox="0 0 70 49" className="mx-auto h-10 w-14" aria-hidden="true">{massProp(35,25,label)}</svg>{label}
  </button>;
 })}
 </div>}
 </div>;
}
function Liquids({spec,task,phase=-1,done,onPick,options,spokenChoice,cueInProgress,hideFocus}){
 const defs=React.useId().replaceAll(":","")+"-liquid";
 const pouring=spec.mode==="pour";
 // Only the two worked liquid examples opt in. Preserve geometry in existing lessons.
 const demonstration=pouring&&!task&&["tall","wide"].includes(spec.pourDemo)?spec.pourDemo:null;
 const n=pouring?(task?.interaction==="pour"?Math.min(phase,spec.total):spec.placed):0;
 const rows=pouring?[{label:spec.source,amount:spec.total-n},{label:"Jag kosong",amount:n}]:spec.mode==="different-shapes"?[{label:"Gelas tinggi",amount:3},{label:"Mangkuk lebar",amount:2}]:spec.rows.map((r,i)=>({...r,amount:task?.interaction==="fill"&&i===0&&done?2:r.amount}));
 const max=pouring?spec.total:spec.quarters||4;
 // Both worked examples use the same six-cup receiving jug; source levels keep their own capacity.
 const receivingJugCapacity=6;
 return <div className={demonstration?"grid grid-cols-3 items-stretch gap-1.5 sm:gap-3":"flex flex-wrap justify-center gap-2"}>{rows.flatMap((r,i)=>{
  const focus=spec.focus===r.label;
  const isDifferent=spec.mode==="different-shapes";
  const sourceShape=i===0?demonstration:null;
  const width=sourceShape==="tall"?29:sourceShape==="wide"?60:isDifferent?(i===0?30:64):40;
  const x=sourceShape?(84-width)/2:isDifferent?(i===0?26:9):22;
  const bottom=95;
  const h=sourceShape==="tall"?78:sourceShape==="wide"?49:isDifferent&&i===1?43:66;
  const capacity=demonstration&&i===1?receivingJugCapacity:max;
  const rise=(r.amount/capacity)*h;
  const mark=defs+"-"+i;
  const top=bottom-h;
  const lit=Boolean(spokenChoice===r.label||cueInProgress&&!hideFocus&&focus);
  const glass=`M${x} ${top} H${x+width} V${bottom-4} Q${x+width} ${bottom} ${x+width-4} ${bottom} H${x+4} Q${x} ${bottom} ${x} ${bottom-4} Z`;
  const isJug=/jag/i.test(r.label);
  const svg=<svg viewBox="0 0 84 106" className={demonstration?"mx-auto block h-28 w-full max-w-20":"mx-auto block h-28 w-20"} aria-hidden="true">
   <defs>
    <clipPath id={mark+"-clip"}><path d={glass}/></clipPath>
    <linearGradient id={mark+"-water"} x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#62C9EB"/><stop offset="1" stopColor="#1685B8"/></linearGradient>
    <linearGradient id={mark+"-glass"}><stop stopColor="#E2F6F8"/><stop offset=".36" stopColor="#FBFEFF"/><stop offset=".82" stopColor="#F5FCFD"/><stop offset="1" stopColor="#D2ECF1"/></linearGradient>
   </defs>
   <ellipse cx={x+width/2} cy="99" rx={width/2+3} ry="3" fill="#2A566C" opacity=".12"/>
   {isJug&&<path d={`M${x+width} ${top+15} h8 q7 0 7 9 v11 q0 8 -9 9 h-6`} fill="none" stroke="#3E6E7C" strokeWidth="2.5" strokeLinecap="round"/>}
   <path d={glass} fill={`url(#${mark}-glass)`}/>
   <g clipPath={`url(#${mark}-clip)`}>
    <rect className="sq-sukatan-water" x={x} y={bottom-rise} width={width} height={Math.max(0,rise)} fill={`url(#${mark}-water)`}/>
    <path d={`M${x+5} ${top+5} V94`} stroke="white" strokeWidth="2" opacity=".72"/>
   </g>
   <path d={glass} fill="none" stroke={stroke} strokeWidth="1.8" data-suku-focus={lit||undefined}/>
   {[1,2,3].map(k=><path key={k} d={`M${x+width-10} ${bottom-k*h/4} h9`} stroke="#23485B" strokeWidth="1.25"/>)}
   </svg>;
  const vessel=options?.includes(r.label)&&onPick?<button key={r.label} type="button" onClick={()=>onPick(r.label)} className="rounded-xl border bg-white px-2 font-bold focus-visible:ring-2" data-suku-diagram-spoken={lit||undefined}>{svg}{r.label}</button>:<div key={r.label} className={demonstration?"min-w-0 rounded-xl border border-[#D8E5DF] bg-white px-1 pb-1 text-center":"min-w-20 rounded-xl border border-[#D8E5DF] bg-white px-2 pb-1"} data-pour-source={sourceShape||undefined} data-pour-receiving={demonstration&&i===1||undefined} data-suku-diagram-spoken={lit||undefined}>{svg}<p className={labelClass}>{pouring&&i===1&&n>0?"Jag sukatan":r.label}</p>{pouring&&i===1&&<p>{n} cawan</p>}</div>;
  if(!demonstration||i!==0)return [vessel];
  return [vessel,<div key="cawan-sukatan" className="min-w-0 rounded-xl border border-teal-300 bg-[#EFFAF8] px-1 pb-1 text-center" data-pour-measuring-cup>
   <svg viewBox="0 0 84 106" role="img" aria-label="Cawan sukatan yang sama, air hingga tanda isi" className="mx-auto block h-28 w-full max-w-20">
    <path d="M19 32h46l-6 55H25Z" fill="#DDF5F6" stroke={stroke} strokeWidth="2"/>
    <path d="M22 56h40l-3 31H25Z" fill="#62C9EB"/>
    <path d="M18 56h48" stroke="#92400E" strokeWidth="3" strokeDasharray="5 3" data-pour-fill-mark/>
    <path d="M3 70h11m-5-4 5 4-5 4m61-4h11m-5-4 5 4-5 4" fill="none" stroke="#0F766E" strokeWidth="2" aria-hidden="true"/>
   </svg>
   <p className={labelClass}>Cawan sukatan</p><p className="text-xs text-[#713F12]">Tanda isi</p>
  </div>];
 })}</div>;
}
function MassRecord({spec,done,task,phase,options,onPick,spokenChoice,cueInProgress,visualTheme,recordTeacher}){
 const weighing=visualTheme==="ukur-jisim";
 const comparable=spec.mode!=="different-units";
 const unit=spec.unit||"kiub";
 const steps=task?.steps;
 const focus=cueInProgress?steps?.[phase]?.focus:null;
 return <div className="space-y-2" aria-label="Rekod timbangan" data-mass-teacher-beat={recordTeacher?.beat}>
 {spec.rows.map((row,i)=>{
  const pick=options?.find(v=>[row.label,"Timbang "+row.label].some(x=>x.toLowerCase()===v.toLowerCase()));
  const measured=recordTeacher?i<recordTeacher.count:task?.interaction==="measure-compare"?done||phase>i:true;
  const teaching=recordTeacher?.focus?.includes(i);
  const named=spokenChoice&&(spokenChoice.toLowerCase()===row.label.toLowerCase()||spokenChoice.startsWith(row.label+", ")||spokenChoice===pick);
  const count=measured?row.amount:0;
  const objectLabel=row.illustration??(/^[ABC]$/.test(row.label)?"Paket "+row.label:row.label);
  const material=comparable?"aqua":row.materialId??(i?"wood":"metal");
  const body=<>{(comparable||!weighing)&&<svg viewBox="0 0 72 48" className="h-11 w-16 shrink-0" aria-hidden="true">{weighing&&hasJisim3DProp(objectLabel)?<Jisim3DProp x={36} y={28} label={objectLabel}/>:<FruitShape x={36} y={28} label={objectLabel}/>}</svg>}
    <span className="text-left"><span className="block font-bold">{row.label}</span>
     {measured&&comparable&&<span className="block text-sm">{row.amount} {unit}</span>}</span>
    {teaching&&<svg key={recordTeacher.beat} className="sq-ribbon-teacher-point h-4 w-4 shrink-0" data-mass-teacher-pointer={row.label} viewBox="0 0 20 20" aria-hidden="true">
     <path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="#14532d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>}
    {count>0&&<svg aria-hidden="true" viewBox={`0 0 ${count*17+3} 25`} className="ml-auto max-w-[48%] shrink h-8 w-36">
     {weighing?<WeightUnits count={count} unit={unit} x={1} y={3} material={material}/>:comparable?units(count,unit,8,.52,1,4):Array.from({length:count},(_,j)=><rect key={j} x={1+j*17} y="5" width="14" height="14" rx="2" fill={i?"#b8d9f0":"#be8b5c"} stroke="#334155" strokeWidth="1.5"/>)}
    </svg>}</>;
  const props={className:"flex min-h-12 w-full items-center gap-2 rounded-xl border border-teal-200 bg-white px-2 text-slate-900 focus-visible:ring-2", "data-suku-diagram-spoken":Boolean(named||focus===row.label)||undefined,"data-weighed-row":weighing?(measured?"shown":"pending"):undefined,"data-mass-teacher-row":recordTeacher?row.label:undefined,"data-mass-teacher-focused":teaching||undefined};
  return pick&&onPick?<button type="button" key={row.label} {...props} aria-label={"Pada rajah: "+pick} onClick={()=>onPick(pick)}>{body}</button>:<div key={row.label} {...props}>{body}</div>;
 })}
 </div>;
}
export default function SukatanDiagram({spec,phase=-1,task,done=false,onPick,options=[],...visualCue}){
 if(!spec)return null;
 const {mode}=spec;
 const interactive=Boolean(onPick)&&(["align","units","record","match","levels","pour","distance"].includes(mode));
 let body;
 if(mode==="height")body=<Heights spec={spec} {...visualCue}/>;
 else if(mode==="levels"||mode==="different-shapes"||mode==="pour")body=<Liquids {...visualCue} {...{spec,phase,task,done,options,onPick:interactive?onPick:null}}/>;
 else if(mode==="two-pans"||(mode==="units"&&spec.kind==="balance"))body=<Pan {...visualCue} {...{spec,phase,task,done,onPick,options}}/>;
 else if(mode==="pan-choices")body=<div className="grid gap-1 sm:grid-cols-3">{spec.tilts.map((tilt,i)=><div key={tilt} className="rounded-lg border bg-white p-2" data-suku-diagram-spoken={visualCue.spokenChoice===("Gambar "+["A","B","C"][i])||undefined}><span className={labelClass}>Gambar {["A","B","C"][i]}</span><Pan visualTheme={visualCue.visualTheme==="ukur-jisim"?"ukur-jisim":undefined} spec={visualCue.visualTheme==="ukur-jisim"?{mode:"two-pans",left:"Kantung merah",right:"Kiub",leftIllustration:spec.leftIllustration,rightIllustration:spec.rightIllustration,choiceCubes:5+tilt,tilt,showObjects:true}:{mode:"two-pans",left:"Piring kiri",right:"Piring kanan",tilt,showObjects:true}}/></div>)}</div>;
 else if(mode==="choices")body=<div className="grid gap-2 sm:grid-cols-3">{spec.variants.map((s,i)=><div key={s} className="rounded-lg border bg-white p-2" data-suku-diagram-spoken={visualCue.spokenChoice===("Gambar "+["A","B","C"][i])||undefined}><span className={labelClass}>Gambar {["A","B","C"][i]}</span><svg viewBox="0 0 135 26" className="h-8 w-full" aria-hidden="true">{units(1,"klip",8,1,15,3)}{units(1,"klip",8,1,s==="rapat"?47:s==="ruang"?65:38,3)}</svg></div>)}</div>;
 else if(mode==="body")body=<div className="sq-body-grid">{spec.symbols.map((s,i)=>{
  const active=visualCue.bodyCue===s;
  return <article key={s} className="overflow-hidden rounded-xl border border-[#D7E4DA] bg-white p-2 text-center" data-suku-diagram-spoken={active||undefined}>
   <BodyMeasurePhoto kind={s} active={active}/>
   <p className="mt-2 text-base font-extrabold capitalize text-[#163B31]">{s}</p>
   <p className="mx-auto max-w-64 px-1 pb-2 text-sm leading-snug text-slate-800">{spec.spoken[i]}</p>
  </article>;
 })}</div>;
 else if(mode==="body-compare")body=<BodyCompare spec={spec}/>;
 else if(mode==="lift"||mode==="equipment"||mode==="object")body=<div className="flex flex-wrap justify-center gap-2">{(spec.objects||spec.labels||[spec.name]).map(s=><div key={s} className="min-w-24 max-w-36 rounded-lg border bg-white p-2" data-suku-diagram-spoken={visualCue.spokenChoice===s||undefined}>
 {visualCue.visualTheme==="ukur-jisim"&&mode==="equipment"?<><WeightEquipment label={s}/><span className="block text-xs text-slate-700">{s.startsWith("Botol")?"Paras air berbeza":s.includes("berlainan")?"Kiub kayu dan kiub logam":"Dua kiub sejenis"}</span></>:visualCue.visualTheme==="kenali-jisim"&&hasJisim3DProp(s)?
   <svg viewBox="0 0 80 64" className="mx-auto h-16 w-20" aria-hidden="true"><g className={visualCue.cueInProgress&&!spec.storyFruitBoxes?"sq-sukatan-unit":undefined}><Jisim3DProp x={40} y={37} label={s} showContents={mode==="lift"&&spec.showContents===true}/></g></svg>:
   mode==="lift"?<svg viewBox="0 0 80 62" className="mx-auto h-16 w-20" aria-hidden="true"><g className={visualCue.cueInProgress?"sq-sukatan-unit":undefined}><FruitShape x={40} y={38} label={s}/></g></svg>:<span aria-hidden="true" className="block text-4xl">{sukatanIcon(s)}</span>}<span className={labelClass}>{s}</span>
 </div>)}</div>;
 else if(mode==="compare-difference")body=<svg viewBox={`0 0 ${spec.total*32+15} 38`} className="mx-auto h-14 w-full" aria-hidden="true">{units(spec.total,spec.unit,8,1,5,1)}{Array.from({length:spec.removed},(_,i)=>{const x=(spec.total-i-1)*32+10;return <path key={i} d={`M${x} 6 l20 21 M${x+20} 6 l-20 21`} stroke="#b91c1c" strokeWidth="3"/>})}</svg>;
 else if(spec.kind==="balance"&&["record","different-units"].includes(mode))body=<MassRecord {...visualCue} {...{spec,phase,task,done,options,onPick}}/>;
 else if(spec.rows)body=<Bars {...visualCue} {...{spec,phase,task,done,options,onPick:interactive?onPick:null}}/>;
 if(!body)return null;
 return <figure className={chart} aria-label="Rajah sukatan" data-mass-visual={visualCue.visualTheme==="ukur-jisim"?mode:undefined}>{body}</figure>;
}