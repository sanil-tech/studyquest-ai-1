import React from "react";
import { Sparkles } from "lucide-react";

export default function Kp2027RecallCard({ index, total, children }) {
  return (
    <section aria-labelledby="kp-recall-question" data-recall-card className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-teal-200 bg-white shadow-sm">
      <header className="border-b border-teal-100 bg-gradient-to-r from-emerald-50 to-sky-50 px-3 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-teal-950">
            <Sparkles size={18} aria-hidden="true"/> Kad Ingat
          </span>
          <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
            <span>Kad {index + 1} daripada {total}</span>
            <span className="inline-flex gap-1" aria-hidden="true">
              {Array.from({length:total}, (_, i) => <span key={i} className={"h-2 rounded-full "+(i===index?"w-4 bg-teal-800":"w-2 border border-teal-500 bg-white")}/>)}
            </span>
          </div>
        </div>
        <h2 id="kp-recall-question" className="mt-2 text-xl font-extrabold leading-tight text-teal-950 sm:text-2xl">Berapa biji semuanya?</h2>
        <p className="mt-1 text-base leading-snug text-slate-800">Ketik guli yang bercahaya. Kira satu demi satu.</p>
      </header>
      <div className="space-y-3 p-3 sm:p-5">{children}</div>
    </section>
  );
}
