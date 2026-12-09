import React from "react";

const jarArt = "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/1cbdfdd2ea4cc338ac6f53859620d7d0_balang-suku-kaca.webp";
const capPalette = ["#b8352b", "#225b96", "#378261", "#bb770b", "#80497a"];

export default function AnggaranJars({ anchors, actual, phase }) {
  const [low, high] = anchors;
  const items = [
    { name: "Balang contoh", count: low, known: true, id: "low", clue: low+" penutup botol." },
    { name: "Balang Suku", count: actual, known: false, id: "suku", clue: "Belum dibilang. Lebih banyak daripada balang kiri, kurang daripada balang kanan." },
    { name: "Balang contoh", count: high, known: true, id: "high", clue: high+" penutup botol." },
  ];
  return <div role="group" aria-label="Tiga balang yang sama saiz" className="mx-auto grid w-full max-w-xl grid-cols-3 items-start gap-1.5 sm:gap-3">
    {items.map(({name,count,known,id,clue})=>{
      const focused = (phase==="lihat"&&known) || (["banding","anggar"].includes(phase)&&!known);
      return <figure key={id} data-est-jar={id}
        className={"min-w-0 rounded-xl border p-1 text-center sm:p-2 "+(known?"border-emerald-100 bg-emerald-50":"border-amber-200 bg-amber-50")+(focused?" ring-2 ring-teal-700":"")}>
        <figcaption className="flex min-h-[4.25rem] flex-col items-center justify-center text-teal-950 sm:min-h-[3.75rem]">
          <strong className="text-sm leading-tight">{name}</strong>
          <span className="mt-1 text-sm leading-tight">{known?count+" penutup":"Belum dibilang"}</span>
        </figcaption>
        <svg viewBox="0 0 160 192" role="img" aria-label={name+". "+clue} className="mx-auto block h-auto w-full max-w-36">
          <image href={jarArt} width="160" height="192" aria-hidden="true"/>
          {Array.from({length:count},(_,i)=>{
            const x=29+i%5*25.5, y=164-Math.floor(i/5)*23;
            const fill=capPalette[(i+Math.floor(i/5)*2)%capPalette.length];
            return <g key={i} transform={`translate(${x} ${y})`} aria-hidden="true" data-bottle-cap="true">
              <ellipse cy="4" rx="9.5" ry="8" fill="#4d372b" opacity=".26"/>
              <circle r="9.2" fill={fill} stroke="#573a2c" strokeWidth="1.15"/>
              <circle r="7.1" stroke="#fff4da" strokeOpacity=".72" strokeWidth="1.2" fill="none"/>
              <path d="M-4-5q4-3 7-1" fill="none" stroke="white" strokeOpacity=".65" strokeLinecap="round"/>
            </g>;
          })}
        </svg>
      </figure>;
    })}
  </div>;
}
