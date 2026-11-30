// src/components/lesson/blocks/KeyTakeawayBlock.jsx
// Blok 7: Rumusan Penting, Petua Ingatan & Kad Imbas

import React, { useState } from "react";
import { Brain, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { speakMalay } from "@/lib/ageTierConfig";

export default function KeyTakeawayBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted
}) {
  const points = (content.summary_points || []).map((p) => personalize(p, studentName));
  const tip = personalize(content.memory_tip || "", studentName);
  const flashcards = (content.flashcards || []).map((fc) => ({
    term: personalize(fc.term || "", studentName),
    definition: personalize(fc.definition || "", studentName)
  }));

  const [flippedCards, setFlippedCards] = useState(new Set());
  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const showAudio = ageTier?.showAudioOnEveryBlock !== false;

  const toggleCard = (idx) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleSpeakSummary = () => {
    const narration = [
      "Rumusan pelajaran hari ini.",
      ...points.map((pt, i) => `Isi penting ${i + 1}. ${pt}`),
      tip ? `Petua ingatan pantas: ${tip}` : ""
    ]
      .filter(Boolean)
      .join(". ");
    speakMalay(narration, { studentName, rate: ageTier?.speechRate || 0.85 });
  };

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Brain className="w-4 h-4" /> Rumusan & Kad Imbas
        </span>
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#5C6F64] font-medium tabular-nums">
            {points.length} Isi Penting
          </span>
          {showAudio && (
            <button
              type="button"
              onClick={handleSpeakSummary}
              className="px-2.5 py-1.5 rounded-lg bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132] text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" /> Dengar Rumusan
            </button>
          )}
        </div>
      </div>

      {/* Isi rumusan */}
      <div className="space-y-2.5">
        {points.map((pt, idx) => (
          <div
            key={idx}
            className="p-3.5 sm:p-4 bg-[#FAF8F2] rounded-xl border border-[#E6E1D3] flex items-start gap-3"
          >
            <span className="w-7 h-7 rounded-lg bg-[#0F5132] text-white font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
              {idx + 1}
            </span>
            <p className={`${bodyTextClass} font-medium text-[#1E3128]`}>{pt}</p>
          </div>
        ))}
      </div>

      {/* Petua ingatan */}
      {tip && (
        <div className="p-4 bg-[#FDF6EA] border border-[#ECCFA0] rounded-xl space-y-1">
          <span className="text-xs font-bold text-[#9A5518] block">Petua Ingatan Pantas</span>
          <p className={`${bodyTextClass} font-semibold text-[#4E2F0E]`}>"{tip}"</p>
        </div>
      )}

      {/* Kad imbas interaktif */}
      {flashcards.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <span className="text-xs font-semibold text-[#4B5F53] flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Kad Imbas (Ketik kad untuk lihat maksud)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {flashcards.map((fc, idx) => {
              const isFlipped = flippedCards.has(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCard(idx)}
                  className={`p-4 rounded-xl border text-left transition-colors min-h-[92px] ${
                    isFlipped
                      ? "bg-[#EEF5F0] border-[#BBD9C6]"
                      : "bg-[#FAF8F2] border-[#E4E0D4] hover:border-[#0F5132]"
                  }`}
                >
                  {isFlipped ? (
                    <div>
                      <span className="text-[11px] font-bold text-[#0F5132] block mb-1">
                        Maksud / Penerangan
                      </span>
                      <p className="text-sm font-medium text-[#173B28] leading-relaxed">
                        {fc.definition}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="text-[11px] font-semibold text-[#6B7E73] block mb-1">
                        Istilah · Ketik untuk buka
                      </span>
                      <p className="text-base font-bold text-[#14261D]">{fc.term}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Button
        type="button"
        onClick={onComplete}
        className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
      >
        {isCompleted ? "Rumusan Selesai" : "Saya Sudah Ingat — Sedia untuk Kuiz"}
      </Button>
    </div>
  );
}
