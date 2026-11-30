// src/components/lesson/blocks/WorkedExampleBlock.jsx
// Blok 4: Contoh Penyelesaian Terbimbing Langkah demi Langkah

import React, { useState } from "react";
import { PenTool, AlertTriangle, CheckCircle2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";

export default function WorkedExampleBlock({ content, studentName, onComplete, isCompleted }) {
  const [revealedSteps, setRevealedSteps] = useState(1);
  const [showMistake, setShowMistake] = useState(false);

  const problem = personalize(content.problem_statement || "", studentName);
  const steps = content.solution_steps || [];
  const mistake = personalize(content.common_mistake || "", studentName);
  const reasoning = personalize(content.correct_reasoning || "", studentName);
  const allRevealed = steps.length === 0 || revealedSteps >= steps.length;

  const revealNext = () => {
    if (revealedSteps < steps.length) {
      setRevealedSteps((prev) => prev + 1);
    }
  };

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex items-center justify-between border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <PenTool className="w-4 h-4" /> Contoh Terbimbing
        </span>
        <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
          Langkah {Math.min(revealedSteps, steps.length)} / {steps.length}
        </span>
      </div>

      {/* Soalan contoh */}
      <div className="p-4 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-1">
        <span className="text-xs font-semibold text-[#9A5518] block">Soalan Contoh</span>
        <p className="text-sm sm:text-base font-bold text-[#14261D] leading-relaxed">{problem}</p>
      </div>

      {/* Langkah penyelesaian bertahap */}
      <div className="space-y-2.5">
        <span className="text-xs font-semibold text-[#4B5F53] block">
          Penyelesaian Langkah demi Langkah
        </span>

        {steps.map((step, idx) => {
          const isRevealed = idx < revealedSteps;
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border text-sm transition-all ${
                isRevealed
                  ? "bg-white border-[#D9D4C7] text-[#1E3128]"
                  : "bg-[#F7F5EE] border-[#ECE8DD] text-[#9AA89F]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isRevealed
                      ? "bg-[#0F5132] text-white"
                      : "bg-[#E6E1D3] text-[#7D8C83]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className={isRevealed ? "leading-relaxed font-medium" : "blur-[3px] select-none"}>
                  {personalize(step, studentName)}
                </span>
              </div>
            </div>
          );
        })}

        {!allRevealed && (
          <Button
            type="button"
            onClick={revealNext}
            className="w-full h-11 bg-[#1D3B2E] hover:bg-[#142B21] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
          >
            <ChevronDown className="w-4 h-4" /> Buka Langkah {revealedSteps + 1}
          </Button>
        )}
      </div>

      {allRevealed && (
        <div className="space-y-2.5 pt-1">
          {mistake && (
            <div className="rounded-xl border border-[#F0D1CE] bg-[#FDF6F5] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMistake(!showMistake)}
                className="w-full px-4 py-3 text-left text-xs font-bold text-[#9C302C] flex items-center justify-between hover:bg-[#FAECEB] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Elakkan Kesilapan Lazim Murid
                </span>
                <span>{showMistake ? "Tutup" : "Lihat"}</span>
              </button>
              {showMistake && (
                <div className="px-4 pb-3.5 text-sm text-[#6B2724] leading-relaxed">
                  {mistake}
                </div>
              )}
            </div>
          )}

          {reasoning && (
            <div className="p-4 bg-[#EEF5F0] border border-[#CCE2D3] rounded-xl text-sm text-[#173B28] flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-[#0F5132] block">Cara Semakan Betul</span>
                <p className="leading-relaxed">{reasoning}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <Button
        type="button"
        onClick={onComplete}
        disabled={!allRevealed}
        className="w-full h-11 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-40 text-white font-semibold text-sm rounded-xl transition-colors"
      >
        {isCompleted
          ? "Contoh Selesai Dipelajari"
          : allRevealed
          ? "Teruskan ke Latihan Interaktif"
          : "Buka semua langkah dahulu"}
      </Button>
    </div>
  );
}
