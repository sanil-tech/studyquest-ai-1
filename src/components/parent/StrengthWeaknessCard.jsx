// src/components/parent/StrengthWeaknessCard.jsx
// Displays child strengths (🌟) and needs support areas (🎯) for Parent Intelligence Dashboard

import React from "react";
import { Sparkles, Target } from "lucide-react";

export default function StrengthWeaknessCard({ strengths = [], weaknesses = [] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
      {/* STRENGTHS CARD */}
      <div className="p-5 bg-white border border-[#D4E2DA] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#133E30]" /> Kekuatan Pembelajaran
        </h3>

        {strengths.length > 0 ? (
          <div className="space-y-2">
            {strengths.map((item, idx) => (
              <div key={idx} className="p-3 bg-[#EDF4F0] rounded-xl border border-[#D4E2DA] space-y-1">
                <div className="flex items-center justify-between gap-2 font-bold text-xs text-[#10261F]">
                  <span>{item.subject}</span>
                  <span className="text-xs text-[#133E30] font-semibold">{item.skill}</span>
                </div>
                <p className="text-xs text-[#3C544B] font-medium leading-relaxed">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#586D65] font-medium py-4 text-center">
            Kekuatan topik akan dipaparkan setelah lebih banyak soalan diselesaikan.
          </p>
        )}
      </div>

      {/* NEEDS SUPPORT CARD */}
      <div className="p-5 bg-white border border-rose-200 rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <h3 className="font-heading text-sm font-bold text-rose-900 flex items-center gap-2">
          <Target className="w-4 h-4 text-rose-700" /> Kawasan Perlu Bimbingan
        </h3>

        {weaknesses.length > 0 ? (
          <div className="space-y-2">
            {weaknesses.map((item, idx) => (
              <div key={idx} className="p-3 bg-rose-50 rounded-xl border border-rose-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-bold text-xs text-rose-950">
                  <span>{item.subject}</span>
                  <span className="text-xs text-rose-700 font-semibold">{item.skill}</span>
                </div>
                <p className="text-xs text-[#3C544B] font-medium leading-relaxed">
                  <strong className="text-rose-800">Diagnosis:</strong> {item.misconception}
                </p>
                <p className="text-xs text-[#133E30] font-semibold pt-1.5 border-t border-rose-200">
                  Cadangan: {item.recommended_action}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#586D65] font-medium py-4 text-center">
            Tiada kelemahan ketara ditemui buat masa ini.
          </p>
        )}
      </div>
    </div>
  );
}
