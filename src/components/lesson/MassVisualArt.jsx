import React from "react";

const PROP_SHEET = "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/a507134424dc5768be67fba76458c38e_studyquest-kenali-jisim-prop-3d.webp";
// Exact viewboxes crop the texture atlas in the browser without resampling the parts separately.
const PROP_RECTS = [
 [43,70,244,228],[364,76,234,218],[677,61,215,237],[1006,36,182,268],
 [49,408,227,163],[340,395,262,174],[654,371,260,227],[972,336,250,284],
 [46,672,223,224],[359,671,224,225],[671,671,224,225],[973,650,243,256],
 [35,962,244,259],[327,1051,286,90],[655,988,262,215],[945,950,305,292]
];
const PROP_STYLE = {
 betik:[0,49,27], mangga:[1,38,26], jambu:[2,37,29], pir:[3,35,32],
 batu:[4,24,18], span:[5,52,29], buku:[6,42,25], patung:[7,37,32]
};
function Prop3D({index,cx,bottom,maxWidth,maxHeight,onError}) {
 const crop=PROP_RECTS[index];
 const factor=Math.min(maxWidth/crop[2],maxHeight/crop[3]);
 const w=crop[2]*factor,h=crop[3]*factor;
 // A fixed viewport avoids the full atlas expanding an SVG button hit box.
 return <foreignObject x={cx-w/2} y={bottom-h} width={w} height={h} pointerEvents="none"
  aria-hidden="true" data-mass-prop-3d={index}>
  <div xmlns="http://www.w3.org/1999/xhtml" style={{position:"relative",width:w,height:h,overflow:"hidden",pointerEvents:"none"}}>
   <img src={PROP_SHEET} alt="" draggable={false} onError={onError}
    style={{position:"absolute",display:"block",maxWidth:"none",width:1254*factor,height:1254*factor,left:-crop[0]*factor,top:-crop[1]*factor,pointerEvents:"none"}}/>
  </div>
 </foreignObject>;
}

// Renderer geometry stays deterministic; 3D art never drives the answers.

export function MassObject({label,x=0,y=0,scale=1}) {
 const n=label.toLowerCase();
 const [spriteBroken,setSpriteBroken]=React.useState(false);
 const id=React.useId().replace(/[^a-zA-Z0-9_-]/g,"")+"mass";
 const tone=/merah/.test(n)?["#ef9a7e","#c84943","#91342d"]:/hijau/.test(n)?["#b3d38d","#509365","#2f664a"]:/biru/.test(n)?["#a6cbea","#4687b6","#2c577e"]:["#f3d3a2","#d69d64","#8f5935"];
 const kind=/betik/.test(n)?"betik":/mangga/.test(n)?"mangga":/kotak/.test(n)?"kotak":/beg/.test(n)?"beg":/batu/.test(n)?"batu":/span/.test(n)?"span":/pir/.test(n)?"pir":/jambu/.test(n)?"jambu":/buku/.test(n)?"buku":/patung/.test(n)?"patung":"other";
 const fills={betik:["#ffcf78","#f28a40","#bb4927"],mangga:["#ffe99b","#f9b748","#d47827"],pir:["#f2e98c","#b9cb64","#658739"],jambu:["#cde8a1","#84ac5f","#547744"],batu:["#c5cbd0","#929da8","#586675"],span:["#ffe58a","#efbd4c","#c28930"],buku:["#9dc8e3","#4e8cad","#2b516d"],patung:["#f4cf9b","#c89461","#896142"]}[kind]||tone;
 const fill="url(#"+id+")";
 const size=kind==="beg"&&/kecil/.test(n) ? .73 : 1;
 const render=PROP_STYLE[kind]||(kind==="kotak"?[/hijau/.test(n)?9:/biru/.test(n)?10:8,38,31]:
  kind==="beg"?[/merah|besar|beg a$/.test(n)?12:11,39*size,35*size]:null);
 if(render&&!spriteBroken)return <g transform={"translate("+x+" "+y+") scale("+scale+")"} aria-hidden="true" data-mass-object={kind}>
  <ellipse cy="11" rx={render[1]*.39} ry="2.5" fill="#443428" opacity=".14"/>
  <Prop3D index={render[0]} cx={0} bottom={11} maxWidth={render[1]} maxHeight={render[2]} onError={()=>setSpriteBroken(true)}/>
 </g>;
 return <g transform={"translate("+x+" "+y+") scale("+scale+")"} aria-hidden="true" data-mass-object={kind}>
  <defs><linearGradient id={id} x1="12%" x2="86%" y1="8%" y2="95%"><stop stopColor={fills[0]}/><stop offset=".58" stopColor={fills[1]}/><stop offset="1" stopColor={fills[2]}/></linearGradient></defs>
  <g transform={"scale("+size+")"}>
  <ellipse cy="11" rx={kind==="span"?25:kind==="batu"?12:20} ry="3.2" fill="#24383B" opacity=".16"/>
  {kind==="betik"?<>
    <path d="M-26 2C-30-6-19-13-7-14 6-15 23-12 26-4c4 9-7 14-21 15C-9 13-22 9-26 2Z" fill="#6b904e" stroke="#48683c" strokeWidth="1.3"/>
    <path d="M-24 0C-24-7-13-12-1-12S20-10 24-3 17 8 6 9-17 8-24 0Z" fill={fill} stroke="#f9bc70" strokeWidth="1.3"/>
    <path d="M-11 1q1-6 10-6 8 0 12 4-2 6-11 6-8 0-11-4Z" fill="#ffd690"/>
    {[-7,-4,0,4,7].map((x,i)=><ellipse key={x} cx={x} cy={i%2?0:2} rx="1.5" ry="1.2" fill="#513322"/>)}
  </>:kind==="mangga"?<>
    <path d="M-19 1C-23-9-13-18 0-17 11-17 19-8 17 0 15 6 7 10-3 11-10 11-17 9-19 1Z" fill={fill} stroke="#b06728" strokeWidth="1.45"/>
    <path d="M-14-7q7-8 17-6" fill="none" stroke="#fff3b7" strokeWidth="2.5" strokeLinecap="round" opacity=".65"/>
    <path d="M7-15q3-6 9-6" fill="none" stroke="#6d6331" strokeWidth="1.8"/>
    <path d="M12-19q11-4 14 0-6 6-14 0Z" fill="#4f8756" stroke="#346145"/>
  </>:kind==="kotak"?<>
    <path d="M-20-11l8-8h28l7 8-3 22h-40Z" fill={fill} stroke={tone[2]} strokeWidth="1.45"/>
    <path d="M-20-11H23m-1 0-10 2H-13l-7-2M7-9V11" fill="none" stroke={tone[0]} strokeWidth="1.25"/>
    <path d="M-15 1H-4v6h-11Z" fill="#fffbeb" opacity=".7"/>
  </>:kind==="beg"?<>
    <path d="M-8-16q0-9 16 0" fill="none" stroke={tone[2]} strokeWidth="2.5"/>
    <path d="M-19 6l3-19q3-5 16-5t16 5l3 19q-1 5-6 5h-26q-5-1-6-5Z" fill={fill} stroke={tone[2]} strokeWidth="1.5"/>
    <path d="M-12-1h24l2 9h-27Z" fill={tone[0]} stroke={tone[2]}/>
    <path d="M-12-10q12-4 24 0M-8 2H7" fill="none" stroke="#fff6" strokeWidth="1.6" strokeLinecap="round"/>
  </>:kind==="batu"?<>
    <path d="M-13 5l-2-9 8-9 11-1 10 7-1 14-11 4-10-2Z" fill={fill} stroke="#5f6a76" strokeWidth="1.4"/>
    <path d="M-11-4l9-6 11 4m-9 1 6 4-3 6" fill="none" stroke="#eef2f2" strokeWidth="1.2" opacity=".57"/>
  </>:kind==="span"?<>
    <path d="M-27-5l9-10h39l7 8-4 17h-49Z" fill={fill} stroke="#a7792b" strokeWidth="1.35"/>
    <path d="M-27-5h48l7-2" fill="none" stroke="#ffec94" strokeWidth="2"/>
    {[-20,-11,-4,6,15,21].map((p,i)=><ellipse key={p} cx={p} cy={i%2?4:-1} rx="1.65" ry="1.25" fill="#a97528" opacity=".66"/>)}
  </>:kind==="pir"||kind==="jambu"?<>
    {kind==="pir"?<path d="M-6-12C-7-20 8-21 8-11c0 5 7 6 8 12 1 8-6 11-15 11-11 0-17-6-15-12 1-5 8-8 8-12Z" fill={fill} stroke="#697d42" strokeWidth="1.4"/>:
    <path d="M-18 0C-18-12-7-15 2-14 12-14 18-8 18 0s-8 11-19 11c-10 0-17-4-17-11Z" fill={fill} stroke="#567644" strokeWidth="1.4"/>}
    <path d="M-1-14q3-7 8-8" fill="none" stroke="#73592d" strokeWidth="2" strokeLinecap="round"/>
    <path d="M4-17q11-5 13 0-7 5-13 0Z" fill="#4d8154"/>
    <path d="M-10-3q2-6 7-7" fill="none" stroke="#fff7c9" strokeWidth="2" strokeLinecap="round"/>
  </>:kind==="buku"?<>
    <path d="M-22 2l7-12 35 4-2 16-35 2Z" fill={fill} stroke="#315474" strokeWidth="1.4"/>
    <path d="M-17 4L18 0v7l-35 3Z" fill="#f9f3e1" stroke="#757061"/>
    <path d="M-14 6l26-3M-12-6l20 1" stroke="#bdb6a0" strokeWidth="1"/>
  </>:kind==="patung"?<>
    <circle cx="-8" cy="-13" r="4.6" fill={fills[1]} stroke={fills[2]}/><circle cx="8" cy="-13" r="4.6" fill={fills[1]} stroke={fills[2]}/>
    <path d="M-8-1q-11 1-10 9 6 4 9-1 4 7 9 3 6 4 9-3 4 5 9 1-1-8-10-9Z" fill={fill} stroke={fills[2]}/>
    <ellipse cy="-7" rx="12" ry="9" fill={fill} stroke={fills[2]}/>
    <circle cx="-4" cy="-8" r="1" fill="#594536"/><circle cx="4" cy="-8" r="1" fill="#594536"/><ellipse cy="-4" rx="3.5" ry="2.3" fill="#f4d8b4"/>
  </>:null}
  </g>
 </g>;
}
const BOX_LIFT_3D = "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/a8df3c03697541eb876e3bfeee7db10b_studyquest-kenali-jisim-kotak-3d.webp";
export function MassLift({spec,demoLift,hideFocus}){
 const id=React.useId().replace(/[^a-zA-Z0-9_-]/g,"")+"box";
 const [photoBroken,setPhotoBroken]=React.useState(false);
 const matchedBoxes=spec.objects.length===2&&spec.objects[0]==="Kotak berisi buku"&&spec.objects[1]==="Kotak kosong";
 if(matchedBoxes&&!photoBroken)return <div className="mx-auto w-full overflow-hidden rounded-xl border border-[#d9e5d6] bg-[#fffdf8]" data-mass-lift data-mass-art="3d">
  <img src={BOX_LIFT_3D} width="1672" height="941" decoding="async" className="block h-auto w-full" alt="Dua kotak yang sama saiz diangkat pada paras yang sama. Kotak di kiri berisi buku; kotak di kanan kosong." onError={()=>setPhotoBroken(true)}/>
  <div className="grid grid-cols-2 text-center text-sm font-bold leading-tight text-slate-800">
   {spec.objects.map((label,i)=><p key={label} className={"flex min-h-11 items-center justify-center px-1 py-2 "+(i?"border-l border-[#d9e5d6]":"")}>{label}</p>)}
  </div>
 </div>;
 return <div className="mx-auto grid grid-cols-2 gap-2 sm:gap-3" data-mass-lift>
 {spec.objects.map((s,i)=><article key={s} className="min-w-0 overflow-hidden rounded-xl border border-[#d9e5d6] bg-[#fffdf8] p-1 text-center sm:p-2">
  <svg viewBox="0 0 154 122" className="mx-auto block w-full max-w-[210px]" role="img" aria-label={s+" diangkat dengan kedua-dua tangan"}>
   <defs><linearGradient id={id+i} x1="8%" x2="98%" y2="98%"><stop stopColor="#f2d6a3"/><stop offset=".6" stopColor="#d6a168"/><stop offset="1" stopColor="#c08550"/></linearGradient></defs>
   <rect x="1" y="2" width="152" height="119" rx="13" fill={i===0?"#eef4e6":"#eef5f4"}/>
   <path d="M1 99h152v18a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4Z" fill="#ead7bc"/><ellipse cx="77" cy="103" rx="47" ry="6" fill="#927254" opacity=".17"/>
   <g className={demoLift&&!hideFocus?"sq-mass-lift-up":undefined} data-mass-lift-frame>
    <path d="M38 57l16-17h51l14 17-15 13H51Z" fill="#bc8e59" stroke="#8a5635" strokeWidth="1.5"/>
    <path d="M52 58l10-14h38l9 14-10 9H59Z" fill="#805736"/>
    {i===0&&<g data-box-contents="books">
     <path d="M59 54V38l11-5v18Z" fill="#bd665c" stroke="#833f3d"/>
     <path d="M72 51V28l12-3v28Z" fill="#6c9ac2" stroke="#355f8f"/>
     <path d="M87 53V37l12-6v21Z" fill="#76a66d" stroke="#4f7952"/>
     <path d="M62 39l5-2m8-7 6-1m9 10 6-3" stroke="#f9ead0" strokeWidth="1.8" strokeLinecap="round"/>
    </g>}
    <path d="M38 57l14 10h51l16-10-5 31-15 10H54L42 89Z" fill={"url(#"+id+i+")"} stroke="#865735" strokeWidth="1.85" strokeLinejoin="round"/>
    <path d="M103 67l16-10-5 31-15 10Z" fill="#af7448" stroke="#865735" strokeWidth="1.2"/>
    <path d="M54 75h20v12H54Z" fill="#f8ebcb"/><path d="M58 79h11m-11 4h8" stroke="#af8757" strokeWidth="1.2"/>
    <path d="M10 90l16-9 12-3q5 0 5 4l-5 5 9 1q3 1 1 4l-11 6-19 2Z M144 90l-16-9-12-3q-5 0-5 4l5 5-8 1q-4 1-2 4l12 6 19 2Z" fill="#e1a982" stroke="#925c45" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M5 91l12-6 7 14-17 10Z M149 91l-12-6-7 14 17 10Z" fill="#5c9d94" stroke="#47766e"/>
   </g>
  </svg>
  <p className="px-0.5 py-1 text-sm font-bold leading-tight text-slate-800">{s}</p>
 </article>)}
 </div>;
}
export function MassEquipment({labels,options=[],onPick,spokenChoice}){
 const [spriteBroken,setSpriteBroken]=React.useState(false);
 return <div className="grid grid-cols-3 gap-2" aria-label="Alat di atas meja">{labels.map(s=>{
 const mark=spokenChoice===s;
 const can=onPick&&options.includes(s);
 const body=<><svg aria-hidden="true" viewBox="0 0 98 62" className="mx-auto h-14 w-full max-w-24">
  <ellipse cx="49" cy="53" rx="33" ry="3" fill="#325b61" opacity=".13"/>
  {!spriteBroken?<Prop3D index={/penimbang/i.test(s)?15:/pembaris/i.test(s)?13:14} cx={49} bottom={54} maxWidth={/pembaris/i.test(s)?76:61} maxHeight={50} onError={()=>setSpriteBroken(true)}/>: /penimbang/i.test(s)?<><path d="M49 18L38 52h22Z" fill="#6ea996" stroke="#2d675f" strokeWidth="2"/><path d="M22 20h54" stroke="#397b75" strokeWidth="5" strokeLinecap="round"/><circle cx="49" cy="20" r="4" fill="#f6c778"/><path d="M22 22L8 36h28Zm54 0L62 36h28Z" fill="none" stroke="#6d8186" strokeWidth="1.5"/><path d="M8 36h28q-5 10-14 10T8 36Zm54 0h28q-5 10-14 10t-14-10Z" fill="#b5d3d9" stroke="#6d8186"/></>:
  /pembaris/i.test(s)?<g transform="rotate(-15 49 34)"><rect x="11" y="25" width="76" height="17" rx="3" fill="#f3c374" stroke="#926427" strokeWidth="1.7"/>{[19,27,35,43,51,59,67,75].map((p,i)=><path key={p} d={"M"+p+" 26v"+(i%2?5:9)} stroke="#765423" strokeWidth="1.2"/>)}</g>:
  <><path d="M62 18h8q12 1 9 12-2 10-15 10" fill="none" stroke="#2784a5" strokeWidth="4"/><path d="M24 15h43l-5 32q-14 9-33 0Z" fill="#9ad3ec" stroke="#287fa2" strokeWidth="2"/><ellipse cx="45.5" cy="15" rx="21.5" ry="5" fill="#e7f7ff" stroke="#287fa2" strokeWidth="2"/><path d="M31 22l3 17" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></>}
 </svg><span className="block text-xs font-bold leading-tight sm:text-sm">{s}</span></>;
 const common={className:"min-w-0 rounded-xl border border-[#d6e6dd] bg-white px-1 py-2 text-center text-slate-800 focus-visible:outline-2 focus-visible:outline-teal-700","data-suku-diagram-spoken":mark||undefined};
 return can?<button key={s} type="button" {...common} aria-label={"Pada rajah: "+s} onClick={()=>onPick(s)}>{body}</button>:<div key={s} {...common}>{body}</div>;
 })}</div>;
}

