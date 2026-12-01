import React from "react";
import { Flame, Lock } from "lucide-react";
import { motion } from "framer-motion";

const MILESTONES = [
  { days: 3, label: "3 Days", emoji: "🔥" },
  { days: 7, label: "1 Week", emoji: "⚡" },
  { days: 30, label: "1 Month", emoji: "🏆" },
];

export default function StreakBadges({ streakDays }) {
  const streak = streakDays || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
    >
      <h2 className="font-heading font-semibold text-[#10261F] mb-3 flex items-center gap-2">
        <Flame className="w-4 h-4 text-amber-600" />
        Streak Milestones
      </h2>
      <div className="grid grid-cols-3 gap-3">
        {MILESTONES.map((m, i) => {
          const unlocked = streak >= m.days;
          return (
            <motion.div
              key={m.days}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className={`relative rounded-2xl p-4 text-center border transition-colors ${
                unlocked
                  ? "bg-[#133E30] border-[#1E5845] text-white shadow-sm"
                  : "bg-white border-[#DEE3D8]"
              }`}
            >
              <div className="text-3xl mb-1">
                {unlocked ? (
                  <span>{m.emoji}</span>
                ) : (
                  <Lock className="w-6 h-6 text-[#637870] mx-auto" />
                )}
              </div>
              <p className={`text-xs font-bold ${unlocked ? "text-white" : "text-[#586D65]"}`}>
                {m.label}
              </p>
              {unlocked && (
                <p className="text-[11px] text-amber-300 font-semibold mt-0.5">
                  Unlocked!
                </p>
              )}
              {!unlocked && streak > 0 && (
                <p className="text-[11px] text-[#637870] mt-0.5 tabular-metric">
                  {m.days - streak}d to go
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}