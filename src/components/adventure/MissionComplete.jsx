import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Award, ArrowRight, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { replaceStudentVariables } from "@/lib/personalize";

/**
 * MissionComplete Component
 * 
 * Celebration screen after completing a StudyQuest mission.
 * Features Otan 🦧 mascot encouraging words and reward summary.
 * 
 * @param {Object} props
 * @param {Object} props.mission - Completed mission details
 * @param {Object} props.reward - Earned rewards ({ xp: number, coins: number })
 * @param {string} props.badge - Optional unlocked badge title or image
 * @param {Function} props.onContinue - Callback to return to quest map or proceed
 * @param {string} props.studentName - Name of the Pengembara
 */
export function MissionComplete({
  mission,
  reward = { xp: 50, coins: 15 },
  badge,
  onContinue,
  studentName = "Pengembara"
}) {
  useEffect(() => {
    // Trigger lightweight confetti explosion on mount
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // Ignore fallback if canvas unsupported
    }
  }, []);

  const missionTitle = replaceStudentVariables(mission?.title || "Misi Pembelajaran", studentName);
  const badgeTitle = badge || mission?.reward?.badge || (mission?.stage === "CHALLENGE" ? "Master Boss" : null);
  const xpGained = reward?.xp || mission?.reward?.xp || 50;
  const coinsGained = reward?.coins || mission?.reward?.coins || 15;

  return (
    <div className="fixed inset-0 z-50 bg-[#10261F]/55 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center space-y-5 shadow-xl text-[#10261F]"
      >
        {/* Top Trophy Icon */}
        <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl mx-auto flex items-center justify-center text-3xl">
          🏆
        </div>

        {/* Title Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[#133E30] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Misi Selesai</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#10261F]">
            {missionTitle}
          </h2>
        </div>

        {/* Otan Mascot Companion Card */}
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4 flex items-center gap-3 text-left">
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shrink-0">
            🦧
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#133E30] block">
              Otan Memuji Kamu
            </span>
            <p className="text-xs sm:text-sm text-[#3C544B] leading-snug">
              &ldquo;Hebat {studentName}! Otan bangga dengan usaha kamu menyelesaikan misi ini.&rdquo;
            </p>
          </div>
        </div>

        {/* Rewards Breakdown Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8] text-center">
            <span className="text-[11px] text-[#586D65] font-medium block">
              XP Terkumpul
            </span>
            <span className="text-base sm:text-lg font-bold text-[#B45309] flex items-center justify-center gap-1 mt-0.5 tabular-metric">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              +{xpGained} XP
            </span>
          </div>

          <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8] text-center">
            <span className="text-[11px] text-[#586D65] font-medium block">
              Syiling
            </span>
            <span className="text-base sm:text-lg font-bold text-[#133E30] mt-0.5 block tabular-metric">
              +{coinsGained}
            </span>
          </div>
        </div>

        {/* Optional Badge Reward */}
        {badgeTitle && (
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-3 rounded-xl flex items-center justify-center gap-2.5">
            <Award className="w-5 h-5 text-[#133E30] shrink-0" />
            <div className="text-left min-w-0">
              <span className="text-[11px] font-semibold text-[#133E30] block">
                Lencana Diterima
              </span>
              <span className="text-xs font-bold text-[#10261F] truncate block">
                {badgeTitle}
              </span>
            </div>
          </div>
        )}

        {/* Continue Action Button */}
        <button
          onClick={onContinue}
          className="w-full py-3.5 px-5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span>Teruskan Kembara</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
