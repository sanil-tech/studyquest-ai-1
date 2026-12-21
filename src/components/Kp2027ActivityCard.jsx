import React from "react";

export default function Kp2027ActivityCard({kind, title, step, stepLabel, lead, children}) {
  const titleId="kp-"+kind+"-title";
  return <section data-kp-activity-card={kind} aria-labelledby={titleId} className="space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5">
    <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <h3 id={titleId} className="min-w-0 max-w-full text-xl font-extrabold leading-tight text-teal-950">{title}</h3>
      {step&&<span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950" aria-label={stepLabel}>{step}</span>}
    </header>
    {lead&&<p className="text-base font-medium leading-relaxed text-teal-950">{lead}</p>}
    {children}
  </section>;
}
