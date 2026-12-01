// src/components/teacher/AITeacherCoach.jsx
// Displays Suku AI Teacher Assistant persona card with DSKP pedagogical recommendations

import React from "react";
import { Sparkles, Lightbulb } from "lucide-react";

export default function AITeacherCoach({ aiTeacherGuidance }) {
  if (!aiTeacherGuidance) return null;

  const { pedagogical_recommendation, suggested_action } = aiTeacherGuidance;

  return (
    <div className="p-6 bg-[#133E30] text-white border border-[#1A5240] rounded-2xl shadow-[0_2px_8px_rgba(19,62,48,0.14)] text-left space-y-4">
      <div className="flex items-start sm:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FBBF24] shrink-0">
          <Sparkles className="w-6 h-6" />
        </div>

        <div className="space-y-1.5 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">
            Suku AI Teacher Assistant · Panduan Pedagogi DSKP
          </p>

          <h3 className="font-heading text-base sm:text-lg font-bold text-white">
            Panduan Pengajaran Pedagogi DSKP
          </h3>

          <div className="p-4 bg-white/10 border border-white/15 rounded-xl text-xs sm:text-sm font-medium text-[#ECF4F0] leading-relaxed space-y-2">
            <p>&ldquo;{pedagogical_recommendation}&rdquo;</p>
            {suggested_action && (
              <p className="text-xs text-[#FBBF24] font-semibold pt-2 border-t border-white/15 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>Cadangan Tindakan: {suggested_action}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
