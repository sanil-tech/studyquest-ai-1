import React from "react";
import StudyQuestBundle from "./StudyQuestBundle.jsx";

function Strips({n,label,shared=false}) {
  return <div className={"rounded-xl px-2 py-2 "+(shared?"bg-[#FBE5EC]":"bg-[#FFF0CB]")}>
    <p className="text-center text-sm font-bold">{label}</p>
    <div aria-hidden="true" className="mx-auto mt-1.5 flex max-w-[13rem] flex-wrap justify-center gap-1.5">
      {Array.from({length:n},(_,i)=><span key={i} data-ribbon-strip="" className="h-3 w-5 bg-[#D64570] [clip-path:polygon(0_0,100%_0,80%_50%,100%_100%,0_100%,20%_50%)]"/>)}
    </div>
  </div>;
}
function Bundles({n}) {
  return <div className="rounded-xl bg-[#DDEFE3] p-2 text-center">
    <p className="text-sm font-bold">{n} ikat · 10 jalur setiap ikat</p>
    <div aria-hidden="true" className="mt-1 flex flex-wrap justify-center gap-1">
      {Array.from({length:n},(_,i)=><StudyQuestBundle data-ribbon-bundle="" className="h-8 w-11" icon="🎀" key={i}/>)}
    </div>
  </div>;
}
export default function StudyQuestRibbonRecall({kind}) {
  const panel="space-y-2 rounded-2xl border border-[#D7E9DB] bg-white p-2.5 text-[#174D36]";
  if(kind==="ribbon-given")return <div data-ribbon-recall="given" className={panel}>
    <p className="text-center font-black">Kotak Suku: 42 jalur reben</p>
    <div className="grid grid-cols-2 gap-2">
      <Bundles n={4}/><Strips n={2} label="2 jalur sudah longgar"/>
    </div>
    <p className="rounded-lg bg-[#FBE5EC] px-2 py-1.5 text-center text-sm font-bold">Aina perlukan 7 jalur untuk hiasan.</p>
  </div>;
  if(kind==="ribbon-exchange")return <div data-ribbon-recall="exchange" className={panel}>
    <p className="text-center font-black">Buka 1 ikat. Tiada jalur dibuang.</p>
    <Bundles n={3}/>
    <div className="grid grid-cols-2 gap-2"><Strips n={10} label="10 jalur daripada ikat yang dibuka"/><Strips n={2} label="2 jalur longgar dari awal"/></div>
    <p className="text-center text-sm font-black">10 + 2 = 12 jalur longgar</p>
  </div>;
  return <div data-ribbon-recall="remove" className={panel}>
    <Bundles n={3}/>
    <div className="grid grid-cols-2 gap-2"><Strips n={7} label="7 jalur untuk Aina" shared/><Strips n={5} label="5 jalur longgar tinggal"/></div>
  </div>;
}
