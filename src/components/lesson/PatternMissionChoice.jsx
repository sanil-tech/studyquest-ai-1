import {useReviewedChoices} from "./useNumberSpokenChoices";
import React, { useEffect, useId, useRef, useState } from "react";

export default function PatternMissionChoice({ children, solution, choices, onSolved, renderNarration }) {
  const title = useId();
  const heading = useRef(null);
  const locked = useRef(false);
  const [wrong, setWrong] = useState(null);
  const [solving,setSolving]=useState(false);
  useEffect(() => { heading.current?.focus(); }, []);
  const spoken=useReviewedChoices("pattern",!solving&&wrong===null?"misi-akhir":null,"Isi nombor pada label kosong.",choices);
  function choose(n) {
    if (locked.current) return;
    if (n !== solution) {
      setWrong(n);
      return;
    }
    locked.current = true;
    setSolving(true);
    onSolved();
  }
  return (
    <section className="mx-auto w-full max-w-2xl space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 sm:p-5" aria-labelledby={title}>
      {choices.join(",")==="27,29,28"&&renderNarration?.(solving?null:wrong===null?"misi-akhir":"misi-akhir-petunjuk",spoken.onClock)}
      <div className="space-y-1 text-center">
        <p className="text-sm font-bold text-emerald-900">Misi terakhir</p>
        <h3 ref={heading} id={title} tabIndex={-1} className="text-xl font-extrabold text-teal-950 outline-none sm:text-2xl">Isi nombor pada label kosong.</h3>
      </div>
      {children}
      <div className="sq-choice-row sq-choice-row--numbers" role="group" aria-label="Pilih nombor untuk label kosong">
        {choices.map((n,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} key={n} type="button" onClick={()=>choose(n)} aria-pressed={wrong===n}
          className={"rounded-xl border-2 px-2 text-xl font-extrabold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 "+(wrong===n?"border-amber-600 bg-amber-100 text-amber-950":"border-emerald-700 bg-white text-emerald-950 hover:bg-emerald-100")}>{n}</button>)}
      </div>
      <p role="status" className="mx-auto max-w-sm text-center text-sm font-semibold text-teal-950" key={wrong}>
        {wrong!==null&&"Cuba lagi. Dari 22 ke 24, naik dua. Ikut langkah yang sama."}
      </p>
    </section>
  );
}
