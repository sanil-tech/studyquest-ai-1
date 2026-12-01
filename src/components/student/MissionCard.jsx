import React, { useState } from "react";
import { Play, Clock, ArrowRight, Compass, CheckCircle2 } from "lucide-react";
import bannerQuestArt from "@/assets/images/banner_student_quest_1796042292451.jpg";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";
import { getCreatureById } from "@/lib/avatarSystem";

export default function MissionCard({
  mission,
  onStartMission,
  user,
  level = 1,
  xp = 0,
  todayMinutes = 0,
  creatureId = "mat",
  equippedItems = {},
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

  // Mode B: StudentDashboard Expedition Hero Banner
  const displayName = user?.nickname || (user?.full_name ? user.full_name.split(" ")[0] : "Penjelajah");
  const nextLevelXp = Math.max(200, level * 200);
  const xpProgress = Math.min(100, Math.round((xp / nextLevelXp) * 100));
  const dailyGoalMinutes = 20;
  const dailyProgress = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));
  const creature = getCreatureById(creatureId);

  return (
    <section className="relative rounded-2xl overflow-hidden border border-[#204C3C] bg-[#102E24] text-white">
      {!imgFailed ? (
        <img
          src={bannerQuestArt}
          alt="Ilustrasi akademi hutan hujan StudyQuest"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#133E30] via-[#0F2C22] to-[#0A1F18]" />
      )}

      {/* Left-to-right scrim preserving artwork clarity on the right */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C241C]/95 via-[#0C241C]/82 to-[#0C241C]/20" />

      <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FBBF24]">
            <Compass className="w-3.5 h-3.5" />
            <span className="uppercase tracking-[0.14em]">Ekspedisi Harian</span>
            <span className="text-white/40">·</span>
            <span className="text-[#D6E6DE] font-medium tabular-metric">
              Tahap {level} · {xp} / {nextLevelXp} XP
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] text-white">
            Selamat kembali, {displayName}.
          </h1>

          <p className="text-sm sm:text-base text-[#D8E7DF] leading-relaxed max-w-lg">
            {todayMinutes >= dailyGoalMinutes
              ? "Sasaran 20 minit hari ini sudah tercapai. Teruskan meneroka bab baharu untuk kumpul lebih banyak XP."
              : `Lengkapkan satu pelajaran hari ini untuk memajukan peta penguasaan KSSR anda (${todayMinutes}/${dailyGoalMinutes} minit).`}
          </p>

          {/* Compact XP & Daily Study Meter */}
          <div className="pt-1 max-w-sm space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#C4D9CE] font-medium tabular-metric">
              <span>Kemajuan Tahap {level}</span>
              <span>{xpProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F59E0B] transition-all duration-500"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-[#B7CEC2] tabular-metric">
              Fokus hari ini: {todayMinutes} minit ({dailyProgress}% daripada sasaran {dailyGoalMinutes} minit)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3 bg-[#0C241C]/80 border border-white/15 rounded-2xl px-3.5 py-2.5 backdrop-blur-sm">
            <AvatarDisplay
              xp={xp}
              creatureId={creatureId}
              equippedItems={equippedItems}
              size="sm"
              variant="plain"
            />
            <div className="text-left min-w-0">
              <p className="text-xs font-heading font-bold text-white truncate">
                {creature.name}
              </p>
              <p className="text-[11px] text-[#C5D8CE] truncate">
                {creature.rpgClass}
              </p>
            </div>
          </div>

          <button
            onClick={onStart}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] font-bold text-sm transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span>Teruskan Belajar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}