import React from "react";

export default function WangLedger({entries={},field=""}){
 const fields=[["dapat","Dapat"],["belanja","Belanja"],["simpan","Simpan"]];
 return <dl aria-label="Catatan wang Aina" className="mx-auto grid w-full max-w-sm grid-cols-3 overflow-hidden rounded-xl border border-emerald-800/30 text-center">
  {fields.map(([key,label])=><div key={key} className={"min-w-0 border-r border-emerald-800/20 p-2 last:border-r-0 "+(field===key?"bg-amber-100":"bg-emerald-50")}>
   <dt className="text-sm font-bold">{label}</dt>
   <dd className="pt-1 text-lg font-black">{entries[key]||<span aria-label="Belum diisi">?</span>}</dd>
  </div>)}
 </dl>;
}
