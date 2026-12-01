import React from "react";
import { motion } from "framer-motion";
import { Trophy, Sparkles, ChevronRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * AchievementCard Component
 * 
 * Showcases recent unlocked badges, stamps, and collectible items.
 * 
 * @param {Object} props
 * @param {Array} props.badges - Array of unlocked badges/stamps
 * @param {Array} props.collections - Array of unlocked collectible cards
 * @param {Function} props.onViewAll - Handler to view all achievements
 */
export function AchievementCard({ badges = [], collections = [], onViewAll }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25 }}
      className="p-5 sm:p-6 rounded-2xl border border-[#DEE3D8] bg-white text-[#10261F] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#DEE3D8]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#EDF4F0] text-[#133E30]">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-[#10261F]">
              Cap Stempel & Koleksi
            </h3>
            <span className="text-xs text-[#586D65] block">
              Pencapaian terkini pengembara
            </span>
          </div>
        </div>

        <span className="text-xs font-semibold text-[#133E30] tabular-metric flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#D97706]" /> {badges.length} Cap Terbuka
        </span>
      </div>

      {/* Badges Preview Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {badges.slice(0, 3).map((badge, idx) => (
          <div
            key={badge.id || idx}
            className="p-3 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] space-y-1 text-center relative overflow-hidden"
          >
            <div className="text-2xl my-1">{badge.icon || "🏆"}</div>
            <h4 className="font-bold text-xs text-[#10261F] truncate">{badge.name}</h4>
            <p className="text-[11px] text-[#586D65] line-clamp-1">{badge.description}</p>
          </div>
        ))}

        {/* Collectible preview item */}
        {collections.slice(0, 1).map((col, idx) => (
          <div
            key={col.id || idx}
            className={`p-3 rounded-xl border text-center space-y-1 relative overflow-hidden ${
              col.isUnlocked
                ? "bg-amber-50 border-amber-200 text-[#92400E]"
                : "bg-[#F7F8F4] border-[#DEE3D8] opacity-60"
            }`}
          >
            <div className="text-2xl my-1">
              {col.isUnlocked ? col.icon || "🦧" : <Lock className="w-6 h-6 mx-auto text-[#637870]" />}
            </div>
            <h4 className="font-bold text-xs truncate">{col.name}</h4>
            <span className="text-[10px] font-semibold text-[#B45309] block">
              {col.rarity || "RARE"}
            </span>
          </div>
        ))}
      </div>

      {/* CTA Button */}
      <div className="pt-1">
        <Button
          onClick={onViewAll}
          variant="ghost"
          className="w-full h-10 rounded-xl font-semibold text-xs text-[#133E30] hover:bg-[#EDF4F0] justify-between"
        >
          <span>Lihat Semua Pencapaian & Trofi</span>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}

export default React.memo(AchievementCard);
