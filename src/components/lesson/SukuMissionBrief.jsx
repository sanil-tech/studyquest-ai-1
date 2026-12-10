import React, { useId } from "react";
import { ArrowRight, Flag } from "lucide-react";

export default function SukuMissionBrief({ children, actionLabel, onStart }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mx-auto w-full max-w-lg rounded-[1.35rem] border border-amber-300 bg-gradient-to-b from-amber-50 to-[#fffaf0] p-3 shadow-sm sm:p-4">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-amber-300 px-4 py-5 text-center sm:px-7 sm:py-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-100 px-3 py-1.5 text-amber-950">
          <Flag size={17} aria-hidden="true" className="shrink-0"/>
          <h4 id={titleId} className="text-sm font-extrabold">Misi kamu</h4>
        </span>
        <p className="max-w-[28ch] text-balance text-xl font-extrabold leading-snug text-teal-950 sm:text-2xl">{children}</p>
        <button type="button" onClick={onStart} className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-2 font-bold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 sm:w-auto">
          {actionLabel}<ArrowRight size={18} className="shrink-0" aria-hidden="true"/>
        </button>
      </div>
    </section>
  );
}
