import React from "react";
import { motion } from "framer-motion";
import { Lock, Star, Compass, Play, Flame, Sparkles, Trophy } from "lucide-react";
import { replaceStudentVariables } from "@/lib/personalize";

/**
 * AdventureMap Component
 * 
 * Interactive quest path and visual learning world map for StudyQuest.
 * 
 * @param {Object} props
 * @param {Object} props.adventure - Adventure object (world, adventure title, missions)
 * @param {Object} props.progress - Progress stats (percent, completedCount, totalCount)
 * @param {Function} props.onSelectMission - Callback when student selects a mission node
 * @param {string} props.activeMissionId - Currently selected or active mission ID
 * @param {string} props.studentName - Personalized student name
 */
export function AdventureMap({
  adventure,
  progress = {},
  onSelectMission,
  activeMissionId,
  studentName = "Pengembara"
}) {
  if (!adventure || !Array.isArray(adventure.missions)) {
    return null;
  }

  const missions = adventure.missions;
  const worldName = replaceStudentVariables(adventure.world?.name || adventure.worldName || "Dunia Matematik", studentName);
  const adventureTitle = replaceStudentVariables(adventure.adventure?.title || adventure.adventureTitle || "Misi Adventure", studentName);
  const percent = progress.percent || 0;

  // Find active mission (selected or first unlocked & incomplete mission)
  const activeMission = missions.find(m => m.id === activeMissionId) ||
    missions.find(m => (m.unlocked || m.status === "active") && !m.completed && m.status !== "completed") ||
    missions.find(m => m.unlocked || m.status === "active") ||
    missions[0];

  const hasNewlyUnlocked = missions.some(m => (m.unlocked || m.status === "active") && !m.completed && m.stage !== "DISCOVER");

  const getNodeIcon = (stage, customIcon) => {
    if (customIcon) return customIcon;
    switch (stage) {
      case "DISCOVER": return "🌱";
      case "INTERACT": return "🏠";
      case "PRACTICE": return "🐊";
      case "CHALLENGE": return "🏰";
      default: return "🌟";
    }
  };

  return (
    <div className="w-full space-y-6 text-[#10261F] max-w-2xl mx-auto">
      {/* 1. WORLD DISPLAY HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-5 sm:p-6 shadow-sm text-white"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FBBF24]">
              <Compass className="w-4 h-4 text-[#FBBF24]" />
              <span>{worldName}</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {adventureTitle}
            </h1>
          </div>

          {/* XP & Progress Meter */}
          <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/15 shrink-0">
            <div className="text-center px-1">
              <span className="text-[11px] font-medium text-[#D6E5DD] block">
                Kemajuan Kembara
              </span>
              <span className="text-lg font-bold text-[#FBBF24] tabular-metric">
                {percent}%
              </span>
            </div>
            <div className="w-24 bg-[#0D2C22] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-[#F59E0B] h-full transition-all duration-500 rounded-full"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 4. UNLOCK EXPERIENCE CELEBRATION CALLOUT */}
      {hasNewlyUnlocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shrink-0">
            🦧
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-semibold text-[#B45309] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Misi Baru Dibuka
            </span>
            <p className="text-xs sm:text-sm font-semibold text-[#10261F] truncate">
              Otan: &ldquo;Pengembara! Cabaran baru menanti kamu!&rdquo;
            </p>
          </div>
        </motion.div>
      )}

      {/* 3. CURRENT MISSION HIGHLIGHT CARD */}
      {activeMission && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#DEE3D8] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309]">
              <Flame className="w-4 h-4 text-[#D97706]" />
              Misi Aktif
            </span>
            <span className="font-medium text-[#586D65]">
              {activeMission.stage}
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#10261F] flex items-center gap-2">
              <span>{getNodeIcon(activeMission.stage, activeMission.icon)}</span>
              <span>{replaceStudentVariables(activeMission.title, studentName)}</span>
            </h2>
            <p className="text-sm text-[#3C544B] leading-relaxed">
              {replaceStudentVariables(activeMission.description, studentName)}
            </p>
          </div>

          {/* Reward Preview */}
          <div className="flex items-center gap-3 text-xs text-[#586D65] pt-1">
            <span className="font-medium">Ganjaran:</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#B45309] tabular-metric">
              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              +{activeMission.reward?.xp || activeMission.xpReward || 50} XP
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#133E30] tabular-metric">
              +{activeMission.reward?.coins || activeMission.coinsReward || 15} Syiling
            </span>
          </div>

          {/* Start Mission Button */}
          <button
            onClick={() => onSelectMission && onSelectMission(activeMission)}
            className="w-full py-3.5 px-5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Mulakan Misi</span>
          </button>
        </motion.div>
      )}

      {/* 2. QUEST PATH JOURNEY NODES */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-6">
        <div className="text-center space-y-1">
          <h3 className="font-heading text-base sm:text-lg font-bold text-[#10261F] flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-[#D97706]" />
            <span>Peta Laluan Kembara</span>
          </h3>
          <p className="text-xs text-[#586D65]">
            Selesaikan misi mengikut urutan untuk membuka cabaran Boss.
          </p>
        </div>

        {/* Connected Journey Path List */}
        <div className="relative flex flex-col items-center py-2 space-y-2">
          {missions.map((mission, index) => {
            const isCompleted = mission.completed || mission.status === "completed";
            const isUnlocked = mission.unlocked || mission.status === "active";
            const isActive = activeMission?.id === mission.id;
            const isLast = index === missions.length - 1;

            return (
              <React.Fragment key={mission.id}>
                {/* Mission Node Component */}
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked && onSelectMission) {
                      onSelectMission(mission);
                    }
                  }}
                  className={`w-full max-w-md p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-4 ${
                    isActive
                      ? "bg-[#EDF4F0] border-[#133E30] ring-1 ring-[#133E30]"
                      : isCompleted
                      ? "bg-[#F7F8F4] border-[#D4E2DA] hover:bg-[#EDF4F0]"
                      : isUnlocked
                      ? "bg-white border-[#DEE3D8] hover:border-[#133E30]/40 hover:bg-[#F7F8F4]"
                      : "bg-[#F7F8F4] border-[#DEE3D8] opacity-60 cursor-not-allowed"
                  }`}
                >
                  {/* Node Avatar & Title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl font-bold shrink-0 border ${
                        isCompleted
                          ? "bg-[#133E30] text-white border-[#133E30]"
                          : isActive
                          ? "bg-amber-50 text-[#B45309] border-amber-300"
                          : isUnlocked
                          ? "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
                          : "bg-white text-[#637870] border-[#DEE3D8]"
                      }`}
                    >
                      {getNodeIcon(mission.stage, mission.icon)}
                    </div>

                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[11px] font-semibold text-[#586D65] block">
                        {mission.stage === "CHALLENGE" ? "Cabaran Boss" : `Misi ${index + 1}`}
                      </span>
                      <h4 className="text-sm font-bold text-[#10261F] truncate">
                        {replaceStudentVariables(mission.title, studentName)}
                      </h4>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="shrink-0 flex items-center">
                    {isCompleted ? (
                      <span className="text-xs font-semibold text-[#133E30]">
                        Selesai
                      </span>
                    ) : isActive ? (
                      <span className="text-xs font-semibold text-[#B45309]">
                        Aktif
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-xs font-semibold text-[#133E30]">
                        Mula
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded-lg bg-white border border-[#DEE3D8] text-[#637870] flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </button>

                {/* Vertical Path Connection Line */}
                {!isLast && (
                  <div className="w-px h-5 bg-[#DEE3D8]" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
