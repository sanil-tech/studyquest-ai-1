import React, { useId } from "react";
import {jisim3DAtlas} from "./jisim3DAtlas.mjs";

const propsByLabel = {
  "kotak berisi buku": ["box", "kraft"],
  "kotak kosong": ["box", "kraft"],
  "kotak merah berisi mangga": ["box", "coral"],
  "kotak hijau kosong": ["box", "leaf"],
  "kotak merah": ["box", "coral"],
  "kotak hijau": ["box", "leaf"],
  "kotak biru": ["box", "ocean"],
  "beg merah": ["bag", "coral"],
  "beg biru": ["bag", "ocean"],
  "beg a": ["bag", "plum"],
  "beg b": ["bag", "plum"],
  "beg besar": ["bag", "plum", 1],
  "beg kecil": ["bag", "plum", .70],
  "kantung merah": ["pouch", "coral"],
  "kantung hijau": ["pouch", "leaf"],
  "kantung a": ["pouch", "coral"],
  "kantung b": ["pouch", "leaf"],
  kantung: ["pouch", "coral"],
  "paket a": ["box", "kraft"],
  "paket b": ["box", "kraft"],
  "paket c": ["box", "kraft"],
  "buku a": ["book", "coral"],
  "buku b": ["book", "ocean"],
  "buku c": ["book", "leaf"],
  epal: ["apple", "coral"],
  oren: ["orange", "mango"],
  betik: ["papaya", "papaya"],
  mangga: ["mango", "mango"],
  jambu: ["guava", "guava"],
  pir: ["pear", "pear"],
  buku: ["book", "ocean"],
  patung: ["doll", "plum"],
  "batu kecil": ["stone", "stone"],
  "span besar": ["sponge", "sponge"],
  "penimbang dua piring": ["scale", "aqua"],
  pembaris: ["ruler", "sponge"],
  cawan: ["cup", "ocean"],
};
const palette = {
  // Lit surface, base colour, shaded side and darkest seam. Colour is decorative, not a weight cue.
  kraft: ["#F5D3A2","#CC985F","#A46A40","#6D462E"],
  coral: ["#F89985","#DD594D","#AD3737","#752A35"],
  leaf: ["#ACE0AE","#53A078","#32775B","#245341"],
  ocean: ["#8FCEEB","#448FBF","#2E618E","#254E68"],
  plum: ["#C7A3DD","#9973AC","#684E87","#4D3967"],
  papaya: ["#FFDD83","#F5A54D","#CF682E","#9D4A29"],
  mango: ["#FFE3A0","#FDBC58","#E5873B","#A95F2B"],
  guava: ["#DFEC9A","#A9C55C","#6D984B","#496D35"],
  pear: ["#F1EAA0","#B9CF70","#87A750","#536C39"],
  stone: ["#C6CCD0","#94A0A5","#677680","#4D5B65"],
  sponge: ["#FFE6A5","#F9C45E","#D39A35","#976528"],
  aqua: ["#AFDFCB","#66ADA2","#367D78","#275D5D"],
};
const lookup = (label) => propsByLabel[String(label ?? "").trim().toLowerCase()];
export const hasJisim3DProp = (label) => Object.hasOwn(propsByLabel, String(label ?? "").trim().toLowerCase());

function BookStack() {
  return <g data-jisim-visible-contents="books" strokeLinejoin="round" strokeWidth=".7">
    <path d="M-12-16 9-16 16-19 -5-19Z" fill="#51A998" stroke="#32685E"/>
    <path d="M-12-16H9v3h-21Z" fill="#F7F1DF" stroke="#32685E"/>
    <path d="M-8-20H10l6-3H-2Z" fill="#ED9D66" stroke="#A95631"/>
    <path d="M-8-20H10v3H-8Z" fill="#FFF0D9" stroke="#A95631"/>
    <path d="M-12-24H6l7-3H-5Z" fill="#72A8D5" stroke="#3B628B"/>
    <path d="M-12-24H6v3h-18Z" fill="#F3EFE4" stroke="#3B628B"/>
  </g>;
}

function Box({tone, paint, open, contents, mangoes}) {
  const [light, base, dark, seam] = tone;
  // Both teaching boxes reference this same perspective silhouette, independent of their contents.
  return <g data-jisim-box-shell="same-perspective" strokeLinejoin="round" strokeWidth="1">
    <path d="M-24-13 -12-21H24L13-13Z" fill={light} stroke={seam}/>
    <path d="M-20-13 -10-19H21L12-13Z" fill={open ? seam : light}/>
    {open && contents && <BookStack/>}
    {open && mangoes && <g data-jisim-visible-contents="mango">
      <path d="M-18-15q-5-10 4-12 8-3 11 4t-3 8Z" fill="#ffc045" stroke="#9c5319"/>
      <path d="M-12-27q2-6 7-6-1 5-6 7Z" fill="#287a42"/>
      <path d="M-4-15q-7-8-2-13 7-6 14 1t1 12Z" fill="#fcae32" stroke="#9c5319"/>
      <path d="M1-31q2-5 7-5-1 4-6 7Z" fill="#2b814b"/>
      <path d="M8-14q-4-8 2-11 8-3 10 5 0 5-6 6Z" fill="#ffd270" stroke="#9c5319"/>
      <path d="M12-26q4-6 8-4-2 4-7 5Z" fill="#38854a"/>
    </g>}
    <path d="M-24-13H13V10H-24Z" fill={paint} stroke={seam}/>
    <path d="M13-13 24-21V2L13 10Z" fill={dark} stroke={seam}/>
    <path d="M-23-12H12M-23-11V8" fill="none" stroke={light} opacity=".8"/>
    {!open && <path d="M-1-13 10-21M0-12v20" fill="none" stroke={seam} opacity=".35"/>}
    <path d="M17-4 21-7v4l-4 3Z" fill={base} opacity=".55"/>
  </g>;
}

function Bag({tone, paint}) {
  const [light, , dark, seam] = tone;
  return <g strokeLinejoin="round">
    <path d="M-8-20 Q-9-32 3-30 Q11-30 12-20" fill="none" stroke={seam} strokeWidth="3"/>
    <path d="M-19-13Q-16-26 0-24Q17-25 23-12L24 6Q21 12 14 12H-16Q-22 11-22 4Z" fill={dark} stroke={seam} strokeWidth="1.4"/>
    <path d="M-18-14Q-16-23-3-23Q12-23 16-11L18 6Q17 11 11 11H-16Q-21 11-21 5Z" fill={paint} stroke={seam} strokeWidth="1.2"/>
    <path d="M-16-4Q-6-8 11-5L12 4Q10 8 5 8H-16Z" fill={dark} opacity=".53"/>
    <path d="M-15-10Q-5-13 10-9M-14-3Q-4-6 9-3" fill="none" stroke={light} strokeWidth="1.3"/>
    <path d="M7-10v4m-1 0h2" stroke="#FAE6B6" strokeWidth="1.6" strokeLinecap="round"/>
  </g>;
}

const fruitGeometry = {
  papaya: "M-25 2Q-26-8-13-15Q-1-22 15-18Q28-15 25-6Q23 4 7 9Q-16 16-25 2Z",
  mango: "M-17 8Q-23 2-18-9Q-11-23 4-19Q19-17 19-6Q17 2 7 8Q-7 15-17 8Z",
  guava: "M-17 4Q-21-7-11-16Q-2-21 8-19Q19-18 20-6Q24 8 9 11Q-10 15-17 4Z",
  pear: "M-18 5Q-22-3-12-10Q-7-13-6-21Q-4-27 4-26Q11-25 11-17Q11-12 17-6Q23 0 17 8Q12 13-4 12Q-14 12-18 5Z",
};
function Fruit({kind, tone, paint}) {
  return <g strokeLinejoin="round">
    <path d={fruitGeometry[kind]} fill={paint} stroke={tone[3]} strokeWidth="1.25"/>
    <path d={kind==="pear" ? "M3-25Q3-31 8-31" : "M4-18Q4-24 10-24"} fill="none" stroke="#6E4F35" strokeWidth="2.25" strokeLinecap="round"/>
    <path d={kind==="pear" ? "M5-27Q9-34 16-31Q14-26 5-27Z" : "M6-20Q12-27 19-23Q15-17 6-20Z"} fill="#57875C" stroke="#3B6748" strokeWidth=".8"/>
    <path d="M-13-6Q-10-13-2-14" fill="none" stroke={tone[0]} strokeWidth="1.8" opacity=".78" strokeLinecap="round"/>
  </g>;
}

function Pouch({tone,paint}) {
  const [light,,dark,seam]=tone;
  return <g stroke={seam} strokeWidth="1.1" strokeLinejoin="round">
    <path d="M-9-17-13-24Q0-30 12-24L8-17C10-12 20-4 20 3Q20 12 2 12-18 13-20 5-22-2-10-16Z" fill={paint}/>
    <path d="M4-16Q20-2 17 7 15 11 7 11 12 6 11 1Z" fill={dark} stroke="none" opacity=".7"/>
    <path d="M-12 5Q-15 0-8-8M-8-21Q-4-23 3-23" fill="none" stroke={light} strokeWidth="1.3" strokeLinecap="round"/>
    <path d="M-9-17Q0-14 9-17M0-16Q-2-9-8-10M1-16Q6-14 7-9" fill="none" stroke="#FFE0A9" strokeWidth="2.2" strokeLinecap="round"/>
  </g>;
}
function RoundFruit({kind,tone,paint}) {
  return <g strokeLinejoin="round">
    <path d={kind==="apple"?"M0-23C-16-30-23-17-20-5-17 9-10 12-3 10 8 15 17 8 20-4 22-16 14-29 0-23Z":"M0-24C-11-24-20-16-20-6S-12 12 0 12 20 3 20-6 12-24 0-24Z"} fill={paint} stroke={tone[3]} strokeWidth="1"/>
    <path d="M0-23q0-6 4-8" fill="none" stroke="#6E5937" strokeWidth="2"/>
    <path d="M4-27q4-5 13-3-3 7-13 3" fill="#518D5F" stroke="#376343"/>
    <path d="M-12-11q2-6 6-7" fill="none" stroke={tone[0]} strokeWidth="2.3" strokeLinecap="round" opacity=".85"/>
  </g>;
}
function Book({tone, paint}) {
  return <g strokeLinejoin="round" strokeWidth="1">
    <path d="M-21-14H9l13-8H-8Z" fill={paint} stroke={tone[3]}/>
    <path d="M-21-14H9v19h-30Z" fill="#F8E9C9" stroke={tone[3]}/>
    <path d="M9-14 22-22V-3L9 5Z" fill="#E6D2A2" stroke={tone[3]}/>
    <path d="M-21-14H9l13-8v2l-13 8h-30Zm0 18H9l13-8v3L9 7h-30Z" fill={tone[2]}/>
    <path d="M-16-7H6m-22 4H6m7-4 7-4m-7 8 7-4" fill="none" stroke="#9C835D" opacity=".55"/>
  </g>;
}

function Doll({tone, paint}) {
  return <g stroke="#6C4C4B" strokeWidth="1" strokeLinejoin="round">
    <path d="M-7 4v7h-5M7 4v7h5" fill="none" stroke={tone[3]} strokeWidth="3.8" strokeLinecap="round"/>
    <path d="M-7-10q-5 0-10 9m24-9q5 0 10 9" fill="none" stroke="#C78E66" strokeWidth="3.4" strokeLinecap="round"/>
    <path d="M-6-12H7l5 17Q1 9-12 5Z" fill={paint} stroke={tone[3]}/>
    <ellipse cx="0" cy="-20" rx="8.5" ry="9" fill="#F7C393"/>
    <path d="M-8-22Q-5-33 4-29q6 2 5 9-4-5-10-6-3 4-7 4Z" fill="#563A37"/>
    <path d="M-2.5-17q2.5 2 5 0" fill="none"/>
    <circle cx="-3" cy="-21" r=".85" fill="#30262B" stroke="none"/><circle cx="4" cy="-21" r=".85" fill="#30262B" stroke="none"/>
  </g>;
}

function Equipment({kind, tone, paint}) {
  if(kind==="scale")return <g stroke={tone[3]} strokeWidth="1.2" strokeLinejoin="round">
    <path d="M-23 6h46l3 4h-52Z" fill={tone[2]}/>
    <path d="M-5 6 0-24 5 6Z" fill={paint}/>
    <path d="M-23-20H23m-17 22h-12" fill="none" strokeWidth="2.6" strokeLinecap="round"/>
    {[-17,17].map((n)=><g key={n}><path d={`M${n} -20l-10 11m10-11 10 11`} fill="none"/><path d={`M${n-10} -9h20q-2 6-10 6t-10-6Z`} fill="#C6DBE0" stroke="#536F7A"/></g>)}
    <circle cy="-20" r="3" fill="#F6D187"/>
  </g>;
  if(kind==="ruler")return <g strokeLinejoin="round">
    <path d="M-26 2 19-18l8 6L-18 9Z" fill={paint} stroke={tone[3]} strokeWidth="1.3"/>
    <path d="M-18 9 27-12v3L-18 12Z" fill={tone[2]} stroke={tone[3]} strokeWidth=".8"/>
    {Array.from({length:9},(_,i)=><path key={i} d={`M${-22+i*5} ${1-i*2.23}l${i%2===0?4:2} ${i%2===0?3:1.5}`} fill="none" stroke={tone[3]} strokeWidth="1"/>)}
  </g>;
  return <g stroke={tone[3]} strokeWidth="1.3" strokeLinejoin="round">
    <path d="M11-16Q24-21 25-10Q25 1 13 1" fill="none" strokeWidth="3.2"/>
    <path d="M-17-18-13 5q2 8 15 8 10 0 12-8l3-23Z" fill={paint}/>
    <ellipse cy="-18" rx="17" ry="6" fill={tone[0]}/>
    <ellipse cy="-18" rx="13" ry="3.7" fill={tone[2]} stroke="none"/>
    <path d="M-11-14-8 4" fill="none" stroke={tone[0]} opacity=".85" strokeWidth="2" strokeLinecap="round"/>
  </g>;
}

export function Jisim3DProp({x=0,y=0,label,showContents=false}) {
  const gradientId = "jisim" + useId().replace(/[^\w-]/g,"");
  const [loaded,setLoaded]=React.useState(null);
  if(!hasJisim3DProp(label))return null;
  const [kind, colour, size=1]=lookup(label);
  const tone=palette[colour];
  const paint=`url(#${gradientId})`;
  const labelKey=String(label).trim().toLowerCase();
  const lessonFruitBox=labelKey==="kotak merah berisi mangga"||labelKey==="kotak hijau kosong";
  const canOpen=showContents===true&&(colour==="kraft"||lessonFruitBox);
  const containsBooks=canOpen&&labelKey==="kotak berisi buku";
  let shape;
  if(kind==="box")shape=<Box {...{tone,paint}} open={canOpen} contents={containsBooks} mangoes={canOpen&&labelKey==="kotak merah berisi mangga"}/>;
  else if(kind==="bag")shape=<Bag {...{tone,paint}}/>;
  else if(fruitGeometry[kind])shape=<Fruit {...{kind,tone,paint}}/>;
  else if(kind==="pouch")shape=<Pouch {...{tone,paint}}/>;
  else if(kind==="apple"||kind==="orange")shape=<RoundFruit {...{kind,tone,paint}}/>;
  else if(kind==="book")shape=<Book {...{tone,paint}}/>;
  else if(kind==="doll")shape=<Doll {...{tone,paint}}/>;
  else if(kind==="stone")shape=<g stroke={tone[3]} strokeLinejoin="round">
    <path d="M-13 4-13-4-5-10 4-11 12-7 14 2 6 9-4 10Z" fill={paint}/>
    <path d="M-13-4-4 0 4-11M-4 0 14 2M-4 0-4 10" fill="none" stroke={tone[2]} opacity=".8"/>
  </g>;
  else if(kind==="sponge")shape=<g stroke={tone[3]} strokeLinejoin="round">
    <path d="M-25-8-13-18H22l4 9-9 7H-24Z" fill={tone[0]}/>
    <path d="M-25-8H17l9-8V1l-9 10h-42Z" fill={paint}/>
    <path d="M18-7 26-15V1l-8 9Z" fill={tone[2]} stroke="none"/>
    {[[-18,-2],[-12,4],[-6,-4],[1,1],[9,-4],[12,5],[20,-10],[-8,-13],[5,-13]].map(([a,b],i)=><ellipse key={i} cx={a} cy={b} rx={i%2?1.6:1.25} ry="1" fill={tone[3]} opacity=".45" stroke="none"/>)}
  </g>;
  else shape=<Equipment {...{kind,tone,paint}}/>;
  const bounds=lessonFruitBox?null:jisim3DAtlas.boxes[kind];
  const [u,v,w,h]=bounds||[0,0,1,1];
  const rasterWidth=kind==="stone"?29:kind==="patung"?43:48;
  const rasterHeight=Math.min(kind==="patung"?35:31,rasterWidth*h/w);
  const ready=Boolean(bounds&&loaded===kind);
  return <g transform={`translate(${x} ${y})`} data-jisim-prop={kind} data-jisim-raster={ready?"ready":undefined} aria-hidden="true" pointerEvents="none">
    <defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="88%" y2="100%">
      <stop stopColor={tone[0]}/><stop offset=".54" stopColor={tone[1]}/><stop offset="1" stopColor={tone[2]}/>
    </linearGradient></defs>
    <g transform={size===1 ? undefined : `translate(0 ${12*(1-size)}) scale(${size})`}>
      <ellipse cy="12" rx={kind==="stone"?14:26} ry="2.5" fill="#314538" opacity=".16"/>{!ready&&shape}
      {bounds&&<svg x={-rasterWidth/2} y={12-rasterHeight} width={rasterWidth} height={rasterHeight} viewBox={[u,v,w,h].join(" ")} preserveAspectRatio="xMidYMax meet" opacity={ready?1:0} overflow="hidden">
        <defs><filter id={gradientId+"-alpha"} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.35" intercept="-.28"/></feComponentTransfer></filter></defs>
        <clipPath id={gradientId+"-cell"}><rect x={u} y={v} width={w} height={h}/></clipPath>
        <image key={kind} clipPath={`url(#${gradientId}-cell)`} href={jisim3DAtlas.url} width={jisim3DAtlas.width} height={jisim3DAtlas.height} filter={`url(#${gradientId}-alpha)`}
          onLoad={()=>setLoaded(kind)} onError={()=>setLoaded(null)}/>
      </svg>}
    </g>
  </g>;
}
