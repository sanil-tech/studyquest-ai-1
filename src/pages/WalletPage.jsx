import React, { useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Clock, Coins, Compass, Gift, ScrollText, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { useStudentData } from "@/hooks/useStudentData";
import { coinActivity } from "@/lib/coinActivity.mjs";

const pageSize = 5;
const number = new Intl.NumberFormat("ms-MY");
const navButton = "inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#D4E2D7] bg-white px-3 text-sm font-bold text-[#194B37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08765A] enabled:hover:bg-[#EEF6EF] disabled:opacity-40";

function TreasureCoin() {
  return <div aria-hidden="true" className="pointer-events-none relative mx-auto grid size-[110px] place-items-center sm:size-[172px]">
    <div className="absolute inset-0 rounded-full border border-[#F5D897]/30" />
    <div className="absolute inset-2 rounded-full border border-dashed border-[#F5D897]/40" />
    <Sparkles className="absolute -right-1 top-2 size-5 text-[#FFE2A0] sm:size-6" />
    <span className="absolute -left-1 bottom-5 size-2 rotate-45 rounded-sm bg-[#FCE4AE]" />
    <div className="relative grid size-[80px] -rotate-12 place-items-center rounded-full border-[3px] border-[#FFE4A0] bg-[linear-gradient(135deg,#FFEFAD_9%,#F5BB55_54%,#D58125_100%)] shadow-[5px_7px_0_#995518,6px_9px_0_#E9A742,5px_16px_22px_#071F1499] sm:size-[122px] sm:border-4">
      <span className="absolute inset-[6px] rounded-full border-2 border-[#AD681D]/70 shadow-[inset_0_1px_1px_#FFEAAF] sm:inset-[9px]" />
      <Compass className="size-9 text-[#744210] drop-shadow-[0_1px_0_#FFF0B9] sm:size-14" strokeWidth={1.65} />
    </div>
  </div>;
}

export default function WalletPage() {
  const [page, setPage] = useState(1);
  const { data, loading, studentUser } = useStudentData();
  if (loading) return <div role="status" className="mx-auto my-10 max-w-4xl rounded-3xl border border-[#DDE8D9] bg-white p-8 text-center font-semibold text-[#194B37]">Memuatkan dompet syiling…</div>;
  const transactions = Array.isArray(data?.transactions) ? data.transactions : [];
  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const current = Math.min(page, totalPages);
  const studentName = studentUser?.nickname || studentUser?.full_name;
  const balance = Number(data?.wallet?.balance ?? 0);
  const balanceDisplay = data ? number.format(Number.isFinite(balance) ? balance : 0) : "—";
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-3 pb-24 pt-5 text-[#112B20] sm:space-y-8 sm:px-5 sm:pt-8">
      <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-lg pr-2 text-sm font-bold text-[#285544] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#08765A]">
        <ArrowLeft aria-hidden="true" className="size-4" /> Utama
      </Link>
      <section aria-labelledby="wallet-title" className="relative isolate overflow-hidden rounded-[1.55rem] border border-[#285643] bg-[radial-gradient(ellipse_at_85%_8%,#3B694E_0%,transparent_63%),linear-gradient(135deg,#0E3025,#164735)] px-4 py-5 text-white shadow-[0_12px_30px_#133E301F] sm:rounded-[2rem] sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(#E5DB9C_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(110deg,transparent_20%,#000)]" />
        <div className="grid grid-cols-[minmax(0,1fr)_110px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_210px] sm:gap-5">
          <div className="min-w-0">
            <p className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[#FBE09A] sm:text-xs">Harta pengembara</p>
            <h1 id="wallet-title" className="mt-1 font-heading text-2xl font-extrabold leading-tight text-[#FFF9E9] sm:text-4xl">Dompet Syiling</h1>
            {studentName && <p className="mt-1 break-words text-sm font-semibold text-[#CBEBDA]">Milik {studentName}</p>}
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 sm:mt-5 sm:gap-x-3">
              <span className="max-w-full break-all font-heading text-5xl font-black leading-none tracking-tight text-[#FFF2C7] tabular-nums sm:text-7xl">{balanceDisplay}</span>
              <span className="text-sm font-bold text-[#FFE3A1] sm:text-lg">syiling emas</span>
            </div>
          </div>
          <TreasureCoin />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-[#F3E2B8]/25 pt-4 sm:mt-6">
          <p className="text-sm font-medium text-[#E1F2E8] sm:text-base">Selesaikan misi untuk kumpul syiling.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/study" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#F3E2B8]/40 px-3 text-sm font-extrabold text-[#FFF5D9] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE9AC]">
              <Compass aria-hidden="true" className="size-4" /> Lihat Misi
            </Link>
            <Link to="/dashboard?kedai=avatar" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#F3E2B8]/40 px-3 text-sm font-extrabold text-[#FFF5D9] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE9AC]">
              <ShoppingBag aria-hidden="true" className="size-4" /> Kedai Avatar
            </Link>
            <Link to="/rewards" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FFDA85] px-4 text-sm font-extrabold text-[#3C260D] hover:bg-[#FFEAB7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE9AC]">
              <Gift aria-hidden="true" className="size-4" /> Ganjaran Keluarga <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
      <section aria-labelledby="wallet-history" className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <ScrollText aria-hidden="true" className="size-5 shrink-0 text-[#286048]" />
            <h2 id="wallet-history" className="font-heading text-lg font-extrabold sm:text-2xl">Sejarah Syiling</h2>
          </div>
          {data && <span className="rounded-full bg-[#E6EFE7] px-2.5 py-1 text-xs font-bold text-[#2C5646]">{number.format(transactions.length)} rekod</span>}
        </div>
        {!data || transactions.length === 0 ? (
          <div className="rounded-[1.4rem] border border-[#DDE8D9] bg-white px-5 py-8 text-center">
            <Coins aria-hidden="true" className="mx-auto size-8 text-[#8A581A]" />
            <h3 className="mt-2 font-heading text-lg font-bold">{data ? "Belum ada rekod syiling" : "Dompet belum dapat dimuatkan"}</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-[#4D655B]">{data ? "Apabila kamu dapat syiling daripada misi, rekodnya akan muncul di sini." : "Cuba muat semula halaman untuk melihat baki dan rekod kamu."}</p>
          </div>
        ) : <>
          <ol aria-label="Rekod syiling" className="divide-y divide-[#E6EFE5] overflow-hidden rounded-[1.4rem] border border-[#DDE8D9] bg-white shadow-[0_2px_8px_#133E3009]">
            {transactions.slice((current - 1) * pageSize, current * pageSize).map((tx, i) => {
              const entry = coinActivity(tx);
              const Icon = entry.earned ? Sparkles : Gift;
              return (
                <li key={tx.id || i} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-start gap-2.5 px-3 py-3.5 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-5 sm:py-4">
                  <div className={`grid size-9 place-items-center rounded-xl sm:size-11 ${entry.earned ? "bg-[#E9F4E9] text-[#17623F]" : "bg-[#F9EDF0] text-[#922F50]"}`}>
                    <Icon aria-hidden="true" className="size-[18px] sm:size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="break-words font-heading text-sm font-extrabold leading-snug sm:text-base">{entry.title}</p>
                    {entry.topic && <p className="mt-0.5 break-words text-xs font-medium text-[#476152] sm:text-sm">{entry.topic}</p>}
                    <p className="mt-1 flex items-center gap-1.5 text-xs leading-snug text-[#52685D]">
                      <Clock aria-hidden="true" className="size-3 shrink-0" />
                      {malaysiaRecordDateTime(tx.created_date) || "Waktu tidak direkodkan"}
                    </p>
                  </div>
                  <div className={`self-start inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-extrabold tabular-nums sm:text-base ${entry.earned ? "bg-[#FBF0D0] text-[#67460F]" : "bg-[#F9EDF0] text-[#8A2849]"}`} aria-label={entry.accessibleAmount}>
                    {entry.sign}{number.format(entry.amount)} <Coins aria-hidden="true" className="size-3.5" />
                  </div>
                </li>
              );
            })}
          </ol>
          {totalPages > 1 && <nav aria-label="Halaman sejarah syiling" className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" className={navButton} disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft aria-hidden="true" className="size-4" /> Sebelum</button>
            <span className="px-1 text-xs font-bold tabular-nums text-[#456054]" aria-live="polite">{current} / {totalPages}</span>
            <button type="button" className={navButton} disabled={current === totalPages} onClick={() => setPage(current + 1)}>Seterusnya <ChevronRight aria-hidden="true" className="size-4" /></button>
          </nav>}
        </>}
      </section>
    </main>
  );
}
