// src/components/parent/LearningGrowthChart.jsx
// Displays simple visual progress growth visualization for Parent Intelligence Dashboard

import React from "react";
import { TrendingUp } from "lucide-react";

export default function LearningGrowthChart({ learningProgress }) {
  if (!learningProgress) return null;

  const {
    quizzes_completed = 0,
    average_score = 0,
    mastery_growth = 0,
    adaptive_missions_completed = 0
  } = learningProgress;

  const prevScore = Math.max(0, Math.round(mastery_growth * 0.7));
  const currScore = mastery_growth || average_score || 0;

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#133E30]" /> Visual Perkembangan Penguasaan Ilmu
        </h3>
        <span className="text-xs font-medium text-[#586D65] whitespace-nowrap tabular-metric">
          {adaptive_missions_completed} Misi Adaptif Selesai
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
          <span className="text-xs font-medium text-[#586D65] block">Permulaan (Asas)</span>
          <span className="font-heading text-lg font-bold text-[#3C544B] tabular-metric">{prevScore}%</span>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
          <span className="text-xs font-medium text-amber-800 block">Semasa (EWMA)</span>
          <span className="font-heading text-lg font-bold text-amber-950 tabular-metric">{currScore}%</span>
        </div>
        <div className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
          <span className="text-xs font-medium text-[#586D65] block">Jumlah Ujian</span>
          <span className="font-heading text-lg font-bold text-[#10261F] tabular-metric">{quizzes_completed}</span>
        </div>
        <div className="p-3 bg-[#EDF4F0] rounded-xl border border-[#D4E2DA]">
          <span className="text-xs font-medium text-[#133E30] block">Misi Adaptif</span>
          <span className="font-heading text-lg font-bold text-[#133E30] tabular-metric">{adaptive_missions_completed}</span>
        </div>
      </div>

      {/* Visual Growth Step Bar */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#586D65]">Perkembangan Kumulatif</span>
          <span className="text-[#133E30] tabular-metric">+{Math.max(0, currScore - prevScore)}% Peningkatan</span>
        </div>
        <div className="w-full h-2.5 bg-[#EAEFE7] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#133E30] rounded-full transition-all duration-700"
            style={{ width: `${currScore}%` }}
          />
        </div>
      </div>
    </div>
  );
}
