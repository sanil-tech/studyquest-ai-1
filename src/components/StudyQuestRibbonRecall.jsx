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
export default function StudyQuestRibbonRecall({kind,values}) {
  const [first,needed]=values;
  const full=Math.floor(first/10), loose=first%10;
  const opened=10, combined=opened+loose;
  const panel="space-y-2 rounded-2xl border border-[#D7E9DB] bg-white p-2.5 text-[#174D36]";
  if(kind==="ribbon-given")return <div data-ribbon-recall="given" className={panel}>
    <p className="text-center font-black">Kotak Suku: {first} jalur reben</p>
    <div className="grid grid-cols-2 gap-2">
      <Bundles n={full}/><Strips n={loose} label={loose+" jalur sudah longgar"}/>
    </div>
    <div className="rounded-lg bg-[#FBE5EC] px-2 py-1.5 text-center text-sm font-bold">
      <p>Aina perlukan {needed} jalur untuk hiasan.</p>
      <div aria-hidden="true" className="mt-1 flex flex-wrap justify-center gap-1">
        {Array.from({length:needed},(_,i)=><span data-ribbon-target="" key={i} className="h-3 w-5 rounded-sm border border-dashed border-[#9A4465] bg-white"/>)}
      </div>
    </div>
  </div>;
  if(kind==="ribbon-exchange")return <div data-ribbon-recall="exchange" className={panel}>
    <p className="text-center font-black">Buka 1 ikat. Tiada jalur dibuang.</p>
    <Bundles n={full-1}/>
    <div className="grid grid-cols-2 gap-2"><Strips n={opened} label={opened+" jalur daripada ikat yang dibuka"}/><Strips n={loose} label={loose+" jalur longgar dari awal"}/></div>
    <p className="text-center text-sm font-black">10 + {loose} = {combined} jalur longgar</p>
  </div>;
  return <div data-ribbon-recall="remove" className={panel}>
    <Bundles n={full-1}/>
    <div className="grid grid-cols-2 gap-2"><Strips n={needed} label={needed+" jalur untuk Aina"} shared/><Strips n={loose+opened-needed} label={(loose+opened-needed)+" jalur longgar tinggal"}/></div>
  </div>;
}
