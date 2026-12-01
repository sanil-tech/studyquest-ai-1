// src/components/parent/MasteryProgressCard.jsx
// Displays subject mastery items, TP levels, progress bars, and trend indicators for parent dashboard

import React from "react";
import { TrendingUp, TrendingDown, Minus, BookOpen } from "lucide-react";

export default function MasteryProgressCard({ masteryOverview = [] }) {
  if (!masteryOverview.length) {
    return (
      <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl text-center text-[#586D65] font-medium text-xs shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        Belum ada data penguasaan penilaian anak direkodkan.
      </div>
    );
  }

  return (
    <div className="space-y-3 text-left">
      <h3 className="font-heading text-sm font-bold text-[#10261F] px-1 flex items-center gap-2">
        <BookOpen className="w-4 h-4 text-[#133E30]" /> Ringkasan Penguasaan Subjek &amp; TP
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {masteryOverview.map((item, idx) => {
          const score = Math.min(100, Math.max(0, item.mastery_score || 0));
          const isImproving = item.trend === "improving" || score >= 75;
          const isDeclining = item.trend === "declining" || score < 50;

          return (
            <div
              key={idx}
              className="p-4 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 hover:border-[#8BB5A2] transition-colors shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-heading text-sm font-bold text-[#10261F] truncate">{item.subject}</h4>
                  <p className="text-xs font-medium text-[#586D65] truncate">{item.skill}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
                  <span className="text-[#10261F] tabular-metric">TP{item.tp_level}</span>
                  <span aria-hidden="true" className="text-[#586D65]">·</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      isImproving
                        ? "text-[#133E30]"
                        : isDeclining
                        ? "text-rose-700"
                        : "text-amber-800"
                    }`}
                  >
                    {isImproving ? (
                      <><TrendingUp className="w-3.5 h-3.5" /> Meningkat</>
                    ) : isDeclining ? (
                      <><TrendingDown className="w-3.5 h-3.5" /> Perlu Sokongan</>
                    ) : (
                      <><Minus className="w-3.5 h-3.5" /> Stabil</>
                    )}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#586D65]">Tahap Penguasaan</span>
                  <span className="text-[#10261F] tabular-metric">{score}%</span>
                </div>
                <div className="w-full h-2 bg-[#EAEFE7] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isDeclining ? "bg-amber-600" : "bg-[#133E30]"
                    }`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
