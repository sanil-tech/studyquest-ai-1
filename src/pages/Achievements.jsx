import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Loader2, Check, Award } from "lucide-react";
import { useStudentData } from "@/hooks/useStudentData";
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_TIERS, evaluateAchievements, buildStatsFromData } from "@/lib/achievements";

function AchievementCard({ achievement, index }) {
  const { earned, progress, current, target, tier } = achievement;
  const tierStyle = ACHIEVEMENT_TIERS[tier] || ACHIEVEMENT_TIERS.bronze;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.025, 0.35), duration: 0.2 }}
      className={`relative rounded-2xl p-4 border transition-colors ${
        earned
          ? "bg-white border-[#C6DDD1] shadow-[0_1px_2px_rgba(16,38,31,0.05)]"
          : "bg-[#F7F8F4] border-[#DEE3D8]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${earned ? "text-[#133E30]" : "text-[#7A8F87]"}`}>
          {tierStyle.label}
        </span>
        {earned && (
          <div className="w-5 h-5 rounded-full bg-[#133E30] flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 text-[#FBBF24]" strokeWidth={3} />
          </div>
        )}
      </div>

      <div className={`w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center text-3xl border ${
        earned
          ? `bg-gradient-to-br ${tierStyle.bg} ${tierStyle.border}`
          : "bg-white border-[#DEE3D8] grayscale opacity-45"
      }`}>
        {earned ? achievement.icon : "🔒"}
      </div>

      <p className={`font-heading text-sm font-bold text-center leading-snug ${earned ? "text-[#10261F]" : "text-[#586D65]"}`}>
        {achievement.name}
      </p>
      <p className={`text-[11px] text-center mt-1 leading-relaxed ${earned ? "text-[#586D65]" : "text-[#7A8F87]"}`}>
        {achievement.description}
      </p>

      {!earned && (
        <div className="mt-3">
          <div className="h-1.5 bg-[#E5EBE3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#133E30] rounded-full transition-all"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-center text-[#586D65] font-semibold mt-1 tabular-metric">
            {current.toLocaleString()} / {target.toLocaleString()}
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default function Achievements() {
  const { data, loading } = useStudentData();
  const [filter, setFilter] = useState("all");

  const stats = useMemo(() => buildStatsFromData(data), [data]);
  const evaluated = useMemo(() => evaluateAchievements(stats), [stats]);

  const earnedCount = evaluated.filter((a) => a.earned).length;
  const filtered = filter === "all" ? evaluated : evaluated.filter((a) => a.category === filter);
  const progressPct = evaluated.length > 0 ? Math.round((earnedCount / evaluated.length) * 100) : 0;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat lencana...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 text-[#10261F]">
      {/* Header */}
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#133E30]">
          <Award className="w-3.5 h-3.5 text-[#D97706]" /> Lencana Pencapaian
        </p>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-[#10261F] tracking-tight">
          Koleksi Lencana Kamu
        </h1>
        <p className="text-sm text-[#586D65]">
          Kumpul lencana dengan melengkapkan misi, kuiz, dan tabiat belajar harian.
        </p>
      </div>

      {/* Botanical Summary Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-6 text-white shadow-[0_2px_8px_rgba(19,62,48,0.12)]"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#FBBF24] uppercase tracking-wider">
              Lencana Diperoleh
            </p>
            <p className="font-heading text-4xl font-bold mt-1 tabular-metric">
              {earnedCount}{" "}
              <span className="text-xl font-semibold text-[#C7DCD2]">/ {evaluated.length}</span>
            </p>
            <p className="text-xs text-[#D6E5DD] mt-1 tabular-metric">
              {progressPct}% koleksi lengkap
            </p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-4xl shrink-0">
            {earnedCount >= 60 ? "🗿" : earnedCount >= 40 ? "👑" : earnedCount >= 20 ? "🏆" : earnedCount >= 10 ? "🌟" : earnedCount >= 5 ? "⭐" : earnedCount >= 1 ? "🌱" : "🌰"}
          </div>
        </div>
        <div className="mt-4 h-2.5 bg-white/15 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="h-full bg-[#FBBF24] rounded-full"
          />
        </div>
      </motion.div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {ACHIEVEMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-xs whitespace-nowrap transition-colors shrink-0 border ${
              filter === cat.id
                ? "bg-[#133E30] border-[#133E30] text-white"
                : "bg-white text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
        {filtered.map((achievement, idx) => (
          <AchievementCard key={achievement.id} achievement={achievement} index={idx} />
        ))}
      </div>
    </div>
  );
}