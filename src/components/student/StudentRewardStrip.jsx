import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coins, Sparkles } from "lucide-react";

const number = new Intl.NumberFormat("ms-MY", { maximumFractionDigits: 0 });
const displayAmount = (value) => typeof value === "number" && Number.isFinite(value) ? number.format(value) : "—";
const box = "min-w-0 rounded-2xl border p-3 sm:p-4";
const total = "block break-words text-[clamp(1.625rem,6.5vw,2.25rem)] font-extrabold leading-tight tabular-nums";

export default function StudentRewardStrip({ coins, xp }) {
  return (
    <section aria-label="Ganjaran Saya" className="grid grid-cols-2 gap-2.5 sm:gap-4">
      <Link to="/wallet"
        className={`${box} border-[#E9CF93] bg-[#FFF7E4] text-[#593406] hover:bg-[#FFECC2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C540B]`}>
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base">
          <Coins aria-hidden="true" className="size-4 shrink-0 text-[#9A5208] sm:size-5" /> Syiling
        </span>
        <span className={total}>{displayAmount(coins)}</span>
        <span className="mt-1 inline-flex flex-wrap items-center gap-x-1.5 text-xs font-semibold leading-snug text-[#754911] sm:text-sm">
          Lihat Dompet <ArrowRight aria-hidden="true" className="size-3 shrink-0" />
        </span>
      </Link>
      <div className={`${box} border-[#BCDCCD] bg-[#ECF7EF] text-[#143F30]`}>
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base">
          <Sparkles aria-hidden="true" className="size-4 shrink-0 text-[#216348] sm:size-5" /> XP
        </span>
        <span className={total}>{displayAmount(xp)}</span>
        <span className="mt-1 block text-xs font-semibold leading-snug text-[#37604F] sm:text-sm">Mata pengalaman</span>
      </div>
    </section>
  );
}
