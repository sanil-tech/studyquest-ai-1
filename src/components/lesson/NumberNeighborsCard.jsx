import React, { useState } from "react";
import NumberBoardTrack from "./NumberBoardTrack";

const stages = [
  { description: "Ini papan 30. Mari kita cari nombor yang paling dekat dengannya.", action: "Lihat nombor sebelum 30" },
  { description: "29 betul-betul sebelum 30. Lihat di sebelah kiri.", action: "Lihat nombor selepas 30" },
  { description: "31 betul-betul selepas 30. Lihat di sebelah kanan. 30 di antara 29 dengan 31.", action: "Lompat pada laluan" },
];

export default function NumberNeighborsCard({ onNext, renderAudio }) {
  const [step, setStep] = useState(0);
  const before = step >= 1;
  const after = step >= 2;
  const { description, action } = stages[step];
  return (
    <section aria-labelledby="sq-number-neighbours-heading" className="min-w-0 space-y-4 rounded-2xl border border-emerald-200 bg-white p-3 text-teal-950 sm:p-5">
      {renderAudio?.("jiran-"+step)}
      <h3 id="sq-number-neighbours-heading" className="text-lg font-extrabold">Jiran nombor 30</h3>
      <NumberBoardTrack values={[29, 30, 31]} caption="Laluan nombor" focus={1}
        concealed={[...(!before ? [0] : []), ...(!after ? [2] : [])]}
        labels={["Sebelum", after ? "Di antara" : "Papan utama", "Selepas"]}/>
      <p role="status" className="min-h-14 text-base leading-relaxed sm:text-lg">{description}</p>
      <button type="button" className="min-h-12 w-full rounded-xl bg-teal-900 px-4 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 sm:w-auto" onClick={() => after ? onNext() : setStep(step + 1)}>{action}</button>
    </section>
  );
}
