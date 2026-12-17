import React from "react";
import {triangleVertices} from "@/data/kssr/bentukGuidedPilot.mjs";

const fills=["#f9aa66","#69d5c3","#aaadfc","#f8d87d","#f298b5","#77c6f0"];
const ink="#17384c";
const targetAt={"muka-atas":[35,24],"muka-depan":[33,48],"sisi-kanan":[59,41],"sisi-depan":[36,31],"bucu-depan":[21,32],"bucu-atas":[36,11],"bucu-puncak":[35,10],"tapak-atas":[35,20],"tapak-bawah":[35,60],lengkung:[55,43],"bucu-kiri":[10,63],"bucu-kanan":[62,63],"sisi-atas":[36,12],"sisi-bawah":[36,63],"sisi-kiri":[10,36],"muka-tengah":[36,39]};
function name(token){return String(token??"").split("@")[0];}
export function ShapeMark({token,tone=0,label,showCue=true,width=74,rotation}){
 const kind=name(token), tag=String(token??"").split("@")[1],fill=fills[tone%fills.length],dark="#177f8b",stroke=ink;
 const front={fill,stroke,strokeWidth:2.5,strokeLinejoin:"round"};
 const box=["kubus","kuboid","dadu","kotak-kasut","kotak-pensel"].includes(kind);
 const cylinder=["silinder","tin","kapur"].includes(kind);
 const sphere=["sfera","bola","manik"].includes(kind);
 const cone=["kon","topi-pesta"].includes(kind);
 const pyramid=kind==="piramid-persegi";
 const rect=kind==="segi-empat-sama"||kind==="segi-empat-tepat";
 const cube=kind==="kubus"||kind==="dadu";
 const layout=tag?.startsWith("slot-")?{opacity:.48,strokeDasharray:"4 3"}:{};
 const pos=targetAt[tag];
 return <svg role={label?"img":undefined} aria-label={label} aria-hidden={label?undefined:true} width={width} height={width} viewBox="0 0 74 74" className="max-w-full shrink-0" style={layout}>
 {token==null?<rect x="8" y="10" width="58" height="54" rx="8" fill="#fff" stroke="#71849c" strokeWidth="2" strokeDasharray="5 3"/>:
 <g transform={Number.isFinite(rotation)?"rotate("+rotation+" 37 37)":tag==="sisi-lain"?"translate(74 0) scale(-1 1)":tag==="pusing"?"rotate(31 37 37)":tag==="tegak"?"rotate(90 37 37)":tag?.includes("terbalik")?"rotate(180 37 37)":tag==="kecil"?"translate(10 10) scale(.72)":undefined}>
 {box&&<><path d={cube?"M21 32l13-13h25l-13 13z":"M10 35l13-14h42L53 35z"} {...front} fill={fill}/><path d={cube?"M46 32l13-13v23L46 58z":"M53 35l12-14v24L53 59z"} {...front} fill={dark}/><path d={cube?"M21 32h25v26H21z":"M10 35h43v24H10z"} {...front}/>{kind==="dadu"&&<><circle cx="27" cy="38" r="2.6" fill={ink}/><circle cx="39" cy="50" r="2.6" fill={ink}/></>}{kind==="kotak-kasut"&&<path d="M10 41h43l12-14" fill="none" stroke={stroke} strokeWidth="2"/>}</>}
 {cylinder&&<><path d="M17 20v36c0 12 40 12 40 0V20" {...front}/><ellipse cx="37" cy="20" rx="20" ry="8" {...front} fill="#fdfcf3"/>{kind==="tin"&&<path d="M17 33q20 11 40 0M17 46q20 11 40 0" fill="none" stroke={stroke} strokeWidth="2"/>}</>}
 {sphere&&<><circle cx="37" cy="37" r="26" {...front}/><path d="M45 15a26 26 0 0 1-21 45c16 2 26-10 26-26 0-7-2-13-5-19" fill={dark} opacity=".4"/><path d="M24 27q3-6 10-6" fill="none" stroke="#fff" strokeWidth="3" opacity=".85" strokeLinecap="round"/></>}
 {cone&&<path d="M35 10L13 57C13 69 61 69 61 57Z M13 57C18 49 56 49 61 57" {...front}/>}
 {pyramid&&<><path d="M36 10L9 54l39 12 17-17Z" {...front}/><path d="M36 10l12 56 17-17Z" {...front} fill={dark}/></>}
 {rect&&<rect x={kind==="segi-empat-sama"?13:7} y={kind==="segi-empat-sama"?13:20} width={kind==="segi-empat-sama"?48:60} height={kind==="segi-empat-sama"?48:36} {...front}/>}
 {kind==="segi-tiga"&&<polygon points={triangleVertices.map(p=>p.join(",")).join(" ")} {...front}/>}
 {kind==="bulatan"&&<circle cx="37" cy="37" r="26" {...front} fill={tag==="biru"?"#8fd4ff":fill}/>}
 {showCue&&kind==="segi-tiga"&&tag==="bucu-semua"&&triangleVertices.map(([cx,cy])=><circle key={cx} cx={cx} cy={cy} r="4.5" fill="#ed2870" stroke="white" strokeWidth="2" data-bentuk-corner/>)}
 {showCue&&pos&&tag?.startsWith("bucu")&&<circle cx={pos[0]} cy={pos[1]} r="4.5" fill="#ed2870" stroke="white" strokeWidth="2"/>}
 {showCue&&tag==="sisi-sama"&&kind==="segi-empat-sama"&&<g data-bentuk-equal-edge>
  <path d="M13 13h48v48H13Z" fill="none" stroke="#047857" strokeWidth="3"/>
  <path d="M37 9v8 M37 57v8 M9 37h8 M57 37h8" fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round"/>
 </g>}
 {showCue&&tag==="panjang-kad"&&kind==="segi-empat-tepat"&&<path data-bentuk-long-edge d="M7 20h60M7 56h60" fill="none" stroke="#047857" strokeWidth="4" strokeLinecap="round"/>}
 {showCue&&tag!=="sisi-sama"&&tag?.startsWith("sisi")&&<path d={box?(tag==="sisi-kanan"?"M59 19v23":"M21 32h25"):kind==="segi-tiga"?(tag==="sisi-semua"?"M36 11L10 63H62Z":"M10 63h52"):tag==="sisi-atas"?"M13 13h48":tag==="sisi-kanan"?"M61 13v48":tag==="sisi-kiri"?"M13 13v48":"M13 61h48"} fill="none" stroke="#ed2870" strokeWidth="4" strokeLinecap="round"/>}
 {showCue&&tag==="muka-atas"&&box&&<path d={cube?"M21 32l13-13h25l-13 13z":"M10 35l13-14h42L53 35z"} fill="#f59bc1" stroke="#b31354" strokeWidth="2"/>}
 {showCue&&tag==="muka-depan"&&box&&<path d={cube?"M21 32h25v26H21z":"M10 35h43v24H10z"} fill="#f59bc1" stroke="#b31354" strokeWidth="2"/>}
 {showCue&&tag==="muka-tengah"&&kind==="segi-tiga"&&<path d="M36 17L16 59h40z" fill="#f59bc1" stroke="#b31354" strokeWidth="2"/>}
 {showCue&&tag==="tapak-kedua"&&cylinder&&<><ellipse cx="37" cy="20" rx="20" ry="8" fill="#f59bc1" stroke="#b31354" strokeWidth="3" data-bentuk-base="atas"/><ellipse cx="37" cy="56" rx="20" ry="8" fill="#f59bc1" fillOpacity=".28" stroke="#b31354" strokeWidth="3" strokeDasharray="4 2" data-bentuk-base="bawah"/></>}
 {showCue&&tag!=="tapak-kedua"&&tag?.startsWith("tapak-")&&cylinder&&<ellipse cx="37" cy={tag==="tapak-atas"?20:56} rx="20" ry="8" fill={tag==="tapak-atas"?"#f59bc1":"none"} stroke="#b31354" strokeWidth="3" strokeDasharray={tag==="tapak-bawah"?"4 2":undefined}/>}
 {showCue&&tag==="lengkung"&&cylinder&&<path d="M17 26v25q21 15 40 0V26q-21 14-40 0" fill="#f59bc1" fillOpacity=".7" stroke="#b31354" strokeWidth="2"/>}
 {showCue&&tag==="tapak"&&pyramid&&<path d="M9 54l39 12 17-17-37-10Z" fill="#f59bc1" fillOpacity=".8" stroke="#b31354" strokeWidth="2"/>}
 {showCue&&tag==="lengkung-separa"&&kind==="bulatan"&&<path d="M37 11a26 26 0 0 1 26 26" fill="none" stroke="#ed2870" strokeWidth="4" strokeLinecap="round"/>}
 {showCue&&tag==="lengkung"&&(sphere||kind==="bulatan")&&<path d={kind==="bulatan"?"M37 11a26 26 0 1 1 0 52a26 26 0 1 1 0-52":"M37 11a26 26 0 0 1 26 26"} fill="none" stroke="#ed2870" strokeWidth="4" strokeLinecap="round"/>}
 </g>}
 </svg>;
}
export function shapeToken(label){
 const n=String(label).toLowerCase();
 return [["piramid","piramid-persegi"],["kotak kasut","kotak-kasut"],["kotak pensel","kotak-pensel"],["topi pesta","topi-pesta"],["segi empat tepat","segi-empat-tepat"],["segi empat sama","segi-empat-sama"],["segi tiga","segi-tiga"],["bulatan","bulatan"],["kelopak","bulatan"],["dadu","dadu"],["kuboid","kuboid"],["kubus","kubus"],["silinder","silinder"],["sfera","sfera"],["bola","bola"],["tin","tin"],["kon","kon"]].find(([word])=>n.includes(word))?.[1];
}
export default ShapeMark;