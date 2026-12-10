import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Coins, Sparkles } from "lucide-react";

const number = new Intl.NumberFormat("ms-MY", { maximumFractionDigits: 0 });
const displayAmount = (value) => typeof value === "number" && Number.isFinite(value) ? number.format(value) : "—";
const tile = "relative isolate grid min-w-0 gap-1.5 overflow-hidden rounded-2xl border px-3 py-2.5 text-left sm:gap-2 sm:px-4 sm:py-3.5";
const total = "block break-words font-heading text-[clamp(1.625rem,6.6vw,2.25rem)] font-extrabold leading-none tracking-tight tabular-nums";

function RewardIcon({ coin = false }) {
  const Icon = coin ? Coins : Sparkles;
  return (
    <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border sm:size-8 ${
      coin ? "border-[#D79520] bg-gradient-to-br from-[#FFF1B6] to-[#F3B951] text-[#6D4205] shadow-[inset_0_1px_0_#fff1b9]"
        : "border-[#75BFA9] bg-gradient-to-br from-[#E4FFEE] to-[#91DBBB] text-[#1B5645] shadow-[inset_0_1px_0_#edfff2]"
    }`}>
      <Icon className="size-4" />
    </span>
  );
}

export default function StudentRewardStrip({ coins, xp }) {
  return (
    <section aria-labelledby="student-rewards-title" className="space-y-2 rounded-2xl border border-[#D7E4D8] bg-white p-2.5 sm:p-3.5">
      <h2 id="student-rewards-title" className="pl-1 font-heading text-sm font-extrabold text-[#244335] sm:text-base">Ganjaran Saya</h2>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Link to="/wallet"
          className={`${tile} border-[#ECD19A] bg-[linear-gradient(140deg,#fffaf2,#fff1d2)] text-[#4B2D0E] hover:border-[#AA6C13] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C540B]`}>
          <span className="flex items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base">
            <RewardIcon coin /> <span>Syiling</span>
          </span>
          <span className={total}>{displayAmount(coins)}</span>
          <span className="flex flex-wrap items-center gap-x-1 text-xs font-semibold leading-snug text-[#644315] sm:text-sm">
            Lihat Dompet <ArrowUpRight aria-hidden="true" className="size-3 shrink-0" />
          </span>
        </Link>
        <div className={`${tile} border-[#BBDBCD] bg-[linear-gradient(140deg,#f8fffa,#dff4e8)] text-[#173F33]`}>
          <span className="flex items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base">
            <RewardIcon /> <span>XP</span>
          </span>
          <span className={total}>{displayAmount(xp)}</span>
          <span className="text-xs font-semibold leading-snug text-[#365D4F] sm:text-sm">Mata pengalaman</span>
        </div>
      </div>
    </section>
  );
}
