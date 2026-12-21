import React from "react";
import { BookOpen, Hash, Pencil, Volume2 } from "lucide-react";

const ideas=[
  {Icon:BookOpen,text:"Pilih satu hingga sembilan barang yang sama, seperti buku atau sudu."},
  {Icon:Hash,text:"Kira satu demi satu dan sebut jumlahnya."},
  {Icon:Pencil,text:"Jika ada kertas, tulis angka dan nama nombor."},
];

export function LifeTransferSuggestion({onListen,disabled=false}) {
  return <aside className="space-y-2 rounded-2xl border border-teal-200 bg-teal-50 p-4" aria-labelledby="sq-life-transfer">
    <p className="text-sm font-bold text-teal-800">Idea selepas misi · Pilihan</p>
    <h2 id="sq-life-transfer" className="text-xl font-extrabold text-teal-950">Cuba di sekeliling kamu!</h2>
    <ol className="space-y-2">
      {ideas.map(({Icon,text})=><li key={text} className="flex items-start gap-2"><Icon size={20} className="mt-0.5 shrink-0 text-teal-800" aria-hidden="true"/><span>{text}</span></li>)}
    </ol>
    {onListen&&<button type="button" disabled={disabled} onClick={onListen} className="mx-auto flex min-h-12 w-fit max-w-full items-center justify-center gap-2 text-center rounded-xl border border-teal-700 bg-white px-3 py-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-800 disabled:opacity-50"><Volume2 size={18} aria-hidden="true"/> Dengar cadangan Suku</button>}
    <p className="text-sm text-slate-700">Boleh cuba kemudian di rumah atau di sekolah. Guru atau penjaga boleh membantu.</p>
  </aside>;
}
