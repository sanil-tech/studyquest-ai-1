import StudentPortrait from "@/components/avatar/StudentPortrait";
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
  const teen = /^tingkatan\b/i.test(String(user?.education_level || user?.school_year || "").trim());
  return (
    <section aria-labelledby="student-mission-title"
      className="relative isolate overflow-hidden rounded-[1.65rem] border border-[#2D5649] bg-[#102D28] text-white shadow-sm">
      {!imgFailed && (
        <img src={bannerQuestArt} alt="" onError={() => setImgFailed(true)}
          className="absolute inset-0 -z-30 h-full w-full object-cover object-right opacity-35" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[linear-gradient(110deg,#0d2822_12%,rgba(13,40,34,.94)_45%,rgba(11,34,28,.55))]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFE19F]/70 to-transparent" />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 px-4 py-4 min-[380px]:px-5 sm:gap-x-8 sm:px-8 sm:py-7 lg:px-10">
        <div className="min-w-0 space-y-1.5">
          <p className="flex items-center gap-1.5 font-heading text-xs font-extrabold tracking-wide text-[#FFE29B] sm:text-sm">
            <Compass aria-hidden="true" className="size-4 shrink-0" /> Peta Pengembaraan
          </p>
          <div className="flex items-center gap-2.5">
            {user?.id && <StudentPortrait profile={user} className="size-9 rounded-xl border border-[#FFE19F]/75 text-lg sm:size-12 sm:text-2xl" />}
            <h1 id="student-mission-title" className="min-w-0 break-words font-heading text-[clamp(1.4rem,6vw,2.65rem)] font-extrabold leading-tight tracking-tight">
              {displayName ? `Hai, ${displayName}!` : "Hai, penjelajah!"}
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-snug text-[#E3EFE8] sm:text-base">
            {teen ? "Pilih satu misi. Suku Penyu akan membimbing." : "Jom pilih misi. Suku Penyu akan ajar."}
          </p>
        </div>
        <div className="relative isolate sm:row-span-2">
          <div aria-hidden="true" className="absolute -inset-1.5 -z-10 rounded-[2rem] border border-[#F3CD78]/30 sm:-inset-2" />
          <img src={sukuPortrait} alt="Suku Penyu, pemandu misi" width="144" height="144"
            className="size-[4.5rem] rounded-[1.35rem] border border-[#F3CD78] bg-[#1E4A3A] object-cover shadow-lg min-[380px]:size-[5.5rem] sm:size-32 lg:size-36" />
        </div>
        <button type="button" onClick={onStart}
          className="col-span-2 inline-flex min-h-12 w-full items-center gap-2.5 rounded-xl bg-[#FFCA49] px-4 py-2.5 text-base font-extrabold text-[#232215] shadow-[inset_0_1px_0_#FFE79D] hover:bg-[#FFDA73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:col-span-1 sm:min-w-[12rem] sm:w-fit">
          <Play aria-hidden="true" className="size-4 fill-current" />
          <span className="grow text-center sm:text-left">Mula Misi</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </section>
  );
}
