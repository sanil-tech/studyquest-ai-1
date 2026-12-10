import React, { useState } from "react";
import { Play, Clock, ArrowRight, Compass, CheckCircle2 } from "lucide-react";
import bannerQuestArt from "@/assets/images/banner_student_quest_1796042292451.jpg";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

export default function MissionCard({
  mission,
  onStartMission,
  user,
  onStart,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  // Mode A: Explicit mission object passed
  if (mission) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-[#1E4A3A] bg-[#113328] text-white">
        {!imgFailed && (
          <img
            src={bannerQuestArt}
            alt="Peta ekspedisi StudyQuest"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-right opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2920] via-[#0E2920]/90 to-[#0E2920]/35" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">
            <Compass className="w-3.5 h-3.5" />
            <span>{mission.type || "Cabaran Hari Ini"}</span>
          </div>

          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {mission.title}
            </h2>
            {mission.description && (
              <p className="text-sm text-[#D5E4DC] mt-2 leading-relaxed">
                {mission.description}
              </p>
            )}
          </div>

          {Array.isArray(mission.tasks) && mission.tasks.length > 0 && (
            <ul className="space-y-2 max-w-lg">
              {mission.tasks.map((task, idx) => (
                <li key={idx} className="flex items-center gap-2.5 text-sm text-[#E4EFE9]">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24] shrink-0" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#C5D8CE] tabular-metric">
              <Clock className="w-4 h-4" />
              <span>Anggaran 10 minit</span>
            </div>

            <button
              onClick={() => onStartMission?.(mission)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mula Misi</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = user?.nickname || user?.full_name?.trim().split(/\s+/)[0];
  return (
    <section aria-labelledby="student-mission-title" className="relative isolate overflow-hidden rounded-3xl border border-[#204C3C] bg-[#102E24] text-white">
      {!imgFailed && (
        <img src={bannerQuestArt} alt="" onError={() => setImgFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-40" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0C241C] via-[#0C241C]/95 to-[#0C241C]/65" />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 p-5 sm:gap-x-8 sm:p-8 lg:px-10">
        <div className="min-w-0">
          <p className="mb-1 text-sm font-semibold text-[#FFE08A]">Suku Penyu</p>
          <h1 id="student-mission-title" className="break-words font-heading text-2xl font-extrabold leading-tight sm:text-4xl">
            {displayName ? `Hai, ${displayName}!` : "Hai, penjelajah!"}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-snug text-[#E3EFE8] sm:text-lg">
            Jom pilih misi di peta belajar.
          </p>
        </div>
        <img src={sukuPortrait} alt="Suku Penyu, pemandu misi"
          className="size-20 rounded-2xl border-2 border-[#FFE08A]/80 bg-[#1E4A3A] object-cover shadow-lg sm:row-span-2 sm:size-32 lg:size-36" />
        <button
          type="button"
          onClick={onStart}
          className="col-span-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 text-base font-extrabold text-[#10261F] hover:bg-[#FCD34D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:col-span-1 sm:w-fit"
        >
          <Play aria-hidden="true" className="size-4 fill-current" />
          Mula Misi
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </section>
  );
}
