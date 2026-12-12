import React from "react";

export default function WangLedger({entries={},field="",card=false}){
 const fields=[["dapat","Dapat"],["belanja","Belanja"],["simpan","Simpan"]];
 // Use phrasing elements on a flip-card face so the containing button remains valid HTML.
 if(card)return <span role="group" aria-label="Buku catatan Aina" className="mx-auto mt-3 block w-full max-w-sm overflow-hidden rounded-xl border border-emerald-800/30 bg-white">
  <span className="block border-b border-emerald-800/20 bg-white px-2 py-1.5 text-sm font-bold text-emerald-950">Buku catatan Aina</span>
  <span className="grid grid-cols-3 text-center">{fields.map(([key,label])=><span key={key} data-ledger-field={key}
   data-highlight={field===key?"true":undefined} className={"min-w-0 border-r border-emerald-800/20 px-1 py-2 last:border-r-0 "+(field===key?"bg-amber-100":"bg-emerald-50")}>
   <span className="block break-words text-sm font-extrabold">{label}</span>
   <span className="block pt-1 text-base font-black">{entries[key]||<span aria-label="Belum diisi">—</span>}</span>
  </span>)}</span>
 </span>;
 return <dl aria-label="Catatan wang Aina" className="mx-auto grid w-full max-w-sm grid-cols-3 overflow-hidden rounded-xl border border-emerald-800/30 text-center">
  {fields.map(([key,label])=><div key={key} className={"min-w-0 border-r border-emerald-800/20 p-2 last:border-r-0 "+(field===key?"bg-amber-100":"bg-emerald-50")}>
   <dt className="text-sm font-bold">{label}</dt>
   <dd className="pt-1 text-lg font-black">{entries[key]||<span aria-label="Belum diisi">?</span>}</dd>
  </div>)}
 </dl>;
}
