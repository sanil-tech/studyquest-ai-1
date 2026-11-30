// src/components/lesson/blocks/ConceptCPABlock.jsx
// Blok 3: Nota Konsep CPA (Konkrit → Bergambar → Abstrak)
// Memaparkan gambarajah visual SVG berwarna + teks besar mesra umur + bantuan bacaan suara

import React, { useState } from "react";
import { BookOpen, Eye, Brain, CheckCircle2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { speakMalay } from "@/lib/ageTierConfig";
import MathVisualDiagram from "../MathVisualDiagram";

const CPA_PHASES = [
  {
    key: "concrete",
    step: "1",
    label: "Konkrit",
    sublabel: "Objek Sebenar",
    icon: Eye
  },
  {
    key: "pictorial",
    step: "2",
    label: "Bergambar",
    sublabel: "Rajah & Visual",
    icon: BookOpen
  },
  {
    key: "abstract",
    step: "3",
    label: "Abstrak",
    sublabel: "Simbol & Petua",
    icon: Brain
  }
];

export default function ConceptCPABlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted
}) {
  const [activePhase, setActivePhase] = useState(0);

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const headingTextClass = ageTier?.headingTextClass || "text-base sm:text-lg font-bold";
  const showAudio = ageTier?.showAudioOnEveryBlock !== false;
  const speechRate = ageTier?.speechRate || 0.85;

  const handleSpeakPhase = (phase, phaseContent) => {
    const titleText = personalize(phaseContent.title || phase.label, studentName);
    const explanationText = personalize(phaseContent.explanation || "", studentName);
    const keyTermText =
      phase.key === "abstract" && phaseContent.key_term
        ? `Istilah penting: ${phaseContent.key_term}. ${personalize(
            phaseContent.key_definition || "",
            studentName
          )}`
        : "";
    speakMalay(`${titleText}. ${explanationText}. ${keyTermText}`, {
      studentName,
      rate: speechRate
    });
  };

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" /> Nota Konsep (Pendekatan CPA)
        </span>
        <span className="text-xs text-[#5C6F64] font-medium">
          Konkrit · Bergambar · Abstrak
        </span>
      </div>

      {/* Pemilih fasa CPA */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-[#F4F2EA] rounded-xl">
        {CPA_PHASES.map((phase, idx) => {
          const isActive = activePhase === idx;
          const isDone = idx < activePhase;
          return (
            <button
              key={phase.key}
              type="button"
              onClick={() => setActivePhase(idx)}
              className={`py-2.5 px-2 rounded-lg text-center transition-all ${
                isActive
                  ? "bg-white text-[#14261D] shadow-sm font-bold"
                  : isDone
                  ? "text-[#0F5132] font-semibold hover:bg-white/60"
                  : "text-[#5C6F64] font-medium hover:text-[#14261D]"
              }`}
            >
              <div className="text-xs sm:text-[13px] flex items-center justify-center gap-1">
                {isDone && !isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />}
                <span>{phase.step}. {phase.label}</span>
              </div>
              <span className="text-[11px] text-[#6B7E73] block mt-0.5">{phase.sublabel}</span>
            </button>
          );
        })}
      </div>

      {CPA_PHASES.map((phase, idx) => {
        if (idx !== activePhase) return null;
        const phaseContent = content[phase.key] || {};
        const PhaseIcon = phase.icon;

        return (
          <div key={phase.key} className="space-y-4">
            <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PhaseIcon className="w-4 h-4 text-[#0F5132] shrink-0" />
                  <h4 className={`${headingTextClass} text-[#14261D]`}>
                    {personalize(phaseContent.title || phase.label, studentName)}
                  </h4>
                </div>
                {showAudio && (
                  <button
                    type="button"
                    onClick={() => handleSpeakPhase(phase, phaseContent)}
                    className="px-3 py-1.5 rounded-lg bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132] text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Dengar Nota
                  </button>
                )}
              </div>

              {/* Gambarajah Visual Berwarna untuk fasa Konkrit & Bergambar */}
              {phaseContent.visual && (
                <div className="pt-0.5">
                  <MathVisualDiagram visual={phaseContent.visual} />
                </div>
              )}

              <p className={`${bodyTextClass} text-[#263A30] whitespace-pre-line`}>
                {personalize(phaseContent.explanation || "", studentName)}
              </p>

              {phase.key === "abstract" && phaseContent.key_term && (
                <div className="p-4 bg-[#EEF5F0] border border-[#CCE2D3] rounded-xl space-y-1">
                  <span className="text-xs font-bold text-[#0F5132] block">
                    Istilah Penting KSSR
                  </span>
                  <p className={`${bodyTextClass} text-[#14261D]`}>
                    <strong>{phaseContent.key_term}</strong> —{" "}
                    {personalize(phaseContent.key_definition || "", studentName)}
                  </p>
                </div>
              )}
            </div>

            {idx < CPA_PHASES.length - 1 ? (
              <Button
                type="button"
                onClick={() => setActivePhase(idx + 1)}
                className="w-full h-12 bg-[#1D3B2E] hover:bg-[#142B21] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
              >
                Seterusnya: {CPA_PHASES[idx + 1].step}. {CPA_PHASES[idx + 1].label}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onComplete}
                className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
              >
                {isCompleted ? "Nota Konsep Difahami" : "Saya Faham Konsep Ini"}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
