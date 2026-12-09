import React, { useId } from "react";

// Before checking, show only a continuous heap. Its shape never contains one mark per object.
export default function AnggaranPile({ count, capacity, x, width, bottom, maxHeight }) {
  const id=useId();
  const fraction=Math.max(0,Math.min(1,count/capacity));
  const top=bottom-maxHeight*fraction;
  const d=`M${x} ${bottom-5} V${top+7}
    Q${x+width*.10} ${top+2} ${x+width*.20} ${top+4}
    T${x+width*.39} ${top+2}
    Q${x+width*.50} ${top-5} ${x+width*.61} ${top+1}
    Q${x+width*.71} ${top+6} ${x+width*.79} ${top+2}
    Q${x+width*.9} ${top+1} ${x+width} ${top+9}
    V${bottom-5} Q${x+width} ${bottom} ${x+width-6} ${bottom}
    H${x+6} Q${x} ${bottom} ${x} ${bottom-5}Z`;
  return <g aria-hidden="true" data-est-pile="true">
    <defs>
      <linearGradient id={id+"-tint"} x2="0" y2="1">
        <stop stopColor="#c19776"/><stop offset=".47" stopColor="#af8466"/><stop offset="1" stopColor="#805e58"/>
      </linearGradient>
      <clipPath id={id+"-clip"}><path d={d}/></clipPath>
    </defs>
    <path d={d} fill={`url(#${id}-tint)`}/>
    <g clipPath={`url(#${id}-clip)`}>
      <path d={`M${x} ${top+10} Q${x+width*.28} ${top-3} ${x+width*.46} ${top+15} T${x+width} ${top+20}`}
        stroke="#e6b884" strokeOpacity=".44" strokeWidth="13" fill="none"/>
      <path d={`M${x} ${bottom-16} Q${x+width*.26} ${bottom-31} ${x+width*.50} ${bottom-15} T${x+width} ${bottom-7}`}
        stroke="#774b57" strokeOpacity=".29" strokeWidth="14" fill="none"/>
    </g>
  </g>;
}
