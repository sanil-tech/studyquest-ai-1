import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, TrendingUp, Zap, Clock, ShieldAlert } from "lucide-react";

/**
 * AdventureJournalCard Component
 * 
 * Displays Otan's learning journey summary, recent chronological milestones,
 * learning velocity, and key insights.
 * 
 * @param {Object} props
 * @param {Object} props.journeyData - Journey Intelligence object from buildLearningJourney
 * @param {Function} props.onOpenJournal - Handler to view detailed journal analysis
 */
export function AdventureJournalCard({ journeyData, onOpenJournal }) {
  const otanSummary = journeyData?.otan_summary || "Otan gembira melihat kesungguhan kamu meneroka kembara ilmu hari ini!";
  const momentum = journeyData?.learning_momentum || "STABLE";
  const retention = journeyData?.retention_score ?? 75;
  const speed = journeyData?.learning_speed || "NORMAL";
  const timeline = journeyData?.timeline || [];
  const insights = journeyData?.insights || { strengths: [], improvements: [], celebrations: [] };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="p-5 sm:p-6 rounded-2xl border border-[#DEE3D8] bg-white text-[#10261F] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#DEE3D8]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#EDF4F0] text-[#133E30]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-sm text-[#10261F]">
              Jurnal Kembara Otan
            </h3>
            <span className="text-xs text-[#586D65] block">
              Nota pintar analisis kemajuan murid
            </span>
          </div>
        </div>

        <button
          onClick={onOpenJournal}
          className="text-xs font-semibold text-[#133E30] hover:underline flex items-center gap-1 whitespace-nowrap"
        >
          Analisis Penuh
        </button>
      </div>

      {/* Otan Summary Box */}
      <div className="p-4 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] text-[#10261F] space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="text-lg">🦧</span>
          <span className="font-bold text-xs text-[#133E30]">
            Catatan Otan
          </span>
        </div>
        <p className="text-xs text-[#3C544B] font-medium leading-relaxed">
          "{otanSummary}"
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
        <div className="p-2.5 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] space-y-0.5">
          <span className="text-[11px] text-[#586D65] font-medium flex items-center justify-center gap-1">
            <TrendingUp className="w-3 h-3 text-[#133E30]" /> Momentum
          </span>
          <span className="font-bold text-[#133E30]">{momentum}</span>
        </div>

        <div className="p-2.5 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] space-y-0.5">
          <span className="text-[11px] text-[#586D65] font-medium flex items-center justify-center gap-1">
            <Zap className="w-3 h-3 text-[#D97706]" /> Ingatan
          </span>
          <span className="font-bold text-[#B45309] tabular-metric">{retention}%</span>
        </div>

        <div className="p-2.5 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] space-y-0.5">
          <span className="text-[11px] text-[#586D65] font-medium flex items-center justify-center gap-1">
            <Clock className="w-3 h-3 text-[#133E30]" /> Kelajuan
          </span>
          <span className="font-bold text-[#10261F]">{speed}</span>
        </div>
      </div>

      {/* Timeline Preview */}
      {timeline.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[#DEE3D8]">
          <span className="text-xs font-semibold text-[#586D65] block">
            Garisan Masa Kembara Terkini ({timeline.length} Aktiviti)
          </span>
          <div className="space-y-1.5">
            {timeline.slice(-2).map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] text-xs flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                  <span className="font-semibold text-[#10261F]">{item.topic}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold tabular-metric">
                  <span className="text-[#133E30]">{item.accuracy}% Tepat</span>
                  <span aria-hidden="true" className="text-[#586D65]">·</span>
                  <span className="text-[#586D65]">{item.mastery}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risk Flags or Celebrations */}
      {insights.risk_flags && insights.risk_flags.length > 0 ? (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-[#92400E] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Fokus Cadangan Otan:</span>
            <span className="text-xs">{insights.risk_flags[0]}</span>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}

export default React.memo(AdventureJournalCard);
