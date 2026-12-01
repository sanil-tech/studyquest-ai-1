import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Target, Compass, Play, CheckCircle2 } from "lucide-react";

/**
 * AdventureIntro Component
 * 
 * Opening experience when Pengembara enters a new StudyQuest Learning Adventure.
 * 
 * @param {Object} props
 * @param {Object} props.adventure - Structured adventure object
 * @param {Function} props.onStart - Callback to start adventure and view quest map
 * @param {string} props.studentName - Student display name
 */
export function AdventureIntro({
  adventure,
  onStart,
  studentName = "Pengembara"
}) {
  if (!adventure) return null;

  const worldName = adventure.world?.name || adventure.worldName || "Dunia Pembelajaran";
  const adventureTitle = adventure.adventure?.title || adventure.adventureTitle || "Kembara Utama";
  const description = adventure.adventure?.description || "Kembara interaktif bagi menguasai topik ini.";
  const mascot = adventure.world?.mascot || adventure.mascot || {
    name: "Otan",
    avatar: "🦧",
    role: "Rakan Pengembaraan Pengembara"
  };

  const totalXp = adventure.totalXpAvailable || missionsXpSum(adventure.missions) || 300;
  const totalCoins = adventure.totalCoinsAvailable || missionsCoinsSum(adventure.missions) || 50;
  const bossBadge = adventure.missions?.find(m => m.reward?.badge)?.reward?.badge || `${worldName} Master`;

  const missionsCount = adventure.missions?.length || 0;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 p-2 sm:p-4 text-[#10261F]">
      {/* Hero Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-6 text-white"
      >
        {/* World Kicker */}
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#FBBF24]">
          <Compass className="w-4 h-4 text-[#FBBF24]" />
          <span>{worldName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#D6E5DD]">{missionsCount} Misi</span>
        </div>

        {/* Adventure Title */}
        <div className="space-y-2">
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
            {adventureTitle}
          </h1>
          <p className="text-sm text-[#D6E5DD] max-w-lg mx-auto leading-relaxed">
            {description}
          </p>
        </div>

        {/* Otan Companion Greeting Speech Box */}
        <div className="bg-white/10 border border-white/15 rounded-xl p-4 sm:p-5 text-left flex items-start gap-4">
          <div className="shrink-0 flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-[#F59E0B] flex items-center justify-center text-3xl text-[#10261F]">
              {mascot.avatar || "🦧"}
            </div>
            <span className="mt-1.5 text-[11px] font-semibold text-[#FBBF24]">
              {mascot.name || "Otan"}
            </span>
          </div>

          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-1.5 text-[#FBBF24] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{mascot.role || "Rakan Pengembaraan"}</span>
            </div>
            <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
              &ldquo;Hai Pengembara {studentName}! Otan jumpa <strong className="text-[#FBBF24]">{missionsCount} misi baru</strong> untuk kamu! Mari kita terokai rahsia {adventureTitle} bersama-sama!&rdquo;
            </p>
          </div>
        </div>

        {/* Learning Objectives List */}
        <div className="bg-white border border-[#DEE3D8] rounded-xl p-4 text-left space-y-3 text-[#10261F]">
          <h3 className="text-xs font-bold text-[#133E30] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#133E30]" />
            <span>Matlamat Kembara Ini</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#3C544B]">
            {adventure.missions?.map((m, idx) => (
              <li key={m.id || idx} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#133E30] shrink-0" />
                <span>
                  <strong className="text-[#10261F]">{m.title}</strong>
                  <span className="text-[#637870]"> · {m.stage}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Reward Preview Stats */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#D6E5DD] block">
            Ganjaran Kembara Yang Menanti
          </span>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="bg-white/10 p-3 rounded-xl border border-white/15 text-center">
              <span className="text-[11px] text-[#D6E5DD] block">Jumlah XP</span>
              <span className="text-base sm:text-lg font-bold text-[#FBBF24] tabular-metric">+{totalXp} XP</span>
            </div>
            <div className="bg-white/10 p-3 rounded-xl border border-white/15 text-center">
              <span className="text-[11px] text-[#D6E5DD] block">Syiling</span>
              <span className="text-base sm:text-lg font-bold text-white tabular-metric">+{totalCoins}</span>
            </div>
            <div className="bg-white/10 p-3 rounded-xl border border-white/15 text-center truncate">
              <span className="text-[11px] text-[#D6E5DD] block">Lencana</span>
              <span className="text-xs sm:text-sm font-bold text-[#FBBF24] truncate block mt-0.5">{bossBadge}</span>
            </div>
          </div>
        </div>

        {/* Start Adventure Main Action Button */}
        <button
          onClick={onStart}
          className="w-full py-3.5 px-6 bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] font-bold text-sm sm:text-base rounded-xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
        >
          <Play className="w-5 h-5 fill-[#10261F]" />
          <span>Mulakan Pengembaraan</span>
        </button>
      </motion.div>
    </div>
  );
}

function missionsXpSum(missions = []) {
  return missions.reduce((sum, m) => sum + (m.reward?.xp || m.xpReward || 0), 0);
}

function missionsCoinsSum(missions = []) {
  return missions.reduce((sum, m) => sum + (m.reward?.coins || m.coinsReward || 0), 0);
}
