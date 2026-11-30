// src/components/lesson/blocks/LearningObjectiveBlock.jsx
// Blok 2: Objektif Pembelajaran ("Saya Boleh") & Tahap Penguasaan PBD

import React from "react";
import { Target, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { speakMalay } from "@/lib/ageTierConfig";

const TP_LABELS = {
  TP1: "Tahap 1 — Mengingat",
  TP2: "Tahap 2 — Memahami",
  TP3: "Tahap 3 — Menguasai",
  TP4: "Tahap 4 — Mengaplikasi",
  TP5: "Tahap 5 — Menganalisis",
  TP6: "Tahap 6 — Mencipta"
};

export default function LearningObjectiveBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted
}) {
  const statement = personalize(content.i_can_statement || "", studentName);
  const tp = content.tp_badge || "TP3";
  const tpLabel = TP_LABELS[tp] || "Tahap 3 — Menguasai";
  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const showAudio = ageTier?.showAudioOnEveryBlock !== false;

  const handleSpeak = () => {
    speakMalay(
      `Objektif pembelajaran hari ini. Selepas pelajaran ini, saya boleh: ${
        statement || "Menguasai kemahiran yang dipelajari dalam topik ini."
      }`,
      { studentName, rate: ageTier?.speechRate || 0.85 }
    );
  };

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Target className="w-4 h-4" /> Objektif Pembelajaran
        </span>
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-[#5C6F64]">
            {tpLabel}
            {content.sp_code ? ` · SP ${content.sp_code}` : ""}
          </span>
          {showAudio && (
            <button
              type="button"
              onClick={handleSpeak}
              className="px-2.5 py-1.5 rounded-lg bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132] text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" /> Dengar
            </button>
          )}
        </div>
      </div>

      <div className="p-4 bg-[#F4F8F5] border border-[#D4E6DA] rounded-xl space-y-1.5">
        <p className="text-xs font-semibold text-[#0F5132]">
          Selepas pelajaran ini, saya boleh:
        </p>
        <p className={`${bodyTextClass} font-semibold text-[#14261D]`}>
          {statement || "Menguasai kemahiran yang dipelajari dalam topik ini."}
        </p>
      </div>

      <Button
        type="button"
        onClick={onComplete}
        className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
      >
        {isCompleted ? "Objektif Difahami" : "Saya Faham — Teruskan ke Nota"}
      </Button>
    </div>
  );
}
