import React, { useId } from "react";

const textures = Object.freeze({
  "penutup botol":"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/c23468a9ed59f5910de443c78dea810e_anggaran-penutup-botol.webp",
  blok:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/8abda20f60b58ecd8571219f64fc5008_anggaran-blok.webp",
  pemadam:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/cf6a884d5ec1b09949fd7933316b8a5a_anggaran-pemadam.webp",
  guli:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/25756ebde016b1c571ac2b2b8f1c9757_anggaran-guli.webp",
});

// These close-ups are visual references, not a one-image-object-to-one-count mapping.
export default function AnggaranPile({ count, capacity, x, width, bottom, maxHeight, object="penutup botol" }) {
  const id=useId();
  const texture=textures[object];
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
      {texture&&<image href={texture} x={x} y={bottom-maxHeight-8} width={width} height={maxHeight+8}
        opacity=".95" preserveAspectRatio="xMidYMax slice"/>}
      <path d={`M${x} ${top+10} Q${x+width*.28} ${top-3} ${x+width*.46} ${top+15} T${x+width} ${top+20}`}
        stroke="#e6b884" strokeOpacity={texture?".12":".44"} strokeWidth="13" fill="none"/>
      <path d={`M${x} ${bottom-16} Q${x+width*.26} ${bottom-31} ${x+width*.50} ${bottom-15} T${x+width} ${bottom-7}`}
        stroke="#774b57" strokeOpacity={texture?".13":".29"} strokeWidth="14" fill="none"/>
    </g>
  </g>;
}
