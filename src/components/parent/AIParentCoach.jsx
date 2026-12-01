// src/components/parent/AIParentCoach.jsx
// Displays Suku Mascot AI parent advice card for Parent Intelligence Dashboard

import React from "react";
import { Sparkles } from "lucide-react";

export default function AIParentCoach({ aiParentMessage }) {
  if (!aiParentMessage) return null;

  const { tone = "positive", message = "Suku sedia membantu memberi bimbingan pembelajaran anak anda." } = aiParentMessage;

  const toneColor =
    tone === "supportive"
      ? "text-rose-700"
      : tone === "encouraging"
      ? "text-amber-800"
      : "text-[#133E30]";

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-left space-y-3">
      <div className="flex items-start gap-4">
        {/* Mascot Avatar */}
        <div className="w-14 h-14 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] shrink-0 flex items-center justify-center text-3xl">
          🐢
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#586D65]">
            <span className="inline-flex items-center gap-1 text-[#133E30] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Suku AI Parent Advisor
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold capitalize ${toneColor}`}>{tone}</span>
          </div>
          <h3 className="font-heading text-base font-bold text-[#10261F]">Panduan Pembelajaran Untuk Ibu Bapa</h3>
          <div className="p-3.5 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl text-xs sm:text-sm font-medium text-[#10261F] leading-relaxed">
            "{message}"
          </div>
        </div>
      </div>
    </div>
  );
}
