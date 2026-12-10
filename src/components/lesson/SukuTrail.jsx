import React from "react";
import { Backpack, Flag, Footprints, House, Pencil, Search } from "lucide-react";
import { ZERO_STAGES } from "@/lib/kenaliSifarJourney";

const stops = [House, Pencil, Search, Backpack, Flag];

export const ZERO_NEXT_ACTIONS = Object.freeze([
  "Jom periksa kotak pensel",
  "Jom lihat isi bekas",
  "Jom buka kad imbas",
  "Jom jawab lima soalan",
]);

export default function SukuTrail({ stage, furthest, onGoTo, complete = false }) {
  return (
    <nav aria-label="Jejak Suku" className="rounded-2xl border border-[#C8DDC8] bg-gradient-to-br from-[#F3FAEF] to-[#FFF7E3] p-3 sm:p-4">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="inline-flex items-center gap-1.5 font-bold text-[#12472E]">
          <Footprints width={18} height={18} aria-hidden="true" />
          Jejak Suku
        </p>
        <p className="text-sm font-semibold text-[#254A36]">
          {complete ? "Pengembaraan selesai!" : <>Kamu di sini: <strong>{ZERO_STAGES[stage]}</strong> · {stage + 1}/{ZERO_STAGES.length}</>}
        </p>
      </div>
      <div className="relative isolate">
        <span aria-hidden="true" className="pointer-events-none absolute inset-s-[10%] inset-e-[10%] top-[22px] -z-10 border-t-2 border-dashed border-[#91A78B]" />
        <ol className="grid grid-cols-5 gap-0.5">
          {ZERO_STAGES.map((label, index) => {
            const Icon = stops[index];
            const current = !complete && stage === index;
            const available = index <= furthest;
            const Stop = onGoTo ? "button" : "span";
            return (
              <li key={label} className="min-w-0">
                <Stop aria-current={current ? "step" : undefined}
                  {...(onGoTo ? { type: "button", disabled: !available, onClick: () => onGoTo(index) } : {role: "img"})}
                  aria-label={`${index + 1}. ${label}${!available ? " (belum dibuka)" : ""}`}
                  className="flex w-full min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 pb-1 pt-0.5 text-[#173B2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] enabled:hover:bg-white/70">
                  <span className={"relative grid size-10 shrink-0 place-items-center rounded-full border-2 sm:size-11 " +
                    (current ? "border-[#0F5132] bg-[#0F5132] text-white ring-2 ring-[#B8D6A7] ring-offset-1" :
                      available ? "border-[#86AC83] bg-[#E3F3D9]" : "border-[#B7C3B3] bg-[#F9FAF5] text-[#445C4A]")}>
                    <Icon className="size-5" aria-hidden="true" />
                    {current && index > 0 && (
                      <span className="absolute -end-1 -top-1 grid size-[18px] place-items-center rounded-full bg-[#FFD680] text-[#56380C] motion-safe:animate-[bounce_0.55s_ease-out_1]">
                        <Footprints className="size-3" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true" className={"hidden text-xs font-semibold min-[420px]:block sm:text-sm " + (current ? "underline decoration-2 underline-offset-2" : "")}>{label}</span>
                  <span aria-hidden="true" className={"text-xs font-bold min-[420px]:hidden " + (current ? "underline decoration-2 underline-offset-2" : "")}>{index + 1}</span>
                </Stop>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
