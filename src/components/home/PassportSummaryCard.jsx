import React from "react";
import { motion } from "framer-motion";
import { Award, Coins, Flame, Star, ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * PassportSummaryCard Component
 * 
 * Displays student level, XP progress bar, coins, streak, rank title,
 * and official Passport Number summary.
 * 
 * @param {Object} props
 * @param {Object} props.passportData - Data returned by buildAdventurePassport
 * @param {Function} props.onOpenPassport - Action handler when user clicks to open passport
 */
export function PassportSummaryCard({ passportData, onOpenPassport }) {
  const passport = passportData?.passport || {};
  const progress = passportData?.passportProgress || {
    currentLevelXp: 0,
    nextLevelXp: 200,
    progressPercent: 0,
    xpToNextLevel: 200
  };

  const level = passportData?.level || 1;
  const xp = passportData?.xp || 0;
  const coins = passportData?.coins || 0;
  const streak = passportData?.streak || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="p-5 sm:p-6 rounded-2xl border border-[#DEE3D8] bg-white text-[#10261F] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4 relative overflow-hidden"
    >
      {/* Top Passport Badge Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#DEE3D8]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#EDF4F0] text-[#133E30]">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-[#10261F]">
              Pasport Kembara StudyQuest
            </h3>
            <span className="text-xs text-[#586D65] block font-mono tabular-metric">
              {passport.passportNumber || "SQP-2026-LV1"}
            </span>
          </div>
        </div>

        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5" /> Rasmi KSSR
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-3 gap-2.5 py-1 text-center">
        <div className="p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-0.5">
          <span className="text-xs font-medium text-[#586D65] block">Tahap</span>
          <span className="text-lg font-bold text-[#133E30] flex items-center justify-center gap-1 tabular-metric">
            <Award className="w-4 h-4 text-[#133E30]" /> LV.{level}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-0.5">
          <span className="text-xs font-medium text-[#586D65] block">Syiling</span>
          <span className="text-lg font-bold text-[#B45309] flex items-center justify-center gap-1 tabular-metric">
            <Coins className="w-4 h-4 text-[#D97706]" /> {coins}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-0.5">
          <span className="text-xs font-medium text-[#586D65] block">Perturut</span>
          <span className="text-lg font-bold text-[#10261F] flex items-center justify-center gap-1 tabular-metric">
            <Flame className="w-4 h-4 text-[#D97706]" /> {streak} Hari
          </span>
        </div>
      </div>

      {/* XP Level Progress Bar */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-[#3C544B] flex items-center gap-1 tabular-metric">
            <Star className="w-3.5 h-3.5 text-[#D97706]" /> Total XP: {xp}
          </span>
          <span className="text-[#133E30] tabular-metric">
            {progress.currentLevelXp} / 200 XP
          </span>
        </div>

        <div className="h-2.5 w-full bg-[#EFF4F0] rounded-full overflow-hidden border border-[#DEE3D8]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress.progressPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full bg-[#133E30] rounded-full"
          />
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-1">
        <Button
          onClick={onOpenPassport}
          variant="outline"
          className="w-full h-11 rounded-xl font-semibold border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] justify-between gap-2 text-xs whitespace-nowrap"
        >
          <span>Lihat Pasport Penuh & Set Cap Stempel</span>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}

export default React.memo(PassportSummaryCard);
