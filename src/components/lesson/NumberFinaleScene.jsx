import React,{useId} from "react";
import { CHAPTER_FINALE_ART } from "../../../base44/shared/numberFinaleArt.mjs";
import { BOTTLE_CAP_ART } from "@/data/anggaranCapArt.mjs";
import { NUMBER_BOOK_ART } from "@/data/numberBookArt.mjs";

const positionForScene = (mission) => mission==="zero" ? "translate(0 151) scale(1 .88)" : ["write","order","pattern"].includes(mission) ? "translate(0 117) scale(1 .92)" : "translate(0 128) scale(1 .94)";

const sets={
 serambi:["#ffeecb","#faffde","#9ab579","#d89b60","#754e38"],
 play:["#e5f3f7","#fff7d8","#95c4ba","#cf9567","#674954"],
 garden:["#ddebcc","#ffefbd","#81ab6b","#d4a477","#674c31"],
 workshop:["#ece0f1","#ffedd3","#b8a4c6","#dda56e","#6d4d6c"],
 market:["#e5f2df","#fff2c6","#87b18e","#d0a46d","#5e6244"],
 orchard:["#daf3e3","#ffefb6","#8ab875","#d8a16c","#79553a"],
 hut:["#dbe9fc","#ffeccd","#90b789","#d5aa78","#594d52"],
 track:["#e0eefb","#fff8d4","#91bd9a","#c4a27a","#635175"],
 picnic:["#d9f4e6","#fef4bf","#8fbc85","#c68c65","#5e6b50"],
 expo:["#e5ede7","#fff0d5","#b8a59d","#d7a378","#615466"],
};
const seq=n=>Array.from({length:n},(_,i)=>i);
const ink="#26382c";
function Caption({x,y,children,size=27,fill=ink}){
 return <text x={x} y={y} fill={fill} fontSize={size} fontWeight="800" textAnchor="middle">{children}</text>;
}
function Label({x,y,w=138,num,word,tone="#fff8df"}){
 return <g transform={`translate(${x} ${y})`}>
  <rect x="4" y="8" width={w} height={word?90:72} rx="15" fill="#554633" opacity=".25"/>
  <rect width={w} height={word?90:72} rx="15" fill={tone} stroke="#76573e" strokeWidth="3"/>
  <Caption x={w/2} y={word?49:51} size={word?47:typeof num==="string"&&num.length>=6?36:48}>{num}</Caption>
  {word&&<Caption x={w/2} y={77} size={24}>{word}</Caption>}
 </g>;
}
function DrawFruit({x,y,type,i=0,size=1}){
 const colors=["#4d8cc1","#8a5db2","#69a565","#d2934c","#d86b64"];
 return <g transform={`translate(${x} ${y}) scale(${size})`} data-outcome-object={type}>
  <ellipse cy="10" rx="12" ry="4" fill="#512f1d" opacity=".20"/>
  {type==="epal"?<><path d="M0-10q-8-6-13 2Q-17 5-6 11l6-2 6 2Q17 5 12-7 7-15 0-10Z" fill="#ca4c48" stroke="#812f34" strokeWidth="1.5"/><path d="M0-10q1-7 8-9-1 7-8 9" fill="#6f994f" stroke="#435b36" strokeWidth="1.4"/></>:
  type==="benih"?<><path d="M-10 6Q-14-7 11-12 9 10-3 11Z" fill="#a77648" stroke="#6e4228" strokeWidth="1.7"/><path d="M-8 7 5-6" stroke="#f4c58b" strokeWidth="2" strokeLinecap="round"/></>:
  type==="snek"?<><rect x="-12" y="-11" width="24" height="22" rx="5" fill="#e2a24b" stroke="#8e552d" strokeWidth="2"/><path d="M-5-4h10m-10 7h10" stroke="#fff3c6" strokeWidth="2" strokeLinecap="round"/></>:
  type==="penutup"?<image href={BOTTLE_CAP_ART} x="-12" y="-12" width="24" height="24"/>:
  <><circle r="11.5" fill={colors[i%colors.length]} stroke="#2f5263" strokeWidth="1.5"/><path d="M-8 3Q-3-7 7-7" fill="none" stroke="#fff9ee" opacity=".8" strokeWidth="2.8" strokeLinecap="round"/><circle cx="-4" cy="-4" r="2.2" fill="#fffdef"/></>}
 </g>;
}
function Tray({x,y,n,type="guli",cols=5,w=156,tone="#f4f2d8",tag}){
 const h=(Math.max(2,Math.ceil(n/cols)))*24+18;
 const dx=(w-22)/cols;
 return <g transform={`translate(${x} ${y})`}>
  <rect x="5" y="7" width={w} height={h} rx="17" fill="#5e432d" opacity=".22"/>
  <rect width={w} height={h} rx="17" fill={tone} stroke="#674a35" strokeWidth="3"/>
  <rect x="7" y="7" width={w-14} height={h-14} rx="12" fill="none" stroke="#9a7552" strokeOpacity=".45" strokeWidth="2"/>
  {seq(n).map(i=><DrawFruit key={i} type={type} x={11+dx*(i%cols+.5)} y={20+Math.floor(i/cols)*24} i={i} size={.83}/>)}
  {tag&&<Caption x={w/2} y={h+33} size={25}>{tag}</Caption>}
 </g>;
}
function Basket({x,y,n}){
 return <g transform={`translate(${x} ${y})`}>
  <ellipse cy="69" rx="105" ry="17" fill="#4b3323" opacity=".23"/>
  <path d="M-96 0q4 75 96 75 90 0 96-75Z" fill="#c78f49" stroke="#754d2e" strokeWidth="5"/>
  <ellipse cy="0" rx="96" ry="41" fill="#fff0b8" stroke="#905c34" strokeWidth="7"/>
  <ellipse cy="1" rx="81" ry="30" fill="#bd8b50" stroke="#a36e3c" strokeWidth="2"/>
  <path d="M-68-5h136m-127 13h118m-102 13h82M-52-19l-6 33m32-38-4 49m31-50v54m28-51 4 49m23-43 6 34M-74 38q74 44 148 0m-59 19q59 31 118 0" stroke="#795336" strokeWidth="2.8" opacity=".5" fill="none"/>
  {seq(n).map(i=><DrawFruit key={i} type="epal" x={-57+i*28} y={i%2?-5:4} size={1.04}/>)}
 </g>;
}
function Pins({nums,focus,y=237,repeat=false}){
 const gap=nums.length>3?132:189;
 return nums.map((n,i)=>{
  const x=390+(i-(nums.length-1)/2)*gap;
  const height=nums.length>3 ? (i%2===0?5:-5) : 0;
  return <g key={i} transform={`translate(${x-48} ${y+height})`}>
   <ellipse cx="49" cy="113" rx="25" ry="6" fill="#4c5032" opacity=".26"/>
   <rect x="43" y="61" width="12" height="49" rx="3" fill="#93643e"/>
   <Label x={0} y={0} w={96} num={n} tone={focus===n?"#fbd775":repeat&&i%2===0?"#ebf6d7":"#fff4d9"}/>
  </g>;
 });
}
function Background({place,id}){
 const [sky,sun,hill,wood,border]=sets[place];
 const outdoor=["garden","market","orchard","hut","track","picnic"];
 const path=["garden","hut","track"];
 return <>
  <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={sun}/></linearGradient></defs>
  <rect width="780" height="415" fill={`url(#${id})`}/>
  <circle cx={place==="hut"?565:630} cy="107" r="49" fill={sun} opacity=".95"/>
  {outdoor.includes(place)?<>
   <path d="M0 202Q132 98 282 172T573 168T780 157V415H0Z" fill={hill} opacity=".73"/>
   <path d="M0 234Q133 173 256 221T541 198T780 212V415H0Z" fill={hill}/>
   {[52,108,677,736].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?165:182})`} opacity=".73"><path d="M-5 64 0 2 6 64Z" fill={border}/><ellipse rx="39" ry="27" fill={hill} stroke={border} strokeWidth="2"/><ellipse cy="-15" rx="25" ry="25" fill={hill}/></g>)}
   {place==="hut"&&<g transform="translate(529 112)"><path d="M0 31 57 0l55 31" stroke={border} strokeWidth="8" fill="none" strokeLinejoin="round"/><path d="M10 32h94v74H10z" fill="#edce93" stroke={border} strokeWidth="3"/><path d="M47 106V62h20v44" fill="#9f744a"/></g>}
   {path.includes(place)?<><path d="M0 312Q220 279 373 310T780 283V415H0Z" fill="#e9c884"/><path d="M0 362Q200 323 396 354T780 329" fill="none" stroke="#fff1c2" strokeWidth="19" opacity=".85"/></>:null}
  </>:<>
   <rect x="60" y="74" width="142" height="127" rx="12" fill="#f9fae5" stroke={border} strokeWidth="7"/>
   <path d="M131 80v110m-66-54h132" stroke={border} strokeWidth="4" opacity=".55"/>
   <rect x="536" y="91" width="172" height="79" rx="14" fill={sun} stroke={border} strokeWidth="4"/>
   {place==="workshop"?<path d="M571 138h102m-89-19v40m75-40v40" stroke={border} strokeWidth="5" strokeLinecap="round" opacity=".5"/>:<path d="M565 144q52-66 118 0" fill="none" stroke={border} strokeWidth="5" strokeLinecap="round" opacity=".54"/>}
  </>}
  {!path.includes(place)&&<>
    <path d="M0 231H780V415H0Z" fill={wood}/>
    <path d="M0 247h780M0 306h780M0 365h780M98 248q92 19 171 0m239 60q73 22 149 0M121 366q111 22 187 0" stroke={border} strokeWidth="3" fill="none" opacity=".2"/>
    <path d="M0 230h780" stroke={border} strokeWidth="6" opacity=".6"/>
  </>}
 </>;
}
function Content({mission}){
 switch(mission){
  case "zero": return <>
   <Basket x={230} y={263} n={5}/><Basket x={550} y={263} n={0}/>
   <Label x={148} y={315} w={164} num="Aina: 5"/><Label x={466} y={315} w={168} num="Adam: 0" tone="#e9f8dc"/>
  </>;
  case "ten":return <><Tray x={115} y={254} n={7} w={286} cols={7} tag="Guli sudah dikira"/><Label x={467} y={240} w={177} num={7} word="tujuh"/></>;
  case "twenty":return <><Tray x={73} y={260} n={10} w={189} tag="10 guli"/><Tray x={298} y={260} n={3} w={189} tone="#e7f1e3" tag="3 guli"/><Label x={534} y={247} w={177} num={13} word="tiga belas"/></>;
  case "write":return <><ellipse cx="382" cy="379" rx="105" ry="15" fill="#634a35" opacity=".2"/><path d="M370 218h23v163h-23z" fill="#a17043" stroke="#795134" strokeWidth="3"/><Label x={292} y={214} w={180} num={6} word="enam" tone="#fff1bf"/><path d="m503 337 66-27 9 20-70 31-20-1z" fill="#c46141" stroke="#6d4428" strokeWidth="3"/><path d="m490 359 16-22 7 21z" fill="#f1ba6e"/></>;
  case "writeTwenty":return <><Tray x={235} y={226} n={13} cols={7} w={306} tone="#ddeddb"/><Label x={306} y={285} w={165} num={13} word="tiga belas"/><path d="m554 348 69-36 11 18-69 41-21 2z" fill="#bd6649" stroke="#6d4428" strokeWidth="3"/><path d="m546 373 11-23 10 18z" fill="#ffcf82"/></>;
  case "hundred":return <><g aria-hidden="true">{seq(3).map(i=><Tray key={i} x={27+151*i} y={251} n={10} w={142} type="benih" tag="10"/>)}</g><g>{seq(6).map(i=><DrawFruit key={i} x={493+33*(i%3)} y={272+34*Math.floor(i/3)} type="benih"/>)}</g><Caption x={523} y={350} size={25}>6 benih</Caption><Label x={613} y={238} w={138} num={36}/></>;
  case "place":return <><g>{seq(4).map(i=><Tray key={i} x={26+(i%2)*122} y={237+Math.floor(i/2)*72} w={116} n={10} type="benih"/>)}</g><g>{seq(6).map(i=><DrawFruit key={i} x={289+30*(i%3)} y={271+31*Math.floor(i/3)} type="benih"/>)}</g><path d="M431 219h303v162H431z" fill="#fff3d1" stroke="#684f39" strokeWidth="4"/><path d="M582 220v160m-151-118h303" stroke="#8b6e47" strokeWidth="3"/><Caption x={503} y={249} size={28}>Puluh</Caption><Caption x={657} y={249} size={28}>Sa</Caption><Caption x={503} y={318} size={58}>4</Caption><Caption x={657} y={318} size={58}>6</Caption><Caption x={503} y={356} size={28}>Nilai 40</Caption><Caption x={657} y={356} size={28}>Nilai 6</Caption></>;
  case "more":return <><Label x={35} y={239} w={108} num="A: 4" tone="#fff0d0"/><Label x={35} y={321} w={108} num="B: 6" tone="#e9f7dc"/><rect x="166" y="242" width="563" height="149" rx="25" fill="#fff0cc" stroke="#987247" strokeWidth="3"/><rect x="540" y="317" width="172" height="58" rx="17" fill="#f9d47c"/>{seq(4).map(i=><g key={i}><path d={`M${219+86*i} 283v48`} stroke="#485a43" strokeWidth="3" strokeDasharray="5 7"/><DrawFruit x={219+86*i} y={270} type="benih" size={1.2}/><DrawFruit x={219+86*i} y={346} type="benih" size={1.2}/></g>)}{seq(2).map(i=><DrawFruit key={i} x={586+82*i} y={346} type="benih" size={1.2}/>)}</>;
  case "order":return <Pins nums={[29,30,31]} focus={30}/>;
  case "pattern":return <Pins nums={[22,24,26,28,30]} focus={28} y={248}/>;
  case "estimate":return <><Label x={48} y={236} w={211} num={15} word="lebih kurang"/><Tray x={301} y={238} n={16} cols={8} w={338} tone="#ffedc1" type="penutup" tag="16 penutup selepas dibilang"/></>;
  case "round":return <>{[125,655].map((x,i)=><g key={x} transform={`translate(${x} 205)`}>
   <path d="M-40 9h80v79h-80z" fill={i?"#ffe6a3":"#f5e7c9"} stroke="#795541" strokeWidth="4"/>
   <path d="M-49 10 0-21 49 10z" fill={i?"#a35a40":"#ad866f"} stroke="#795541" strokeWidth="5" strokeLinejoin="round"/>
   <rect x="-13" y="43" width="26" height="45" rx="4" fill={i?"#5a865a":"#967858"}/>
 </g>)}<path d="M125 319h530" stroke="#534e46" strokeWidth="7" strokeLinecap="round"/>{seq(11).map(i=><line key={i} x1={125+53*i} x2={125+53*i} y1={308} y2={330} stroke="#534e46" strokeWidth="4"/>)}<Caption x={125} y={369} size={38}>20</Caption><Caption x={496} y={369} size={38}>27</Caption><Caption x={655} y={369} size={38}>30</Caption><path d="M496 279q75-53 150 0m-19 0 21 3-5-19" fill="none" stroke="#29704b" strokeWidth="8" strokeLinecap="round"/><g transform="translate(641 248)"><path d="M-42 11h83V-9l-15-10h-47L-34-6z" fill="#d46c52" stroke="#6d463b" strokeWidth="4"/><circle cx="-25" cy="13" r="9" fill="#3b4544"/><circle cx="24" cy="13" r="9" fill="#3b4544"/></g></>;
  case "combine":return <><Tray x={81} y={247} n={2} cols={2} w={180} type="snek" tone="#ffdfad" tag="2 snek"/><Tray x={300} y={247} n={4} cols={4} w={180} type="snek" tone="#e3eed8" tag="4 snek"/><Label x={535} y={246} w={162} num={6} word="semuanya"/></>;
  case "solve":return <><Tray x={54} y={254} n={10} w={138} type="benih"/><Tray x={209} y={254} n={10} w={138} type="benih"/>{seq(4).map(i=><DrawFruit key={i} x={389+(i%2)*42} y={269+35*Math.floor(i/2)} type="benih"/>)}
   <g transform="translate(522 217)"><path d="M20 104h144v65H20z" fill="#aa7650" stroke="#674631" strokeWidth="4"/><Label x={0} y={0} w={184} num={24} word="label koleksi"/></g></>;
  default:return null;
 }
}
export default function NumberFinaleScene({mission}){
 const id=useId(), plan=CHAPTER_FINALE_ART[mission];
 if(!plan)return null;
 const [place,title,alt,caption]=plan;
 const art=NUMBER_BOOK_ART[mission];
 return <figure data-ending-art={mission} className="m-0 min-w-0 overflow-hidden rounded-2xl border border-emerald-200 bg-[#fffdf4]">
   <svg viewBox={art?"0 0 780 520":"0 0 780 415"} role="img" aria-labelledby={id+"t"} aria-describedby={id+"d"} className="block h-auto w-full" style={{fontFamily:"inherit"}}>
    <title id={id+"t"}>{title}</title><desc id={id+"d"}>{alt}</desc>
    <rect width="780" height={art?520:415} fill={sets[place][3]}/>
    <Background place={place} id={id+"sky"}/>
    {art&&<image data-book-art={mission} href={art} x="0" y="0" width="780" height="520" preserveAspectRatio="xMidYMid slice"/>}
    {!(art && ["write","combine","twenty","writeTwenty","hundred","place","order","pattern","estimate"].includes(mission)) && <g transform={art?positionForScene(mission):undefined}><Content mission={mission}/></g>}
   </svg>
   <figcaption className="px-3 py-2.5 font-bold leading-snug text-emerald-950 sm:px-4">{caption}</figcaption>
 </figure>;
}
