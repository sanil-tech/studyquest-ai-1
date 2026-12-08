import React, { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PENCIL_IDS } from "@/lib/kenaliSifarPencilBox.mjs";
import { ZERO_PENCIL_COMPLETE_TEXT } from "../../../base44/shared/kenaliSifarAudioPlan.mjs";
import usePencilBox from "./usePencilBox";
import { OpenBoxFront, OpenBoxInterior } from "./OpenBoxArtwork";

export default function PencilBoxActivity({ onEmpty, onReset, reviewed = false, showExample = false }) {
  const boardRef = useRef(null), buttonRefs = useRef({}), statusRef = useRef(null);
  const { remaining, drag, bind, reset, remove } = usePencilBox(onEmpty, boardRef, buttonRefs, statusRef);
  const timer = useRef(null);
  const [demonstrating, setDemonstrating] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const demonstrate = () => {
    if (demonstrating || !remaining.length) return;
    const [first, second] = remaining;
    setDemonstrating(true);
    remove(first, false);
    if (second === undefined) { setDemonstrating(false); return; }
    timer.current = window.setTimeout(() => {
      timer.current = null;
      remove(second, false);
      setDemonstrating(false);
    }, 700);
  };
  return (
    <div role="group" aria-label="Aktiviti kotak pensel" className="space-y-3 rounded-2xl border border-primary/20 bg-gradient-to-br from-amber-50 to-emerald-50 p-3 text-slate-900 sm:p-4">
      <p className="text-sm font-semibold sm:text-base">{reviewed ? "Boleh juga seret pensel ke luar." : "Sentuh pensel atau seret ke luar kotak, satu demi satu."}</p>
      <div ref={boardRef} className="relative mx-auto aspect-[240/128] w-full max-w-md select-none">
        <svg viewBox="0 0 240 128" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <g transform="translate(0 2)"><OpenBoxInterior /><OpenBoxFront /></g>
          <rect x="158" y="44" width="74" height="65" rx="13" fill="#fff" fillOpacity=".65" stroke="#38745A" strokeDasharray="4 4" />
        </svg>
        <span aria-hidden="true" className="absolute right-[4%] top-[15%] w-[28%] text-center text-xs font-semibold sm:text-sm">Di luar</span>
        {PENCIL_IDS.map(id => {
          const inside = remaining.includes(id);
          const held = drag?.id === id;
          return <button type="button" key={id} {...bind(id)} ref={element => { buttonRefs.current[id] = element; }} disabled={!inside || demonstrating}
            aria-label={"Keluarkan pensel " + id} aria-hidden={inside ? undefined : true}
            className={"absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-14 sm:w-14 " +
              (held ? "z-20 cursor-grabbing" : "motion-safe:transition-[left,top] motion-safe:duration-300 " + (inside ? "z-10 cursor-grab hover:bg-primary/10" : "pointer-events-none"))}
            style={{ left: (inside ? (id === 1 ? 28 : 48) : (id === 1 ? 75 : 89)) + "%", top: inside ? "28%" : "60%",
              ...(held ? { transform: "translate(" + drag.dx + "px, " + drag.dy + "px) translate(-50%, -50%)" } : {}) }}>
            <svg viewBox="0 0 40 52" aria-hidden="true" className="pointer-events-none h-11 w-9 -rotate-[21deg] sm:h-12">
              <rect x="14" y="3" width="12" height="35" rx="3" fill={id === 1 ? "#E4872C" : "#C55644"} />
              <path d="M14 38H26L20 50Z" fill="#B16B2A" />
              <path d="M18 46H22L20 50Z" fill="#293749" />
            </svg>
          </button>;
        })}
      </div>
      <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className="rounded-xl bg-white/80 p-2 text-center text-base font-bold text-emerald-950 sm:text-lg">
        {remaining.length} batang pensel dalam kotak.
        {reviewed && remaining.length === 1 && <span className="block text-sm font-semibold">Keluarkan pensel terakhir.</span>}
        {remaining.length === 0 && <span className="block text-sm font-semibold sm:text-base">{ZERO_PENCIL_COMPLETE_TEXT}</span>}
      </p>
      {showExample && remaining.length > 0 && <Button type="button" variant="outline" className="min-h-11" disabled={demonstrating} onClick={demonstrate}>Tunjukkan contoh</Button>}
      {remaining.length < 2 && <Button type="button" variant="outline" className="min-h-11" disabled={demonstrating} onClick={() => { onReset?.(); reset(); }}>
        <RotateCcw aria-hidden="true" className="mr-2 size-4" />Cuba lagi
      </Button>}
    </div>
  );
}
