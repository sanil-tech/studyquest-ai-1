// src/components/teacher/ClassMasteryOverview.jsx
// Displays classroom mastery score progress bar and DSKP Tahap Penguasaan (TP1-TP6) distribution breakdown

import React from "react";
import { BarChart3, Users } from "lucide-react";

export default function ClassMasteryOverview({ classSummary, tpDistribution }) {
  if (!classSummary) return null;

  const { class_name, subject, year_level, total_students, class_mastery_average } = classSummary;
  const tp = tpDistribution || { TP1: 0, TP2: 1, TP3: 3, TP4: 5, TP5: 4, TP6: 2 };

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-5 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DEE3D8] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#586D65]">
            <span className="font-semibold text-[#133E30]">{subject} · {year_level}</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 tabular-metric">
              <Users className="w-3.5 h-3.5" /> {total_students} Murid Berdaftar
            </span>
          </div>
          <h2 className="font-heading text-xl font-bold text-[#10261F] mt-1">Kelas {class_name}</h2>
        </div>

        <div className="px-4 py-2.5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-left sm:text-right">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#586D65] block">Purata Penguasaan Kelas</span>
          <span className="text-xl font-extrabold text-[#133E30] tabular-metric">{class_mastery_average}%</span>
        </div>
      </div>

      {/* Class Mastery Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#3C544B]">Penguasaan Kumulatif Kelas</span>
          <span className="text-[#133E30] tabular-metric">{class_mastery_average}%</span>
        </div>
        <div className="w-full h-2.5 bg-[#E5EBE3] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#133E30] rounded-full transition-all duration-700"
            style={{ width: `${class_mastery_average}%` }}
          />
        </div>
      </div>

      {/* DSKP Tahap Penguasaan (TP1 - TP6) Distribution Grid */}
      <div className="space-y-2.5 pt-1">
        <h4 className="text-xs font-bold text-[#3C544B] uppercase tracking-wider flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4 text-[#133E30]" /> Taburan Tahap Penguasaan (TP1 - TP6)
        </h4>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center">
          {["TP1", "TP2", "TP3", "TP4", "TP5", "TP6"].map((level, idx) => {
            const count = tp[level] || 0;
            const isHigh = idx >= 3;
            return (
              <div
                key={level}
                className={`p-3 rounded-xl border space-y-0.5 ${
                  isHigh
                    ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]"
                    : "bg-amber-50 border-amber-200 text-[#B45309]"
                }`}
              >
                <span className="text-[11px] font-bold uppercase block opacity-85">{level}</span>
                <span className="text-lg font-extrabold tabular-metric">{count}</span>
                <span className="text-[10px] font-medium block opacity-80">Murid</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
