import React, { useId } from "react";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { twentyModel } from "../../../base44/shared/kenaliTwentyLearning.mjs";

// The story foreshadows the same 13-guli demonstration without printing its answer.
const groups=twentyModel(13).groups;

export default function KenaliTwentyStory() {
  const id=useId();
  const url=name=>"url(#"+id+name+")";
  return <figure className="max-w-3xl overflow-hidden rounded-2xl border border-amber-300 bg-[#352519]">
    <svg viewBox="0 0 900 500" role="img" aria-label="Suku Penyu di perpustakaan bersama dua bekas guli di atas meja." className="block h-auto w-full">
      <defs>
        <linearGradient id={id+"wall"} x2="0" y2="1"><stop stopColor="#302419"/><stop offset="1" stopColor="#815737"/></linearGradient>
        <radialGradient id={id+"lamp"}><stop stopColor="#ffd58c" stopOpacity=".64"/><stop offset="1" stopColor="#ffd58c" stopOpacity="0"/></radialGradient>
        <linearGradient id={id+"maskfade"}><stop offset=".68" stopColor="white"/><stop offset="1" stopColor="black"/></linearGradient>
        <mask id={id+"portrait"} x="0" y="0" width="550" height="500" maskUnits="userSpaceOnUse"><rect width="550" height="500" fill={url("maskfade")}/></mask>
        <linearGradient id={id+"wood"} x2="0" y2="1"><stop stopColor="#ba8453"/><stop offset="1" stopColor="#6f472b"/></linearGradient>
        <linearGradient id={id+"tray"} x2="0" y2="1"><stop stopColor="#cfe9dd"/><stop offset="1" stopColor="#80b4a4"/></linearGradient>
        <radialGradient id={id+"marble"} cx=".3" cy=".24" r=".75"><stop stopColor="#effff2"/><stop offset=".29" stopColor="#74ead1"/><stop offset=".76" stopColor="#15887b"/><stop offset="1" stopColor="#10554f"/></radialGradient>
      </defs>
      <rect width="900" height="500" fill={url("wall")}/>
      <path d="M592 294V126a107 107 0 0 1 214 0v168" fill="#563b27" stroke="#9a734f" strokeWidth="15"/>
      <path d="M613 279V127a86 86 0 0 1 172 0v152" fill="#48656a" stroke="#c9a474" strokeWidth="5"/>
      <path d="M699 43v237m-86-121h172" stroke="#b69567" strokeWidth="9"/>
      <ellipse cx="691" cy="278" rx="250" ry="226" fill={url("lamp")}/>
      <path d="M402 337h498v163H330l70-60Z" fill={url("wood")}/>
      <path d="M474 449c128-13 289-13 426-2M430 472c133-10 317-15 470 1" fill="none" stroke="#5c3c25" strokeOpacity=".34" strokeWidth="3"/>
      <image href={suku} x="-35" y="-55" width="585" height="585" preserveAspectRatio="xMidYMin slice" mask={url("portrait")}/>
      {groups.map((count,g)=>{
        const x=g===0?440:654, y=g===0?253:312;
        return <g key={g} transform={"translate("+x+" "+y+")"}>
          <ellipse cx="106" cy="147" rx="105" ry="15" fill="#35251c" opacity=".34"/>
          <path d="M3 93h202l-12 37a20 20 0 0 1-19 14H31a20 20 0 0 1-19-14Z" fill="#35685e" stroke="#24473e" strokeWidth="4"/>
          <rect x="2" y="8" width="204" height="113" rx="24" fill="#edf4d9" stroke="#274b40" strokeWidth="5"/>
          <rect x="12" y="18" width="184" height="91" rx="17" fill={url("tray")} stroke="#729a85" strokeWidth="3"/>
          {Array.from({length:count},(_,i)=>{
            const cx=33+(i%5)*35, cy=42+Math.floor(i/5)*41;
            return <g key={i}><ellipse cx={cx+2} cy={cy+10} rx="14" ry="5" fill="#285c50" opacity=".3"/>
              <circle cx={cx} cy={cy} r="13" fill={url("marble")} stroke="#1d6257" strokeWidth="2"/>
              <path d={"M"+(cx-7)+" "+(cy-4)+"q2-5 6-5"} stroke="#e6fff2" strokeWidth="2" strokeLinecap="round" fill="none"/></g>;
          })}
        </g>;
      })}
    </svg>
  </figure>;
}
