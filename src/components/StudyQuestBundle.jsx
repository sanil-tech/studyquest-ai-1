import React from "react";

/** Ten countable objects. The strap never hides the tips of the pencils. */
export default function StudyQuestBundle({icon="✏️",count=10,...props}) {
  if(icon==="🌰")return <svg viewBox="0 0 68 48" aria-hidden="true" {...props}>
    <rect x="4" y="5" width="60" height="39" rx="8" fill="#FFE1A1" stroke="#895D29" strokeWidth="2"/>
    {Array.from({length:count},(_,i)=><ellipse key={i} cx={13+(i%5)*10.5} cy={17+Math.floor(i/5)*12} rx="3" ry="4" fill="#82522B" transform={"rotate(-16 "+(13+(i%5)*10.5)+" "+(17+Math.floor(i/5)*12)+")"}/>)}
  </svg>;
  return <svg viewBox="0 0 68 48" aria-hidden="true" {...props}>
    {Array.from({length:count},(_,i)=>{
      const x=5+i*6, ribbon=icon==="🎀";
      return <g key={i}>
        {ribbon?<path d={"M"+x+" 5h4v34l-2-3-2 3z"} fill="#E7567A" stroke="#A3264C" strokeWidth=".6"/>:
        <><path d={"M"+x+" 5h4v31l-2 7-2-7z"} fill="#FFC55E" stroke="#865426" strokeWidth=".55"/>
          <path d={"M"+x+" 5h4v5h-4z"} fill="#DA6155"/><path d={"M"+x+" 36h4l-2 7z"} fill="#A0673C"/><path d={"M"+(x+1)+" 40h2l-1 3z"} fill="#242424"/></>}
      </g>;
    })}
    {count===10&&<rect x="2" y="20" width="65" height="6" rx="3" fill={icon==="🎀"?"#8B2055":"#176247"} opacity=".89"/>}
  </svg>;
}
