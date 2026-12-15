import React,{useId} from "react";
import {panjang3DAtlas} from "./panjang3DAtlas.mjs";

export function PanjangBar3D({x,y,length,height,label,tint="#347ab9"}){
 const id=useId(), end=x+length, bot=y+height, mid=y+height/2;
 const pencil=/pensel/i.test(label), rope=/tali/i.test(label), beam=/tiang/i.test(label);
 const point=pencil?Math.min(length*.15,17):0, notch=Math.min(7,length/9);
 const body=pencil?`M${x} ${y} H${end-point} L${end} ${mid} L${end-point} ${bot} H${x} Z`:
  rope||beam?`M${x} ${y} H${end} V${bot} H${x} Z`:
  `M${x} ${y} H${end} l-${notch} ${height/2} ${notch} ${height/2} H${x} Z`;
 return <g data-panjang-surface={pencil?"pensel":rope?"tali":beam?"tiang":"reben"} data-panjang-length={length} aria-hidden="true">
  <defs>
   <linearGradient id={id+"-sheen"} x1="0%" x2="0%" y1="0%" y2="100%">
    <stop offset="0" stopColor="#fff" stopOpacity=".76"/><stop offset=".24" stopColor="#fff" stopOpacity=".16"/>
    <stop offset=".51" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#0a1d30" stopOpacity=".42"/>
   </linearGradient>
   <clipPath id={id+"-clip"}><path d={body}/></clipPath>
   <pattern id={id+"-twist"} width="12" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
    <path d="M0 -2 Q8 7 0 17 M6 -2 Q14 7 6 17" stroke="#fff" strokeOpacity=".34" strokeWidth="1.4" fill="none"/>
   </pattern>
  </defs>
  <path d={body} transform="translate(0 2)" fill="#152827" opacity=".12"/>
  <g clipPath={`url(#${id}-clip)`}>
   <path d={body} fill={tint}/>
   {pencil?<><path d={`M${end-point} ${y} L${end} ${mid} L${end-point} ${bot} Z`} fill="#f0c18a"/>
      <path d={`M${end-point*.38} ${mid-height*.19} L${end} ${mid} L${end-point*.38} ${mid+height*.19} Z`} fill="#25313c"/>
      <rect x={x} y={y} width="12" height={height} fill="#f5a9a3"/><rect x={x+11} y={y} width="5" height={height} fill="#beced1"/>
      <path d={`M${x+18} ${y+height*.30} H${end-point}`} stroke="#fff" strokeOpacity=".48" strokeWidth="1.2"/></>:
     rope?<rect x={x} y={y} width={length} height={height} fill={`url(#${id}-twist)`}/>:
     beam?<><path d={`M${x+2} ${mid-3} H${end-2} M${x+3} ${mid+4} H${end-3}`} stroke="#694227" strokeOpacity=".25" fill="none"/></>:
     <path d={`M${x+4} ${y+3} H${end-notch-3}`} stroke="#fff" strokeOpacity=".67" strokeWidth="1.1" strokeDasharray="2 3"/>}
   <path d={body} fill={`url(#${id}-sheen)`} stroke={tint} strokeWidth="1"/>
  </g>
 </g>;
}
const accent={kelapa:"#176b4c",pisang:"#438d32",bakul:"#b97533",pondok:"#a45a3c",bangku:"#b5875c",pintu:"#197c77"};
function SolidSceneFallback({kind,x,bottom,height,width}){
 const id=useId(),sx=(x-width/2),sy=bottom-height;
 const plant=kind==="kelapa"||kind==="pisang", trunk=kind==="pisang"?"#80943c":"#ae7549";
 const ink=accent[kind];
 return <g transform={`translate(${sx} ${sy}) scale(${width/64} ${height/64})`} data-panjang-prop={kind} aria-hidden="true">
  <defs><linearGradient id={id} x2="100%" y2="55%"><stop stopColor="#ffeac9"/><stop offset=".44" stopColor={ink}/><stop offset="1" stopColor="#314d3b"/></linearGradient></defs>
  {plant?<><path d={kind==="kelapa"?"M27 64q2-32 10-47l8 1q-7 26-6 46z":"M25 64q6-18 3-39l12-1q-1 38 6 40z"} fill={trunk} stroke="#624a29" strokeWidth="1.3"/>
   {kind==="kelapa"?<><path d="M38 14C26 5 10 6 1 17C18 13 25 20 34 20C26 23 19 30 13 36C25 31 37 30 41 21C47 26 55 29 62 39C60 25 57 19 47 17C52 16 58 16 64 21C62 12 52 7 44 11C44 5 47 2 50 0C43 1 39 8 38 14Z" fill={`url(#${id})`} stroke="#2a6243" strokeWidth="1"/>
   <path d="M35 19 Q18 12 5 17 M43 17 Q52 22 59 32" fill="none" stroke="#b5dc84" strokeWidth="1.7"/>
   <circle cx="45" cy="24" r="5.2" fill="#c2a15b"/><circle cx="38" cy="24" r="4" fill="#80633c"/><path d="M32 43l9 1m-10 8 8 1m-9 7 9 1" fill="none" stroke="#6e4c30" strokeWidth="1.7"/></>:
   <><path d="M34 27Q24 2 2 6Q8 23 35 31Q9 19 0 33Q18 38 34 34Q48 24 63 24Q63 12 40 23Q46 6 55 1Q36 1 34 27Z" fill={`url(#${id})`} stroke="#39632a" strokeWidth="1"/>
   <path d="M34 29L6 9m30 21 23-7m-24 4 15-21" fill="none" stroke="#e3ed9b" strokeWidth="1.5"/>
   <path d="M38 33q16 0 13 10q-6 8-12 0z" fill="#88a93d" stroke="#456535" strokeWidth="1"/></>}</>:
   kind==="bakul"?<><path d="M13 25Q13 3 32 3Q51 3 51 25" fill="none" stroke="#916032" strokeWidth="8"/><path d="M15 22Q17 7 32 7Q46 7 49 20" fill="none" stroke="#ecc07b" strokeWidth="2.6"/>
    <path d="M3 24H61L54 61Q32 67 10 61Z" fill={`url(#${id})`} stroke="#79522c" strokeWidth="2"/><path d="M7 30h50m-49 9h48m-46 9h44m-43 9h42" stroke="#edb970" strokeWidth="3"/><path d="M15 30l7 29m9-30 1 33m14-32-4 30" stroke="#704727" strokeWidth="2" opacity=".65"/></>:
   kind==="pondok"?<><path d="M9 21h47v41H9z" fill={`url(#${id})`} stroke="#70442e" strokeWidth="2"/><path d="M0 21 20 2h30l14 20H0Z" fill="#a65037" stroke="#66382c" strokeWidth="2"/><path d="M12 13h44M21 6h30" stroke="#e58c58" strokeWidth="2"/><path d="M19 27h28v35H19z" fill="#465443"/><path d="M8 62h50M18 25v37m29-37v37" stroke="#d2a56e" strokeWidth="3"/></>:
   kind==="bangku"?<><path d="M8 15h49v20H8z" fill={`url(#${id})`} stroke="#70482e" strokeWidth="2"/><path d="M9 24h47M11 31h44" stroke="#633c2a" strokeWidth="2"/><path d="M6 43h54l-5 9H10Z" fill="#c18a52" stroke="#724c32" strokeWidth="2"/><path d="M14 50v13m35-13v13" stroke="#70482e" strokeWidth="6"/></>:
   <><rect x="9" y="1" width="45" height="62" rx="3" fill="#b7844d" stroke="#654633" strokeWidth="1.4"/><rect x="14" y="6" width="35" height="57" rx="2" fill={`url(#${id})`}/><path d="M19 12h25v24H19Zm0 28h25v18H19Z" fill="none" stroke="#76a497" strokeWidth="1.3"/><circle cx="40" cy="37" r="2.7" fill="#f6d07a"/></>}
 </g>;
}

export function PanjangScene3D({kind,x,bottom,height,maxWidth=96}){
 const alpha=useId()+"-panjang-alpha";
 const [loaded,setLoaded]=React.useState(null);
 const atlas=panjang3DAtlas, box=atlas?.boxes?.[kind];
 if(!box)return <SolidSceneFallback kind={kind} x={x} bottom={bottom} height={height}
   width={Math.min(maxWidth,height*(kind==="bakul"||kind==="pondok"||kind==="bangku"?1.15:.88))}/>;
 const [u,v,w,h]=box,width=Math.min(maxWidth,height*w/h);
 const ready=loaded===kind;
 return <g data-panjang-raster={ready?"ready":"fallback"}>
 {!ready&&<SolidSceneFallback kind={kind} x={x} bottom={bottom} height={height} width={width}/>}
 <svg x={x-width/2} y={bottom-height} width={width} height={height} viewBox={[u,v,w,h].join(" ")}
   preserveAspectRatio="none" overflow="hidden" aria-hidden="true" data-panjang-prop={kind} opacity={ready?1:0}>
   <defs><filter id={alpha} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="2.0" intercept="-.75"/></feComponentTransfer></filter></defs>
   <image key={kind} href={atlas.url} width={atlas.width} height={atlas.height} filter={`url(#${alpha})`}
    onLoad={()=>setLoaded(kind)} onError={()=>setLoaded(null)}/>
 </svg></g>;
}
