import React from "react";
import { Coins, Zap, Flame, Trophy } from "lucide-react";
import { motion } from "framer-motion";

export default function StatsBar({ wallet, progress }) {
  const xpForNext = progress?.level ? progress.level * 200 : 200;
  const xpProgress = progress?.total_xp ? ((progress.total_xp % xpForNext) / xpForNext) * 100 : 0;

  return (
    <div className="grid grid-cols-4 gap-2.5 font-body">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
        className="bg-amber-50 rounded-2xl p-3 text-center border border-amber-200"
      >
        <Coins className="w-5 h-5 text-amber-700 mx-auto mb-1" />
        <p className="text-lg font-bold text-amber-900 tabular-metric">{wallet?.balance || 0}</p>
        <p className="text-[11px] text-amber-800 font-semibold">Coins</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-[#EDF4F0] rounded-2xl p-3 text-center border border-[#D4E2DA]"
      >
        <Zap className="w-5 h-5 text-[#133E30] mx-auto mb-1" />
        <p className="text-lg font-bold text-[#10261F] tabular-metric">{progress?.total_xp || 0}</p>
        <p className="text-[11px] text-[#3C544B] font-semibold">XP</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-3 text-center border border-[#DEE3D8]"
      >
        <Flame className="w-5 h-5 text-amber-600 mx-auto mb-1" />
        <p className="text-lg font-bold text-[#10261F] tabular-metric">{progress?.streak_days || 0}</p>
        <p className="text-[11px] text-[#586D65] font-semibold">Streak</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-[#EDF4F0] rounded-2xl p-3 text-center border border-[#D4E2DA]"
      >
        <Trophy className="w-5 h-5 text-[#133E30] mx-auto mb-1" />
        <p className="text-lg font-bold text-[#133E30] tabular-metric">Lv {progress?.level || 1}</p>
        <p className="text-[11px] text-[#3C544B] font-semibold">Level</p>
      </motion.div>
    </div>
  );
}