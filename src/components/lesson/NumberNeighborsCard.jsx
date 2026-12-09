import React, { useState } from "react";
import ReviewNarration from "./ReviewNarration";

const stages = [
  { description: "Ini papan 30. Mari kita cari nombor yang paling dekat dengannya.", action: "Lihat nombor sebelum 30" },
  { description: "29 betul-betul sebelum 30. Lihat di sebelah kiri.", action: "Lihat nombor selepas 30" },
  { description: "31 betul-betul selepas 30. Lihat di sebelah kanan. 30 di antara 29 dengan 31.", action: "Lompat pada laluan" },
];

export default function NumberNeighborsCard({ onNext }) {
  const [step, setStep] = useState(0);
  const before = step >= 1;
  const after = step >= 2;
  const { description, action } = stages[step];
  const neighborBoard = "grid min-h-12 w-full place-items-center rounded-xl border border-amber-300 bg-amber-50 text-2xl font-extrabold leading-none text-teal-950 sm:min-h-14 sm:text-3xl";
  return (
    <section aria-labelledby="sq-number-neighbours-heading" className="min-w-0 space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 text-teal-950 sm:p-5">
      <ReviewNarration slot={"jiran-"+step}/>
      <h3 id="sq-number-neighbours-heading" className="text-lg font-extrabold">Jiran nombor 30</h3>
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-2 py-4 sm:px-5">
        <ol aria-label="Susunan papan nombor" className="mx-auto grid max-w-lg list-none grid-cols-[minmax(0,1fr)_1rem_minmax(0,1.3fr)_1rem_minmax(0,1fr)] items-start gap-x-1.5 p-0 text-center sm:gap-x-3">
          <li className="col-start-1 row-start-1 min-w-0 pt-2" aria-hidden={!before}>
            {before && <><div className={neighborBoard}>29</div><div className="mt-2 text-sm font-semibold">Sebelum</div></>}
          </li>
          <li className="col-start-2 row-start-1 pt-5 text-teal-700" aria-hidden="true">{before && "→"}</li>
          <li className="col-start-3 row-start-1 min-w-0">
            <div className="grid min-h-16 w-full place-items-center rounded-xl border-2 border-teal-950 bg-teal-800 text-4xl font-black leading-none text-white shadow-sm sm:min-h-[4.5rem] sm:text-5xl">30</div>
            <div className="mt-2 text-sm font-bold">{after ? "Di antara" : "Papan utama"}</div>
          </li>
          <li className="col-start-4 row-start-1 pt-5 text-teal-700" aria-hidden="true">{after && "→"}</li>
          <li className="col-start-5 row-start-1 min-w-0 pt-2" aria-hidden={!after}>
            {after && <><div className={neighborBoard}>31</div><div className="mt-2 text-sm font-semibold">Selepas</div></>}
          </li>
        </ol>
      </div>
      <p role="status" className="min-h-14 text-base leading-relaxed sm:text-lg">{description}</p>
      <button type="button" className="min-h-12 w-full rounded-xl bg-teal-900 px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 sm:w-auto" onClick={() => after ? onNext() : setStep(step + 1)}>{action}</button>
    </section>
  );
}
