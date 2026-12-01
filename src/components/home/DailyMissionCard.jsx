import React from "react";
import { motion } from "framer-motion";
import { Target, CheckCircle2, Gift, Star, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * DailyMissionCard Component
 * Renders the daily mission checklist, reward previews, and action button.
 */
export function DailyMissionCard({ dailyMission, onStartMission }) {
  const mission = dailyMission || {
    id: "daily_complete_mission",
    title: "Lengkapkan 1 Misi Kembara Hari Ini",
    description: "Selesaikan sekurang-kurangnya 1 misi kembara bersama Otan!",
    rewardXp: 100,
    rewardCoins: 25,
    progressPercent: 0,
    isCompleted: false,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.1 }}
      className="p-5 sm:p-6 rounded-2xl border border-[#DEE3D8] bg-white text-[#10261F] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#E6EBE1]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30] flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-[#10261F]">
              Misi Harian Otan
            </h3>
            <span className="text-[11px] text-[#586D65] block">
              Dapatkan ganjaran Syiling Emas hari ini
            </span>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 border ${
            mission.isCompleted
              ? "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
              : "bg-amber-50 text-[#B45309] border-amber-200"
          }`}
        >
          {mission.isCompleted ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
            </>
          ) : (
            <>
              <Gift className="w-3.5 h-3.5" /> Aktif
            </>
          )}
        </span>
      </div>

      {/* Mission Content */}
      <div className="space-y-1.5">
        <h4 className="font-heading font-bold text-base text-[#10261F]">
          {mission.title}
        </h4>
        <p className="text-xs text-[#586D65] leading-relaxed">
          {mission.description}
        </p>
      </div>

      {/* Reward Metadata */}
      <div className="flex items-center gap-3 pt-1 text-xs font-semibold tabular-metric">
        <span className="inline-flex items-center gap-1 text-[#133E30] bg-[#EDF4F0] border border-[#D4E2DA] px-3 py-1.5 rounded-xl">
          <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#D97706]" />
          <span>+{mission.rewardXp} XP</span>
        </span>

        <span className="inline-flex items-center gap-1 text-[#B45309] bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
          <span>🪙 +{mission.rewardCoins} Syiling</span>
        </span>
      </div>

      {/* Action Button */}
      <div className="pt-1">
        <Button
          onClick={onStartMission}
          disabled={mission.isCompleted}
          variant={mission.isCompleted ? "outline" : "default"}
          className={`w-full h-11 rounded-xl font-semibold gap-2 text-xs whitespace-nowrap ${
            mission.isCompleted
              ? "border-[#DEE3D8] text-[#586D65] bg-[#F7F8F4]"
              : "bg-[#133E30] hover:bg-[#1A5240] text-white"
          }`}
        >
          {mission.isCompleted ? (
            "Ganjaran Telah Dituntut"
          ) : (
            <>
              <span>Mula Misi Harian</span>
              <ArrowUpRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}

export default React.memo(DailyMissionCard);
