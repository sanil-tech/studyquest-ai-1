// src/components/parent/LearningStreakCard.jsx
// Displays child learning streak activity (🔥), current/longest streak, and weekly checkmarks

import React from "react";
import { Flame, Check, Minus } from "lucide-react";

export default function LearningStreakCard({ currentStreak = 0, longestStreak = 14, weeklyActivity = [] }) {
  const days = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"];
  const activeDays = weeklyActivity.length > 0 ? weeklyActivity : [true, true, true, true, true, false, false];

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-600" /> Streak Pembelajaran Konsisten
        </h3>
        <span className="text-xs font-semibold text-[#133E30] whitespace-nowrap tabular-metric">
          {currentStreak} Hari Streak
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="p-3 bg-[#EDF4F0] rounded-xl border border-[#D4E2DA]">
          <span className="text-xs font-medium text-[#586D65] block">Streak Semasa</span>
          <span className="font-heading text-xl font-bold text-[#133E30] tabular-metric">{currentStreak} Hari</span>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
          <span className="text-xs font-medium text-amber-800 block">Rekod Tertinggi</span>
          <span className="font-heading text-xl font-bold text-amber-950 tabular-metric">{Math.max(currentStreak, longestStreak)} Hari</span>
        </div>
      </div>

      {/* Weekly Activity Checklist */}
      <div className="space-y-2 pt-1">
        <span className="text-xs font-semibold text-[#586D65] block">
          Aktiviti Mingguan
        </span>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {days.map((day, idx) => {
            const isActive = activeDays[idx] !== undefined ? activeDays[idx] : idx < 5;
            return (
              <div
                key={day}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 ${
                  isActive
                    ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]"
                    : "bg-[#F7F8F4] border-[#DEE3D8] text-[#637870]"
                }`}
              >
                <span className="text-[11px] font-semibold">{day.slice(0, 3)}</span>
                {isActive ? <Check className="w-4 h-4 text-[#133E30]" /> : <Minus className="w-4 h-4 text-[#637870]" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
