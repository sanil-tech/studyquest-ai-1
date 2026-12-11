import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {STUDENT_REWARD_ART} from "@/lib/studentRewardArt.mjs";

const number = new Intl.NumberFormat("ms-MY", { maximumFractionDigits: 0 });
const displayAmount = (value) => typeof value === "number" && Number.isFinite(value) ? number.format(value) : "—";

const tile = "relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)_clamp(2.6rem,14vw,5.5rem)] items-center gap-x-1 gap-y-2 overflow-hidden rounded-2xl border px-3 py-3 text-left shadow-sm sm:min-h-36 sm:grid-cols-[minmax(0,1fr)_clamp(6rem,15vw,10rem)] sm:gap-x-3 sm:px-5 sm:py-4";
const amount = "block min-w-0 break-words font-heading text-[clamp(1.65rem,6.8vw,2.9rem)] font-extrabold leading-none tracking-tight tabular-nums";
const label = "mb-1.5 block text-sm font-extrabold leading-tight sm:text-base";

function RewardArt({ kind }) {
  return (
    <img
      src={STUDENT_REWARD_ART[kind]}
      alt=""
      aria-hidden="true"
      width="400"
      height="320"
      decoding="async"
      className="pointer-events-none relative w-full scale-[1.48] select-none object-contain sm:scale-125"
    />
  );
}

export default function StudentRewardStrip({ coins, xp }) {
  return (
    <section aria-labelledby="student-rewards-title" className="space-y-2.5 rounded-3xl border border-[#D7E4D8] bg-[#FAFCF7] p-2.5 sm:p-4">
      <h2 id="student-rewards-title" className="pl-1 font-heading text-base font-extrabold text-[#1D4836] sm:text-xl">Ganjaran Saya</h2>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Link to="/wallet"
          className={`${tile} border-[#E7C780] bg-[radial-gradient(ellipse_at_85%_24%,#FFF7CA,#FFF5DE_54%,#FFEDC4)] text-[#4B2D0E] hover:border-[#AA6C13] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C540B]`}>
          <div className="min-w-0">
            <span className={label}>Syiling</span>
            <span className={amount}>{displayAmount(coins)}</span>
          </div>
          <RewardArt kind="coins" />
          <span className="col-span-2 flex w-fit items-center gap-1 rounded-lg bg-[#FFE3A2] px-2 py-1 text-xs font-bold leading-tight text-[#603A0B] sm:px-3 sm:text-sm">
            Lihat Dompet <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
          </span>
        </Link>
        <div className={`${tile} border-[#ACD5C2] bg-[radial-gradient(ellipse_at_85%_24%,#C9F9E1,#F0FFF6_54%,#E0F4E8)] text-[#173F33]`}>
          <div className="min-w-0">
            <span className={label}>XP</span>
            <span className={amount}>{displayAmount(xp)}</span>
          </div>
          <RewardArt kind="xp" />
          <span className="col-span-2 w-fit rounded-lg bg-[#D8F0E1] px-2 py-1 text-xs font-bold leading-tight text-[#245343] sm:px-3 sm:text-sm">
            Mata pengalaman
          </span>
        </div>
      </div>
    </section>
  );
}
