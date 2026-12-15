import React from "react";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

const REBEN_STORY_ART={
  "opening": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/d4dccc42aa561908cc6041eaa641ee7b_generated_08c40c6e.jpg",
    "alt": "Di pondok tepi laut, Suku menunjukkan papan tanda kayu kosong. Aina dan Adam melihat reben biru yang lebih panjang dan reben kuning yang lebih pendek di atas meja."
  },
  "ending": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/2bfcec3a6b439d81411b20cacbbe8ae3_generated_4b83df61.jpg",
    "alt": "Di pondok yang sama, reben biru sudah dipasang pada papan tanda kayu. Reben kuning masih di atas meja, di hadapan Suku, Aina dan Adam."
  }
};

const JAMBATAN_STORY_ART={
  "opening": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/d71182fd82b1f37edc42abbeaacd0785_generated_f2afbf6a.jpg",
    "alt": "Di ruang kraf, Aina dan Adam menyediakan dua jalur kad, klip kertas dan blok kayu untuk membuat jambatan."
  },
  "ending": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/472b03b35be7412be828eea309802fa2_generated_bdf7443d.jpg",
    "alt": "Jalur biru kini merentangi blok kayu. Jalur kuning dan klip kertas masih di tempat yang sama."
  }
};

const BAKUL_STORY_ART={
  "opening": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/acdeade70b8e4b8f57257e52e6750737_generated_c9724509.jpg",
    "alt": "Di pondok kebun buah, Aina membawa betik dan Adam membawa mangga. Bakul kecil dan penimbang dua piring tersedia."
  },
  "ending": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/090842a996bf36453f547e6073509617_generated_b1b7471b.jpg",
    "alt": "Di pondok kebun yang sama, mangga kini di dalam bakul kecil. Betik masih di atas alas rotan."
  }
};

const KANTUNG_STORY_ART={
  "opening": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/547faedccfe74eaa577f30d649254db2_generated_01c43e93.jpg",
    "alt": "Di tepi denai, kantung merah dan hijau ada di atas tikar bersama penimbang, kiub dan dulang kosong."
  },
  "ending": {
    "url": "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/230c8bc82060442f191ab2c645c5c21c_generated_8cefb41c.jpg",
    "alt": "Kantung hijau kini di dalam dulang bawa. Kantung merah dan kiub masih di atas tikar di tepi denai."
  }
};

export const SUKATAN_STORY={
 "kenali-panjang":{
  opening:"Papan tanda kosong. Dua reben ada di atas meja.",
  ending:"Reben biru sudah menghias papan tanda."
 },
 "ukur-panjang":{
  opening:"Jalur kuning dan biru belum dipasang pada jambatan.",
  ending:"Jalur biru sudah menjadi jambatan mainan."
 },
 "kenali-jisim":{
  opening:"Betik dan mangga ada di sebelah bakul kosong.",
  ending:"Mangga sudah dimasukkan ke dalam bakul."
 },
 "ukur-jisim":{
  opening:"Di tepi denai, dua kantung belum dipilih. Kiub dan penimbang sudah tersedia.",
  ending:"Kantung hijau berada di dalam dulang. Kantung merah masih di atas tikar."
 },
 "kenali-cecair":{
  opening:"Empat jag serupa di atas meja. Jag A masih kosong.",
  ending:"Jag A kini berisi setengah."
 },
 "sukat-cecair":{
  opening:"Bekas A, bekas B dan satu cawan. Pokok belum disiram.",
  ending:"Bekas yang sama dan pokok sudah disiram."
 },
 "selesaikan-sukatan":{
  opening:"Tali, beg dan jag air tersedia untuk menyiapkan pondok.",
  ending:"Tali sudah dipasang. Beg ringan sudah dipilih. Pokok sudah disiram."
 }
};
const ink="#164e63", wood="#a26e46", dark="#5e3b2b", cream="#fff9e9", blue="#2563eb", yellow="#d4941c", green="#15803d", red="#dc5046", aqua="#38bdf8";
const line={strokeLinecap:"round",strokeLinejoin:"round"};
const Sticker=({x,y})=><g transform={`translate(${x} ${y})`} data-sukatan-success-mark><circle r="13" fill="#dcfce7" stroke="#15803d" strokeWidth="2"/><path d="M-5 0l3 4 8-8" fill="none" stroke="#15803d" strokeWidth="3" {...line}/></g>;
const Ribbon=({x=0,y=0,w=125,color=blue,curve=false})=><g transform={`translate(${x} ${y})`}>
 <path d={curve?`M0 0 Q${w/2} 28 ${w} 0`:`M0 0 H${w}`} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"/>
 <path d={curve?`M2 -2 Q${w/2} 24 ${w-2} -2`:`M3 -2 H${w-3}`} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round"/>
 </g>;
const Board=()=> <g>
 <path d="M106 72V139M292 72V139" stroke={dark} strokeWidth="12" {...line}/>
 <rect x="80" y="38" width="240" height="77" rx="15" fill="#f5c582" stroke={dark} strokeWidth="4"/>
 <path d="M99 62H301M99 91H301" stroke="#a76a43" strokeOpacity=".65" strokeWidth="2"/>
 </g>;
const Basket=({x,y,children})=><g transform={`translate(${x} ${y})`}>
 <path d="M-30 -22 Q0 -77 30 -22" fill="none" stroke={dark} strokeWidth="5"/>
 {children}<path d="M-44 -24H44L33 16H-33Z" fill="#d99c55" stroke={dark} strokeWidth="4"/>
 <path d="M-38 -12H38M-35 2H35M-20 -21L-14 15M0 -21V15M20 -21L14 15" fill="none" stroke="#925023" strokeWidth="2"/>
 </g>;
const Mango=({x,y})=><g transform={`translate(${x} ${y})`}>
 <path d="M-19 7C-26 -12 -8 -26 10 -19C34 -10 18 12 0 16C-10 18 -15 14 -19 7Z" fill="#fbc453" stroke="#86561c" strokeWidth="3"/>
 <path d="M7 -19Q14 -31 29 -23Q18 -14 7 -19Z" fill={green} stroke={green}/>
 </g>;
const Papaya=({x,y})=><g transform={`translate(${x} ${y}) rotate(12)`}>
 <ellipse rx="44" ry="21" fill="#fc8538" stroke="#597d37" strokeWidth="4"/><ellipse rx="26" ry="12" fill="#ffd093"/>
 {[-20,-11,-2,7,16].map((p,i)=><circle key={p} cx={p} cy={i%2?3:-3} r="3" fill={dark}/>)}
 </g>;
const Pan=({x,y})=><g transform={`translate(${x} ${y})`}>
 <path d="M0 5L-16 51H16Z" fill="#e6eaf0" stroke={ink} strokeWidth="3"/>
 <path d="M-43 4H43M-43 4V17M43 4V17M-66 18Q-43 35 -20 18M20 18Q43 35 66 18" fill="none" stroke={ink} strokeWidth="5" {...line}/>
 </g>;
const Pouch=({x,y,color})=><g transform={`translate(${x} ${y})`}>
 <path d="M-18 -28Q-27 -18 -24 6Q-22 20 0 20Q22 20 24 6Q27 -18 18 -28L10 -21H-10Z" fill={color} stroke={dark} strokeWidth="3"/>
 <path d="M-11 -21H11M-14 -15H14" stroke="#fff4d5" strokeWidth="3" {...line}/>
 </g>;
const Tray=({x,y})=><g transform={`translate(${x} ${y})`}>
 <path d="M-33 -11H33L25 8H-25Z" fill="#dfb88e" stroke={dark} strokeWidth="3" {...line}/>
 <path d="M-26 -7H26" stroke="#fff4d5" strokeWidth="2" {...line}/></g>;
const Cup=({x,y,fill=0,w=46,h=65,label,title})=><g transform={`translate(${x} ${y})`} data-vessel={label||title}>
 <rect x={-w/2} y={-h} width={w} height={h} rx="7" fill="#f6fdff" stroke={ink} strokeWidth="3"/>
 {fill>0&&<rect x={-w/2+3} y={-Math.round((h-7)*fill)-3} width={w-6} height={Math.round((h-7)*fill)} rx="3" fill={aqua}/>}
 <path d={`M${-w/2+1} ${-h*.5}h${w-2}M${-w/2+1} ${-h*.25}h${w-2}`} stroke="#437b8e" strokeWidth="1" strokeDasharray="3 3"/>
 {label&&<text x="0" y="20" textAnchor="middle" fill={ink} fontSize="17" fontWeight="800">{label}</text>}
 </g>;
const Plant=({x,y,watered})=><g transform={`translate(${x} ${y})`}>
 <path d="M0 -8V-61" stroke={green} strokeWidth="5" {...line}/>
 <path d="M-1 -44Q-38 -47 -36 -68Q-10 -72 -1 -44ZM0 -38Q40 -61 39 -76Q13 -74 0 -38Z" fill="#299551" stroke="#116338" strokeWidth="2"/>
 <path d="M-27 -12H27L20 12H-20Z" fill={watered?"#526649":"#b27a55"} stroke={dark} strokeWidth="3"/>
 <path d="M-26 -11H26" stroke={watered?"#533623":"#875438"} strokeWidth="5" {...line}/>
 <g opacity={watered?1:0}><path d="M-9 -8l-8 4M8 -8l9 4" stroke="#7dd3fc" strokeWidth="2" {...line}/></g>
 </g>;
function PropsScene({kind,ending}){
 if(kind==="kenali-panjang")return <>
  <Board/>
  <Ribbon x={103} y={ending?64:151} w={187} color={blue} curve={ending}/>
  <Ribbon x={141} y={180} w={112} color={yellow}/>
  <g opacity={ending?1:0}><Sticker x={325} y={90}/></g>
 </>;
 if(kind==="ukur-panjang")return <>
  {[97,297].map((x)=><g key={x}><rect x={x-29} y="72" width="58" height="42" rx="6" fill="#dfae73" stroke={dark} strokeWidth="3"/><path d={`M${x-23} 91h46`} stroke={dark} strokeWidth="2"/></g>)}
  <Ribbon x={70} y={ending?70:154} w={254} color={blue}/>
  <Ribbon x={119} y={177} w={154} color={yellow}/>
  <g opacity={ending?1:0}><Sticker x={325} y={107}/></g>
  {[90,108,126,144,162].map((x)=><rect x={x} y="126" key={x} width="17" height="11" rx="5" fill="#f5f8ff" stroke={ink} strokeWidth="2"/>)}
 </>;
 if(kind==="kenali-jisim")return <>
  <Pan x={289} y={102}/>
  <Papaya x={112} y={147}/>
  <Basket x={212} y={155}/>
  <Mango x={ending?212:135} y={ending?127:181}/>
  <g opacity={ending?1:0}><Sticker x={264} y={130}/></g>
 </>;
 if(kind==="ukur-jisim")return <>
  <Pan x={240} y={67}/>
  <Tray x={302} y={163}/>
  <Pouch x={104} y={158} color={red}/>
  <Pouch x={ending?302:177} y={ending?137:158} color={green}/>
  {[256,270,284].map((x)=><rect key={x} x={x} y="121" width="13" height="13" rx="3" fill="#dca46b" stroke={dark}/>)}
  <g opacity={ending?1:0}><Sticker x={343} y={133}/></g>
 </>;
 if(kind==="kenali-cecair")return <>
  {[0,1,2,4].map((n,i)=><Cup key={i} x={91+i*71} y={156} fill={i===0&&ending ? .5 : n/4} label={String.fromCharCode(65+i)} />)}
  <g opacity={ending?1:0}><Sticker x={63} y={79}/></g>
 </>;
 if(kind==="sukat-cecair")return <>
  <Cup x={88} y={159} fill={ending ? .25 : .70} w={40} h={108} label="A"/>
  <Cup x={171} y={159} fill={ending ? .18 : .65} w={83} h={75} label="B"/>
  <Cup x={239} y={159} fill={0} w={40} h={45} title="Cawan"/>
  <Plant x={310} y={151} watered={ending}/>
  <g opacity={ending?1:0}><Sticker x={348} y={95}/></g>
 </>;
 if(kind==="selesaikan-sukatan")return <>
  <path d="M83 40v78M271 40v78" stroke={dark} strokeWidth="10" {...line}/>
  <Ribbon x={83} y={ending?68:139} w={188} color={blue} curve={ending}/>
  <Ribbon x={84} y={115} w={112} color={yellow}/>
  <Ribbon x={178} y={119} w={112} color="#a8629e"/>
  <Tray x={142} y={186}/>
  <Pouch x={ending?142:215} y={162} color={green}/>
  <Pouch x={83} y={165} color={red}/>
  {[1,2,3].map((n,i)=><Cup key={n} x={206+i*30} y={193} fill={ending&&n===2?0:n/3} w={24} h={41} title={"Jag "+n}/>)}
  <Plant x={337} y={170} watered={ending}/>
  <g opacity={ending?1:0}><Sticker x={313} y={78}/></g>
 </>;
 return null;
}

export default function SukatanStoryHero({kind,ending=false,draftChoices,scene,captionOverride}){
 const [failedUrl,setFailedUrl]=React.useState(null);
 const illustration=scene?.url ? scene : (kind==="kenali-panjang"?REBEN_STORY_ART:kind==="ukur-panjang"?JAMBATAN_STORY_ART:kind==="kenali-jisim"?BAKUL_STORY_ART:kind==="ukur-jisim"?KANTUNG_STORY_ART:null)?.[ending?"ending":"opening"];
 const copy=SUKATAN_STORY[kind];
 if(!copy)return null;
 const caption=captionOverride??(ending?copy.ending:copy.opening);
 const choices=kind==="selesaikan-sukatan"&&ending&&draftChoices?.length===3?draftChoices:null;
 return <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-300 bg-[#fff8e7] shadow-sm" data-sukatan-story={kind} data-sukatan-story-phase={ending?"akhir":"mula"}>
  {illustration&&illustration.url!==failedUrl ?
  <img key={illustration.url} data-story-panel src={illustration.url} alt={illustration.alt||""} width={illustration.width??1376} height={illustration.height??768}
   className="block h-auto w-full" onError={()=>setFailedUrl(illustration.url)}/> :
  <div className="relative isolate aspect-[2/1] overflow-hidden" data-sukatan-story-layout>
   <svg viewBox="0 0 576 288" className="absolute inset-0 block h-full w-full" aria-hidden="true">
    <rect width="576" height="288" fill="#e9f6ec"/><circle cx="492" cy="68" r="28" fill="#fef0b3"/>
    <path d="M0 145C98 107 133 156 216 147S360 112 460 160L576 133V288H0Z" fill="#c3e8e9"/>
    <path d="M0 184C117 166 178 189 247 174S457 188 576 164V288H0Z" fill="#a6dcda"/>
    <path d="M0 198h576v90H0z" fill="#f9d19a"/><path d="M0 220h576M0 253h576M0 281h576M109 198l-64 90M282 198v90M466 198l63 90" stroke="#dca56f" strokeWidth="3"/>
    <path d="M27 159V34M548 159V34" stroke="#a16943" strokeWidth="17"/>
    <path d="M0 31L63 0H511L576 31V44H0Z" fill="#8a533a"/>
    <path d="M0 38h576" stroke="#69412e" strokeWidth="4"/>
    <path d="M208 91H558L571 231H196Z" fill="#fdf4e1" stroke="#b67d50" strokeWidth="3" {...line}/>
    <path d="M226 113H542M218 216H555" stroke="#ead2aa" strokeWidth="2"/>
    <g transform="translate(165 57) scale(.91)" aria-hidden="true"><PropsScene kind={kind} ending={ending}/>
     {choices?.map(({object},i)=>{const [x,y]=[[176,49],[141,130],[254,141]][i];return <g key={object} transform={`translate(${x} ${y})`}>
      <path d={i===2?"M0 10l-18 18":"M0 10v12"} stroke="#164e63" strokeWidth="2"/>
      <rect x="-32" y="-10" width="64" height="20" rx="6" fill="white" stroke="#164e63"/>
      <text textAnchor="middle" y="5" fill="#164e63" fontSize="13" fontWeight="700">{object}</text>
     </g>})}
    </g>
   </svg>
   <div className="pointer-events-none absolute left-[6%] top-[26%] flex w-[26%] flex-col items-center gap-1">
    <img data-story-panel src={portrait} alt="Suku Penyu" width="144" height="144" className="aspect-square h-auto w-[85%] rounded-full border-2 border-white object-cover shadow-md sm:border-4"/>
    <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[clamp(.56rem,2.2vw,.83rem)] font-extrabold text-emerald-950 shadow-sm">Suku Penyu</span>
   </div>
  </div>}
  <figcaption className="border-t border-amber-200 px-3 py-2 text-sm font-bold text-emerald-950 sm:text-base">{caption}
   {(kind==="sukat-cecair"||kind==="kenali-cecair")&&scene?.labels&&<ul aria-label={scene.labelHeading??(ending?"Sukatan dengan cawan yang sama":"Kenali dua bekas")} className="mt-2 grid grid-cols-2 gap-2">{scene.labels.map(label=><li key={label} className="min-w-0 rounded-lg border border-emerald-200 bg-white px-2 py-1.5">{label}</li>)}</ul>}
   {choices&&<ul aria-label="Pilihan dalam Cuba" className="mt-2 flex flex-wrap justify-center gap-1.5">{choices.map(({object,measure})=><li key={object} className="rounded-md border border-emerald-200 bg-white px-2 py-1">{object}: {measure}</li>)}</ul>}
  </figcaption>
 </figure>;
}
